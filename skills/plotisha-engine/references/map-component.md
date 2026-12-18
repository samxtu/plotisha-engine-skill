# `<plotisha-map>`

Draws one project: its boundary and every plot coloured by state.
- Tapping or clicking a plot selects it and zooms to it.
- The details open as a panel on containers at least 640 px wide, and as a bottom sheet on narrower ones.
- Keyboard users focus the plot list (Tab), then press the arrow keys and Enter; Escape closes the details.

## Attributes and properties

| Attribute | Property | Type / values | Default |
|---|---|---|---|
| `api-key` | `apiKey` | publishable key | |
| `project` | `project` | project id or slug | |
| `endpoint` | `endpoint` | URL | `https://api.plotisha.tech/engine/graphql` |
| `provider` | `provider` | `osm` \| `google` | `osm` |
| `legend` | `legend` | boolean | `false` |
| `selected-plot` | `selectedPlot` | plot id | |
| `selectable` | `selectable` | `all` \| `available` | `all` |
| `details-layout` | `detailsLayout` | `auto` \| `panel` \| `sheet` \| `none` | `auto` |
| `details-fields` | `detailsFields` | comma list of detail fields | |
| `tile-url` | `tileUrl` | XYZ URL | OpenStreetMap |
| `tile-attribution` | `tileAttribution` | HTML | |
| `google-api-key` | `googleApiKey` | the site's Google Maps key | |
| `google-map-id` | `googleMapId` | Google Map ID | |
| `scroll-wheel-zoom` | `scrollWheelZoom` | boolean | `false` |
| `status-colors` | `statusColors` | JSON `{"AVAILABLE":"#…"}` | |
| `ctas` | `ctas` | JSON array of CTA configs | |
| `currency` | `currency` | ISO code | `TZS` |
| `locale` | `locale` | BCP 47 | `en-TZ` |
| | `config` | `PlotishaMapConfig` object (wins over attributes) | |

Prefer the `config` **property** for anything structured (CTAs, colours, fields, view, tiles). Set it from JavaScript or a framework property binding. Attributes are strings.

## Methods

`selectPlot(id)`, `clearSelection()`, `fitProject()`, `refresh()`, `getState()`.

`getState()` returns:
- `status`: `idle`, `loading`, `ready` or `error`;
- `error`;
- `project`;
- `plots` and `visiblePlots`;
- `counts` `{ total, available, reserved, sold }`;
- `selectedPlotId` and `hoveredPlotId`;
- `detail` `{ status, plot, error }`.

## Detail fields

`plotNumber`, `blockNumber`, `status`, `price`, `areaSize`, `calculatedAreaSize`, `plotUsage`, `location`, `project`, `paymentTemplate`, `images`.

The title ("Plot 12, Block A") and the status are always shown. The default fields, in order, are `images`, `price`, `areaSize`, `plotUsage`, `location` and `paymentTemplate`. `images` and `paymentTemplate` appear once the plot's details have loaded, and only when the plot has them.

## Basemaps

- **Default:** OpenStreetMap tiles, with attribution. The public OSM tile server is for light use; for a busy production site, set your own provider:

```html
<plotisha-map
  tile-url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png"
  tile-attribution='&copy; OpenStreetMap contributors &copy; CARTO'
  …></plotisha-map>
```

- **Google Maps:** see [configuration](configuration.md#google-maps).

## Other elements

- `<plotisha-plot-details for="MAP_ID">`: the selected plot's details anywhere on the page. Set the map's `details-layout="none"`.
- `<plotisha-legend for="MAP_ID">`: status colours and counts. The map's own `legend` attribute draws it inside the map instead.
- `<plotisha-inquiry-form>`: used inside the details. Don't place it yourself.

```html
<plotisha-map id="plots" details-layout="none" api-key="pk_test_…" project="…"></plotisha-map>
<plotisha-plot-details for="plots"></plotisha-plot-details>
<plotisha-legend for="plots"></plotisha-legend>
```
