# Case Study 001 — Janus Henderson M&A Real Options Analysis

**Status:** Preserved / frozen. This is the founding case study of RealOptions Strategy Lab.
**Artifact:** The full-depth single-page app at `cases/janus-henderson/index.html` (deployed: https://ahelferthaus.github.io/RealOptions/cases/janus-henderson/). Do not modify its analysis except for factual "as-of" banners; it is the historical record.

## The situation

A live bidding contest for Janus Henderson Group (JHG), followed in real time between March and June 2026:

| Event | Value | Date |
|---|---|---|
| Trian Fund Management initial offer | $49.00 / share (cash) | Early 2026 |
| Victory Capital competing offer | $57.04 / share (stock-heavy) | Early 2026 |
| JHG market price during contest | ~$52.21 | Mar 2026 |
| Victory withdraws; Trian/General Catalyst raise | $52.00 / share (all cash) | Mar 24, 2026 |
| Targeted closing | mid-2026 | per WSJ Mar 24, 2026 |

Source: WSJ, "Trian, General Catalyst raise value of deal for Janus Henderson" (Mar 24, 2026) — linked in `strategyData.js` (`janusCurrentCase`).

## What was built

A static, no-build SPA with ten tabs: Dashboard, Calculator, Scenarios, Overlap, Charts, Insights, Strategy, Comps, Synergy, News.

Methods applied:

- **CRR binomial tree** (American-style) and **Black-Scholes** (European comparison) for offer/hold option values. Default parameters: spot $52.21, vol 25%, 3-month horizon, 4.5% risk-free.
- **Overlap risk calculator** — revenue/AUM at risk from client overlap (institutional 31% / intermediary 49% / insurance 20% segment weights).
- **Strategy options portfolio** (June 2026 addition, `strategyEngine.js` + `strategyPlatform.js` + `strategyData.js`) — ranks corporate initiatives by NPV + real option value + seeded Monte Carlo, with next-gate and kill criteria per initiative. This engine is the seed of the Strategy Lab.
- Six corporate strategy frameworks applied qualitatively across the Insights/Strategy tabs.

## What the case proved

1. Real options framing changes the answer: a "reject $49, keep the right to a bump" stance was worth more than static NPV suggested — and the bump to $52 materialized.
2. The reusable value is the **method**, not the deal: generic option taxonomy (defer/stage/expand/switch/abandon), staged capital with kill criteria, and Monte Carlo over human-entered ranges.
3. Single-deal hard-coding is the limiting factor — everything except `strategyEngine.js` hard-codes JHG. The Strategy Lab exists to fix exactly this.

## Known caveats (from the 2026-07-06 audit)

- Content is frozen at Mar 2026; the dashboard still frames Victory's $57.04 bid as live even though Victory withdrew. Treat all numbers as historical.
- 9 legacy JS modules and 6 CSS files in the repo root are dead code, never referenced by `index.html` (abandoned multi-file refactor). Two latent bugs in them were fixed 2026-07-06 (`math.erf` ReferenceError in `advancedRealOptions.js`; duplicate `initOverlapCalculator` in `spa.js`).
- The composite score in `strategyEngine.js` mixes units (NPV $M + strategic-credit points) — acceptable for a demo, addressed properly in the Strategy Lab design.

## Where this case lives in the Lab

The JHG shareholder decision ("accept $52 cash now vs. hold") is re-expressed as the first sample decision in the Strategy Lab (`lab/cases/case001-jhg.js`), using the generic decision schema. The original app remains the full-depth artifact.
