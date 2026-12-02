// Reusable module for factories, platforms, infrastructure, and capacity commitments.
window.DecisionLabCases = window.DecisionLabCases || {};
window.DecisionLabCases['template-capital-capacity'] = {
  id: 'template-capital-capacity', schemaVersion: 1, kind: 'template', category: 'Capital Allocation',
  shortName: 'Capacity / infrastructure', title: 'How should we stage an irreversible capacity commitment?',
  context: 'Compare full buildout, modular expansion, contracted or outsourced capacity, and waiting. Model only incremental economics in one declared unit and make permit, supply, and demand gates explicit.',
  decider: 'Head of Strategy', unit: '$M', horizonYears: 8, discountRate: 0.1, asOf: '2026-12-02',
  uncertainties: [
    { id: 'utilization', name: 'Will demand arrive at the required utilization?', note: 'Use signed demand, conversion, throughput, and churn evidence.' },
    { id: 'delivery', name: 'Can capacity be delivered on time and on budget?', note: 'Test permits, interconnection, suppliers, labor, and ramp yield.' }
  ], sources: [], options: [
    { id: 'full-build', name: 'Build full capacity now', optionType: 'commit-now', summary: 'Commit the full program to capture scale and timing advantages.', nextGate: 'Approve demand case, funding, permits, supply plan, contingency, and accountable operator.', killCriteria: 'Do not proceed if downside liquidity or minimum utilization breaches the risk boundary.', parameters: [
      { key: 'fullBuildValue', label: 'Full-build contribution', kind: 'range', low: -120, base: 48, high: 240, source: 'illustrative', note: 'Incremental operating value less capex, ramp, delay, and stranded-capacity cost.' }
    ], payoff: { kind: 'range', rangeParam: 'fullBuildValue' } },
    { id: 'modular-build', name: 'Build in modular tranches', optionType: 'stage', summary: 'Fund enabling work and the first module, then expand against observed utilization.', nextGate: 'The first module reaches utilization, cost, quality, and delivery thresholds.', killCriteria: 'Stop expansion if utilization or delivered unit cost misses the threshold by the review date.', parameters: [
      { key: 'moduleSuccess', label: 'Probability the first module earns expansion (%)', kind: 'probability', value: 64, source: 'illustrative', note: 'Use contracted load, pilot yield, and delivery evidence.' },
      { key: 'moduleScale', label: 'Value if modules expand', kind: 'range', low: 8, base: 82, high: 205, source: 'illustrative', note: 'Scaled value net of modularity premium and phased capex.' },
      { key: 'moduleStop', label: 'Value if expansion stops', kind: 'range', low: -38, base: -10, high: 14, source: 'illustrative', note: 'First-module economics, resale/reuse, learning, and exit cost.' }
    ], payoff: { kind: 'gated', probParam: 'moduleSuccess', successSpec: { kind: 'range', rangeParam: 'moduleScale' }, failureSpec: { kind: 'range', rangeParam: 'moduleStop' } } },
    { id: 'contract-capacity', name: 'Contract or outsource capacity', optionType: 'stage', summary: 'Secure flexible external capacity while preserving a later ownership decision.', nextGate: 'Service, price, control, data, and renewal terms remain acceptable at real volume.', killCriteria: 'Exit if supplier concentration or unit economics exceed the ownership alternative.', parameters: [
      { key: 'contractValue', label: 'Contracted-capacity contribution', kind: 'range', low: -15, base: 36, high: 112, source: 'illustrative', note: 'Net value after supplier margin, flexibility benefit, and dependency risk.' }
    ], payoff: { kind: 'range', rangeParam: 'contractValue' } },
    { id: 'wait-capacity', name: 'Defer the commitment', optionType: 'defer', summary: 'Preserve capital while demand, technology, or delivery constraints resolve.', nextGate: 'Return at a dated demand, permit, interconnection, or technology milestone.', killCriteria: 'Commit or close when waiting begins to impair customers or forfeits the delivery slot.', parameters: [
      { key: 'slotAvailable', label: 'Probability capacity remains available later (%)', kind: 'probability', value: 60, source: 'illustrative', note: 'Estimate slot scarcity, inflation, and competitor commitments.' },
      { key: 'laterBuild', label: 'Value of better-informed later capacity', kind: 'range', low: 5, base: 58, high: 150, source: 'illustrative', note: 'Later contribution after delay and escalation, with improved demand evidence.' },
      { key: 'lostSlot', label: 'Value if the delivery window closes', kind: 'range', low: -44, base: -12, high: 0, source: 'illustrative', note: 'Lost growth, interim workarounds, and avoided capital.' }
    ], payoff: { kind: 'gated', probParam: 'slotAvailable', successSpec: { kind: 'range', rangeParam: 'laterBuild' }, failureSpec: { kind: 'range', rangeParam: 'lostSlot' } } }
  ]
};
