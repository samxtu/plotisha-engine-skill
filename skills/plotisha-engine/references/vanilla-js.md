# Plain HTML and vanilla JavaScript

## CDN

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <script type="module" src="https://cdn.jsdelivr.net/npm/@plotisha/engine-elements@0.1/dist/cdn/plotisha-engine.js"></script>
  <style>
    plotisha-map { --plotisha-height: 560px; --plotisha-color-primary: #1d4ed8; }
  </style>
</head>
<body>
  <plotisha-map id="plots" legend></plotisha-map>
  <p id="status" role="status"></p>

  <script type="module">
    const map = document.getElementById("plots");
    const status = document.getElementById("status");

    map.config = {
      apiKey: "pk_live_YOUR_PUBLISHABLE_KEY", // safe in page source; works only from your allowed origins
      project: "your-project-slug",
      details: { fields: ["price", "areaSize", "plotUsage", "location", "paymentTemplate"] },
      ctas: [
        { id: "buy", label: "I want this plot", action: { type: "inquiry", inquiryType: "PLOT_PURCHASE" } },
        { id: "visit", label: "Book a site visit", variant: "outline", action: { type: "inquiry", inquiryType: "SITE_VISIT" } },
        { id: "call", label: "Call us", variant: "ghost", action: { type: "event" }, showFor: ["AVAILABLE", "RESERVED"] },
      ],
    };

    map.addEventListener("plotisha-ready", (e) => (status.textContent = `${e.detail.counts.available} plots available`));
    map.addEventListener("plotisha-cta-click", (e) => {
      if (e.detail.ctaId === "call") location.href = "tel:+255700000000";
    });
    map.addEventListener("plotisha-inquiry-success", (e) => console.log("Lead", e.detail.inquiry.id));
    map.addEventListener("plotisha-error", (e) => console.error(e.detail.code, e.detail.message));

    // Open a plot from the URL, e.g. ?plot=PLOT_ID
    const plot = new URLSearchParams(location.search).get("plot");
    if (plot) map.addEventListener("plotisha-ready", () => map.selectPlot(plot), { once: true });
  </script>
</body>
</html>
```

Attributes alone are enough for a basic map: `<plotisha-map api-key="…" project="…" legend></plotisha-map>`. CTAs can also be a JSON attribute, `ctas='[{"id":"buy","label":"Buy","action":{"type":"inquiry","inquiryType":"PLOT_PURCHASE"}}]'`, but the `config` property is easier to read.

## With a bundler (Vite, webpack, Parcel)

```js
import "@plotisha/engine-elements";
const map = document.querySelector("plotisha-map");
map.config = { apiKey: import.meta.env.VITE_PLOTISHA_KEY, project: "your-project-slug" };
```

## WordPress and other CMSs

Add the CDN `<script type="module">` to the theme's head, or with a header-scripts plugin, then paste the `<plotisha-map …>` tag into an HTML block. Add the site's origin under **Website** in the plotisha.tech console.

## Several maps on one page

Each `<plotisha-map>` is independent. Requests for the same project share one cache inside each element.
