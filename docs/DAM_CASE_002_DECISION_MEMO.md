# DAM Case 002 — Provisional strategy decision

**As of:** 2026-08-08

**Decision owner:** DAM CEO

**Horizon and unit:** Five-year illustrative risk-adjusted enterprise contribution value, $M

## Decision

Proceed with **B — manager first, with a staged reusable control-layer option**. Build for Customer Zero and preserve reusable architecture, but do not commercialize infrastructure until the evidence gates open. This is a provisional sequencing decision, not authorization for live capital, economic operations, or platform commercialization.

## Model result

A seeded 10,000-run simulation using the Case 002 base assumptions produced:

| Rank | Option | Expected value | P10 | P90 | Admissible now? |
|---|---|---:|---:|---:|---|
| 1 | B — manager first, staged control-layer option | $3.97M | -$2.04M | $14.67M | Yes, subject to gates |
| 2 | A — Customer Zero / asset manager only | $3.80M | -$1.70M | $11.74M | Yes, subject to gates |
| 3 | D — defer and learn | $2.29M | -$0.89M | $6.52M | Yes |
| 4 | C — infrastructure first | -$1.13M | -$5.27M | $7.74M | **No** — blocked by the Customer Zero gate |

B's modeled advantage over A is only about **$0.17M**, while B has slightly worse downside. The numerical edge is therefore not decisive by itself. B is preferred because it preserves the infrastructure option at a reversible stage and matches the approved Customer Zero thesis. If reusable design begins to delay or destabilize Customer Zero, fall back to A.

The initial one-at-a-time sensitivity run found no single parameter range that changed B's base-case ranking. That does not establish robustness: all 27 quantitative inputs remain illustrative, and correlated scenarios have not been validated.

## Binding gates

1. No live capital or economic operations—including NAV, subscriptions, cash movement, ownership records, provider go-live, or token execution—before counsel, compliance, administrator, provider, and security validation is complete.
2. No infrastructure commercialization until Customer Zero has demonstrated two consecutive clean operating quarters and at least two credible external design partners have signed pilot or design-partner agreements.
3. DAM remains an operational subledger/control plane, not a general ledger or replacement for administrator, transfer-agent, or custodian records.

## Evidence and review dates

- Validation package: target 2026-12-31; review monthly.
- First formal strategy checkpoint: 2026-11-30; review quarterly thereafter.
- Two clean Customer Zero quarters: target 2027-09-30.
- Two signed design partners: target 2027-12-31.
- Kill the platform track if either Customer Zero repeatability or the two-partner gate misses its target; continue as Option A if the manager thesis remains valid.
- Stop the manager path if no validated launch route exists by 2027-06-30 or seed capital is not secured within two quarters after validation.

## Inputs that must replace placeholders

The CEO and external reviewers should validate the capital/headcount plan, launch probability, AUM and manager economics, delay cost from reusable engineering, design-partner conversion probability, platform pricing and margin, regulatory/provider/audit cost, downside and salvage values, and switching costs. Each input is tagged `illustrative` in the case file until reviewed; the tool must not present these outputs as forecasts or facts.

## Engineering implication

The next DAM engineering slice should improve Customer Zero operational proof, usability, traceability, and non-economic controls. It should not implement live NAV, subscriptions, cash, ownership, provider execution, or tokens. Reusable interfaces are appropriate only where they do not add material schedule or safety risk.
