// Passenger counter for the boarding intro.
// GET  /api/crew  -> { n }  total passengers so far
// POST /api/crew  -> { n }  registers one new passenger and returns their number
// Each browser only POSTs once (the page remembers it in localStorage), so refreshes don't inflate the count.
import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore({ name: "crew", consistency: "strong" });
  const headers = { "cache-control": "no-store" };

  if (req.method === "POST") {
    // compare-and-swap so two visitors arriving at once never get the same number
    for (let i = 0; i < 6; i++) {
      const cur = await store.getWithMetadata("count", { type: "json" });
      const n = (cur?.data ?? 0) + 1;
      const res = cur
        ? await store.setJSON("count", n, { onlyIfMatch: cur.etag })
        : await store.setJSON("count", n, { onlyIfNew: true });
      if (res?.modified !== false) return Response.json({ n }, { headers });
    }
    return Response.json({ error: "busy" }, { status: 503, headers });
  }

  const n = (await store.get("count", { type: "json" })) ?? 0;
  return Response.json({ n }, { headers });
};

export const config = { path: "/api/crew" };
