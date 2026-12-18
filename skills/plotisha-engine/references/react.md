# React and Next.js

```bash
npm install @plotisha/engine-react
```

`@plotisha/engine-react` exports `PlotishaMap`, `PlotishaPlotDetails`, `PlotishaLegend`, `loadPlotishaElements` and the types (`PlotishaMapConfig`, `CtaConfig`, `PlotRef`, …). The module is marked `"use client"` and loads the Web Components in the browser only, so it is safe with server rendering.

## Component

```tsx
import { useMemo, useRef, useState, type CSSProperties } from "react";
import { PlotishaMap, type PlotishaMapConfig, type PlotishaMapElement } from "@plotisha/engine-react";

export function PlotMap() {
  const ref = useRef<PlotishaMapElement>(null);
  const [message, setMessage] = useState("");

  const config = useMemo<PlotishaMapConfig>(
    () => ({
      apiKey: import.meta.env.VITE_PLOTISHA_KEY, // publishable key (Next.js: process.env.NEXT_PUBLIC_PLOTISHA_KEY)
      project: "kibaoni-chunya-mjini-chokaa-chunya-plots",
      details: { fields: ["price", "areaSize", "plotUsage", "location", "paymentTemplate"] },
      ctas: [
        { id: "buy", label: "I want this plot", action: { type: "inquiry", inquiryType: "PLOT_PURCHASE" } },
        { id: "visit", label: "Book a site visit", variant: "outline", action: { type: "inquiry", inquiryType: "SITE_VISIT" } },
        { id: "call", label: "Call us", variant: "ghost", action: { type: "event" } },
      ],
    }),
    [],
  );

  return (
    <>
      <PlotishaMap
        ref={ref}
        config={config}
        legend
        style={{ "--plotisha-height": "520px", "--plotisha-color-primary": "#1d4ed8" } as CSSProperties}
        onReady={(e) => setMessage(`${e.detail.counts.available} plots available`)}
        onPlotSelect={(e) => setMessage(`Plot ${e.detail.plot.plotNumber}`)}
        onCtaClick={(e) => {
          if (e.detail.ctaId === "call") window.location.href = "tel:+255700000000";
        }}
        onInquirySuccess={(e) => setMessage(`Thanks! Reference ${e.detail.inquiry.id}`)}
        onError={(e) => console.error(e.detail.code, e.detail.message)}
      />
      <p>{message}</p>
      <button onClick={() => ref.current?.fitProject()}>Show the whole project</button>
    </>
  );
}
```

Event props map one-to-one to the element's events:

| Prop | Event |
|---|---|
| `onReady` | `plotisha-ready` |
| `onError` | `plotisha-error` |
| `onPlotSelect` | `plotisha-plot-select` |
| `onPlotDeselect` | `plotisha-plot-deselect` |
| `onCtaClick` | `plotisha-cta-click` |
| `onInquirySubmit` | `plotisha-inquiry-submit` |
| `onInquirySuccess` | `plotisha-inquiry-success` |
| `onInquiryError` | `plotisha-inquiry-error` |

Props:
- Connection: `apiKey`, `project`, `endpoint`.
- Configuration: `config` (wins over the individual props), `provider`, `googleApiKey`, `googleMapId`, `selectedPlot`, `detailsLayout`, `legend`, `scrollWheelZoom`.
- Element: `id`, `className`, `style`.
- Events: `onReady`, `onError`, `onPlotSelect`, `onPlotDeselect`, `onCtaClick`, `onInquirySubmit`, `onInquirySuccess`, `onInquiryError`. Each gets a `CustomEvent` with a typed `detail`.

The `ref` gives you the element, with `selectPlot(id)`, `clearSelection()`, `fitProject()`, `refresh()` and `getState()`.

- Keep `config` stable (`useMemo`, or a module constant). A new object on every render reconfigures the map.
- To prevent the built-in behaviour, call `e.preventDefault()` in `onPlotSelect`, `onCtaClick` or `onInquirySubmit`.
- `provider="google"` loads the Google renderer for you. Pass `googleApiKey`.

## Next.js (App Router)

Event handlers are functions, so render the map from a Client Component:

```tsx
// app/plots/PlotMap.tsx
"use client";
import { useMemo } from "react";
import { PlotishaMap, type PlotishaMapConfig } from "@plotisha/engine-react";

export default function PlotMap({ project }: { project: string }) {
  const config = useMemo<PlotishaMapConfig>(
    () => ({
      apiKey: process.env.NEXT_PUBLIC_PLOTISHA_KEY!, // publishable pk_ key only
      project,
      ctas: [{ id: "buy", label: "I want this plot", action: { type: "inquiry", inquiryType: "PLOT_PURCHASE" } }],
    }),
    [project],
  );
  return <PlotishaMap config={config} legend onInquirySuccess={(e) => console.log(e.detail.inquiry.id)} />;
}
```

```tsx
// app/plots/page.tsx (Server Component)
import PlotMap from "./PlotMap";
export default function Page() {
  return <PlotMap project="kibaoni-chunya-mjini-chokaa-chunya-plots" />;
}
```

`.env.local`: `NEXT_PUBLIC_PLOTISHA_KEY=pk_test_…`. Never expose a `pe_` key with `NEXT_PUBLIC_`.

Server-side Engine calls with a secret key, for example a Route Handler or Server Action that creates projects or reads inquiries, use `process.env.PLOTISHA_ENGINE_KEY` (no `NEXT_PUBLIC_` prefix) and `@plotisha/engine-core` or `fetch`. See [api-integration](api-integration.md).

## Details or legend outside the map

```tsx
<PlotishaMap id="plots" config={config} detailsLayout="none" />
<aside>
  <PlotishaPlotDetails for="plots" />
  <PlotishaLegend for="plots" />
</aside>
```

## Using the raw element instead

React 19 supports custom elements, so `<plotisha-map api-key="…" project="…" />` also works after `import "@plotisha/engine-elements"` on the client. Prefer `@plotisha/engine-react`: it adds typed props and events, and works on React 18.
