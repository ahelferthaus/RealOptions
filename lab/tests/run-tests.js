// RealOptions Strategy Lab — regression tests.
// Zero dependencies; run with:  node lab/tests/run-tests.js
// Loads the browser scripts into a vm sandbox with a stub `window`, exactly as
// the direct-in-Node case execution the Lab has always relied on.
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const LAB_DIR = path.join(__dirname, '..');
const LAB_FILES = [
  'decisionModel.js', 'portfolioModel.js',
  'cases/case000-starter.js',
  'cases/template-partnership-jv.js',
  'cases/template-restructuring.js',
  'cases/template-build-buy-partner.js',
  'cases/template-acquire-divest.js',
  'cases/template-market-entry.js',
  'cases/template-capital-capacity.js',
  'cases/case001-jhg.js', 'cases/case002-dam.js'
];
const VALID_SOURCES = ['human', 'ai-draft', 'data', 'illustrative', 'ceo-estimate', 'validated'];

function loadLab() {
  const sandbox = { window: {}, console };
  vm.createContext(sandbox);
  for (const file of LAB_FILES) {
    vm.runInContext(fs.readFileSync(path.join(LAB_DIR, file), 'utf8'), sandbox, { filename: file });
  }
  return sandbox.window;
}

let passed = 0;
const failures = [];
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('  ok   ' + name);
  } catch (err) {
    failures.push(name + ' — ' + err.message);
    console.log('  FAIL ' + name + ' — ' + err.message);
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || 'assertion failed'); }
function assertEqual(a, b, msg) {
  if (a !== b) throw new Error((msg || 'not equal') + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')');
}

const win = loadLab();
const Lab = win.DecisionLab;
const Portfolio = win.PortfolioLab;
const cases = win.DecisionLabCases;
const DECISION_IDS = Object.keys(cases);
const TEMPLATE_IDS = [
  'case000-starter',
  'template-partnership-jv',
  'template-restructuring',
  'template-build-buy-partner',
  'template-acquire-divest',
  'template-market-entry',
  'template-capital-capacity'
];

// ---- Loading & registry ----

test('scripts load and register seven templates plus both cases', () => {
  assert(Lab, 'DecisionLab missing');
  assert(cases['case000-starter'], 'generic starter missing');
  assert(cases['case001-jhg'], 'case001 missing');
  assert(cases['case002-dam'], 'case002 missing');
  for (const id of TEMPLATE_IDS) assert(cases[id], id + ' missing');
  assertEqual(Object.keys(cases).length, 9, 'unexpected case count');
});

test('strategy modules are identified as templates with a commit-now baseline', () => {
  for (const id of TEMPLATE_IDS) {
    assertEqual(cases[id].kind, 'template', id + ' is not marked as a template');
    assert(cases[id].category, id + ' is missing a category');
    assert(cases[id].options.some(option => option.optionType === 'commit-now'), id + ' has no commit-now baseline');
  }
});

// ---- Executive portfolio workbench ----

test('portfolio model loads with a valid common-unit example portfolio', () => {
  assert(Portfolio, 'PortfolioLab missing');
  const portfolio = Portfolio.defaults();
  assertEqual(portfolio.unit, '$M', 'portfolio must use a single economic unit');
  assert(portfolio.projects.length >= 4, 'portfolio needs representative projects');
  assertEqual(Portfolio.validatePortfolio(portfolio).length, 0, 'example portfolio invalid');
});

test('portfolio recommendation obeys capital, capacity, and hard gates', () => {
  const portfolio = Portfolio.defaults();
  const result = Portfolio.recommend(portfolio, 'base');
  assert(result.capitalUsed <= portfolio.capitalBudget + 1e-9, 'capital budget exceeded');
  assert(result.capacityUsed <= portfolio.capacityBudget + 1e-9, 'capacity budget exceeded');
  const gated = result.rows.find(r => r.project.id === 'digital-assets');
  assert(gated, 'gated DAM project missing');
  assertEqual(gated.recommendation, 'Resolve gate', 'gated work was funded');
  assert(result.funded.every(r => !r.blocked), 'a blocked project entered funded set');
});

