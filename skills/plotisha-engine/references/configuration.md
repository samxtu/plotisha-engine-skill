# Configuration and theming

## `PlotishaMapConfig`

```ts
import type { PlotishaMapConfig } from "@plotisha/engine-elements";

const config: PlotishaMapConfig = {
  apiKey: "pk_test_…",                      // publishable key
  project: "kibaoni-chunya-mjini-chokaa-chunya-plots",
  endpoint: "https://api.plotisha.tech/engine/graphql", // optional
  provider: "osm",                          // "osm" | "google"
  tiles: { url: "https://…/{z}/{x}/{y}.png", attribution: "…", maxZoom: 19, subdomains: "abc" }, // optional
  google: { apiKey: "SITE_GOOGLE_KEY", mapId: "…", mapType: "satellite" }, // provider "google" only
  view: {
    fit: "project",            // "project" | "plots" | "none"
    padding: 24,
    center: [-8.53, 33.43],    // [lat, lng] when fit is "none"
    zoom: 16, minZoom: 10, maxZoom: 21,
    scrollWheelZoom: false,
    focusZoom: 19,             // max zoom when a plot is selected
  },
  statusColors: { AVAILABLE: "#16a34a", RESERVED: "#d97706", SOLD: "#dc2626" },
  statusLabels: { AVAILABLE: "For sale", RESERVED: "On hold", SOLD: "Sold" },
  selectable: "all",           // "all" | "available"
  selectedPlot: undefined,     // plot id
  details: {
    layout: "auto",            // "auto" | "panel" | "sheet" | "none"
    fields: ["price", "areaSize", "plotUsage", "location", "paymentTemplate", "images"],
    showImages: true,
    currency: "TZS",
    locale: "en-TZ",
  },
  ctas: [/* see events-and-ctas.md */],
  legend: true,
};
```

`project` accepts the project's id (UUID) or its slug. `legend: true` and the `legend` attribute do the same thing; use either.

Every key is optional except `apiKey` and `project`, which must be set here or with the attributes. Assigning a new `config` object reconfigures the map. In React, keep the object stable with `useMemo`.

## Theming with CSS custom properties

Set them on the element or an ancestor; nothing needs rebuilding.

```css
plotisha-map {
  --plotisha-height: 560px;
  --plotisha-color-primary: #1d4ed8;      /* primary CTA background */
  --plotisha-color-on-primary: #ffffff;
  --plotisha-color-secondary: #0f172a;
  --plotisha-radius: 8px;
  --plotisha-font-family: "Inter", sans-serif;
  --plotisha-status-available: #16a34a;
  --plotisha-selected-stroke: #111827;
  --plotisha-panel-bg: #ffffff;
}
```

| Property | Default |
|---|---|
| `--plotisha-height` | `480px` |
| `--plotisha-color-primary`, `--plotisha-color-on-primary` | `#047857`, `#ffffff` |
| `--plotisha-color-secondary`, `--plotisha-color-on-secondary` | `#1e293b`, `#ffffff` |
| `--plotisha-status-available`, `--plotisha-status-reserved`, `--plotisha-status-sold` | `#10b981`, `#f59e0b`, `#f43f5e` |
| `--plotisha-plot-opacity` | `0.6` |
| `--plotisha-plot-stroke` | `#ffffff` |
| `--plotisha-selected-stroke`, `--plotisha-selected-width` | `#0f172a`, `3` |
| `--plotisha-hover-stroke` | `#0f172a` |
| `--plotisha-dimmed-opacity` | `0.15` |
| `--plotisha-boundary-color` | `#0284c7` |
| `--plotisha-font-family`, `--plotisha-font-size` | `system-ui`, `14px` |
| `--plotisha-radius` | `12px`: panels, cards and inputs; also the map's corners unless `--plotisha-map-radius` is set |
| `--plotisha-map-radius` | the value of `--plotisha-radius` |
| `--plotisha-cta-radius` | `10px`: CTA buttons only (not derived from `--plotisha-radius`; set it too for fully rounded buttons) |
| `--plotisha-space` | `16px` |
| `--plotisha-panel-bg`, `--plotisha-panel-text`, `--plotisha-panel-muted` | `#ffffff`, `#0f172a`, `#475569` |
| `--plotisha-panel-border`, `--plotisha-panel-shadow`, `--plotisha-panel-width` | `rgba(15,23,42,.1)`, soft shadow, `340px` |
| `--plotisha-sheet-max-height` | `72%` |
| `--plotisha-focus-ring` | `#2563eb` |
| `--plotisha-color-error`, `--plotisha-color-success` | `#b91c1c`, `#047857` |
| `--plotisha-input-bg` | `#ffffff` |

Priority for plot colours: `config.statusColors`, then the `status-colors` attribute, then `--plotisha-status-*`, then the defaults.

### Parts

```css
plotisha-map::part(details) { border: 1px solid #e5e7eb; }
```

- `<plotisha-map>`: `frame`, `map`, `details`, `overlay`.
- Inside the details: `panel`, `title`, `status`, `images`, `field`, `cta`, `cta-primary`, `cta-secondary`, `close`.
- Inside the form: `form`, `input`, `message`.
- Inside the legend: `legend`.

Parts inside the details are in nested shadow roots, so theme those with the custom properties above.

## Google Maps

```js
import "@plotisha/engine-elements";
import "@plotisha/engine-elements/google";
```

```html
<plotisha-map provider="google" google-api-key="SITE_GOOGLE_MAPS_KEY" google-map-id="OPTIONAL_MAP_ID" api-key="pk_live_…" project="…"></plotisha-map>
```

Use the site owner's own Google Maps JavaScript API key, restricted to their domains. Google Maps only loads when `provider` is `"google"`. On a CDN, load `plotisha-engine-google.js` instead of `plotisha-engine.js`.

## Accessibility and motion

Built in:
- a keyboard plot list;
- focus moves to the details and returns on close;
- screen-reader announcements;
- labelled form fields with inline errors;
- 44 px touch targets;
- `prefers-reduced-motion` support.

If you change colours, keep text contrast at WCAG AA (4.5:1) for `--plotisha-color-primary` against `--plotisha-color-on-primary`.
