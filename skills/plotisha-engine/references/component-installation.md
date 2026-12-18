# Installing the components

| Package | Use it for |
|---|---|
| `@plotisha/engine-elements` | `<plotisha-map>`, `<plotisha-plot-details>`, `<plotisha-legend>` (Web Components). Plain HTML, Vue, Angular, Svelte, any bundler. |
| `@plotisha/engine-react` | `<PlotishaMap>`, `<PlotishaPlotDetails>`, `<PlotishaLegend>` for React and Next.js. Typed props and events; safe with server rendering. |
| `@plotisha/engine-core` | The client and state without UI, for a custom map or a backend. |

## npm

```bash
npm install @plotisha/engine-elements     # Web Components
npm install @plotisha/engine-react        # React / Next.js (includes the elements)
```

```js
import "@plotisha/engine-elements";           // registers the custom elements
import "@plotisha/engine-elements/google";    // only if you use provider="google"
```

Lit, Leaflet (and its CSS) and the core are included as dependencies. There is nothing else to install, and no stylesheet to import.

## CDN (no build step)

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@plotisha/engine-elements@0.1/dist/cdn/plotisha-engine.js"></script>
<!-- with Google Maps support: dist/cdn/plotisha-engine-google.js -->
```

## Keys in each setup

| Setup | Put the publishable key in |
|---|---|
| Plain HTML | The `api-key` attribute or `config.apiKey` (a publishable key is safe in page source). |
| Vite (React, Vue, Svelte, vanilla) | `.env.local` → `VITE_PLOTISHA_KEY=pk_test_…`, read with `import.meta.env.VITE_PLOTISHA_KEY`. |
| Next.js | `NEXT_PUBLIC_PLOTISHA_KEY=pk_live_…`. Only the **publishable** key may be `NEXT_PUBLIC_`. |
| Nuxt | `runtimeConfig.public.plotishaKey`. |
| SvelteKit | `PUBLIC_PLOTISHA_KEY` from `$env/static/public`. |
| Angular | `environment.ts`, or `define` in `angular.json`. |

Then add the site's production origin in the plotisha.tech console (**Website**) so `pk_live_` works there.

## Minimal page

```html
<plotisha-map api-key="pk_test_…" project="kibaoni-chunya-mjini-chokaa-chunya-plots" legend></plotisha-map>
<style>
  plotisha-map { --plotisha-height: 520px; }
</style>
```

The element shows its own loading state and an error card. With development keys, the card shows the API's error code, to help you set up.

## If the key or project is missing

Without `apiKey` or `project`, the map shows "Set the api-key … and project" and fires `plotisha-error` with code `CONFIG_INVALID`. Nothing crashes. Tell the developer which variable to set (for example `VITE_PLOTISHA_KEY` in `.env.local`), rather than silently hard-coding a key.

## Installing unreleased builds

Normally you run `npm install @plotisha/engine-elements` (or `@plotisha/engine-react`) and npm brings in `@plotisha/engine-core`. To test local tarballs, install the packages you need together in one command, for example `npm install ./plotisha-engine-core-0.1.0.tgz ./plotisha-engine-elements-0.1.0.tgz ./plotisha-engine-react-0.1.0.tgz`. `package.json` then records `file:` paths; switch back to version ranges once the packages are on npm.
