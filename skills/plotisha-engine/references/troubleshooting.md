# Troubleshooting

Start with the browser console and the `plotisha-error` event:

```js
map.addEventListener("plotisha-error", (e) => console.error(e.detail.code, e.detail.message));
```

With development keys the map's error card shows the same code.

| Symptom / code | Cause | Fix |
|---|---|---|
| Card: "Set the api-key … and project" (`CONFIG_INVALID`) | Missing or malformed key, or missing project | Set both. Keys look like `pk_test_` + 43 characters. |
| `ENGINE_KEY_INVALID` | Wrong, revoked or rotated key | Copy the key again from plotisha.tech → Console → API keys. |
| `ENGINE_KEY_EXPIRED` | Trial or paid period ended (publishable keys follow the plan) | Request production access in the console (Billing). Development keys don't expire. |
| `ENGINE_ORIGIN_NOT_ALLOWED` | `pk_live_` used on an origin not listed, or from a server | Add the exact origin (scheme + host + port, no path) under **Website**. On servers, use a secret key. |
| `ENGINE_OPERATION_NOT_ALLOWED` | A publishable key called a write or private read, or `pe_live_` from a browser | Move that call to your server with a secret key. |
| `ENGINE_RATE_LIMITED` | Too many requests | Cache project and map data. Don't poll. The element caches for 60 s. |
| `NOT_FOUND` | Wrong project id or slug, or the project belongs to another company | Check the slug in `engineProjects`. A production key doesn't see test or demo projects. |
| `VALIDATION_FAILED` on an inquiry | A field failed the API rules | Field messages show in the form. Phone must look like `+255712345678`; a site visit needs a future date. |
| The map area is empty or grey | No height | Set `--plotisha-height` or give the element a height. |
| Plots draw but the tiles stay blank | Tile provider blocked the request | Check `tile-url` and the provider's referrer rules. For heavy traffic, use your own tile provider instead of tile.openstreetmap.org. |
| `provider="google"` card | Google renderer not imported, or no key | `import "@plotisha/engine-elements/google"` (CDN: `plotisha-engine-google.js`) and set `google-api-key`. |
| React: nothing renders on the server | Expected | The map renders in the browser only. |
| Next.js: "functions cannot be passed to Client Components" | Handlers passed from a Server Component | Put `<PlotishaMap>` in a `"use client"` component. |
| Vue: `[Vue warn]: Failed to resolve component: plotisha-map` | `isCustomElement` not set | Add it to the Vue plugin (Vite) or `vue.compilerOptions` (Nuxt). |
| Vue: config ignored | Bound as an attribute | Use `:config.prop="config"`. |
| Angular: "'plotisha-map' is not a known element" | Schema missing | Add `schemas: [CUSTOM_ELEMENTS_SCHEMA]`. |
| `window is not defined` during SSR | Elements imported on the server | Import them on the client only (`useEffect`, `onMount`, `afterNextRender`, a `.client` plugin). |
| Inquiries arrive but no one is notified | Sent with a development key (`isTest: true`) | Use `pk_live_` on the live site. Test inquiries never notify. |
| Plots you expected are missing | They have no usable geometry, or a filter is set | Check `engineProjectMap` and `getState().visiblePlots`. |

Still stuck? Try the same operation with the **Run request** buttons at https://plotisha.tech/docs, using the same key.
