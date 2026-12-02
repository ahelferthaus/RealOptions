# RealOptions Strategy Lab — Design Note

**Date:** 2026-07-13
**Repo:** `C:\Users\ahelf\Dev\RealOptions`
**Positioning:** An AI-assisted strategic decision tool. The human owns the decision, the parameters, and the judgment; AI drafts assumptions and frames options; data grounds the ranges. Real options logic (defer, stage, expand, switch, abandon) is the analytical spine.

The Lab lives in `lab/` behind a generic product shell at `index.html`. The shipped JHG analysis moved to `cases/janus-henderson/index.html` and stays frozen as Case Study 001 (`docs/case-studies/CASE-STUDY-001-janus-henderson.md`). The repository remains static with no build step or bundler.

## 1. Decision schema

One reusable model: a **Decision** contains competing **Options**; each Option carries typed **Parameters**; the engine simulates each option's payoff distribution and the memo compares them. (This is decision-level — one choice among alternatives — deliberately distinct from the portfolio-level initiative ranking already in `strategyEngine.js`.)

```js
Decision {
  id: string,               // 'case001-jhg'
  title: string,            // the question, phrased as a decision
  context: string,          // 2-4 sentences of situation framing
  decider: string,          // whose decision this is
  unit: string,             // '$/share' | '$M' | ...
  horizonYears: number,
  discountRate: number,     // annual, applied to horizon-end payoffs
  asOf: string,             // date the inputs were last reviewed
  uncertainties: [ { id, name, note } ],   // named things nobody knows yet
  options: [ Option ],
  sources: [ { title, url, note } ]        // data provenance
}

Option {
  id: string,
  name: string,
  optionType: 'commit-now' | 'defer' | 'stage' | 'expand' | 'switch' | 'abandon' | 'contract',
  summary: string,
  parameters: [ Parameter ],
  payoff: PayoffSpec,
  nextGate?: string,        // evidence gate before more commitment
  killCriteria?: string     // explicit stop rule
}

Parameter {
  key: string, label: string,
  kind: 'certain' | 'range' | 'probability',
  value?: number,                          // certain / probability
  low?: number, base?: number, high?: number,  // range (triangular)
  source: 'human' | 'ai-draft' | 'data',   // provenance is first-class
  note: string                             // why this number
}

PayoffSpec — declarative, referencing parameter keys:
  { kind: 'fixed',      valueParam }                       // e.g. accept a cash offer
  { kind: 'range',      rangeParam }                       // triangular outcome
  { kind: 'gated',      probParam, successSpec, failureSpec }  // stage/defer:
                        // with prob p resolve successSpec, else failureSpec
                        // (nestable one level: success/failure are PayoffSpecs)
```

Everything is JSON-serializable; a Decision exports/imports as one JSON document.

## 2. Option types

The classic real-options taxonomy, used as a required label on every option so the memo can explain *what kind of right* each alternative preserves:

