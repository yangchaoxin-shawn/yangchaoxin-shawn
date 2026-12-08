import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import {
  registerAppResource, registerAppTool, RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

const resource = "ui://caption-review/card-v1.html";
const widget = readFileSync(new URL("./widget.html", import.meta.url), "utf8").replace(
  "<!-- widget script -->",
  () => "<script>" + readFileSync(new URL("./dist/widget.js", import.meta.url), "utf8") + "</script>",
);
const hostPage = readFileSync(new URL("./host.html", import.meta.url), "utf8");
const idSchema = { id: z.uuid() };
const channels = z.enum(["Instagram", "LinkedIn"]);

type Draft = {
  id: string;
  title: string;
  facts: string;
  channel: z.infer<typeof channels>;
  readyAt: number;
  receipt: string | null;
};

function failure(message: string) {
  return { content: [{ type: "text" as const, text: message }], isError: true };
}

function view(draft: Draft, now: number) {
  const pending = now < draft.readyAt;
  const caption = pending ? null : draft.title + "\n\n" + draft.facts;
  const status = draft.receipt ? "approved" : pending ? "working" : "ready";
  return {
    content: [{
      type: "text" as const,
      text: pending ? "Preview is being prepared. Refresh to check." : caption!,
    }],
    structuredContent: {
      id: draft.id,
      title: draft.title,
      channel: draft.channel,
      status,
      caption,
      receipt: draft.receipt,
    },
  };
}

export function createCaptionServer({ delay = 1400, now = Date.now } = {}) {
  const drafts = new Map<string, Draft>();

  function createMcp() {
    const server = new McpServer({ name: "caption-review", version: "1.0.0" });
    registerAppResource(server, "Caption review", resource, {}, async () => ({
      contents: [{ uri: resource, mimeType: RESOURCE_MIME_TYPE, text: widget }],
    }));

    registerAppTool(server, "start_caption_preview", {
      title: "Prepare a caption preview",
      description: "Prepares a local draft from the supplied facts; creates no external post.",
      inputSchema: {
        title: z.string().trim().min(1).max(80),
        facts: z.string().trim().min(1).max(400),
        channel: channels,
      },
      _meta: { ui: { resourceUri: resource } },
    }, async ({ title, facts, channel }) => {
      const draft = { id: randomUUID(), title, facts, channel, readyAt: now() + delay, receipt: null };
      drafts.set(draft.id, draft);
      return view(draft, now());
    });

    registerAppTool(server, "get_caption_preview", {
      title: "Check draft progress",
      description: "Loads the status and preview for a draft.",
      inputSchema: idSchema,
      annotations: { readOnlyHint: true },
      _meta: { ui: { resourceUri: resource } },
    }, async ({ id }) => {
      const draft = drafts.get(id);
      return draft ? view(draft, now()) : failure("This draft is unavailable. Start a new preview.");
    });

    registerAppTool(server, "confirm_caption_review", {
      title: "Confirm caption review",
      description: "Records a receipt after the preview is ready. It never publishes a post.",
      inputSchema: idSchema,
      annotations: { destructiveHint: false, idempotentHint: true },
      _meta: { ui: { visibility: ["app"] } },
    }, async ({ id }) => {
      const draft = drafts.get(id);
      if (!draft) return failure("This draft is unavailable. Start a new preview.");
      if (now() < draft.readyAt) return failure("Wait for the preview before confirming.");
      draft.receipt ??= randomUUID();
      return view(draft, now());
    });

    return server;
  }

  return createServer(async (request, response) => {
    const path = new URL(request.url ?? "/", "http://localhost").pathname;
    if (request.method === "GET" && path === "/") {
      response.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(hostPage);
      return;
    }

    if (path !== "/mcp" || request.method !== "POST") {
      response.writeHead(path === "/mcp" ? 405 : 404).end();
      return;
    }

    const server = createMcp();
    const transport = new StreamableHTTPServerTransport({ enableJsonResponse: true });
    response.once("close", () => { void server.close(); });
    try {
      await server.connect(transport);
      await transport.handleRequest(request, response);
    } catch (error) {
      console.error(error);
      if (!response.headersSent) response.writeHead(500);
      response.end();
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createCaptionServer().listen(8791, "127.0.0.1", () => {
    console.log("Browser preview http://127.0.0.1:8791");
    console.log("MCP streamable HTTP http://127.0.0.1:8791/mcp");
  });
}
