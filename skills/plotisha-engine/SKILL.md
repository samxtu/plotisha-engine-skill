---
name: plotisha-engine
description: Integrate Plotisha Engine (https://plotisha.tech), the GIS API for websites that sell land plots, into a website or backend. Use when the user mentions Plotisha, Plotisha Engine, plotisha.tech, `<plotisha-map>`, `@plotisha/engine-*` packages, `pk_test_`/`pk_live_`/`pe_test_`/`pe_live_` keys, or asks to show land plots on a map, display plot availability, plot details or prices, or capture plot inquiries and site-visit requests on their site, in plain HTML, React, Next.js, Vue, Nuxt, Angular, Svelte or SvelteKit, or from a server.
license: MIT
metadata:
  version: "0.1.0"
  components: "@plotisha/engine-elements@0.1.0"
  api: "https://api.plotisha.tech/engine/graphql"
---

# Plotisha Engine

Plotisha Engine is a GraphQL API for land-plot data: projects, plot boundaries (GeoJSON), availability, prices, photos and buyer inquiries. The official components draw it as an interactive map with plot details and calls to action.

Every name in this skill (endpoint, operation, field, element, attribute, property, event, CSS property, config key) is real and is listed in [references/manifest.json](references/manifest.json). **Use only these names.** If something the user wants is not there, say so; don't invent an endpoint, field, event or option.

## Pick the path

| The user wants… | Use | Read |
|---|---|---|
| A plot map, plot details, inquiry buttons on a website | `@plotisha/engine-elements` (`<plotisha-map>`) | [component-installation](references/component-installation.md), [map-component](references/map-component.md) |
| The same in React / Next.js | `@plotisha/engine-react` (`<PlotishaMap>`) | [react](references/react.md) |
| Vue / Nuxt, Angular, Svelte / SvelteKit, plain HTML | `@plotisha/engine-elements` | [vue](references/vue.md), [angular](references/angular.md), [svelte](references/svelte.md), [vanilla-js](references/vanilla-js.md) |
| Their own UI or map from API data | `@plotisha/engine-core` or raw GraphQL | [api-integration](references/api-integration.md), [graphql](references/graphql.md) |
| Create or update projects and plots, book plots, read leads | GraphQL from a **server** with a **secret** key | [api-integration](references/api-integration.md), [graphql](references/graphql.md) |
| Customise CTAs, events, colours, fields, layout | | [configuration](references/configuration.md), [events-and-ctas](references/events-and-ctas.md) |
| Something is broken | | [troubleshooting](references/troubleshooting.md) |

## Rules that always apply

1. **Keys.** A web page gets a **publishable** key: `pk_test_…` while building, `pk_live_…` in production. A **secret** key (`pe_test_…` / `pe_live_…`) goes **only** on a server, in an environment variable. Never put a `pe_` key in frontend code, a public repository or a `NEXT_PUBLIC_` / `VITE_` variable.
2. **Publishable keys can only** call `engineCompany`, `engineProjects`, `engineProject`, `enginePlots`, `enginePlot`, `engineProjectMap` and `engineSubmitInquiry`. Anything else needs a secret key on a server.
3. **Production browser keys** (`pk_live_`) only work from origins listed under **Website** in the plotisha.tech console (up to 3). Tell the user to add their site's origin, for example `https://www.example.co.tz`.
4. **Plot states** are exactly `AVAILABLE`, `RESERVED` and `SOLD`. Don't invent others (`PENDING`, `BOOKED`, …).
5. **CTAs.** The built-in form sends only `engineSubmitInquiry` with `inquiryType` set to `GENERAL`, `PLOT_PURCHASE` or `SITE_VISIT`. For anything else (reserve, pay, WhatsApp, the site's own form), use a CTA with `action: { type: "event" }` and handle `plotisha-cta-click`, or `action: { type: "link", href }`. There is no reservation or payment API for browsers.
6. **Ask for the key and project.** `project` is the project's id or slug. If the user hasn't given them, use a placeholder such as `"YOUR_PUBLISHABLE_KEY"`, read it from an env var, and tell them where to get it: plotisha.tech → Console → API keys. A development key can read Plotisha's demo project, `kibaoni-chunya-mjini-chokaa-chunya-plots`.
7. **Server rendering.** The map needs a browser (Leaflet). In Next.js, Nuxt, SvelteKit or Angular SSR, render it on the client only. Each framework reference shows how.
8. **Give the map a height** with CSS `--plotisha-height` (default `480px`) or a sized container.

## Fastest working integration

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@plotisha/engine-elements@0.1/dist/cdn/plotisha-engine.js"></script>

<plotisha-map id="plots" api-key="YOUR_PUBLISHABLE_KEY" project="kibaoni-chunya-mjini-chokaa-chunya-plots" legend></plotisha-map>

<script type="module">
  const map = document.getElementById("plots");
  map.config = {
    ctas: [
      { id: "buy", label: "I want this plot", action: { type: "inquiry", inquiryType: "PLOT_PURCHASE" } },
      { id: "visit", label: "Book a site visit", variant: "outline", action: { type: "inquiry", inquiryType: "SITE_VISIT" } },
    ],
  };
  map.addEventListener("plotisha-inquiry-success", (e) => console.log("Lead", e.detail.inquiry.id));
</script>
```

## Check your work

- Run the page and open the browser console. A `plotisha-error` event or an error card in the map names the problem by code. See [troubleshooting](references/troubleshooting.md).
- Every name you used appears in [references/manifest.json](references/manifest.json).
- No `pe_` key appears in client code.

Complete, tested examples are in [examples/](examples/).