test('portfolio scenarios change funding economics and brief is decision-ready', () => {
  const portfolio = Portfolio.defaults();
  const base = Portfolio.recommend(portfolio, 'base');
  const downside = Portfolio.recommend(portfolio, 'downside');
  const baseValue = base.rows.find(r => r.project.id === 'private-credit').value;
  const downValue = downside.rows.find(r => r.project.id === 'private-credit').value;
  assert(downValue < baseValue, 'downside scenario did not reduce value');
  const brief = Portfolio.portfolioMemo(portfolio, base);
  assert(brief.includes('Recommendation:'), 'brief lacks recommendation');
  assert(brief.includes('Decision calendar'), 'brief lacks calendar');
  assert(brief.includes('not approval of total program spend'), 'brief lacks next-stage discipline');
});

test('case ids match registry keys and are distinct', () => {
  for (const key of Object.keys(cases)) assertEqual(cases[key].id, key, 'registry key mismatch');
});

// ---- Schema & case validity ----

for (const id of DECISION_IDS) {
  test('validateDecision passes for ' + id, () => {
    const issues = Lab.validateDecision(cases[id]);
    assertEqual(issues.length, 0, 'issues: ' + issues.join(' | '));
  });

  test('schema invariants hold for ' + id, () => {
    const decision = cases[id];
    assert(typeof decision.unit === 'string' && decision.unit.length, 'unit must be a single string');
    assert(decision.horizonYears > 0, 'horizon must be positive');
    const seen = new Set();
    for (const option of decision.options) {
      assert(!seen.has(option.id), 'duplicate option id ' + option.id);
      seen.add(option.id);
      for (const param of option.parameters || []) {
        assert(VALID_SOURCES.includes(param.source), param.key + ': bad source ' + param.source);
        assert(param.note && param.note.trim(), param.key + ': missing note');
        if (param.kind === 'range') assert(param.low <= param.base && param.base <= param.high, param.key + ': range disordered');
        if (param.kind === 'probability') assert(param.value >= 0 && param.value <= 100, param.key + ': probability out of bounds');
      }
    }
  });
}

test('case002 declares governance required by schema v2', () => {
  const dam = cases['case002-dam'];
  assertEqual(dam.schemaVersion, 2, 'schemaVersion');
  assertEqual(dam.horizonYears, 5, 'horizon must be 5 years');
  assertEqual(dam.unit, '$M', 'single payoff unit must be $M');
  assert(dam.hardGates.length >= 2, 'needs at least 2 hard gates');
  const gateIds = dam.hardGates.map(g => g.id);
  assert(gateIds.includes('hg-validation-first'), 'missing no-live-capital gate');
  assert(gateIds.includes('hg-customer-zero-first'), 'missing customer-zero-first gate');
  for (const gate of dam.evidenceGates) {
    assert(gate.dueBy && gate.cadence, gate.id + ': evidence gate needs dueBy and cadence');
  }
  assertEqual(dam.options.length, 4, 'must model exactly 4 options');
  const optionIds = dam.options.map(o => o.id);
  for (const expected of ['customer-zero-only', 'manager-first-staged', 'infrastructure-first', 'defer-learn']) {
    assert(optionIds.includes(expected), 'missing option ' + expected);
  }
  for (const option of dam.options) {
    assert(option.killCriteria && option.strategicFit && option.reversibility,
      option.id + ': needs killCriteria, strategicFit, reversibility');
  }
  assert(dam.options.find(o => o.id === 'infrastructure-first').hardGateConflicts.includes('hg-customer-zero-first'),
    'infrastructure-first must be flagged as violating hg-customer-zero-first as scoped');
});

