<script setup>
import { ref } from "vue";

const lastEvent = ref("none");

const config = {
  apiKey: import.meta.env.VITE_PLOTISHA_KEY, // publishable key (pk_test_… / pk_live_…)
  project: import.meta.env.VITE_PLOTISHA_PROJECT, // project id or slug
  legend: true,
  details: { fields: ["price", "areaSize", "plotUsage", "location", "paymentTemplate"] },
  ctas: [
    { id: "buy", label: "I want this plot", action: { type: "inquiry", inquiryType: "PLOT_PURCHASE" } },
    { id: "visit", label: "Book a site visit", variant: "outline", action: { type: "inquiry", inquiryType: "SITE_VISIT" } },
    { id: "contact", label: "Contact us", variant: "ghost", action: { type: "event" } },
  ],
};

function onCta(event) {
  if (event.detail.ctaId === "contact") {
    lastEvent.value = `contact: plot ${event.detail.plot.plotNumber}`;
  }
}
</script>

<template>
  <div style="font-family: system-ui, sans-serif; max-width: 1000px; margin: 0 auto; padding: 24px">
    <header><h1>Mbeya Estates</h1><p>Plots for homes and business in Mbeya.</p></header>
    <section id="plots">
      <h2>Our plots</h2>
      <plotisha-map
        class="plots"
        legend
        :config.prop="config"
        @plotisha-ready="lastEvent = 'plotisha-ready'"
        @plotisha-plot-select="lastEvent = 'plotisha-plot-select'"
        @plotisha-cta-click="onCta"
        @plotisha-inquiry-success="lastEvent = 'plotisha-inquiry-success'"
      ></plotisha-map>
      <p>Last event: <output id="last-event">{{ lastEvent }}</output></p>
    </section>
  </div>
</template>

<style>
.plots {
  --plotisha-height: 520px;
  --plotisha-color-primary: #1d4ed8;
  --plotisha-radius: 14px;
}
</style>
