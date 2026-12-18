# GraphQL operations

Schema: introspection is enabled at `https://api.plotisha.tech/engine/graphql`. The copy used by the components is `schema/engine-schema.gql` in samxtu/plotisha-engine-components.

**P** marks the operations a publishable key may call. Everything else needs a secret key on a server.

## Queries

| Query | Arguments | Returns | |
|---|---|---|---|
| `engineCompany` | | `EngineCompany` `{ id name slug email phone website logoUrl description }` | P |
| `engineProjects` | `filter: EngineProjectFilter`, `pagination: EnginePagination` | `EngineProjectConnection` `{ nodes total limit offset hasMore }` | P |
| `engineProject` | `idOrSlug: String!` | `EngineProject` (or null) | P |
| `enginePlots` | `projectIdOrSlug: String!`, `filter: EnginePlotFilter`, `pagination`, `sort: EnginePlotSort` | `EnginePlotConnection` | P |
| `enginePlot` | `id: String!` | `EnginePlotDetail` (or null) | P |
| `engineProjectMap` | `idOrSlug: String!` | GeoJSON `FeatureCollection` (JSON scalar) | P |
| `engineClient` | `id: String!` | `EngineClient` with booked plots | server |
| `engineInquiry` | `id: String!` | `EngineInquiryDetail` | server |
| `engineProjectVerification` | `idOrSlug: String!` | `EngineVerification` | server |

Filters:
- `EngineProjectFilter`: `region`, `district`, `search`, `hasAvailablePlots`, `plotishaVerifiedOnly`.
- `EnginePlotFilter`: `statuses: [PlotStatus!]`, `minPrice`, `maxPrice`, `minArea`, `maxArea`, `plotUsage`, `blockNumber`.
- `EnginePlotSort`: `PLOT_NUMBER`, `PRICE_ASC`, `PRICE_DESC`, `AREA_ASC`, `AREA_DESC`.
- `EnginePagination`: `{ limit: Int = 20, offset: Int = 0 }`.

Fields:
- `EngineProject`: `id slug name region district ward location status description boundaryGeoJSON center { lat lng } plotStats { total available reserved sold } priceRange { min max } primaryImageUrl images { id url thumbnailUrl isPrimary } plots { … } totalArea youtubeUrl plotishaVerified plotishaUrl isDemo isTest trustCleanOwnership trustDisputeFree trustSurveyConfirmed trustTitleDeedAuthenticated updatedAt`.
- `EngineProjectSummary`, the nodes of `engineProjects`: the same fields without `description`, `boundaryGeoJSON`, `images` and `plots`.
- `EnginePlot`: `id projectId plotNumber blockNumber status price areaSize calculatedAreaSize plotUsage center { lat lng } geometryGeoJSON`.
- `EnginePlotDetail`: the `EnginePlot` fields plus `location images { … } paymentTemplate { downPayment installmentAmount installmentFrequency numberOfInstallments } model3D { glbUrl thumbnailUrl imageryUrl elevationMin elevationMax sizeBytes } project { id name slug plotishaVerified }`.

Enums:
- `PlotStatus`: `AVAILABLE | RESERVED | SOLD`.
- `ProjectStatus`: `PLANNED | ACTIVE | COMPLETED | SOLD_OUT | DISABLED`.

```graphql
query ProjectWithMap($project: String!) {
  engineProject(idOrSlug: $project) {
    id name district region plotStats { total available reserved sold } priceRange { min max }
  }
  engineProjectMap(idOrSlug: $project)
}
```

```graphql
query AvailablePlots($project: String!) {
  enginePlots(projectIdOrSlug: $project, filter: { statuses: [AVAILABLE], maxPrice: 10000000 }, sort: PRICE_ASC, pagination: { limit: 50 }) {
    total hasMore
    nodes { id plotNumber blockNumber price areaSize plotUsage }
  }
}
```

## Mutations

Every mutation result includes `errors { field message }`.

| Mutation | Input | | Notes |
|---|---|---|---|
| `engineSubmitInquiry` | `input: EngineInquiryInput!` | P | Website lead → company inbox. |
| `engineCreateProject` | `input: EngineCreateProjectInput!` | server | From a survey file; each polygon becomes a plot. |
| `engineUpdateProject` | `idOrSlug`, `input: EngineUpdateProjectInput!` | server | `name`, `description`, `location`, `status` (PLANNED, ACTIVE or COMPLETED). |
| `engineUpdatePlot` | `id`, `input: EngineUpdatePlotInput!` | server | `price`, `status` (AVAILABLE, RESERVED or SOLD), `plotUsage`, payment template. |
| `engineAddPlotImage` | `plotId`, `imageUrl` | server | Public https image URL. |
| `engineCreateClient` | `input: EngineCreateClientInput!` | server | `firstname lastname email phone nida`. |
| `engineBookPlot` | `input: EngineBookPlotInput!` | server | `plotId`, `clientId`, optional `paymentPlan`. **Marks the plot SOLD.** |
| `engineUpdateInquiry` | `id`, `status: PublicInquiryStatus!`, `notes` | server | NEW, CONTACTED or CLOSED. |
| `engineRequestVerification` | `input` | server | Ask Plotisha to verify a project. |
| `engineUploadProjectDocument` | `input` | server | Title deed or offer letter, approved survey plan (base64). |
| `engineDeleteTestData` | | dev keys | Removes test projects, plots, clients and inquiries. |

### engineSubmitInquiry

`EngineInquiryInput`:

| Field | |
|---|---|
| `projectIdOrSlug` | Required. Project id or slug. |
| `plotId` | Optional plot id in that project. |
| `name` | Required, 2–120 characters. |
| `phone` | Required, e.g. `+255712345678`. |
| `email` | Optional. |
| `message` | Optional, up to 2000 characters. |
| `inquiryType` | `GENERAL` (default), `PLOT_PURCHASE` or `SITE_VISIT`. |
| `preferredVisitDate` | ISO date-time. Required for `SITE_VISIT`, and must be in the future. |
| `referralCode` | Optional marketer referral code. |
| `sourceUrl` | Optional page URL (max 500). |

```graphql
mutation SendInquiry($input: EngineInquiryInput!) {
  engineSubmitInquiry(input: $input) {
    inquiry { id status inquiryType isTest createdAt }
    errors { field message }
  }
}
```

Too many inquiries from one device returns `errors: [{ field: "general", … }]`.

### engineCreateProject (server)

`EngineCreateProjectInput`:
- Required: `name`, `region`, `district`, `ward` and `surveyFile`. `surveyFile` is base64 GeoJSON, KML or a zipped shapefile.
- Optional: `location`, `description`, `defaultPlotPrice` and `defaultPlotUsage`.

With a development key the project is test data.
