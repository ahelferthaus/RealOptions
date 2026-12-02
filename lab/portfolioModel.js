(function() {
  'use strict';

  // A deliberately compact, decision-grade portfolio model.  Values are all
  // risk-adjusted enterprise contribution ($M); qualitative judgements and
  // governance gates remain visible but are never blended into a fake score.
  var DEFAULT_PORTFOLIO = {
    version: 1,
    title: 'Strategy options portfolio',
    asOf: '2026-08-27',
    unit: '$M',
    capitalBudget: 70,
    capacityBudget: 12,
    scenarios: [
      { id: 'base', name: 'Base case', valueMultiplier: 1, capitalMultiplier: 1, note: 'Current management ranges and planned next-stage spend.' },
      { id: 'downside', name: 'Downside case', valueMultiplier: 0.65, capitalMultiplier: 1.12, note: 'Demand or execution disappoints; delivery costs rise.' },
      { id: 'upside', name: 'Upside case', valueMultiplier: 1.3, capitalMultiplier: 0.95, note: 'Evidence resolves favorably and scaling is efficient.' }
    ],
    projects: [
      { id: 'private-credit', name: 'Private credit distribution pilot', owner: 'Investments', optionType: 'stage', status: 'ready', valueLow: -8, valueBase: 31, valueHigh: 76, nextStageCapital: 12, fullCapital: 75, capacity: 2.5, decisionDate: '2026-10-15', gateDate: '2027-04-30', nextGate: 'Two anchor mandates or $500M of external AUM.', killCriteria: 'Stop if net flows are below $150M after four quarters.', note: 'Pilot preserves the right to scale after distribution evidence.' },
      { id: 'insurance-partnership', name: 'Insurance distribution partnership', owner: 'Distribution', optionType: 'stage', status: 'ready', valueLow: -5, valueBase: 24, valueHigh: 55, nextStageCapital: 8, fullCapital: 35, capacity: 1.5, decisionDate: '2026-11-01', gateDate: '2027-06-30', nextGate: 'Two model placements at economics above 20 bps.', killCriteria: 'Stop if consent delays push launch beyond two quarters.', note: 'A low-cost commercial test before broader channel rollout.' },
      { id: 'ai-ops', name: 'AI investment-operations pilot', owner: 'Operations', optionType: 'switch', status: 'ready', valueLow: -12, valueBase: 17, valueHigh: 49, nextStageCapital: 10, fullCapital: 42, capacity: 2, decisionDate: '2026-12-15', gateDate: '2027-05-31', nextGate: '15% cycle-time reduction in two controlled workflows.', killCriteria: 'Stop if no measurable productivity lift or unresolved model-risk controls.', note: 'Preserves the option to scale, switch vendors, or limit deployment.' },
      { id: 'alternatives-acquisition', name: 'Alternatives boutique diligence', owner: 'Corporate Development', optionType: 'abandon', status: 'watch', valueLow: -55, valueBase: 38, valueHigh: 130, nextStageCapital: 20, fullCapital: 220, capacity: 3.5, decisionDate: '2027-01-31', gateDate: '2027-03-31', nextGate: 'Validate talent rollover, client concentration, and earnout protection.', killCriteria: 'Stop if top-three clients exceed 45% or key-person rollover is below 70%.', note: 'Diligence tranche buys information; acquisition capital is not yet approved.' },
      { id: 'digital-assets', name: 'Digital-asset manager / control-layer option', owner: 'CEO', optionType: 'stage', status: 'gated', valueLow: -3, valueBase: 4, valueHigh: 15, nextStageCapital: 4, fullCapital: 12, capacity: 2.5, decisionDate: '2026-11-30', gateDate: '2026-12-31', nextGate: 'Counsel, compliance, administrator, provider, and security validation.', killCriteria: 'Stop if no validated launch route exists by 2027-06-30.', note: 'Illustrative DAM case. No economic operations before validation.', hardGate: 'Validation package must clear before live capital or operations.' },
      { id: 'market-entry-research', name: 'Adjacent-market learning agenda', owner: 'Strategy', optionType: 'defer', status: 'proposed', valueLow: -1, valueBase: 6, valueHigh: 19, nextStageCapital: 2, fullCapital: 18, capacity: 0.75, decisionDate: '2027-02-28', gateDate: '2027-08-31', nextGate: 'Re-decide after customer interviews and partner diligence.', killCriteria: 'Exit if the market window closes or no differentiated route emerges.', note: 'Small learning spend preserves a later entry choice.' }
    ]
  };

  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function num(value) { return Number(value) || 0; }
  function validDate(value) { return /^\d{4}-\d{2}-\d{2}$/.test(String(value || '')); }
  function dateTime(value) { var time = Date.parse(value + 'T12:00:00Z'); return isNaN(time) ? Infinity : time; }
  function fmtMoney(value) { var n = num(value); return (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString(undefined, { maximumFractionDigits: 1 }) + 'M'; }

  function validatePortfolio(portfolio) {
    var issues = [];
    if (!portfolio || !Array.isArray(portfolio.projects)) return ['Portfolio must contain projects.'];
    if (num(portfolio.capitalBudget) < 0) issues.push('Capital budget cannot be negative.');
    if (num(portfolio.capacityBudget) < 0) issues.push('Capacity budget cannot be negative.');
    var seen = {};
    portfolio.projects.forEach(function(project) {
      if (!project.id || seen[project.id]) issues.push('Each project needs a unique id.');
      seen[project.id] = true;
      if (!project.name) issues.push('Each project needs a name.');
      if (!(num(project.valueLow) <= num(project.valueBase) && num(project.valueBase) <= num(project.valueHigh))) issues.push(project.name + ': value range must be low ≤ base ≤ high.');
      if (num(project.nextStageCapital) < 0 || num(project.fullCapital) < num(project.nextStageCapital)) issues.push(project.name + ': capital must be non-negative and full capital must be at least the next stage.');
      if (num(project.capacity) < 0) issues.push(project.name + ': capacity cannot be negative.');
      if (!validDate(project.decisionDate) || !validDate(project.gateDate)) issues.push(project.name + ': decision and gate dates must be YYYY-MM-DD.');
      if (!project.nextGate || !project.killCriteria) issues.push(project.name + ': next gate and stop rule are required.');
    });
    return issues;
  }

  function scenarioFor(portfolio, id) {
    return (portfolio.scenarios || []).find(function(s) { return s.id === id; }) || portfolio.scenarios[0];
  }

  function projectMetrics(project, scenario, asOf) {
    var multiplier = num(scenario && scenario.valueMultiplier) || 1;
    var capMultiplier = num(scenario && scenario.capitalMultiplier) || 1;
    var capital = num(project.nextStageCapital) * capMultiplier;
    var value = num(project.valueBase) * multiplier;
    var p10 = num(project.valueLow) * multiplier;
    var p90 = num(project.valueHigh) * multiplier;
    var days = Math.round((dateTime(project.decisionDate) - dateTime(asOf)) / 86400000);
    return {
      project: project, value: value, p10: p10, p90: p90, capital: capital,
      capacity: num(project.capacity), daysToDecision: days,
      efficiency: capital > 0 ? value / capital : value > 0 ? Infinity : -Infinity,
      blocked: project.status === 'gated' || !!project.hardGate,
      urgency: days <= 120 ? 'now' : days <= 240 ? 'next' : 'later'
    };
  }

  // Greedy allocation is explicit and explainable: it funds only the next
  // reversible tranche, prioritising value per next-stage dollar, then timing.
  // It does not claim to solve a complex correlated portfolio optimization.
  function recommend(portfolio, scenarioId) {
    var scenario = scenarioFor(portfolio, scenarioId);
    var rows = portfolio.projects.map(function(p) { return projectMetrics(p, scenario, portfolio.asOf); });
    var candidates = rows.filter(function(row) { return !row.blocked && row.project.status !== 'parked' && row.value > 0; })
      .sort(function(a, b) { return b.efficiency - a.efficiency || a.daysToDecision - b.daysToDecision; });
    var capitalLeft = num(portfolio.capitalBudget), capacityLeft = num(portfolio.capacityBudget);
    candidates.forEach(function(row) {
      var fits = row.capital <= capitalLeft + 1e-9 && row.capacity <= capacityLeft + 1e-9;
      row.recommendation = fits ? (row.project.optionType === 'defer' ? 'Learn' : 'Fund next stage') : 'Defer';
      if (fits) { capitalLeft -= row.capital; capacityLeft -= row.capacity; }
    });
    rows.forEach(function(row) {
      if (!row.recommendation) row.recommendation = row.blocked ? 'Resolve gate' : row.project.status === 'parked' ? 'Parked' : row.value <= 0 ? 'Stop / redesign' : 'Defer';
    });
    return {
      scenario: scenario, rows: rows.sort(function(a, b) { return dateTime(a.project.decisionDate) - dateTime(b.project.decisionDate); }),
      funded: rows.filter(function(r) { return r.recommendation === 'Fund next stage' || r.recommendation === 'Learn'; }),
      capitalUsed: num(portfolio.capitalBudget) - capitalLeft,
      capacityUsed: num(portfolio.capacityBudget) - capacityLeft,
      capitalLeft: capitalLeft, capacityLeft: capacityLeft
    };
  }

  function portfolioMemo(portfolio, result) {
    var funded = result.funded;
    var names = funded.map(function(r) { return r.project.name; });
    var deferred = result.rows.filter(function(r) { return r.recommendation === 'Defer'; });
    var gated = result.rows.filter(function(r) { return r.recommendation === 'Resolve gate'; });
    var value = funded.reduce(function(sum, r) { return sum + r.value; }, 0);
    return [
      '# Strategy portfolio decision brief — ' + portfolio.title,
      '',
      '_' + portfolio.asOf + ' · ' + result.scenario.name + ' · all values are risk-adjusted enterprise contribution (' + portfolio.unit + ')_',
      '',
      '**Recommendation:** ' + (names.length ? 'Fund only the next reversible stage of ' + names.join(', ') + '.' : 'Do not fund a new stage until a gate is resolved or the portfolio is refreshed.') +
        ' This uses ' + fmtMoney(result.capitalUsed) + ' of ' + fmtMoney(portfolio.capitalBudget) + ' and ' + result.capacityUsed.toFixed(1) + ' of ' + num(portfolio.capacityBudget).toFixed(1) + ' capacity units; modeled funded value is ' + fmtMoney(value) + '.',
      '',
      '## Decision calendar',
      '',
      '| Project | Decision | Next evidence gate | Action | Base value | Low–high range |',
      '|---|---|---|---|---:|---:|',
      result.rows.map(function(r) { return '| ' + r.project.name + ' | ' + r.project.decisionDate + ' | ' + r.project.gateDate + ' | ' + r.recommendation + ' | ' + fmtMoney(r.value) + ' | ' + fmtMoney(r.p10) + ' to ' + fmtMoney(r.p90) + ' |'; }).join('\n'),
      '',
      deferred.length ? '## Deferred\n\n' + deferred.map(function(r) { return '- **' + r.project.name + '** — revisit after capacity or capital frees up; next gate: ' + r.project.nextGate; }).join('\n') : '',
      gated.length ? '## Gated — not fundable regardless of value\n\n' + gated.map(function(r) { return '- **' + r.project.name + '** — ' + (r.project.hardGate || r.project.nextGate); }).join('\n') : '',
      '',
      '> This is a next-stage capital plan, not approval of total program spend. Re-run it when evidence, gates, budget, or timing changes.'
    ].filter(Boolean).join('\n');
  }

  window.PortfolioLab = { defaults: function() { return clone(DEFAULT_PORTFOLIO); }, validatePortfolio: validatePortfolio, recommend: recommend, projectMetrics: projectMetrics, portfolioMemo: portfolioMemo, fmtMoney: fmtMoney };
})();
