# Svelte and SvelteKit

```bash
npm install @plotisha/engine-elements
```

## Svelte 5

```svelte
<script>
  import "@plotisha/engine-elements";

  let status = $state("");
  const config = {
    apiKey: import.meta.env.VITE_PLOTISHA_KEY, // publishable key
    project: "kibaoni-chunya-mjini-chokaa-chunya-plots",
    ctas: [
      { id: "buy", label: "I want this plot", action: { type: "inquiry", inquiryType: "PLOT_PURCHASE" } },
      { id: "call", label: "Call us", variant: "outline", action: { type: "event" } },
    ],
  };

  function onCta(e) {
    if (e.detail.ctaId === "call") window.location.href = "tel:+255700000000";
  }
</script>

<plotisha-map
  class="plots"
  legend
  {config}
  onplotisha-ready={(e) => (status = `${e.detail.counts.available} available`)}
  onplotisha-plot-select={(e) => (status = `Plot ${e.detail.plot.plotNumber}`)}
  onplotisha-cta-click={onCta}
  onplotisha-inquiry-success={() => (status = "Thank you!")}
></plotisha-map>
<p>{status}</p>

<style>
  .plots { --plotisha-height: 520px; --plotisha-color-primary: #1d4ed8; }
</style>
```

- `{config}` sets the property, because Svelte passes objects to custom elements as properties.
- Svelte 5 events are `on` plus the event name: `onplotisha-plot-select`.
- In **Svelte 4**, use `on:plotisha-plot-select={…}`.
- `bind:this={map}` gives you the element: `map.selectPlot(id)`, `map.fitProject()`.

## SvelteKit

Import the elements in the browser only:

```svelte
<script>
  import { onMount } from "svelte";
  import { PUBLIC_PLOTISHA_KEY } from "$env/static/public";

  let ready = $state(false);
  onMount(async () => {
    await import("@plotisha/engine-elements");
    ready = true;
  });
  const config = { apiKey: PUBLIC_PLOTISHA_KEY, project: "kibaoni-chunya-mjini-chokaa-chunya-plots" };
</script>

{#if ready}
  <plotisha-map {config} legend></plotisha-map>
{/if}
```

Only the **publishable** key may be a `PUBLIC_` variable. A secret key goes in `$env/static/private`, used in `+page.server.js` or `+server.js`.