test('case002 numeric inputs are all explicitly illustrative or better-labelled', () => {
  for (const option of cases['case002-dam'].options) {
    for (const param of option.parameters) {
      assert(['illustrative', 'ceo-estimate', 'data', 'validated'].includes(param.source),
        param.key + ': v2 params must use the v2 provenance vocabulary, got ' + param.source);
    }
  }
});

test('validateDecision catches broken schema-v2 decisions', () => {
  const broken = JSON.parse(JSON.stringify(cases['case002-dam']));
  broken.hardGates = [];
  delete broken.options[0].killCriteria;
  broken.options[1].parameters[0].source = 'gospel';
  broken.options[1].parameters[1].note = '';
  broken.options[2].hardGateConflicts = ['hg-nonexistent'];
  const issues = Lab.validateDecision(broken);
  assert(issues.some(i => i.includes('hardGates')), 'missing hardGates not caught');
  assert(issues.some(i => i.includes('killCriteria')), 'missing killCriteria not caught');
  assert(issues.some(i => i.includes('unknown source')), 'bad source not caught');
  assert(issues.some(i => i.includes('why this number')), 'missing note not caught');
  assert(issues.some(i => i.includes('unknown hard gate')), 'dangling gate reference not caught');
});

// ---- Engine execution ----

test('composite payoff kinds (sum/product) evaluate correctly', () => {
  const synthetic = {
    id: 'synthetic', unit: 'u', horizonYears: 0, discountRate: 0,
    options: [{
      id: 'combo', name: 'combo', optionType: 'commit-now', summary: '',
      parameters: [
        { key: 'a', label: 'a', kind: 'certain', value: 3, source: 'data', note: 'x' },
        { key: 'b', label: 'b', kind: 'certain', value: 4, source: 'data', note: 'x' },
        { key: 'c', label: 'c', kind: 'certain', value: 5, source: 'data', note: 'x' }
      ],
      payoff: { kind: 'sum', terms: [
        { spec: { kind: 'product', specs: [{ kind: 'fixed', valueParam: 'a' }, { kind: 'fixed', valueParam: 'b' }] } },
        { spec: { kind: 'fixed', valueParam: 'c' }, weight: -1 }
      ] }
    }]
  };
  assertEqual(Lab.validateDecision(synthetic).length, 0, 'synthetic decision invalid');
  const stats = Lab.simulateOption(synthetic, synthetic.options[0], Lab.buildParamMap(synthetic), 100);
  assertEqual(stats.mean, 3 * 4 - 5, 'sum/product arithmetic wrong');
});

for (const id of DECISION_IDS) {
  test('compareOptions runs and returns sane stats for ' + id, () => {
    const decision = cases[id];
    const comparison = Lab.compareOptions(decision, 4000);
    assertEqual(comparison.results.length, decision.options.length, 'result count');
    for (const r of comparison.results) {
      for (const field of ['mean', 'p10', 'p50', 'p90']) {
        assert(Number.isFinite(r[field]), r.optionId + '.' + field + ' not finite');
      }
      assert(r.p10 <= r.p50 && r.p50 <= r.p90, r.optionId + ': percentiles disordered');
    }
    for (let i = 1; i < comparison.results.length; i++) {
      assert(comparison.results[i - 1].mean >= comparison.results[i].mean, 'results not sorted by EV');
    }
    assert(comparison.baselineOptionId, 'no commit-now baseline found');
  });
}

test('seeded engine is deterministic across independent loads', () => {
  const win2 = loadLab();
  for (const id of DECISION_IDS) {
    const a = Lab.compareOptions(cases[id], 4000).results.map(r => r.optionId + ':' + r.mean);
    const b = win2.DecisionLab.compareOptions(win2.DecisionLabCases[id], 4000).results.map(r => r.optionId + ':' + r.mean);
    assertEqual(a.join('|'), b.join('|'), id + ' not reproducible');
  }
});

