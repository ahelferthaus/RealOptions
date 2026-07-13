(function() {
  'use strict';

  // Seeded RNG (FNV-1a seed + mulberry32), same pattern as strategyEngine.js,
  // so every comparison run is reproducible for a given decision.
  function createRng(seedText) {
    var seed = 2166136261;
    var text = String(seedText || 'decision-lab');
    for (var i = 0; i < text.length; i++) {
      seed ^= text.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }
    return function() {
      seed += 0x6D2B79F5;
      var t = seed;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sampleTriangular(rng, low, base, high) {
    if (!(high > low)) return base;
    var mode = Math.min(high, Math.max(low, base));
    var u = rng();
    var fc = (mode - low) / (high - low);
    if (u < fc) return low + Math.sqrt(u * (high - low) * (mode - low));
    return high - Math.sqrt((1 - u) * (high - low) * (high - mode));
  }

  // Parameter keys are global to a decision; options group them for display.
  function buildParamMap(decision) {
    var map = {};
    (decision.options || []).forEach(function(option) {
      (option.parameters || []).forEach(function(param) {
        map[param.key] = param;
      });
    });
    return map;
  }

  function drawParam(param, rng) {
    if (!param) return 0;
    if (param.kind === 'range') return sampleTriangular(rng, Number(param.low), Number(param.base), Number(param.high));
    return Number(param.value || 0);
  }

  function evalPayoff(spec, paramMap, rng) {
    if (!spec) return 0;
    if (spec.kind === 'fixed') return drawParam(paramMap[spec.valueParam], rng);
    if (spec.kind === 'range') return drawParam(paramMap[spec.rangeParam], rng);
    if (spec.kind === 'gated') {
      var p = Number((paramMap[spec.probParam] || {}).value || 0) / 100;
      return rng() < p
        ? evalPayoff(spec.successSpec, paramMap, rng)
        : evalPayoff(spec.failureSpec, paramMap, rng);
    }
    return 0;
  }

  function payoffParamKeys(spec, keys) {
    keys = keys || [];
    if (!spec) return keys;
    if (spec.valueParam) keys.push(spec.valueParam);
    if (spec.rangeParam) keys.push(spec.rangeParam);
    if (spec.probParam) {
      keys.push(spec.probParam);
      payoffParamKeys(spec.successSpec, keys);
      payoffParamKeys(spec.failureSpec, keys);
    }
    return keys;
  }

  function validateDecision(decision) {
    var issues = [];
    var paramMap = buildParamMap(decision);
    if (!decision.options || !decision.options.length) issues.push('Decision has no options.');
    (decision.options || []).forEach(function(option) {
      payoffParamKeys(option.payoff).forEach(function(key) {
        if (!paramMap[key]) issues.push('Option "' + option.name + '" references missing parameter "' + key + '".');
      });
      (option.parameters || []).forEach(function(param) {
        if (param.kind === 'range' && !(Number(param.high) >= Number(param.base) && Number(param.base) >= Number(param.low))) {
          issues.push('Parameter "' + param.label + '" needs low <= base <= high.');
        }
        if (param.kind === 'probability' && (Number(param.value) < 0 || Number(param.value) > 100)) {
          issues.push('Parameter "' + param.label + '" must be a 0-100 probability.');
        }
      });
    });
    return issues;
  }

  function discountFactor(decision, option) {
    var years = option.payoffTimeYears != null ? Number(option.payoffTimeYears) : Number(decision.horizonYears || 0);
    var rate = Number(decision.discountRate || 0);
    return 1 / Math.pow(1 + rate, Math.max(0, years));
  }

  function simulateOption(decision, option, paramMap, runs) {
    var rng = createRng(decision.id + ':' + option.id);
    var df = discountFactor(decision, option);
    var draws = new Array(runs);
    var total = 0;
    for (var i = 0; i < runs; i++) {
      var value = evalPayoff(option.payoff, paramMap, rng) * df;
      draws[i] = value;
      total += value;
    }
    draws.sort(function(a, b) { return a - b; });
    function percentile(p) { return draws[Math.min(runs - 1, Math.floor(p * runs))]; }
    return {
      optionId: option.id,
      mean: total / runs,
      p10: percentile(0.10),
      p50: percentile(0.50),
      p90: percentile(0.90),
      draws: draws
    };
  }

  function compareOptions(decision, runs) {
    runs = runs || 10000;
    var paramMap = buildParamMap(decision);
    var results = decision.options.map(function(option) {
      var stats = simulateOption(decision, option, paramMap, runs);
      stats.option = option;
      return stats;
    });

    // Baseline: the best sure thing available (highest-EV commit-now option).
    var baseline = null;
    results.forEach(function(r) {
      if (r.option.optionType === 'commit-now' && (!baseline || r.mean > baseline.mean)) baseline = r;
    });
    results.forEach(function(r) {
      if (baseline) {
        var beats = 0;
        for (var i = 0; i < r.draws.length; i++) if (r.draws[i] > baseline.mean) beats++;
        r.pBeatsBaseline = beats / r.draws.length;
        r.optionPremium = r.mean - baseline.mean;
      } else {
        r.pBeatsBaseline = null;
        r.optionPremium = null;
      }
      delete r.draws; // keep results small once stats are extracted
    });
    results.sort(function(a, b) { return b.mean - a.mean; });
    return { results: results, baselineOptionId: baseline ? baseline.optionId : null, runs: runs };
  }

  // One-at-a-time sensitivity: EV swing of the winning option when each range
  // parameter is pinned to its low vs high while everything else still samples.
  function sensitivity(decision, optionId, runs) {
    runs = runs || 4000;
    var paramMap = buildParamMap(decision);
    var option = decision.options.find(function(o) { return o.id === optionId; });
    if (!option) return [];
    var keys = payoffParamKeys(option.payoff).filter(function(key, idx, arr) { return arr.indexOf(key) === idx; });
    var swings = [];
    keys.forEach(function(key) {
      var param = paramMap[key];
      if (!param) return;
      var lowPin, highPin;
      if (param.kind === 'range') {
        lowPin = { kind: 'certain', value: Number(param.low) };
        highPin = { kind: 'certain', value: Number(param.high) };
      } else if (param.kind === 'probability') {
        lowPin = { kind: 'probability', value: Math.max(0, Number(param.value) - 15) };
        highPin = { kind: 'probability', value: Math.min(100, Number(param.value) + 15) };
      } else {
        return; // certain parameters have no swing
      }
      var original = paramMap[key];
      paramMap[key] = Object.assign({}, original, lowPin);
      var lowMean = simulateOption(decision, option, paramMap, runs).mean;
      paramMap[key] = Object.assign({}, original, highPin);
      var highMean = simulateOption(decision, option, paramMap, runs).mean;
      paramMap[key] = original;
      swings.push({ key: key, label: param.label, lowMean: lowMean, highMean: highMean, swing: Math.abs(highMean - lowMean) });
    });
    swings.sort(function(a, b) { return b.swing - a.swing; });
    return swings;
  }

  function fmt(decision, value) {
    if (value == null) return '--';
    var n = Number(value);
    var text = Math.abs(n) >= 100 ? Math.round(n).toLocaleString() : (Math.round(n * 100) / 100).toLocaleString();
    return text + ' ' + (decision.unit || '');
  }

  function countUnreviewedDrafts(decision) {
    var count = 0;
    (decision.options || []).forEach(function(option) {
      (option.parameters || []).forEach(function(param) {
        if (param.source === 'ai-draft') count++;
      });
    });
    return count;
  }

  function generateMemo(decision, comparison, swings, swingsOptionId) {
    var results = comparison.results;
    var top = results[0];
    var second = results[1];
    var swingsOption = decision.options.find(function(o) { return o.id === swingsOptionId; }) || top.option;
    var lines = [];
    lines.push('# Decision memo — ' + decision.title);
    lines.push('');
    lines.push('_' + (decision.asOf || 'undated') + ' · ' + (decision.decider || 'unassigned') + ' · ' + comparison.runs.toLocaleString() + ' simulations per option_');
    lines.push('');

    var caveat = '';
    if (second && top.p10 < second.p10) {
      caveat = ' Note: its downside (P10 ' + fmt(decision, top.p10) + ') is worse than ' + second.option.name + "'s (P10 " + fmt(decision, second.p10) + ') — the extra expected value is paid for with risk.';
    }
    lines.push('**Recommendation:** ' + top.option.name + ' — highest expected value at ' + fmt(decision, top.mean) + '.' + caveat);
    lines.push('');
    lines.push('## The options compared');
    lines.push('');
    lines.push('| Option | Type | EV | P10 | P90 | P(beats sure thing) |');
    lines.push('|---|---|---|---|---|---|');
    results.forEach(function(r) {
      lines.push('| ' + r.option.name + ' | ' + r.option.optionType + ' | ' + fmt(decision, r.mean) + ' | ' + fmt(decision, r.p10) + ' | ' + fmt(decision, r.p90) + ' | ' + (r.pBeatsBaseline == null ? '--' : Math.round(r.pBeatsBaseline * 100) + '%') + ' |');
    });
    lines.push('');

    lines.push('## Why');
    lines.push('');
    if (second) {
      lines.push('- ' + top.option.name + ' leads ' + second.option.name + ' by ' + fmt(decision, top.mean - second.mean) + ' in expected value.');
    }
    if (top.optionPremium != null && comparison.baselineOptionId && top.optionId !== comparison.baselineOptionId) {
      lines.push('- Its option premium over the best sure thing is ' + fmt(decision, top.optionPremium) + ' — that is what keeping the choice open is worth before commitment.');
    } else if (top.optionId === comparison.baselineOptionId) {
      lines.push('- The sure thing wins: no contingent option generates enough upside to justify its downside under the current assumptions.');
    }
    lines.push('');

    if (swings && swings.length) {
      lines.push('## What would change the answer');
      lines.push('');
      swings.slice(0, 2).forEach(function(s) {
        lines.push('- **' + s.label + '** swings ' + swingsOption.name + '\'s EV by ' + fmt(decision, s.swing) + ' (from ' + fmt(decision, s.lowMean) + ' to ' + fmt(decision, s.highMean) + '). If reality sits at the favorable end for the losing option, re-run before acting.');
      });
      lines.push('');
    }

    if (top.option.nextGate || top.option.killCriteria) {
      lines.push('## Decision discipline');
      lines.push('');
      if (top.option.nextGate) lines.push('- **Next gate:** ' + top.option.nextGate);
      if (top.option.killCriteria) lines.push('- **Kill criteria:** ' + top.option.killCriteria);
      lines.push('');
    }

    lines.push('## Assumptions register');
    lines.push('');
    lines.push('| Parameter | Value | Source | Why this number |');
    lines.push('|---|---|---|---|');
    (decision.options || []).forEach(function(option) {
      (option.parameters || []).forEach(function(param) {
        var value = param.kind === 'range'
          ? fmt(decision, param.low) + ' / ' + fmt(decision, param.base) + ' / ' + fmt(decision, param.high)
          : param.kind === 'probability' ? Number(param.value) + '%' : fmt(decision, param.value);
        lines.push('| ' + param.label + ' | ' + value + ' | ' + param.source + ' | ' + (param.note || '') + ' |');
      });
    });
    lines.push('');
    var drafts = countUnreviewedDrafts(decision);
    lines.push(drafts > 0
      ? '> ⚠ ' + drafts + ' assumption' + (drafts === 1 ? ' is an unreviewed AI draft' : 's are unreviewed AI drafts') + '. Review and edit them (they flip to "human") before acting on this memo.'
      : '> All assumptions are human-reviewed or data-sourced.');
    return lines.join('\n');
  }

  // Prompt for the copy-out/paste-back AI assumption drafting loop (design note §4).
  function buildDraftingPrompt(decision) {
    var slots = [];
    (decision.options || []).forEach(function(option) {
      (option.parameters || []).forEach(function(param) {
        slots.push({ key: param.key, label: param.label, kind: param.kind, currentValue: param.kind === 'range' ? { low: param.low, base: param.base, high: param.high } : param.value, note: param.note || '' });
      });
    });
    return [
      'You are helping draft assumptions for a strategic decision analysis using real options logic.',
      '',
      'Decision: ' + decision.title,
      'Context: ' + decision.context,
      'Decider: ' + decision.decider,
      'Unit: ' + decision.unit + ' | Horizon: ' + decision.horizonYears + ' years | As of: ' + decision.asOf,
      '',
      'Options under consideration:',
      (decision.options || []).map(function(o) { return '- ' + o.name + ' (' + o.optionType + '): ' + o.summary; }).join('\n'),
      '',
      'Known sources:',
      (decision.sources || []).map(function(s) { return '- ' + s.title + ' — ' + s.url + (s.note ? ' (' + s.note + ')' : ''); }).join('\n') || '- none listed',
      '',
      'For each parameter below, propose a value (for kind "certain"/"probability") or a low/base/high triangular range (for kind "range"), plus a one-line rationale. Anchor to the sources and stated context; be explicit when you are extrapolating.',
      '',
      JSON.stringify(slots, null, 2),
      '',
      'Reply ONLY with a JSON array of objects: {"key": "...", "value": number} or {"key": "...", "low": n, "base": n, "high": n}, each with a "note" string giving the rationale.'
    ].join('\n');
  }

  function applyDraftedAssumptions(decision, draftedJson) {
    var drafted;
    try { drafted = JSON.parse(draftedJson); } catch (err) { return { applied: 0, error: 'Invalid JSON.' }; }
    if (!Array.isArray(drafted)) return { applied: 0, error: 'Expected a JSON array.' };
    var paramMap = buildParamMap(decision);
    var applied = 0;
    drafted.forEach(function(item) {
      var param = paramMap[item.key];
      if (!param) return;
      if (param.kind === 'range' && item.low != null && item.high != null) {
        param.low = Number(item.low); param.base = Number(item.base != null ? item.base : (Number(item.low) + Number(item.high)) / 2); param.high = Number(item.high);
      } else if (param.kind !== 'range' && item.value != null) {
        param.value = Number(item.value);
      } else {
        return;
      }
      if (item.note) param.note = String(item.note);
      param.source = 'ai-draft';
      applied++;
    });
    return { applied: applied, error: null };
  }

  window.DecisionLab = {
    createRng: createRng,
    sampleTriangular: sampleTriangular,
    buildParamMap: buildParamMap,
    validateDecision: validateDecision,
    simulateOption: simulateOption,
    compareOptions: compareOptions,
    sensitivity: sensitivity,
    generateMemo: generateMemo,
    buildDraftingPrompt: buildDraftingPrompt,
    applyDraftedAssumptions: applyDraftedAssumptions,
    countUnreviewedDrafts: countUnreviewedDrafts,
    fmt: fmt
  };
})();
