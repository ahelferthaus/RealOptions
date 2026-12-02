// Generic starter — a reusable staged-investment analysis that can be edited
// directly in the Strategy Lab without inheriting a company-specific thesis.
window.DecisionLabCases = window.DecisionLabCases || {};
window.DecisionLabCases['case000-starter'] = {
  id: 'case000-starter',
  schemaVersion: 1,
  kind: 'template',
  category: 'General',
  shortName: 'New analysis — staged investment',
  title: 'Should we commit now, stage the investment, or wait?',
  context: 'Replace this text with the strategic decision, the uncertainty that matters, and why a decision is required now. Edit the assumptions below to reflect your economics and evidence.',
  decider: 'Head of Strategy',
  unit: '$M',
  horizonYears: 3,
  discountRate: 0.10,
  asOf: '2026-12-01',
  uncertainties: [
    { id: 'demand', name: 'Will demand validate?', note: 'Define the observable evidence that would resolve demand uncertainty.' },
    { id: 'execution', name: 'Can the organization deliver?', note: 'Define the capability or operating proof needed before scaling.' }
  ],
  sources: [],
  options: [
    {
      id: 'commit-now', name: 'Commit now', optionType: 'commit-now',
      summary: 'Make the full commitment before additional evidence arrives.',
      nextGate: 'Confirm the commitment case and accountable owner.',
      killCriteria: 'Revisit if the base economics or delivery route deteriorates materially.',
      parameters: [
        { key: 'commitValue', label: 'Commit-now enterprise contribution', kind: 'range', low: -8, base: 12, high: 35, source: 'illustrative', note: 'Replace with the risk-adjusted value range of committing now.' }
      ],
      payoff: { kind: 'range', rangeParam: 'commitValue' }
    },
    {
      id: 'stage-learn', name: 'Stage and learn', optionType: 'stage',
      summary: 'Buy evidence with a limited first tranche, then scale only if the gate opens.',
      nextGate: 'Define a measurable proof point and the date it must be met.',
      killCriteria: 'Stop after the first tranche if the proof point fails.',
      parameters: [
        { key: 'stageSuccessProbability', label: 'Probability the evidence gate opens (%)', kind: 'probability', value: 55, source: 'illustrative', note: 'Replace with an evidence-backed probability of meeting the next gate.' },
        { key: 'stageSuccessValue', label: 'Value if the gate opens', kind: 'range', low: 10, base: 28, high: 60, source: 'illustrative', note: 'Value after the organization learns and chooses to scale.' },
        { key: 'stageFailureValue', label: 'Value if stopped after learning', kind: 'range', low: -5, base: -2, high: 1, source: 'illustrative', note: 'Net loss after limiting commitment and retaining useful learning.' }
      ],
      payoff: { kind: 'gated', probParam: 'stageSuccessProbability', successSpec: { kind: 'range', rangeParam: 'stageSuccessValue' }, failureSpec: { kind: 'range', rangeParam: 'stageFailureValue' } }
    },
    {
      id: 'defer', name: 'Defer and preserve the option', optionType: 'defer',
      summary: 'Wait for external information while preserving a later right to act.',
      nextGate: 'Set the event or review date that forces a new decision.',
      killCriteria: 'Close the option if the market window or strategic fit disappears.',
      parameters: [
        { key: 'windowProbability', label: 'Probability the opportunity remains open (%)', kind: 'probability', value: 65, source: 'illustrative', note: 'Estimate the chance that waiting preserves a credible entry route.' },
        { key: 'deferOpenValue', label: 'Value if the window stays open', kind: 'range', low: 4, base: 18, high: 42, source: 'illustrative', note: 'Value of a better-informed later commitment.' },
        { key: 'deferClosedValue', label: 'Value if the window closes', kind: 'range', low: -3, base: 0, high: 2, source: 'illustrative', note: 'Residual learning less the opportunity cost of waiting.' }
      ],
      payoff: { kind: 'gated', probParam: 'windowProbability', successSpec: { kind: 'range', rangeParam: 'deferOpenValue' }, failureSpec: { kind: 'range', rangeParam: 'deferClosedValue' } }
    }
  ]
};
