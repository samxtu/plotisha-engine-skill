# Angular

```bash
npm install @plotisha/engine-elements
```

Register the elements once:

```ts
// main.ts
import { bootstrapApplication } from "@angular/platform-browser";
import "@plotisha/engine-elements";
import { AppComponent } from "./app/app";

bootstrapApplication(AppComponent);
```

Allow custom elements in the component that uses them:

```ts
import { CUSTOM_ELEMENTS_SCHEMA, Component, signal } from "@angular/core";
import type { PlotishaCtaClickDetail, PlotishaMapConfig } from "@plotisha/engine-elements";
import { environment } from "../environments/environment";

@Component({
  selector: "app-plot-map",
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <plotisha-map
      class="plots"
      legend
      [config]="config"
      (plotisha-ready)="status.set('ready')"
      (plotisha-plot-select)="status.set('selected')"
      (plotisha-cta-click)="onCta($event)"
      (plotisha-inquiry-success)="status.set('Thank you!')"
    ></plotisha-map>
    <p>{{ status() }}</p>
  `,
  styles: [`.plots { --plotisha-height: 520px; --plotisha-color-primary: #1d4ed8; }`],
})
export class PlotMapComponent {
  readonly status = signal("");
  readonly config: PlotishaMapConfig = {
    apiKey: environment.plotishaKey, // publishable key
    project: "kibaoni-chunya-mjini-chokaa-chunya-plots",
    ctas: [
      { id: "buy", label: "I want this plot", action: { type: "inquiry", inquiryType: "PLOT_PURCHASE" } },
      { id: "call", label: "Call us", variant: "outline", action: { type: "event" } },
    ],
  };

  onCta(event: Event) {
    const { ctaId } = (event as CustomEvent<PlotishaCtaClickDetail>).detail;
    if (ctaId === "call") window.location.href = "tel:+255700000000";
  }
}
```

- `[config]="config"` sets the property. Events bind by exact name, as in `(plotisha-plot-select)`. Cast `$event` to `CustomEvent<…Detail>`.
- Leaflet is CommonJS. Silence the build warning with `"allowedCommonJsDependencies": ["leaflet"]` in `angular.json` (build options).
- `@ViewChild` with an `ElementRef<HTMLElementTagNameMap["plotisha-map"]>` gives you `selectPlot(id)`, `fitProject()`, …

## Angular SSR

Load the elements in the browser only:

```ts
import { afterNextRender, Component, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";

@Component({ /* … */ schemas: [CUSTOM_ELEMENTS_SCHEMA] })
export class PlotMapComponent {
  constructor() {
    afterNextRender(() => import("@plotisha/engine-elements"));
  }
}
```

Don't import `@plotisha/engine-elements` in `main.server.ts`, or anywhere that runs on the server.
