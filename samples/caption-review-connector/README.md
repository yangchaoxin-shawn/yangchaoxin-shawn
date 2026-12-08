# Caption review connector

An independent MCP Apps proof of concept for reviewing a social caption inside a chat. A fictional pottery studio supplies campaign facts. The connector returns a pending job, then shows the draft. Clicking Confirm review records one receipt. Retrying returns the same receipt.

![A sample caption ready for review in the local browser host](browser-review.png)

I ran the browser flow in Chrome at 920 and 390 pixels. Both runs loaded the queued state, showed the preview after a progress check, and produced a review receipt after confirmation. The MCP acceptance test also checks repeated confirmation.

## Run the preview

Requires Node.js 24.

    npm ci
    npm test
    npm start

Open http://127.0.0.1:8791 and select **Check progress**, then **Confirm review**. The local browser host loads the UI resource and calls the connector over MCP. You can also use a Streamable HTTP MCP client at http://127.0.0.1:8791/mcp.

MCP exposes three tools. `start_caption_preview` takes a title, channel and approved facts. `get_caption_preview` reads the job state. `confirm_caption_review` records the result of the review and is marked as app-visible. The widget uses the standard MCP Apps UI bridge.

The sample uses synthetic data and an in-memory draft store. It simulates generation with a timer. A real integration would replace that adapter with a job API and add account linking, per-user authorization, durable state, and a separately authorized schedule or download action. This demo is a local prototype with no live social publishing, billing, or marketplace listing.
