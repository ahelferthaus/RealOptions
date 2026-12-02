// Case Study 001 — the Janus Henderson shareholder decision, re-expressed in the
// generic DecisionLab schema. Numbers are frozen at Mar 24, 2026 (see
// docs/case-studies/CASE-STUDY-001-janus-henderson.md); the full-depth original
// analysis remains the full-depth app at cases/janus-henderson/index.html.
window.DecisionLabCases = window.DecisionLabCases || {};
window.DecisionLabCases['case001-jhg'] = {
  id: 'case001-jhg',
  shortName: 'Case 001 — Janus Henderson (JHG)',
  title: 'Accept the Trian/General Catalyst $52 all-cash offer for JHG, or hold?',
  context: 'Victory Capital withdrew its $57.04 stock-heavy bid on Mar 24, 2026; Trian/General Catalyst raised their all-cash offer from $49 to $52 per share, targeting a mid-2026 close. A JHG shareholder can sell into the offer now, hold through the expected close, or hold out betting on a final bump.',
  decider: 'JHG shareholder (personal portfolio)',
  unit: '$/share',
  horizonYears: 0.5,
  discountRate: 0.045,
  asOf: 'Mar 24, 2026 (case frozen)',
  uncertainties: [
    { id: 'deal-close', name: 'Does the $52 deal close?', note: 'Regulatory and vote risk between announcement and mid-2026 target.' },
    { id: 'bump', name: 'Is there a final price bump?', note: 'Victory withdrew, so competitive tension is gone; a bump would come from shareholder pressure alone.' },
    { id: 'standalone', name: 'Standalone JHG value if the deal breaks', note: 'Pre-contest trading level vs. re-rating from the strategic review.' }
  ],
  sources: [
    { title: 'WSJ — Trian/General Catalyst raise offer to $52', url: 'https://www.wsj.com/finance/investing/trian-general-catalyst-raise-value-of-deal-for-janus-henderson-bba9ca13', note: 'Offer level, Victory withdrawal, mid-2026 close target.' },
    { title: 'RealOptions Case Study 001 app', url: 'https://ahelferthaus.github.io/RealOptions/', note: 'Full binomial/Black-Scholes/overlap analysis behind these ranges.' }
  ],
  options: [
    {
      id: 'accept-52',
      name: 'Sell at the offer now',
      optionType: 'commit-now',
      summary: 'Sell in the market at (approximately) the $52 offer level today. Certainty, no deal risk, cash to redeploy.',
      payoffTimeYears: 0,
      parameters: [
        { key: 'offerPrice', label: 'Cash offer per share', kind: 'certain', value: 52, source: 'data', note: 'Trian/GC all-cash consideration per WSJ, Mar 24 2026.' }
      ],
      payoff: { kind: 'fixed', valueParam: 'offerPrice' },
      killCriteria: 'None — irreversible once sold.'
    },
    {
      id: 'hold-to-close',
      name: 'Hold through the expected close',
      optionType: 'defer',
      summary: 'Keep the shares and tender at close. Collects the full $52 if the deal completes; wears standalone value if it breaks.',
      payoffTimeYears: 0.5,
      parameters: [
        { key: 'pDealCloses', label: 'Probability the $52 deal closes', kind: 'probability', value: 85, source: 'ai-draft', note: 'All-cash, board-supported, no financing contingency reported; typical completion odds for such deals.' },
        { key: 'standaloneValue', label: 'Standalone JHG value if deal breaks', kind: 'range', low: 38, base: 45, high: 52, source: 'ai-draft', note: 'Low = pre-contest trading area; high = partial retention of the strategic-review re-rating.' }
      ],
      payoff: {
        kind: 'gated',
        probParam: 'pDealCloses',
        successSpec: { kind: 'fixed', valueParam: 'offerPrice' },
        failureSpec: { kind: 'range', rangeParam: 'standaloneValue' }
      },
      nextGate: 'Proxy filing and regulatory clearances on schedule for a mid-2026 close.',
      killCriteria: 'Sell into the market if deal-break probability visibly rises (spread widens beyond a normal timeline discount).'
    },
    {
      id: 'hold-for-bump',
      name: 'Hold out for a final bump',
      optionType: 'stage',
      summary: 'Vote against / agitate for a sweetened final offer, accepting extra deal risk. With Victory gone, leverage is limited to the shareholder vote.',
      payoffTimeYears: 0.5,
      parameters: [
        { key: 'pBump', label: 'Probability of a final bump', kind: 'probability', value: 20, source: 'ai-draft', note: 'Bidder already moved 49 → 52 after Victory withdrew; further raises are uncommon without a rival bid.' },
        { key: 'bumpPrice', label: 'Offer per share if bumped', kind: 'range', low: 52.5, base: 54, high: 56.5, source: 'ai-draft', note: 'Token sweetener up to near Victory\'s withdrawn $57.04 headline.' }
      ],
      payoff: {
        kind: 'gated',
        probParam: 'pBump',
        successSpec: { kind: 'range', rangeParam: 'bumpPrice' },
        failureSpec: {
          kind: 'gated',
          probParam: 'pDealCloses',
          successSpec: { kind: 'fixed', valueParam: 'offerPrice' },
          failureSpec: { kind: 'range', rangeParam: 'standaloneValue' }
        }
      },
      nextGate: 'Evidence of other large holders pushing for a raise before the vote.',
      killCriteria: 'Tender at $52 if no bump materializes by the proxy vote date.'
    }
  ]
};
