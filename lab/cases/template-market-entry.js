// Reusable module for market-entry and product-launch sequencing.
window.DecisionLabCases = window.DecisionLabCases || {};
window.DecisionLabCases['template-market-entry'] = {
  id: 'template-market-entry', schemaVersion: 1, kind: 'template', category: 'Growth Strategy',
  shortName: 'Market entry / launch', title: 'What is the smallest entry that can prove the growth thesis?',
  context: 'Compare a broad launch, a focused beachhead, a distributor or licensing route, and deliberate deferral. Define the learning objective before funding the next tranche.',
  decider: 'Head of Strategy', unit: '$M', horizonYears: 4, discountRate: 0.13, asOf: '2026-12-02',
  uncertainties: [
    { id: 'demand', name: 'Is there repeatable willingness to pay?', note: 'Use conversion, retention, unit economics, and customer evidence.' },
    { id: 'advantage', name: 'Can the entry create a defensible position?', note: 'Test channel access, differentiation, regulation, and competitive response.' }
  ], sources: [], options: [
    { id: 'launch-broad', name: 'Launch broadly now', optionType: 'commit-now', summary: 'Fund the full initial geography, segment, or product scope to move quickly.', nextGate: 'Approve channel readiness, operating capacity, regulatory plan, and downside budget.', killCriteria: 'Do not launch if leading indicators cannot be observed quickly enough to limit loss.', parameters: [
      { key: 'broadValue', label: 'Broad-launch contribution', kind: 'range', low: -48, base: 24, high: 145, source: 'illustrative', note: 'Net growth contribution after launch, working capital, support, and failure costs.' }
    ], payoff: { kind: 'range', rangeParam: 'broadValue' } },
    { id: 'beachhead', name: 'Enter through a beachhead', optionType: 'stage', summary: 'Concentrate on one customer segment or geography, then expand only on evidence.', nextGate: 'Cohort retention, payback, service quality, and referenceability clear the expansion thresholds.', killCriteria: 'Stop or redesign when the beachhead cannot demonstrate repeatable economics.', parameters: [
      { key: 'beachheadSuccess', label: 'Probability the beachhead earns expansion (%)', kind: 'probability', value: 62, source: 'illustrative', note: 'Replace with comparable launches and live pilot evidence.' },
      { key: 'beachheadScale', label: 'Value if expanded', kind: 'range', low: 4, base: 52, high: 132, source: 'illustrative', note: 'Scaled value net of pilot and later expansion cost.' },
      { key: 'beachheadStop', label: 'Value if stopped', kind: 'range', low: -14, base: -3, high: 8, source: 'illustrative', note: 'Pilot loss offset by customer, regulatory, and operating learning.' }
    ], payoff: { kind: 'gated', probParam: 'beachheadSuccess', successSpec: { kind: 'range', rangeParam: 'beachheadScale' }, failureSpec: { kind: 'range', rangeParam: 'beachheadStop' } } },
    { id: 'channel-entry', name: 'Use a partner or license', optionType: 'stage', summary: 'Trade margin and control for faster access and lower fixed commitment.', nextGate: 'Partner economics, data access, service quality, and renewal rights prove durable.', killCriteria: 'Exit if dependency, channel conflict, or customer ownership destroys the strategic value.', parameters: [
      { key: 'channelValue', label: 'Partner-led entry contribution', kind: 'range', low: -9, base: 25, high: 78, source: 'illustrative', note: 'Net contribution after revenue share and reduced fixed investment.' }
    ], payoff: { kind: 'range', rangeParam: 'channelValue' } },
    { id: 'wait-entry', name: 'Wait for a clearer signal', optionType: 'defer', summary: 'Preserve capital while resolving demand, regulation, or enabling-capability uncertainty.', nextGate: 'Return when a dated external or internal signal resolves the key uncertainty.', killCriteria: 'Close the option if delay erodes differentiation or the market becomes structurally unattractive.', parameters: [
      { key: 'windowOpen', label: 'Probability the entry window remains open (%)', kind: 'probability', value: 68, source: 'illustrative', note: 'Estimate competitive timing and regulatory durability.' },
      { key: 'laterEntry', label: 'Value of informed later entry', kind: 'range', low: 2, base: 32, high: 88, source: 'illustrative', note: 'Later contribution after delay cost but better evidence.' },
      { key: 'windowClosed', label: 'Value if the window closes', kind: 'range', low: -10, base: -2, high: 2, source: 'illustrative', note: 'Avoided spend less foregone opportunity and sunk discovery work.' }
    ], payoff: { kind: 'gated', probParam: 'windowOpen', successSpec: { kind: 'range', rangeParam: 'laterEntry' }, failureSpec: { kind: 'range', rangeParam: 'windowClosed' } } }
  ]
};