test('createRng is deterministic and sampleTriangular stays in bounds', () => {
  const rngA = Lab.createRng('seed-x');
  const rngB = Lab.createRng('seed-x');
  for (let i = 0; i < 50; i++) assertEqual(rngA(), rngB(), 'rng diverged at draw ' + i);
  const rng = Lab.createRng('tri');
  for (let i = 0; i < 500; i++) {
    const v = Lab.sampleTriangular(rng, 2, 5, 11);
    assert(v >= 2 && v <= 11, 'triangular draw out of bounds: ' + v);
  }
});

test('sensitivity: non-empty for case002 winner; case001 sure-thing fallback works', () => {
  const damComparison = Lab.compareOptions(cases['case002-dam'], 4000);
  const damSwings = Lab.sensitivity(cases['case002-dam'], damComparison.results[0].optionId, 1000);
  assert(damSwings.length > 0, 'case002 winner sensitivity empty');
  assert(damSwings[0].swing >= damSwings[damSwings.length - 1].swing, 'swings not sorted');

  const jhgComparison = Lab.compareOptions(cases['case001-jhg'], 4000);
  const winnerSwings = Lab.sensitivity(cases['case001-jhg'], jhgComparison.results[0].optionId, 1000);
  if (!winnerSwings.length) {
    const fallback = Lab.sensitivity(cases['case001-jhg'], jhgComparison.results[1].optionId, 1000);
    assert(fallback.length > 0, 'sure-thing fallback sensitivity empty');
  }
});

// ---- Governance: EV must not auto-approve ----

test('memo separates economics from constraints and gates (case002)', () => {
  const dam = cases['case002-dam'];
  const comparison = Lab.compareOptions(dam, 4000);
  const swings = Lab.sensitivity(dam, comparison.results[0].optionId, 1000);
  const memo = Lab.generateMemo(dam, comparison, swings, comparison.results[0].optionId);
  for (const heading of [
    'Modeled economic leader', 'Provisional recommendation',
    '## Economic model results (illustrative)',
    '## Non-financial constraints (binding — cannot be optimized away)',
    '## Evidence gates & review cadence',
    'Expected value does not approve an option',
    'Provenance mix'
  ]) assert(memo.includes(heading), 'memo missing: ' + heading);
  for (const option of dam.options) assert(memo.includes(option.name), 'memo missing option ' + option.name);
});

test('a hard-gate-blocked option is never recommended, even at highest EV', () => {
  const rigged = JSON.parse(JSON.stringify(cases['case002-dam']));
  const infra = rigged.options.find(o => o.id === 'infrastructure-first');
  const launch = infra.parameters.find(p => p.key === 'pInfraLaunch');
  const partners = infra.parameters.find(p => p.key === 'partnersY5C');
  launch.value = 100;
  Object.assign(partners, { low: 60, base: 80, high: 100 });
  const comparison = Lab.compareOptions(rigged, 4000);
  assertEqual(comparison.results[0].optionId, 'infrastructure-first', 'rig failed: C should lead on EV');
  const memo = Lab.generateMemo(rigged, comparison, [], comparison.results[0].optionId);
  assert(memo.includes('BLOCKED by hard gate(s) hg-customer-zero-first'), 'memo does not flag the blocked leader');
  const recLine = memo.split('\n').find(l => l.startsWith('**Provisional recommendation'));
  assert(recLine && recLine.includes('B · Manager first, staged control-layer option'), 'blocked option was recommended: ' + recLine);
  const admissible = Lab.admissibleResults(rigged, comparison.results);
  assert(admissible.every(r => r.optionId !== 'infrastructure-first'), 'blocked option counted admissible');
});

test('case001 memo keeps its v1 shape (no governance sections, drafts warning intact)', () => {
  const jhg = cases['case001-jhg'];
  const comparison = Lab.compareOptions(jhg, 4000);
  const memo = Lab.generateMemo(jhg, comparison, [], comparison.results[0].optionId);
  assert(memo.includes('**Recommendation:**'), 'v1 recommendation line missing');
  assert(memo.includes('## The options compared'), 'v1 table heading missing');
  assert(!memo.includes('## Non-financial constraints'), 'v1 memo grew governance sections');
  assert(memo.includes('unreviewed AI draft'), 'v1 drafts warning missing');
});

