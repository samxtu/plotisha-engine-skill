# Vue 3 and Nuxt

```bash
npm install @plotisha/engine-elements
```

## Vite + Vue

Tell Vue that `plotisha-*` tags are custom elements:

```js
// vite.config.js
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("plotisha-") } } })],
});
```

```js
// main.js
import { createApp } from "vue";
import "@plotisha/engine-elements";
import App from "./App.vue";
createApp(App).mount("#app");
```

```vue
<!-- PlotMap.vue -->
<script setup>
import { ref } from "vue";

const status = ref("");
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

<template>
  <plotisha-map
    class="plots"
    legend
    :config.prop="config"
    @plotisha-ready="(e) => (status = `${e.detail.counts.available} available`)"
    @plotisha-plot-select="(e) => (status = `Plot ${e.detail.plot.plotNumber}`)"
    @plotisha-cta-click="onCta"
    @plotisha-inquiry-success="status = 'Thank you!'"
  ></plotisha-map>
  <p>{{ status }}</p>
</template>

<style>
.plots { --plotisha-height: 520px; --plotisha-color-primary: #1d4ed8; }
</style>
```

- Bind `config` with **`:config.prop`**: `.prop` passes the object as a property, not a string attribute.
- Events use their exact names with `@`: `@plotisha-plot-select`, `@plotisha-cta-click`, `@plotisha-inquiry-success`.
- A template ref gives you the element: `mapRef.value.selectPlot(id)`, `.fitProject()`.
- If `config` is reactive, replace the whole object to update the map (`config.value = { ...config.value, legend: true }`).

## Nuxt 3

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  vue: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("plotisha-") } },
  runtimeConfig: { public: { plotishaKey: "" } }, // NUXT_PUBLIC_PLOTISHA_KEY=pk_live_…
});
```

```ts
// plugins/plotisha.client.ts (.client = browser only)
export default defineNuxtPlugin(async () => {
  await import("@plotisha/engine-elements");
});
```

```vue
<template>
  <ClientOnly>
    <plotisha-map :config.prop="config" legend />
  </ClientOnly>
</template>

<script setup>
const { public: env } = useRuntimeConfig();
const config = { apiKey: env.plotishaKey, project: "kibaoni-chunya-mjini-chokaa-chunya-plots" };
</script>
```
