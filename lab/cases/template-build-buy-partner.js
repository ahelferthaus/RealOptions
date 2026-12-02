// Reusable module for capability sourcing decisions.
window.DecisionLabCases = window.DecisionLabCases || {};
window.DecisionLabCases['template-build-buy-partner'] = {
  id: 'template-build-buy-partner',
  schemaVersion: 1,
  kind: 'template',
  category: 'Capability Strategy',
  shortName: 'Build / buy / partner',
  title: 'Should we build, buy, partner, or wait for this capability?',
  context: 'Compare ownership, speed, differentiation, integration risk, and reversibility across the main capability-sourcing paths. Use contribution values net of the capital and operating costs specific to each path.',
  decider: 'Head of Strategy',
  unit: '$M',
  horizonYears: 5,
  discountRate: 0.11,
  asOf: '2026-12-01',
  uncertainties: [
    { id: 'differentiation', name: 'Will ownership create durable differentiation?', note: 'Separate strategic control from features available in the market.' },
    { id: 'integration', name: 'Can the capability integrate into the operating model?', note: 'Assess data, process, talent, control, and adoption dependencies.' }
  ],
  sources: [],
  options: [
    {
      id: 'build', name: 'Build internally', optionType: 'commit-now',
      summary: 'Own the capability and roadmap, accepting a slower path and internal execution risk.',
      nextGate: 'Approve the product owner, build plan, architecture, and adoption commitments.',
      killCriteria: 'Stop or narrow scope if milestone cost, timing, or adoption evidence misses the approved range.',
      parameters: [
        { key: 'buildValue', label: 'Internal-build contribution', kind: 'range', low: -20, base: 18, high: 70, source: 'illustrative', note: 'Differentiation and retained economics less build, maintenance, and adoption cost.' }
      ],
      payoff: { kind: 'range', rangeParam: 'buildValue' }
    },
    {
      id: 'buy', name: 'Buy a capability or company', optionType: 'commit-now',
      summary: 'Acquire speed, talent, technology, or customers while taking integration and valuation risk.',
      nextGate: 'Complete commercial, technical, talent, control, and integration diligence.',
      killCriteria: 'Do not acquire if the required talent, customer, or technology assets cannot be retained and integrated.',
      parameters: [
        { key: 'buyValue', label: 'Acquisition contribution', kind: 'range', low: -35, base: 25, high: 90, source: 'illustrative', note: 'Synergy and time advantage less purchase price, integration, attrition, and downside risk.' }
      ],
      payoff: { kind: 'range', rangeParam: 'buyValue' }
    },
    {
      id: 'partner', name: 'Partner or license', optionType: 'stage',
      summary: 'Access the capability with limited capital and faster learning before considering deeper ownership.',
      nextGate: 'Pilot proves integration, economics, service levels, control requirements, and user adoption.',
      killCriteria: 'Switch provider or exit if the pilot misses agreed technical, commercial, or control thresholds.',
      parameters: [
        { key: 'partnerCapabilitySuccess', label: 'Probability the partner path scales (%)', kind: 'probability', value: 70, source: 'illustrative', note: 'Estimate from provider maturity, integration complexity, and reference evidence.' },
        { key: 'partnerCapabilityValue', label: 'Value if partnership scales', kind: 'range', low: 8, base: 30, high: 58, source: 'illustrative', note: 'Faster benefit less fees, dependency, and limited differentiation.' },
        { key: 'partnerCapabilityExit', label: 'Value if the pilot is stopped', kind: 'range', low: -6, base: -2, high: 2, source: 'illustrative', note: 'Pilot and switching cost net of retained learning.' }
      ],
      payoff: { kind: 'gated', probParam: 'partnerCapabilitySuccess', successSpec: { kind: 'range', rangeParam: 'partnerCapabilityValue' }, failureSpec: { kind: 'range', rangeParam: 'partnerCapabilityExit' } }
    },
    {
      id: 'wait', name: 'Wait and preserve flexibility', optionType: 'defer',
      summary: 'Delay commitment while the market, technology, or internal requirements become clearer.',
      nextGate: 'Re-decide when the market reaches the agreed maturity, price, or capability threshold.',
      killCriteria: 'Act sooner if delay begins to damage customer outcomes, cost position, or strategic control.',
      parameters: [
        { key: 'waitValue', label: 'Defer-path contribution', kind: 'range', low: -12, base: 7, high: 30, source: 'illustrative', note: 'Avoided mistakes and lower future cost less delay and competitive disadvantage.' }
      ],
      payoff: { kind: 'range', rangeParam: 'waitValue' }
    }
  ]
};
