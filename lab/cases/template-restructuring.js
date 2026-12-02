// Reusable module for organizational and operating-model restructuring.
window.DecisionLabCases = window.DecisionLabCases || {};
window.DecisionLabCases['template-restructuring'] = {
  id: 'template-restructuring',
  schemaVersion: 1,
  kind: 'template',
  category: 'Organization',
  shortName: 'Restructuring / operating model',
  title: 'How far and how fast should we restructure?',
  context: 'Compare a full immediate restructuring, a phased evidence-led program, a targeted operating-model redesign, and deferral. Keep legal, employee, customer, and service-continuity requirements outside the modeled economics as binding constraints.',
  decider: 'Executive leadership team',
  unit: '$M',
  horizonYears: 3,
  discountRate: 0.10,
  asOf: '2026-12-01',
  uncertainties: [
    { id: 'benefit-delivery', name: 'Will the new structure produce durable benefits?', note: 'Track realized run-rate benefits, decision speed, and accountability.' },
    { id: 'disruption', name: 'How much customer, employee, and operating disruption will occur?', note: 'Define leading indicators before implementation.' }
  ],
  sources: [],
  options: [
    {
      id: 'full-restructure', name: 'Implement the full restructuring now', optionType: 'commit-now',
      summary: 'Move directly to the target organization and cost base in one coordinated program.',
      nextGate: 'Approve the target operating model, implementation plan, consultation requirements, and continuity controls.',
      killCriteria: 'Do not launch until accountable owners and customer/service safeguards are in place.',
      parameters: [
        { key: 'fullRestructureValue', label: 'Full restructuring contribution', kind: 'range', low: -25, base: 22, high: 70, source: 'illustrative', note: 'Present value of benefits less implementation cost, disruption, attrition, and execution risk.' }
      ],
      payoff: { kind: 'range', rangeParam: 'fullRestructureValue' }
    },
    {
      id: 'phased-restructure', name: 'Phase the restructuring', optionType: 'stage',
      summary: 'Pilot the operating model in a bounded area, then scale only when benefits and continuity are demonstrated.',
      nextGate: 'Pilot meets benefit, service, talent-retention, and control thresholds before the next wave.',
      killCriteria: 'Stop or redesign if the pilot creates material customer, control, or capability deterioration.',
      parameters: [
        { key: 'phaseGateProbability', label: 'Probability the first phase earns scale (%)', kind: 'probability', value: 65, source: 'illustrative', note: 'Estimate from leadership readiness, prior change delivery, and pilot design.' },
        { key: 'phasedSuccessValue', label: 'Value if the phased model scales', kind: 'range', low: 10, base: 35, high: 72, source: 'illustrative', note: 'Benefits after a slower but better-informed implementation.' },
        { key: 'phasedStopValue', label: 'Value if stopped after the first phase', kind: 'range', low: -10, base: -3, high: 4, source: 'illustrative', note: 'Initial cost and disruption net of learning and localized benefits.' }
      ],
      payoff: { kind: 'gated', probParam: 'phaseGateProbability', successSpec: { kind: 'range', rangeParam: 'phasedSuccessValue' }, failureSpec: { kind: 'range', rangeParam: 'phasedStopValue' } }
    },
    {
      id: 'targeted-redesign', name: 'Make a targeted operating-model change', optionType: 'switch',
      summary: 'Change selected accountabilities, spans, processes, or shared services without a full structural reset.',
      nextGate: 'Confirm the targeted changes address the root constraint rather than its symptoms.',
      killCriteria: 'Escalate to a broader redesign if the targeted intervention cannot move the agreed outcome metrics.',
      parameters: [
        { key: 'targetedChangeValue', label: 'Targeted redesign contribution', kind: 'range', low: -5, base: 14, high: 34, source: 'illustrative', note: 'Lower disruption and benefit potential than a full restructuring.' }
      ],
      payoff: { kind: 'range', rangeParam: 'targetedChangeValue' }
    },
    {
      id: 'defer-restructure', name: 'Defer and diagnose further', optionType: 'defer',
      summary: 'Use a short diagnostic period before committing, while accepting continued run-rate leakage.',
      nextGate: 'Return with validated root causes, baseline metrics, and an implementation-ready choice.',
      killCriteria: 'End the diagnostic when evidence is sufficient or delay costs exceed the value of more learning.',
      parameters: [
        { key: 'diagnosticValue', label: 'Value of defer-and-diagnose path', kind: 'range', low: -12, base: 5, high: 24, source: 'illustrative', note: 'Better design and avoided errors less leakage, fatigue, and delay cost.' }
      ],
      payoff: { kind: 'range', rangeParam: 'diagnosticValue' }
    }
  ]
};
