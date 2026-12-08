import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { createCaptionServer } from "./server.ts";

test("MCP preview, early confirmation guard, and repeat-safe review", async () => {
  let now = 0;
  const http = createCaptionServer({ now: () => now });
  const client = new Client({ name: "caption-review-tests", version: "1.0.0" });
  await new Promise<void>((resolve) => http.listen(0, "127.0.0.1", resolve));
  try {
    const address = http.address();
    assert(address && typeof address !== "string");
    await client.connect(new StreamableHTTPClientTransport(
      new URL("http://127.0.0.1:" + address.port + "/mcp"),
    ));
    const { tools } = await client.listTools();
    const start = tools.find(({ name }) => name === "start_caption_preview");
    const appTool = tools.find(({ name }) => name === "confirm_caption_review");
    assert(start && appTool);
    const uri = (start._meta?.ui as { resourceUri: string }).resourceUri;
    assert.deepEqual((appTool._meta?.ui as { visibility: string[] }).visibility, ["app"]);
    const { contents } = await client.readResource({ uri });
    assert.match(String(contents[0].mimeType), /text\/html;profile=mcp-app/);
    assert.match(String(contents[0].text), /id="confirm"/);

    const queued = await client.callTool({
      name: start.name,
      arguments: { title: "Workshop", facts: "Six places. All materials included.", channel: "Instagram" },
    });
    assert.equal(queued.structuredContent?.status, "working");
    assert.equal(queued.structuredContent?.caption, null);
    const id = queued.structuredContent?.id;
    const early = await client.callTool({ name: appTool.name, arguments: { id } });
    assert.equal(early.isError, true);

    now = 2000;
    const ready = await client.callTool({ name: "get_caption_preview", arguments: { id } });
    assert.equal(ready.structuredContent?.status, "ready");
    assert.equal(ready.structuredContent?.caption, "Workshop\n\nSix places. All materials included.");
    const ok = await client.callTool({ name: appTool.name, arguments: { id } });
    const repeated = await client.callTool({ name: appTool.name, arguments: { id } });
    assert.equal(ok.structuredContent?.status, "approved");
    assert.ok(ok.structuredContent?.receipt);
    assert.deepEqual(repeated.structuredContent, ok.structuredContent);
    const missing = await client.callTool({
      name: "get_caption_preview", arguments: { id: "34a3812a-c5fd-4fac-b87d-465dbbb2c41b" },
    });
    assert.equal(missing.isError, true);
  } finally {
    await client.close();
    http.closeAllConnections();
    await new Promise<void>((resolve) => http.close(() => resolve()));
  }
});
