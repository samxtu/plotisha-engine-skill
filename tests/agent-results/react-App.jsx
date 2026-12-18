import { useMemo, useState } from "react";
import { PlotishaMap } from "@plotisha/engine-react";

export default function App() {
  const [lastEvent, setLastEvent] = useState("none");

  // Keep the config stable (useMemo) so the map is not reconfigured on every render.
  const config = useMemo(
    () => ({
      apiKey: import.meta.env.VITE_PLOTISHA_KEY, // publishable pk_ key only
      project: import.meta.env.VITE_PLOTISHA_PROJECT,
      details: { fields: ["price", "areaSize", "plotUsage", "location", "paymentTemplate"] },
      ctas: [
        { id: "buy", label: "I want this plot", action: { type: "inquiry", inquiryType: "PLOT_PURCHASE" } },
        { id: "visit", label: "Book a site visit", variant: "outline", action: { type: "inquiry", inquiryType: "SITE_VISIT" } },
        { id: "contact", label: "Contact us", variant: "ghost", action: { type: "event" } },
      ],
    }),
    [],
  );

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 1000, margin: "0 auto", padding: 24 }}>
      <header><h1>Kilima Land Ltd</h1><p>Surveyed plots in Mbeya and Dar es Salaam.</p></header>
      <section id="plots">
        <h2>Available plots</h2>
        <PlotishaMap
          config={config}
          legend
          style={{ "--plotisha-height": "520px", "--plotisha-color-primary": "#1d4ed8", "--plotisha-radius": "14px" }}
          onReady={() => setLastEvent("plotisha-ready")}
          onPlotSelect={() => setLastEvent("plotisha-plot-select")}
          onCtaClick={(e) => {
            if (e.detail.ctaId === "contact") setLastEvent(`contact: plot ${e.detail.plot.plotNumber}`);
          }}
          onInquirySuccess={() => setLastEvent("plotisha-inquiry-success")}
          onError={(e) => console.error(e.detail.code, e.detail.message)}
        />
        <p>
          Last event: <output id="last-event">{lastEvent}</output>
        </p>
      </section>
      <footer><p>© Kilima Land Ltd</p></footer>
    </div>
  );
}