// ---- Case switching wiring (static checks on the SPA shell) ----

test('lab/index.html wires the registry, picker, and namespaced storage', () => {
  const html = fs.readFileSync(path.join(LAB_DIR, 'index.html'), 'utf8');
  assert(html.includes('cases/case000-starter.js'), 'generic starter script tag missing');
  assert(html.includes('cases/template-partnership-jv.js'), 'partnership/JV template script tag missing');
  assert(html.includes('cases/template-restructuring.js'), 'restructuring template script tag missing');
  assert(html.includes('cases/template-build-buy-partner.js'), 'build/buy/partner template script tag missing');
  assert(html.includes('cases/template-acquire-divest.js'), 'acquire/divest template script tag missing');
  assert(html.includes('cases/template-market-entry.js'), 'market-entry template script tag missing');
  assert(html.includes('cases/template-capital-capacity.js'), 'capital-capacity template script tag missing');
  assert(html.includes('cases/case001-jhg.js'), 'case001 script tag missing');
  assert(html.includes('cases/case002-dam.js'), 'case002 script tag missing');
  assert(html.includes('id="casePicker"'), 'case picker missing');
  assert(html.includes("STORAGE_PREFIX + ':' + id + ':v'"), 'storage key not namespaced by case/version');
  assert(!html.includes("localStorage.setItem(LEGACY_KEY"), 'must not write the legacy un-namespaced key');
});

test('template library routes every strategy module into the workbench', () => {
  const html = fs.readFileSync(path.join(LAB_DIR, 'templates.html'), 'utf8');
  for (const id of TEMPLATE_IDS) {
    assert(html.includes('index.html?case=' + id), 'template library missing ' + id);
  }
  assert(html.includes('Partnership or Joint Venture'), 'partnership/JV card missing');
  assert(html.includes('Restructuring'), 'restructuring card missing');
  assert(html.includes('Build, Buy, Partner, or Wait'), 'capability-sourcing card missing');
});

test('executive portfolio workbench is linked from both app entry points', () => {
  const labHtml = fs.readFileSync(path.join(LAB_DIR, 'index.html'), 'utf8');
  const rootHtml = fs.readFileSync(path.join(LAB_DIR, '..', 'index.html'), 'utf8');
  assert(labHtml.includes('href="portfolio.html"'), 'Lab does not link the portfolio workbench');
  assert(rootHtml.includes("lab/portfolio.html"), 'Root app does not link the portfolio workbench');
  assert(labHtml.includes('href="templates.html"'), 'Lab does not link the template library');
  assert(rootHtml.includes('lab/templates.html'), 'Root app does not link the template library');
});

test('generic product shell preserves Janus as a case study', () => {
  const rootHtml = fs.readFileSync(path.join(LAB_DIR, '..', 'index.html'), 'utf8');
  const janusHtml = fs.readFileSync(path.join(LAB_DIR, '..', 'cases', 'janus-henderson', 'index.html'), 'utf8');
  assert(rootHtml.includes('cases/janus-henderson/index.html'), 'Root sidebar does not link Janus');
  assert(rootHtml.includes('RealOptions Strategy Lab'), 'Root page is not the generic product shell');
  assert(janusHtml.includes('../../index.html'), 'Janus case lacks route back to product');
  assert(janusHtml.includes('../../strategyEngine.js'), 'Janus dependencies were not rebased');
});

// ---- Summary ----

console.log('');
if (failures.length) {
  console.log(passed + ' passed, ' + failures.length + ' FAILED:');
  for (const f of failures) console.log('  - ' + f);
  process.exit(1);
}
console.log('All ' + passed + ' tests passed.');
