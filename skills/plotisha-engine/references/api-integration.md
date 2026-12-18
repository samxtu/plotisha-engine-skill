# Plotisha Engine API integration

## Endpoint and request format

- `POST https://api.plotisha.tech/engine/graphql`
- Headers: `Content-Type: application/json` and `X-Plotisha-Engine-Key: <key>`. `Authorization: Bearer <key>` also works.
- Body: `{ "query": "…", "variables": { … } }`.
- No cookies or user sessions: the key alone identifies the company. Every query sees only that company's data.

```js
// Node.js 18+ (server) — secret key from the environment
const res = await fetch("https://api.plotisha.tech/engine/graphql", {
  method: "POST",
  headers: { "Content-Type": "application/json", "X-Plotisha-Engine-Key": process.env.PLOTISHA_ENGINE_KEY },
  body: JSON.stringify({ query: "{ engineCompany { id name } }" }),
});
const { data, errors } = await res.json();
if (errors) throw new Error(`${errors[0].extensions?.code}: ${errors[0].message}`);
```

Or use the typed client: `npm install @plotisha/engine-core`.

```ts
import { createEngineClient } from "@plotisha/engine-core";
const engine = createEngineClient({ apiKey: process.env.PLOTISHA_ENGINE_KEY! });
const { project, map } = await engine.getProjectWithMap("your-project-slug");
```

`createEngineClient` options: `apiKey`, `endpoint`, `fetch`, `timeoutMs` (15000), `retries` (1, queries only) and `cacheTtlMs` (60000).

Methods: `request`, `getProjectWithMap`, `getPlot`, `listPlots`, `getCompany`, `submitInquiry` and `clearCache`.

## Keys

| Prefix | Kind | Environment | Where | Can call |
|---|---|---|---|---|
| `pk_test_` | publishable | development | web pages, apps | public reads + `engineSubmitInquiry` |
| `pk_live_` | publishable | production | web pages on allowed origins | public reads + `engineSubmitInquiry` |
| `pe_test_` | secret | development | server (or the plotisha.tech docs) | every operation; writes are test data |
| `pe_live_` | secret | production | **server only** | every operation |

The public reads are `engineCompany`, `engineProjects`, `engineProject`, `enginePlots`, `enginePlot` and `engineProjectMap`.

- Keys are in the plotisha.tech console under **API keys**: plotisha.tech → Console. Each company gets a development and a production key of each kind; the production keys need a trial or paid plan.
- **Development keys** read the company's own projects plus Plotisha's shared demo project (`kibaoni-chunya-mjini-chokaa-chunya-plots`). Projects, plots, clients and inquiries they create are **test data** (`isTest: true`): no notifications are sent, production keys never see it, and `engineDeleteTestData` removes it.
- **`pk_live_`** needs an `Origin` header from the website's allowed origins (console → **Website**, up to 3, such as `https://www.example.co.tz`; `http://localhost` is allowed for development). Server calls with a `pk_live_` key are refused.
- **`pe_live_`**: operations that change data or read clients or inquiries refuse it when the request comes from a browser (has an `Origin`). Call them from your server.

### Security checklist

- Secret keys live in server environment variables (`PLOTISHA_ENGINE_KEY`), never in client bundles, `NEXT_PUBLIC_*`, `VITE_*` or `PUBLIC_*` variables, or a repository.
- If the browser needs an operation a publishable key can't call, add a small endpoint on your server that calls Engine with the secret key and checks its input. Never forward arbitrary queries.
- Rotate a key in the console if it ever leaked. The old key stops working immediately.

## Limits

| | Limit |
|---|---|
| Secret development key | 60 requests / minute |
| Secret production key | 300 requests / minute |
| Publishable key | 120 requests / minute per visitor (key + IP), 3,000 / minute per key |
| Inquiries | 5 per device per 10 minutes, 200 per key per hour |
| Inquiry duplicates | Same phone + project + plot within 10 minutes returns the original inquiry |
| Pagination | `limit` 1–100 (default 20), `offset` 0–10,000 |
| Survey upload (`engineCreateProject`) | base64 GeoJSON, KML or zipped shapefile, about 6 MB |
| Documents (`engineUploadProjectDocument`) | PDF, JPEG or PNG, 6 MB |

Cache project and map responses: they change rarely. A `429` response carries `RateLimit-*` headers.

## Errors

Two kinds:

1. **Request errors** come in `errors[]` with `extensions.code`:

| Code | HTTP | Meaning / fix |
|---|---|---|
| `ENGINE_KEY_INVALID` | 401 | Missing, malformed, unknown or revoked key. |
| `ENGINE_KEY_EXPIRED` | 401 | Trial or paid period over (publishable keys follow the plan). Request production access in the console. |
| `ENGINE_COMPANY_INACTIVE` | 403 | Company account not active. Contact Plotisha. |
| `ENGINE_ORIGIN_NOT_ALLOWED` | 403 | The website's origin isn't allowed for a production key, or `pk_live_` was used from a server. |
| `ENGINE_OPERATION_NOT_ALLOWED` | 200 | A publishable key called a server-only operation, or `pe_live_` called one from a browser. |
| `ENGINE_RATE_LIMITED` | 429 | Too many requests. Back off and retry. |
| `BAD_USER_INPUT` | 200 | Argument out of range (e.g. `pagination.limit`). |

2. **Validation errors** come in the payload: mutations return `errors: [{ field, message }]` next to the result, which is then `null`. Always select `errors { field message }`.

`@plotisha/engine-core` turns both into `EngineError` (`code`, `status`, `fieldErrors`, `retryable`). Its own codes are `NOT_FOUND`, `VALIDATION_FAILED`, `NETWORK_ERROR`, `TIMEOUT`, `CONFIG_INVALID` and `UNKNOWN`.

## Data notes

- Prices are numbers in **TZS**. Areas are square metres: `areaSize` from survey documents, `calculatedAreaSize` from the geometry.
- `engineProjectMap` returns a GeoJSON `FeatureCollection`. The first feature is the project boundary (`properties.kind = "project_boundary"`); then comes one feature per plot (`properties.kind = "plot"`) with `id`, `plotNumber`, `blockNumber`, `status`, `price`, `areaSize`, `plotUsage` and `fillColor`. In this GeoJSON, `status` is **lower case** (`"available"`, `"reserved"`, `"sold"`); everywhere else in GraphQL it is the upper-case enum. Coordinates are `[lng, lat]` (WGS84), ready for Leaflet, Google Maps (`map.data.addGeoJson`), Mapbox or MapLibre.
- `plotishaVerified: true` means the project passed Plotisha's verification and is listed on the Plotisha marketplace; `plotishaUrl` is its public page.