| Type | Meaning | JHG example |
|---|---|---|
| commit-now | Irreversible action today | Accept $52 cash |
| defer | Wait; keep the choice open | Hold; decide after more information |
| stage | Commit a small tranche, gate the rest | Hold out for a bump, exit if none |
| expand | Right to scale on success | (portfolio engine's home turf) |
| switch | Right to change mode/use | Swap into acquirer stock deals |
| contract | Right to shrink commitment | Trim position, keep a stub |
| abandon | Right to exit at salvage | Sell in market at any time |

## 3. Human parameter inputs

- Every parameter is editable in the UI as low/base/high (ranges), a single value (certain), or 0-100% (probability).
- **Provenance is visible and enforced**: each parameter shows a source badge — `AI draft`, `human`, or `data`. Editing any AI-drafted value flips it to `human`. The memo footer reports how many assumptions are still unreviewed AI drafts — the tool nags until a human has touched the load-bearing numbers.
- Each parameter carries a one-line `note` ("why this number"), because a range without a reason is not an assumption, it's a guess.
- Decision-level inputs (horizon, discount rate) are equally editable.

## 4. AI-assisted assumption drafting

V1 is deliberately API-key-free (static site):

1. Case files ship with `source: 'ai-draft'` parameters — assumptions pre-drafted by AI during case authoring, clearly badged.
2. A **"Copy AI drafting prompt"** button serializes the current decision (context, options, parameter slots, sources) into a structured prompt asking an LLM to propose low/base/high + rationale for each parameter as JSON.
3. The user pastes that into Claude (or any LLM), then pastes the JSON back via **Import assumptions** — imported values are badged `ai-draft` until reviewed.

V2 (only if V1 earns it): direct API call with a user-supplied key, and AI-drafted *option generation* ("what alternatives am I missing?").

## 5. Data-source plan

- **V1 (now):** manual, provenance-tracked. Each Decision carries `sources[]` (title/url/note); parameters that came from a source are badged `data`. The JHG case seeds from the WSJ-sourced numbers already in `strategyData.js`.
- **V2:** a small `dataAdapters.js` with fetchers for free endpoints (e.g., Stooq/Yahoo CSV for prices, FRED for risk-free rate) that pre-fill specific parameter keys — still requiring human confirmation before use.
- **V3:** reuse MOVE37 connector patterns (Market Intelligence / CGA Atlas) if the Lab graduates into the portfolio's shared data layer.
- Rule at every stage: **data proposes, the human disposes.** No parameter enters a run without visible provenance.

## 6. Scenario / Monte Carlo plan

- **Engine:** seeded, dependency-free Monte Carlo (reuse the FNV/mulberry32-style `createRng` pattern from `strategyEngine.js` so runs are reproducible). Default 10,000 draws per option.
- **Sampling:** `range` parameters draw from a triangular(low, base, high) distribution — honest for human-elicited three-point estimates; `probability` parameters gate branches via Bernoulli draws; `gated` payoffs recurse one level.
- **Discounting:** horizon-end payoffs discounted at the decision's rate.
- **Outputs per option:** expected value, P10/P50/P90, downside (P10), probability of beating the best `commit-now` (certainty-equivalent baseline), and option premium = EV(this option) − EV(best commit-now).
- **Scenarios:** named parameter-override sets (e.g., "Bear: no bump, standalone low") runnable alongside the base case; V1 ships the base case plus per-case presets; a scenario editor is V2.
- **Unit discipline** (fixing the audit's critique of the portfolio engine): everything inside one decision is in the decision's declared unit; no mixed-unit composite scores. Strategic/qualitative factors belong in the memo text, not in the number.

## 7. Output memo format

Generated as copyable markdown (and rendered in-page):

```
# Decision memo — {title}          {asOf}, {decider}

**Recommendation:** {top option by EV, with the P10 caveat if its downside
is materially worse than the runner-up's}.

**The options compared** — table: option | type | EV | P10 | P90 | P(beats sure thing)

**Why:** 2-3 generated sentences: EV gap, what the option premium is paying for
(which uncertainty resolves before commitment), downside comparison.

**What would change the answer:** the 1-2 parameters with the largest EV swing
(one-at-a-time low↔high sensitivity), stated as "if X is really below Y, choose Z".

**Decision discipline:** nextGate + killCriteria of the recommended option.

**Assumptions register:** every parameter with value/range, source badge, note.
{n} assumptions are unreviewed AI drafts.
```

## 8. First MVP route / screen

One screen: `lab/index.html` — a single-decision workbench, four steps top to bottom:

1. **Decision header** — title, context, decider, horizon, discount rate (editable), case picker (V1: Case 001 preloaded).
2. **Options row** — one card per option: name, type chip, summary, next gate / kill criteria.
3. **Assumptions table** — grouped by option; inline editing of low/base/high/value; source badges; notes. Buttons: *Copy AI drafting prompt*, *Import assumptions (JSON)*, *Reset to case defaults*.
4. **Results & memo** — *Run comparison* button → results table + horizontal EV/P10-P90 bars (no chart lib needed), then the generated memo with *Copy memo*. State persists to localStorage (`realOptionsStrategyLabV1`); full decision export/import as JSON.

Files:

```
lab/index.html          — screen + inline styles (repo convention)
lab/decisionModel.js    — schema helpers + validation + seeded Monte Carlo engine + memo generator (window.DecisionLab)
lab/cases/case001-jhg.js — the JHG decision expressed in the schema (window.DecisionLabCases)
```

Explicit non-goals for V1: no backend, no accounts, no multi-decision portfolio view (the old Strategy tab already does portfolio ranking), no correlated uncertainties, no binomial-tree pricing in the Lab (Monte Carlo over human ranges is the honest primitive; closed-form pricing returns when a case needs it).
