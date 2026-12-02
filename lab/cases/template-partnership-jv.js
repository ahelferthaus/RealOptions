// Reusable module for alliance structure decisions.
window.DecisionLabCases = window.DecisionLabCases || {};
window.DecisionLabCases['template-partnership-jv'] = {
  id: 'template-partnership-jv',
  schemaVersion: 1,
  kind: 'template',
  category: 'Partnerships & JVs',
  shortName: 'Partnership / joint venture',
  title: 'What partnership structure best preserves strategic upside?',
  context: 'Compare a staged commercial partnership, an equity joint venture, proceeding independently, and waiting for a better counterparty. Replace the illustrative ranges with deal-specific economics and governance evidence.',
  decider: 'Head of Strategy',
  unit: '$M',
  horizonYears: 5,
  discountRate: 0.11,
  asOf: '2026-12-01',
  uncertainties: [
    { id: 'partner-fit', name: 'Will strategic and operating incentives remain aligned?', note: 'Use observable governance, pipeline, and delivery evidence.' },
    { id: 'market-access', name: 'Will the partner create access that cannot be built efficiently alone?', note: 'Separate incremental access from demand that would arrive anyway.' }
  ],
  sources: [],
  options: [
    {
      id: 'commercial-partnership', name: 'Stage a commercial partnership', optionType: 'stage',
      summary: 'Run a limited, non-equity commercial pilot before expanding scope or committing exclusivity.',
      nextGate: 'Pilot delivers agreed revenue, customer, and operating evidence without unresolved channel conflict.',
      killCriteria: 'Exit or narrow the relationship if economics, data rights, service levels, or incentives fail the pilot.',
      parameters: [
        { key: 'partnerPilotSuccess', label: 'Probability the partnership earns expansion (%)', kind: 'probability', value: 60, source: 'illustrative', note: 'Replace with partner diligence and pilot-conversion evidence.' },
        { key: 'partnerSuccessValue', label: 'Value if partnership scales', kind: 'range', low: 8, base: 28, high: 65, source: 'illustrative', note: 'Incremental contribution after revenue share and delivery cost.' },
        { key: 'partnerExitValue', label: 'Value if partnership stops after pilot', kind: 'range', low: -4, base: -1.5, high: 2, source: 'illustrative', note: 'Pilot cost, retained learning, and any reusable customer or product assets.' }
      ],
      payoff: { kind: 'gated', probParam: 'partnerPilotSuccess', successSpec: { kind: 'range', rangeParam: 'partnerSuccessValue' }, failureSpec: { kind: 'range', rangeParam: 'partnerExitValue' } }
    },
    {
      id: 'equity-jv', name: 'Form an equity joint venture', optionType: 'commit-now',
      summary: 'Share ownership and governance to pursue a larger opportunity that neither party can efficiently capture alone.',
      nextGate: 'Approve reserved matters, funding obligations, IP/data ownership, deadlock resolution, and exit mechanics.',
      killCriteria: 'Do not form the JV if control rights and future funding obligations remain ambiguous.',
      parameters: [
        { key: 'jvValue', label: 'Risk-adjusted JV contribution', kind: 'range', low: -18, base: 24, high: 92, source: 'illustrative', note: 'Net enterprise contribution after setup, governance friction, shared economics, and downside exposure.' }
      ],
      payoff: { kind: 'range', rangeParam: 'jvValue' }
    },
    {
      id: 'go-alone', name: 'Proceed independently', optionType: 'commit-now',
      summary: 'Build the capability and market access without sharing control or economics.',
      nextGate: 'Validate the independent route-to-market, capability plan, and accountable investment owner.',
      killCriteria: 'Stop if customer access or capability cost moves outside the approved range.',
      parameters: [
        { key: 'goAloneValue', label: 'Independent strategy contribution', kind: 'range', low: -14, base: 16, high: 52, source: 'illustrative', note: 'Net value after slower access, full retained economics, and internal build cost.' }
      ],
      payoff: { kind: 'range', rangeParam: 'goAloneValue' }
    },
    {
      id: 'defer-partner', name: 'Defer and keep searching', optionType: 'defer',
      summary: 'Preserve flexibility while testing counterparties and clarifying the market, accepting delay risk.',
      nextGate: 'Return with a qualified partner shortlist or decisive evidence that an independent path is better.',
      killCriteria: 'Close the search if the market window, economics, or strategic relevance deteriorates.',
      parameters: [
        { key: 'partnerWindowOpen', label: 'Probability the opportunity remains open (%)', kind: 'probability', value: 65, source: 'illustrative', note: 'Estimate counterparty availability and competitive timing.' },
        { key: 'laterPartnerValue', label: 'Value with a better-informed later partner', kind: 'range', low: 3, base: 20, high: 48, source: 'illustrative', note: 'Later contribution after improved diligence, less delay cost.' },
        { key: 'closedPartnerValue', label: 'Value if the window closes', kind: 'range', low: -6, base: -1, high: 1, source: 'illustrative', note: 'Learning retained less lost market position and search cost.' }
      ],
      payoff: { kind: 'gated', probParam: 'partnerWindowOpen', successSpec: { kind: 'range', rangeParam: 'laterPartnerValue' }, failureSpec: { kind: 'range', rangeParam: 'closedPartnerValue' } }
    }
  ]
};
