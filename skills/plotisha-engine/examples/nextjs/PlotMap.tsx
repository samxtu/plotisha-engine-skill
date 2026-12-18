// app/plots/PlotMap.tsx — Client Component (event handlers are functions).
"use client";
import { useMemo, type CSSProperties } from "react";
import { PlotishaMap, type PlotishaMapConfig } from "@plotisha/engine-react";

export default function PlotMap({ project }: { project: string }) {
  const config = useMemo<PlotishaMapConfig>(
    () => ({
      apiKey: process.env.NEXT_PUBLIC_PLOTISHA_KEY!, // publishable key only (pk_…)
      project,
      ctas: [
        { id: "buy", label: "I want this plot", action: { type: "inquiry", inquiryType: "PLOT_PURCHASE" } },
        { id: "visit", label: "Book a site visit", variant: "outline", action: { type: "inquiry", inquiryType: "SITE_VISIT" } },
      ],
    }),
    [project],
  );
  return (
    <PlotishaMap
      config={config}
      legend
      style={{ "--plotisha-height": "560px" } as CSSProperties}
      onInquirySuccess={(e) => console.log("Lead", e.detail.inquiry.id)}
    />
  );
}
