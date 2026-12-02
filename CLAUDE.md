# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

RealOptions Strategy Lab — a static decision-support product for comparing staged strategic commitments under uncertainty. It includes a cross-project portfolio workbench, a reusable single-decision Monte Carlo engine, and isolated worked case studies. Janus Henderson is the founding case study, not the product shell.

## Development

No build process, package manager, or bundler. Open `index.html` directly in a browser. Deployed as a static site on GitHub Pages.

## Architecture

### Product shell

- `index.html` — generic landing page and case-study library.
- `product-shell.css` — shared sidebar/navigation system.
- `lab/portfolio.html` + `lab/portfolioModel.js` — editable head-of-strategy portfolio and next-stage allocation model.
- `lab/index.html` + `lab/decisionModel.js` — reusable four-step single-decision workbench.
- `lab/templates.html` — template chooser for common strategy-decision patterns.
- `lab/cases/` — registered decision templates and worked cases. Modules cover generic staged investment, partnerships/JVs, restructuring, and build/buy/partner decisions.
- `cases/janus-henderson/index.html` — preserved full-depth Janus M&A case, with dependencies rebased to the repository root.

### Legacy analytical modules

The root also retains modules from the earlier Janus application and an abandoned multi-page refactor:

| File | Purpose |
|------|---------|
| `realOptions.js` | `RealOptionsCalculator` class — full binomial tree, Monte Carlo, sensitivity engine |
| `advancedRealOptions.js` | Standalone functions for wait/abandon/switch/compound options |
| `app.js` | Legacy app controller — event listeners, recommendation engine, live ticker |
| `charts.js` | Chart.js configurations with brand colors (`BRAND_COLORS` object) |
| `spa.js` | Tab navigation + overlap calculator (duplicates logic in index.html) |
| `overlap.js` | Client overlap calculator with Venn/heatmap charts |
| `risk.js` | Probability calculator, payoff charts, position sizing |
| `insights.js` | Insight card animations, scenario chart |
| `pathways.js` | Cost transformation and synergy charts |

`strategyData.js`, `strategyEngine.js`, and `strategyPlatform.js` are still loaded by the Janus case study. Other standalone modules are retained legacy code and are not part of the generic product shell.

### CSS Files
- `styles.css` — main stylesheet (likely for the multi-file version)
- `spa.css` — SPA-specific styles
- `realoptions.css`, `overlap.css`, `risk.css`, `insights.css`, `pathways.css` — page-specific styles

## Key Domain Concepts

- **Binomial Tree Model**: Cox-Ross-Rubinstein model. `u = e^(σ√Δt)`, `d = 1/u`, risk-neutral probability `p = (e^(rΔt) - d)/(u - d)`. Backward induction for American-style options.
- **Black-Scholes**: European call comparison. Used for validation against binomial results.
- **Overlap Risk Calculator**: Estimates revenue/AUM at risk from client overlap in a merger, using segment weights (institutional 31%, intermediary 49%, insurance 20%).
- **Default Parameters**: JHG at $52.21, Trian offer $49.00, Victory offer $57.04, 25% vol, 3-month horizon, 4.5% risk-free rate.

## Brand Colors (CSS Variables)

```
--primary: #003B5C   (Janus Henderson blue)
--secondary: #0077C8
--gold: #C9A961      (accent/highlights)
--success: #28A745
--danger: #DC3545
--warning: #F5A623
```

## Verification

Run `node lab/tests/run-tests.js`. The suite validates all four templates, both worked cases, portfolio constraints, hard gates, deterministic simulation, memo output, and shell routing.
