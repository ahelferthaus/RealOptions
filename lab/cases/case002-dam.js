// Case Study 002 — DAM: manager-first vs infrastructure-first.
// Schema v2: hard gates, evidence gates, and per-option strategic fit /
// reversibility are first-class; expected value alone never approves an option.
//
// PROVENANCE WARNING: every numeric business input below is source:'illustrative'
// — a placeholder grounded in the DAM strategy thesis (operational subledger /
// control plane, Customer Zero first), NOT a sourced fact, CEO-confirmed
// estimate, or externally validated value. Editing a value in the Lab marks it
// 'ceo-estimate'; external validation (counsel, compliance, administrator,
// provider, market data) is required before any number is treated as real.
window.DecisionLabCases = window.DecisionLabCases || {};
window.DecisionLabCases['case002-dam'] = {
  id: 'case002-dam',
  schemaVersion: 2,
  shortName: 'Case 002 — DAM: manager vs infrastructure',
  title: 'DAM: lead as a digital-asset manager (Customer Zero) or as an infrastructure provider?',
  context: 'DAM has an approved boundary: build an operational subledger / control plane for digital-asset fund operations — not a general ledger, and with no live capital or economic operations before counsel, compliance, administrator, provider, and security validation. The strategic question is sequencing: prove the model as an asset manager first (with or without a staged option on reusable infrastructure), lead with infrastructure for third parties, or defer and learn. Payoffs are illustrative risk-adjusted enterprise contribution over 5 years, in $M.',
  decider: 'DAM CEO',
  unit: '$M',
  horizonYears: 5,
  discountRate: 0.12,
  asOf: '2026-08-08 (all business inputs illustrative — pending CEO and external validation)',
  uncertainties: [
    { id: 'launch-approval', name: 'Does validation clear a fund launch?', note: 'Counsel/compliance/administrator/provider/security sign-off plus seed capital.' },
    { id: 'manager-scale', name: 'How big does the manager get?', note: 'Year-5 AUM and the enterprise value the market assigns per $B.' },
    { id: 'platform-demand', name: 'Is there real external demand for the control layer?', note: 'Design partners signing, not verbal interest; conversion to paying clients.' },
    { id: 'timing-window', name: 'Does the opportunity window stay open?', note: 'Competitor launches, provider exclusivity, regulatory shifts over the next 12-24 months.' },
    { id: 'execution-capacity', name: 'Can a small team carry two products?', note: 'Distraction and delay costs of generalizing the control layer while launching a fund.' }
  ],
  sources: [
    { title: 'DAM strategy thesis (internal, not in repo)', url: 'internal', note: 'Approved boundary: operational subledger / control plane, not a GL; Customer Zero before commercialization. Source of the qualitative structure only — no quantitative inputs are externally validated.' }
  ],
  hardGates: [
    {
      id: 'hg-validation-first',
      statement: 'No live capital or economic operations — no NAV, subscriptions, cash movement, ownership records, provider go-live, or token execution — before counsel, compliance, administrator, provider, and security validation is complete.',
      rationale: 'Regulatory and fiduciary exposure cannot be traded against expected value.'
    },
    {
      id: 'hg-customer-zero-first',
      statement: 'No infrastructure commercialization until Customer Zero demonstrates repeatable operations and at least 2 credible external design partners validate demand.',
      rationale: 'Never sell a platform that has not run in production; demand evidence must precede platform capital.'
    },
    {
      id: 'hg-subledger-scope',
      statement: 'The control layer remains an operational subledger / control plane — not a general ledger, and not a replacement for administrator, transfer agent, or custodian records.',
      rationale: 'CEO-approved scope boundary; expanding it requires a new decision, not parameter tuning.'
    }
  ],
  evidenceGates: [
    { id: 'eg-validation-package', statement: 'Counsel, compliance, administrator, provider, and security sign-off package assembled and accepted', dueBy: '2026-12-31', cadence: 'monthly check-in until closed' },
    { id: 'eg-customer-zero-ops', statement: 'Customer Zero repeatable operations proven: 2 consecutive clean quarters (reconciliations, NAV-support workflow, incidents within tolerance)', dueBy: '2027-09-30', cadence: 'quarterly review' },
    { id: 'eg-design-partners', statement: 'At least 2 credible external design partners with signed pilot/design-partner agreements (not verbal interest)', dueBy: '2027-12-31', cadence: 'quarterly review' },
    { id: 'eg-kill-review', statement: 'Standing kill/pivot review of this decision against each option\'s kill criteria', dueBy: 'first review 2026-11-30', cadence: 'quarterly thereafter' }
  ],
  options: [
    {
      id: 'customer-zero-only',
      name: 'A · Customer Zero: asset manager only',
      optionType: 'commit-now',
      summary: 'Launch and run the digital-asset manager as the sole product. The control layer is built only as far as DAM itself needs it; no platform ambition.',
      strategicFit: 'Proves DAM can run digital-asset fund operations end-to-end and builds credibility, but deliberately captures none of the reusable-infrastructure upside.',
      reversibility: 'Moderate — winding down a small fund is orderly but reputationally visible; most build spend is unrecoverable.',
      hardGateConflicts: [],
      parameters: [
        { key: 'capexA', label: 'A: 5-yr capital + headcount ($M)', kind: 'range', low: 6, base: 9, high: 13, source: 'illustrative', note: 'Build, operations, legal, and running cost of a lean manager over 5 years. Placeholder pending CEO budget.' },
        { key: 'pLaunchA', label: 'A: probability the fund launches (%)', kind: 'probability', value: 65, source: 'illustrative', note: 'Validation package clears (hg-validation-first) and seed capital is secured. Placeholder pending counsel/provider read.' },
        { key: 'aumY5', label: 'Manager: year-5 AUM ($B)', kind: 'range', low: 0.15, base: 0.4, high: 0.9, source: 'illustrative', note: 'Shared manager-economics driver (used by A and B). Placeholder pending distribution plan.' },
        { key: 'evPerB', label: 'Manager: enterprise contribution per $B AUM ($M)', kind: 'range', low: 20, base: 40, high: 70, source: 'illustrative', note: 'Capitalized net revenue margin per $B AUM; shared by A and B. Placeholder pending fee/margin validation.' },
        { key: 'salvageA', label: 'A: salvage if no launch ($M)', kind: 'range', low: 0, base: 1, high: 2, source: 'illustrative', note: 'Team, in-progress licenses, and learning retained after a no-go.' },
        { key: 'abortSpendA', label: 'A: spend before a no-go ($M)', kind: 'range', low: 2, base: 3.5, high: 5, source: 'illustrative', note: 'Cost sunk before the validation gate forces a stop.' }
      ],
      payoff: {
        kind: 'gated', probParam: 'pLaunchA',
        successSpec: { kind: 'sum', terms: [
          { spec: { kind: 'product', specs: [ { kind: 'range', rangeParam: 'aumY5' }, { kind: 'range', rangeParam: 'evPerB' } ] } },
          { spec: { kind: 'range', rangeParam: 'capexA' }, weight: -1 }
        ] },
        failureSpec: { kind: 'sum', terms: [
          { spec: { kind: 'range', rangeParam: 'salvageA' } },
          { spec: { kind: 'range', rangeParam: 'abortSpendA' }, weight: -1 }
        ] }
      },
      nextGate: 'eg-validation-package before any live capital (hg-validation-first).',
      killCriteria: 'Stop if no validated launch path by 2027-06-30, or seed capital not secured within 2 quarters of validation.'
    },
    {
      id: 'manager-first-staged',
      name: 'B · Manager first, staged control-layer option',
      optionType: 'stage',
      summary: 'Launch the manager as Customer Zero while building the control layer generically. Commercialization is a staged option that only opens if Customer Zero proves repeatable operations and ≥2 external design partners sign.',
      strategicFit: 'Matches the approved boundary: manager credibility first, with a real option on reusable infrastructure whose capital is deferred until the demand gate opens.',
      reversibility: 'High before the commercialization gate — the platform tranche is an option, not a commitment; manager wind-down as in A.',
      hardGateConflicts: [],
      parameters: [
        { key: 'capexB', label: 'B: 5-yr capital + headcount ($M)', kind: 'range', low: 8, base: 12, high: 17, source: 'illustrative', note: 'A\'s cost plus building the subledger/control plane generically (reusable design, cleaner interfaces).' },
        { key: 'pLaunchB', label: 'B: probability the fund launches (%)', kind: 'probability', value: 60, source: 'illustrative', note: 'Slightly below A: added scope and complexity raise execution risk at launch.' },
        { key: 'delayDragB', label: 'B: cost of 2-6 month delay vs A ($M)', kind: 'range', low: 0, base: 1.5, high: 3, source: 'illustrative', note: 'Extended burn and lost early revenue from generalizing the control layer.' },
        { key: 'pPlatformGate', label: 'B: probability the commercialization gate opens (%)', kind: 'probability', value: 35, source: 'illustrative', note: 'P(Customer Zero repeatable AND ≥2 signed design partners) per hg-customer-zero-first. Placeholder pending pipeline evidence.' },
        { key: 'partnersY5', label: 'B: external clients on the control layer by Y5', kind: 'range', low: 2, base: 5, high: 9, source: 'illustrative', note: 'If commercialized: design partners converting plus follow-on clients.' },
        { key: 'evPerPartner', label: 'Platform: enterprise contribution per client ($M)', kind: 'range', low: 2, base: 4, high: 7, source: 'illustrative', note: 'Capitalized ACV × margin per platform client; shared by B and C. Placeholder pending design-partner pricing.' },
        { key: 'commercializationCost', label: 'B: commercialization cost ($M)', kind: 'range', low: 3, base: 5, high: 8, source: 'illustrative', note: 'Sales, support, compliance, and multi-tenant hardening — spent only if the gate opens.' },
        { key: 'residualControlLayer', label: 'B: internal reuse value if gate never opens ($M)', kind: 'range', low: 0, base: 0.5, high: 1.5, source: 'illustrative', note: 'The generic control layer still serves DAM internally.' },
        { key: 'salvageB', label: 'B: salvage if no launch ($M)', kind: 'range', low: 0, base: 1.5, high: 3, source: 'illustrative', note: 'Control-layer IP is worth somewhat more than A\'s salvage.' },
        { key: 'abortSpendB', label: 'B: spend before a no-go ($M)', kind: 'range', low: 2.5, base: 4, high: 6, source: 'illustrative', note: 'Slightly above A for the added build scope.' }
      ],
      payoff: {
        kind: 'gated', probParam: 'pLaunchB',
        successSpec: { kind: 'sum', terms: [
          { spec: { kind: 'product', specs: [ { kind: 'range', rangeParam: 'aumY5' }, { kind: 'range', rangeParam: 'evPerB' } ] } },
          { spec: { kind: 'range', rangeParam: 'capexB' }, weight: -1 },
          { spec: { kind: 'range', rangeParam: 'delayDragB' }, weight: -1 },
          { spec: { kind: 'gated', probParam: 'pPlatformGate',
              successSpec: { kind: 'sum', terms: [
                { spec: { kind: 'product', specs: [ { kind: 'range', rangeParam: 'partnersY5' }, { kind: 'range', rangeParam: 'evPerPartner' } ] } },
                { spec: { kind: 'range', rangeParam: 'commercializationCost' }, weight: -1 }
              ] },
              failureSpec: { kind: 'range', rangeParam: 'residualControlLayer' } } }
        ] },
        failureSpec: { kind: 'sum', terms: [
          { spec: { kind: 'range', rangeParam: 'salvageB' } },
          { spec: { kind: 'range', rangeParam: 'abortSpendB' }, weight: -1 }
        ] }
      },
      nextGate: 'eg-validation-package first; then eg-customer-zero-ops AND eg-design-partners before any commercialization spend (hg-customer-zero-first).',
      killCriteria: 'Kill the platform track if <2 signed design partners by 2027-12-31 or Customer Zero operations not repeatable by 2027-09-30 — fall back to Option A economics. Kill everything on A\'s terms.'
    },
    {
      id: 'infrastructure-first',
      name: 'C · Infrastructure first',
      optionType: 'commit-now',
      summary: 'Build and sell the control layer to third parties from day one; DAM\'s own fund is secondary or skipped. As scoped, this commercializes infrastructure before Customer Zero proof exists.',
      strategicFit: 'Largest platform upside if demand is real, but it means selling software DAM has never run in production — misaligned with the manager-credibility thesis.',
      reversibility: 'Low — platform build, external client commitments, and brand positioning are hard to unwind.',
      hardGateConflicts: ['hg-customer-zero-first'],
      parameters: [
        { key: 'capexC', label: 'C: 5-yr platform build + GTM ($M)', kind: 'range', low: 12, base: 18, high: 26, source: 'illustrative', note: 'Multi-tenant platform, sales, and support built before an internal anchor exists.' },
        { key: 'pInfraLaunch', label: 'C: probability of commercial launch (%)', kind: 'probability', value: 40, source: 'illustrative', note: 'Reaching paying external clients with required validations but without Customer Zero proof — the credibility gap lowers this.' },
        { key: 'partnersY5C', label: 'C: external clients by Y5', kind: 'range', low: 3, base: 7, high: 14, source: 'illustrative', note: 'Head start vs B if the platform succeeds.' },
        { key: 'regProviderCostC', label: 'C: regulatory/provider/audit cost ($M)', kind: 'range', low: 4, base: 7, high: 11, source: 'illustrative', note: 'Certification, audits, and provider diligence required to sell infrastructure to third parties.' },
        { key: 'distractionC', label: 'C: distraction / core-franchise drag ($M)', kind: 'range', low: 1, base: 3, high: 6, source: 'illustrative', note: 'Management attention and credibility cost of leading with infrastructure; incurred in every scenario.' },
        { key: 'salvageC', label: 'C: platform IP salvage on failure ($M)', kind: 'range', low: 1, base: 2.5, high: 5, source: 'illustrative', note: 'Residual value of the built platform if commercialization fails.' },
        { key: 'abortSpendC', label: 'C: spend before abandoning ($M)', kind: 'range', low: 4, base: 6, high: 9, source: 'illustrative', note: 'Larger up-front build means more is sunk before a stop.' }
      ],
      payoff: {
        kind: 'sum', terms: [
          { spec: { kind: 'gated', probParam: 'pInfraLaunch',
              successSpec: { kind: 'sum', terms: [
                { spec: { kind: 'product', specs: [ { kind: 'range', rangeParam: 'partnersY5C' }, { kind: 'range', rangeParam: 'evPerPartner' } ] } },
                { spec: { kind: 'range', rangeParam: 'capexC' }, weight: -1 },
                { spec: { kind: 'range', rangeParam: 'regProviderCostC' }, weight: -1 }
              ] },
              failureSpec: { kind: 'sum', terms: [
                { spec: { kind: 'range', rangeParam: 'salvageC' } },
                { spec: { kind: 'range', rangeParam: 'abortSpendC' }, weight: -1 }
              ] } } },
          { spec: { kind: 'range', rangeParam: 'distractionC' }, weight: -1 }
        ]
      },
      nextGate: 'Not executable as scoped: hg-customer-zero-first blocks commercialization until Customer Zero proof and 2 signed design partners exist. Requires explicit CEO re-approval of the boundary before any spend.',
      killCriteria: 'Inadmissible under current hard gates. If ever re-approved: kill if <2 paying clients within 18 months of launch or certification costs exceed 1.5× plan.'
    },
    {
      id: 'defer-learn',
      name: 'D · Defer and learn',
      optionType: 'defer',
      summary: 'Spend a small research budget (counsel scoping, provider conversations, non-economic sandbox prototypes) and re-decide in ~12 months with better information.',
      strategicFit: 'Cheapest and safest; preserves the choice but cedes first-mover learning and risks losing team momentum and the market window.',
      reversibility: 'Very high — nothing irreversible is committed.',
      hardGateConflicts: [],
      parameters: [
        { key: 'learnSpendD', label: 'D: 12-month learning spend ($M)', kind: 'range', low: 0.5, base: 1, high: 2, source: 'illustrative', note: 'Research, counsel scoping, provider conversations, sandbox-only prototypes (no economic operations, per hg-validation-first).' },
        { key: 'pWindowIntact', label: 'D: probability the window stays open (%)', kind: 'probability', value: 55, source: 'illustrative', note: 'The niche is not closed by competitors, provider exclusivity, or regulation within ~12 months.' },
        { key: 'reentryValueD', label: 'D: value of entering later informed ($M)', kind: 'range', low: 2, base: 8, high: 18, source: 'illustrative', note: 'Risk-adjusted value of a better-informed A/B-style entry in 12 months, net of the late start.' },
        { key: 'residualLearnD', label: 'D: residual if the window closes ($M)', kind: 'range', low: -1, base: 0, high: 1, source: 'illustrative', note: 'Learning retained minus the opportunity cost of a year.' }
      ],
      payoff: {
        kind: 'sum', terms: [
          { spec: { kind: 'gated', probParam: 'pWindowIntact',
              successSpec: { kind: 'range', rangeParam: 'reentryValueD' },
              failureSpec: { kind: 'range', rangeParam: 'residualLearnD' } } },
          { spec: { kind: 'range', rangeParam: 'learnSpendD' }, weight: -1 }
        ]
      },
      nextGate: 'Re-decision by 2027-08-31 with validated inputs replacing the illustrative placeholders below.',
      killCriteria: 'If two consecutive quarterly reviews show the window closing (competitor launches, provider exclusivity), either commit via a re-run A/B analysis or exit the thesis.'
    }
  ]
};
