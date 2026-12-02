// Reusable module for acquisition, minority investment, and divestiture decisions.
window.DecisionLabCases = window.DecisionLabCases || {};
window.DecisionLabCases['template-acquire-divest'] = {
  id: 'template-acquire-divest', schemaVersion: 1, kind: 'template', category: 'Portfolio Strategy',
  shortName: 'Acquire / invest / divest',
  title: 'How much ownership should we commit before the thesis is proven?',
  context: 'Compare a full acquisition, a staged minority investment with expansion rights, a commercial relationship, and no transaction. Replace every illustrative range with diligence-backed standalone value, synergy, integration, and exit assumptions.',
  decider: 'Head of Strategy', unit: '$M', horizonYears: 5, discountRate: 0.12, asOf: '2026-12-02',
  uncertainties: [
    { id: 'thesis', name: 'Will the strategic thesis survive diligence and ownership?', note: 'Separate market evidence from deal-team conviction.' },
    { id: 'integration', name: 'Can value be captured without destroying the asset?', note: 'Test retention, customer, technology, culture, and control risks.' }
  ],
  sources: [],
  options: [
    { id: 'acquire-now', name: 'Acquire control now', optionType: 'commit-now', summary: 'Commit full capital and control to capture the entire upside and integration agenda.', nextGate: 'Board approves valuation, financing, integration thesis, retention plan, and walk-away terms.', killCriteria: 'Walk away if diligence breaks the standalone thesis, returns, control, or integration boundary.', parameters: [
      { key: 'acquireValue', label: 'Net acquisition contribution', kind: 'range', low: -80, base: 35, high: 180, source: 'illustrative', note: 'Standalone value plus realizable synergies less premium, integration, leakage, and downside.' }
    ], payoff: { kind: 'range', rangeParam: 'acquireValue' } },
    { id: 'minority-option', name: 'Take a staged minority position', optionType: 'stage', summary: 'Buy information and influence now while preserving a negotiated path to control.', nextGate: 'Operating milestones and diligence support exercising the expansion or call right.', killCriteria: 'Do not expand if governance, information rights, performance, or future pricing are inadequate.', parameters: [
      { key: 'minoritySuccess', label: 'Probability the control thesis is confirmed (%)', kind: 'probability', value: 58, source: 'illustrative', note: 'Use milestone, market, and management evidence.' },
      { key: 'minorityUpside', label: 'Value if ownership expands', kind: 'range', low: 5, base: 68, high: 155, source: 'illustrative', note: 'Net value after staged purchase prices and delayed capture.' },
      { key: 'minorityExit', label: 'Value if the position is sold or held', kind: 'range', low: -22, base: 2, high: 24, source: 'illustrative', note: 'Exit proceeds, distributions, learning, and stranded-cost risk.' }
    ], payoff: { kind: 'gated', probParam: 'minoritySuccess', successSpec: { kind: 'range', rangeParam: 'minorityUpside' }, failureSpec: { kind: 'range', rangeParam: 'minorityExit' } } },
    { id: 'commercial-first', name: 'Partner before transacting', optionType: 'stage', summary: 'Test customer, product, and operating fit through a bounded commercial relationship.', nextGate: 'The partnership produces incremental economics and evidence a transaction would add further value.', killCriteria: 'Stop if the relationship creates channel conflict, dependency, or no incremental demand.', parameters: [
      { key: 'commercialValue', label: 'Commercial-first contribution', kind: 'range', low: -8, base: 18, high: 72, source: 'illustrative', note: 'Partnership economics plus learning and preserved transaction optionality.' }
    ], payoff: { kind: 'range', rangeParam: 'commercialValue' } },
    { id: 'no-deal', name: 'Decline or divest', optionType: 'defer', summary: 'Preserve capital, or sell a non-core asset, when ownership is not the best strategic use.', nextGate: 'Revisit only if price, evidence, or strategic fit changes materially.', killCriteria: 'Close the thesis when the opportunity cost of continued attention exceeds its option value.', parameters: [
      { key: 'noDealValue', label: 'Capital-preservation or divestiture value', kind: 'range', low: -12, base: 10, high: 55, source: 'illustrative', note: 'Sale proceeds or avoided loss, redeployment value, separation cost, and foregone upside.' }
    ], payoff: { kind: 'range', rangeParam: 'noDealValue' } }
  ]
};
