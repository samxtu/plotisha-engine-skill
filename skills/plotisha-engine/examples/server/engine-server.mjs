// Server-side Plotisha Engine calls with a SECRET key (never ship this key to browsers).
// Node.js 18+:  PLOTISHA_ENGINE_KEY=pe_test_… node engine-server.mjs
import { createServer } from "node:http";

const ENDPOINT = "https://api.plotisha.tech/engine/graphql";
const KEY = process.env.PLOTISHA_ENGINE_KEY;
if (!KEY?.startsWith("pe_")) throw new Error("Set PLOTISHA_ENGINE_KEY to your secret key (pe_test_… / pe_live_…).");

async function engine(query, variables = {}) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Plotisha-Engine-Key": KEY },
    body: JSON.stringify({ query, variables }),
  });
  const { data, errors } = await res.json();
  if (errors) throw Object.assign(new Error(errors[0].message), { code: errors[0].extensions?.code });
  return data;
}

// Example: a tiny admin endpoint that marks a plot price change.
// Only expose fixed operations with validated input — never forward arbitrary queries.
createServer(async (req, res) => {
  try {
    if (req.method === "POST" && req.url === "/api/plots/price") {
      const body = JSON.parse(await new Promise((r) => { let s = ""; req.on("data", (c) => (s += c)); req.on("end", () => r(s)); }));
      if (typeof body.plotId !== "string" || !Number.isFinite(body.price) || body.price <= 0) {
        res.writeHead(400).end("Invalid input");
        return;
      }
      const data = await engine(
        `mutation ($id: String!, $input: EngineUpdatePlotInput!) {
          engineUpdatePlot(id: $id, input: $input) { plot { id price status } errors { field message } }
        }`,
        { id: body.plotId, input: { price: body.price } },
      );
      res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(data.engineUpdatePlot));
      return;
    }
    res.writeHead(404).end();
  } catch (err) {
    res.writeHead(502, { "Content-Type": "application/json" }).end(JSON.stringify({ code: err.code, message: err.message }));
  }
}).listen(3000, () => console.log("http://localhost:3000"));
