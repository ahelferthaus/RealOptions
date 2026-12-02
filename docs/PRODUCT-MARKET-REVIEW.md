# Product and market review

**Research snapshot:** 2026-12-02  
**Audience:** MOVE37 / product owner  
**Purpose:** Position RealOptions Strategy Lab as a usable corporate-strategy product, not as a generic planning suite or a spreadsheet replacement.

## Executive conclusion

There is a credible product opening, but it is narrower than “strategy software.” Large platforms already cover enterprise planning, portfolio prioritization, budgeting, capacity, and execution. Quantitative tools already perform deeper Monte Carlo analysis. RealOptions should own the space between them: **framing one consequential strategic choice as a set of staged commitments, making the evidence and exit gates explicit, comparing it with the rest of the strategy portfolio, and producing a reviewable decision memo.**

The strongest initial user is a head of strategy or strategy-office lead who needs to turn an ambiguous partnership, acquisition, restructuring, launch, or capital decision into a disciplined executive conversation in less than a day. The product should be useful before an organization is ready to configure a major planning platform or commission a custom model.

## What current products cover

| Product/category | Current strength | Implication for RealOptions |
|---|---|---|
| [Decision Lens](https://www.decisionlens.com/) | Governed prioritization, trade-offs, optimization, and a persistent decision record, with an emphasis on government planning and budgeting. | Do not lead with generic prioritization or optimization. Lead with staged strategic choices, evidence gates, and option-specific decision memos. |
| [Planview Strategic Portfolio Management](https://www.planview.com/products-solutions/solutions/strategic-portfolio-management/) | Connects initiatives, investments, capacity, financial planning, scenarios, and execution in an enterprise portfolio. | Treat enterprise execution and resource systems as future integrations, not as the MVP to rebuild. |
| [Anaplan](https://www.anaplan.com/platform/) | Connected planning, data-rich scenario analysis, forecasting, optimization, and coordinated workflows across functions. | Avoid becoming a general model-building platform. Preserve a guided opinionated workflow for a small number of high-stakes options. |
| [Lumivero @RISK](https://lumivero.com/products/at-risk/) | Deep Excel-native Monte Carlo modeling, broad distributions, sensitivity analysis, optimization, and reporting. | RealOptions can be easier and more strategic, but should not claim equivalent statistical depth. Add import/export seams for analyst-owned models. |
| Spreadsheets, slides, and consulting work | Flexible, familiar, and capable of highly tailored analysis. | Win on repeatability, provenance, explicit gates, versioned decisions, and speed—not on unrestricted modeling flexibility. |

No reviewed offering combines this exact lightweight workflow: a strategy-specific template library, staged-option economics, non-financial hard gates, a cross-project next-tranche portfolio view, and an executive memo in a standalone browser workspace. That is an inference from the reviewed product materials, not a claim that no such internal tool exists.

## Literature translated into product rules

1. **Irreversibility and uncertainty create value in waiting and staging.** Dixit and Pindyck’s *[Investment Under Uncertainty](https://press.princeton.edu/books/ebook/9781400830176/investment-under-uncertainty-pdf)* is the formal foundation. Product rule: show the irreversible commitment, timing window, and next reversible tranche rather than only a static NPV.
2. **Strategic options need observable boundary conditions.** McGrath’s “[A Real Options Logic for Initiating Technology Positioning Investments](https://journals.aom.org/doi/10.5465/259251)” connects option value to uncertainty and the firm’s ability to shape it. Product rule: every staged option needs a learning objective and evidence gate, not just a probability.
3. **A sequence of investments is not automatically an option.** Adner and Levinthal’s “[What Is Not a Real Option](https://journals.aom.org/doi/10.5465/amr.2004.11851715)” warns that an option requires sufficiently structured future choices and abandonment discipline. Product rule: require a next decision date, exercise criteria, and kill criteria; warn when those are absent.
4. **Real-options reasoning and formal valuation are distinct but complementary.** Trigeorgis and Reuer’s “[Real Options Theory in Strategic Management](https://sms.onlinelibrary.wiley.com/doi/10.1002/smj.2593)” distinguishes applications across strategic reasoning and valuation. Product rule: label the level of analytical confidence and never present illustrative inputs as validated valuation.
5. **Options should be managed as a portfolio.** The literature on “[Strategic Planning: Valuing and Managing Portfolios of Real Options](https://onlinelibrary.wiley.com/doi/10.1111/j.1467-9310.2006.00440.x)” supports active portfolio management rather than isolated project approval. Product rule: compare next-tranche capital, capacity, timing, and gates across projects without mixing qualitative points into dollars.

## Product position

> RealOptions Strategy Lab helps a corporate strategy team decide what to commit now, what to stage, what evidence to buy, and when to stop—across individual decisions and the strategy portfolio.

### What it should be

- A guided decision-framing and option-design workspace.
- A common operating language across partnerships/JVs, restructurings, acquisitions/divestitures, market entry, build/buy/partner, and capital commitments.
- A transparent simulation and sensitivity layer for illustrative or analyst-supplied assumptions.
- A governed record of assumptions, sources, gates, recommendations, and changes.
- A complement to Excel, financial planning systems, project systems, legal review, and executive approval.

### What it should not claim to be

- An autonomous decision maker.
- A substitute for transaction, legal, tax, workforce, regulatory, or financial diligence.
- A full enterprise planning, project management, or FP&A platform.
- A statistically complete risk-modeling environment.
- A valuation simply because it runs Monte Carlo simulation.

## Product gaps after the current release

| Priority | Gap | Why it matters |
|---|---|---|
| P0 | Explicit create/save/duplicate/archive workflow for decisions | Browser drafts are useful, but a saleable team product needs a visible decision library and lifecycle. |
| P0 | Review roles, comments, approvals, and immutable decision snapshots | Corporate teams need to know who changed an assumption and what the committee actually approved. |
| P0 | Source register with URL/file, owner, as-of date, and validation state | Provenance needs to be operational rather than a free-text label. |
| P0 | Authentication, encryption, access control, and tenant isolation | The static prototype must not be represented as ready for confidential strategy work. |
| P1 | Excel/CSV import and clean memo/PowerPoint export | Analysts will retain financial models; the product should orchestrate them rather than force re-keying. |
| P1 | Correlation, dependency, and conditional-path modeling | Independent triangular ranges are intentionally simple and can understate portfolio and option-path risk. |
| P1 | Decision calendar and evidence-task ownership across the portfolio | The portfolio becomes actionable when the next gate has an owner and date. |
| P2 | Calibrated forecasting and outcome review | A decision system becomes more valuable when forecasts are scored and assumptions compared with outcomes. |
| P2 | Configurable organization templates and governance policies | Saleability improves when a strategy team can standardize its own gates without code changes. |

## Recommended commercialization sequence

1. **MOVE37 design-partner use:** run 8–12 real decisions through the expanded templates; record time-to-first-memo, assumption revisions, decisions changed, and gates created.
2. **Team pilot:** add a secure decision library, review snapshots, comments, and exports. Pilot with one strategy team and a defined confidentiality boundary.
3. **Analyst interoperability:** import structured assumptions and export executive materials; add a documented API before expanding analytical sophistication.
4. **Portfolio operating rhythm:** evidence owners, decision calendar, outcome reviews, and forecast calibration.
5. **Enterprise readiness:** SSO, role-based access, audit logs, retention controls, deployment options, security review, and integrations.

The near-term sale is not “better math.” It is a better, faster, more defensible strategy-decision process with enough transparent math to expose what must be true.
