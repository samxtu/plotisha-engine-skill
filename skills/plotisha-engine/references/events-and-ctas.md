# Calls to action and events

## CTAs

CTAs are the buttons in the plot details. Configure them in `config.ctas` (or the `ctas` attribute as JSON).

```js
map.config = {
  ...map.config,
  ctas: [
    { id: "buy", label: "I want this plot", action: { type: "inquiry", inquiryType: "PLOT_PURCHASE" } },
    { id: "visit", label: "Book a site visit", variant: "outline",
      action: { type: "inquiry", inquiryType: "SITE_VISIT", fields: ["email"], successMessage: "See you on site!" } },
    { id: "question", label: "Ask a question", variant: "ghost",
      action: { type: "inquiry", inquiryType: "GENERAL", fields: ["email", "message"] }, showFor: ["AVAILABLE", "RESERVED", "SOLD"] },
    { id: "whatsapp", label: "WhatsApp", color: "#25d366", textColor: "#052e16",
      action: { type: "link", href: "https://wa.me/255700000000?text=Plot%20{plotNumber}", target: "_blank" } },
    { id: "reserve", label: "Reserve online", action: { type: "event" } },
  ],
};
```

| Field | Required | |
|---|---|---|
| `id` | yes | Unique; returned in events. |
| `label` | yes | Button text. |
| `action` | yes | `{ type: "inquiry", inquiryType, fields?, referralCode?, successMessage? }`, `{ type: "event" }` or `{ type: "link", href, target? }`. |
| `variant` | | `primary` (default), `secondary`, `outline`, `ghost`. |
| `color`, `textColor` | | Per-button colours. |
| `showFor` | | States that show it. Default `["AVAILABLE"]`, so reserved and sold plots show no buttons. Add `"RESERVED"` or `"SOLD"` for buttons that make sense there (e.g. "Contact us", "Join the waiting list"). |
| `order` | | Lower first. Default: array position. |
| `hidden` | | Boolean. |

### What each action does

- **`inquiry`**: opens the built-in form for the selected plot.
  - Fields: name and phone are always asked for. `fields` adds `email`, `message` or `preferredVisitDate`; the default is `["email", "message"]`, and `SITE_VISIT` always asks for a future date.
  - Validation runs before sending, with the same rules as the API.
  - While sending, the button shows "Sending…" and is disabled, so a double click sends **one** request. The API also folds repeats within 10 minutes into one inquiry.
  - On success the form shows `successMessage` or a default thank-you. With a development key it adds "(Test inquiry: no notification was sent.)".
  - On error, field errors appear next to the fields and other errors in an alert.
  - The inquiry goes to the company's Plotisha inbox. Production inquiries notify the team.
- **`event`**: no built-in behaviour. It never opens a form or navigates, so there is no need to call `preventDefault()`. Handle `plotisha-cta-click` (React: `onCtaClick`) and check `event.detail.ctaId`. Use it for the site's own form, a checkout, a reservation flow or a phone call.
- **`link`**: navigates to `href`. `{plotId}`, `{plotNumber}`, `{blockNumber}`, `{projectId}` and `{projectSlug}` are URL-encoded and filled in.

There is **no** built-in reservation or payment action. Engine's browser-safe write is `engineSubmitInquiry` only.

### Replacing the built-in form

```js
map.addEventListener("plotisha-cta-click", (event) => {
  if (event.detail.cta.action.type === "inquiry") {
    event.preventDefault();               // stop the built-in form
    openMyModal(event.detail.plot);       // your own UI
  }
});
```

Or keep the form but send the inquiry yourself (to your CRM, for example):

```js
map.addEventListener("plotisha-inquiry-submit", async (event) => {
  event.preventDefault();                 // the form shows its success message
  await fetch("/api/leads", { method: "POST", body: JSON.stringify(event.detail.input) });
});
```

## Events

All events bubble and are `composed`, so you can listen on the element or any ancestor. In frameworks, bind them by name (see each framework file).

| Event | `event.detail` | Cancelable → effect |
|---|---|---|
| `plotisha-ready` | `{ project, counts }` | |
| `plotisha-error` | `{ code, message, error }` | |
| `plotisha-plot-select` | `{ plotId, plot }` | stop the selection |
| `plotisha-plot-deselect` | `{ plotId }` | |
| `plotisha-cta-click` | `{ ctaId, cta, plot }` | stop the built-in form / link |
| `plotisha-inquiry-submit` | `{ ctaId, plot, input }` | you send it; the form shows success |
| `plotisha-inquiry-success` | `{ ctaId, plot, inquiry }` | |
| `plotisha-inquiry-error` | `{ ctaId, plot, error, fieldErrors }` | |

`plot` (a `PlotRef`) contains:
- `id`, `plotNumber`, `blockNumber`, `status`, `price`, `areaSize`, `plotUsage`;
- `details`: the full `enginePlot` record (`location`, `images`, `paymentTemplate`, `project`, …) once it has loaded, otherwise `null`.

`inquiry` is `{ id, status, inquiryType, isTest, createdAt }`. `input` is the `EngineInquiryInput` about to be sent.

`error.code` is one of `ENGINE_KEY_INVALID`, `ENGINE_KEY_EXPIRED`, `ENGINE_COMPANY_INACTIVE`, `ENGINE_ORIGIN_NOT_ALLOWED`, `ENGINE_OPERATION_NOT_ALLOWED`, `ENGINE_RATE_LIMITED`, `BAD_USER_INPUT`, `NOT_FOUND`, `VALIDATION_FAILED`, `NETWORK_ERROR`, `TIMEOUT`, `CONFIG_INVALID` or `UNKNOWN`.

### Typical handlers

```js
map.addEventListener("plotisha-ready", (e) => (heading.textContent = `${e.detail.counts.available} plots available`));
map.addEventListener("plotisha-plot-select", (e) => history.replaceState(null, "", `?plot=${e.detail.plotId}`));
map.addEventListener("plotisha-inquiry-success", (e) => gtag("event", "generate_lead", { plot: e.detail.plot.plotNumber }));
map.addEventListener("plotisha-error", (e) => console.error(e.detail.code, e.detail.message));
```

To open a plot from the URL: `<plotisha-map selected-plot="PLOT_ID">` or `map.selectPlot(id)` after `plotisha-ready`.
