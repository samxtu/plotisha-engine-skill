# Agent test

**Goal:** check that a coding agent can integrate Plotisha Engine using only this skill, without guessing names.

## Setup (18 December 2026)

- Two fresh coding-agent sessions (Claude, general-purpose). Neither had any context except this skill. Each was forbidden to read the components' source, the Plotisha docs or the package internals.
- Starter sites: a React (Vite) site and a Vue 3 (Vite) site, each with a `TODO: show our plots here`.
- The components were installed from locally packed tarballs of `@plotisha/engine-*` 0.1.0. These are byte-identical to what npm receives.

## Task given to both agents

1. Install the Plotisha Engine component package.
2. Configure API access: the publishable key from `VITE_PLOTISHA_KEY`, the project from `VITE_PLOTISHA_PROJECT`.
3. Add an interactive project map.
4. Show plot details: price, size, use, location, payment plan.
5. Add CTAs: "I want this plot" (purchase inquiry), "Book a site visit" (site visit), and "Contact us" handled by the site.
6. Handle interactions: `<output id="last-event">` shows `plotisha-ready`, `plotisha-plot-select`, `plotisha-inquiry-success`, or `contact: plot <n>`.
7. Theme: primary #1d4ed8, height 520px, radius 14px, legend on.

## Results

| | React agent | Vue agent |
|---|---|---|
| Build | passed | passed |
| `check-names.mjs` on the agent's code | no unknown names | no unknown names |
| Browser test, mocked API (see below) | 3 / 3 passed | 3 / 3 passed |
| Package used | `@plotisha/engine-react` `<PlotishaMap>` | `@plotisha/engine-elements` with `isCustomElement` and `:config.prop` |

The browser test is the components repository's `e2e/frameworks.spec.mjs`, run with `E2E_APPS`. It checks:
- the map loads;
- the legend counts;
- keyboard selection moves focus to the plot title;
- the details fields;
- the primary CTA colour comes from the theme;
- the built-in inquiry form, where a double click sends exactly one `engineSubmitInquiry`, with the right project, plot and type;
- the page-owned "Contact us" CTA;
- Escape closes the details;
- the phone bottom sheet;
- validation before sending;
- an axe-core scan with no serious or critical violations.

The agents' code is in [agent-results/](agent-results/).

## Gaps the agents reported, and what changed

| Gap | Fix |
|---|---|
| Does `--plotisha-radius` also set the map and button radius? | `configuration.md` now says that `--plotisha-map-radius` inherits it and `--plotisha-cta-radius` doesn't. |
| `legend` attribute vs `config.legend` | Documented as equivalent. |
| Does an `event` CTA ever open a form? | Stated: never. No `preventDefault()` needed. |
| `showFor` default hides buttons on reserved and sold plots | Explained, with when to add `RESERVED` or `SOLD`. |
| `project`: id or slug? | Both, now stated in SKILL.md and configuration.md. |
| React prop → event mapping | Table added to `react.md`. |
| Missing env vars | Documented: `CONFIG_INVALID` card and `plotisha-error`. |
| Installing local tarballs | Documented in `component-installation.md`. |

## Re-running

```bash
# in samxtu/plotisha-engine-components, after building the agent's app
E2E_SITES='{"my-app":[4311,"/path/to/app/dist"]}' E2E_APPS='{"my-app":4311}' npx playwright test
# in this repository
node scripts/check-names.mjs /path/to/app/src
```
