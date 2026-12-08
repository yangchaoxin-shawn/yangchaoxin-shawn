import { App } from "@modelcontextprotocol/ext-apps";

type Preview = {
  id: string;
  title: string;
  channel: string;
  status: "working" | "ready" | "approved";
  caption: string | null;
  receipt: string | null;
};

const app = new App({ name: "Caption review", version: "1.0.0" });
const badge = document.querySelector<HTMLElement>("#status")!;
const title = document.querySelector<HTMLElement>("#title")!;
const channel = document.querySelector<HTMLElement>("#channel")!;
const caption = document.querySelector<HTMLElement>("#caption")!;
const receipt = document.querySelector<HTMLElement>("#receipt")!;
const error = document.querySelector<HTMLElement>("#error")!;
const refresh = document.querySelector<HTMLButtonElement>("#refresh")!;
const confirm = document.querySelector<HTMLButtonElement>("#confirm")!;
let preview: Preview | undefined;

function render(next: Preview, busy = false) {
  preview = next;
  badge.textContent = { working: "Preparing preview", ready: "Ready for review", approved: "Review confirmed" }[next.status];
  badge.dataset.status = next.status;
  title.textContent = next.title;
  channel.textContent = next.channel;
  caption.textContent = next.caption ?? "The sample caption will appear here when it is ready.";
  receipt.textContent = next.receipt ? "Review receipt " + next.receipt : "";
  refresh.hidden = next.status !== "working";
  refresh.disabled = busy;
  confirm.hidden = next.status !== "ready";
  confirm.disabled = busy;
}

app.ontoolresult = (result) => {
  if (result.structuredContent) render(result.structuredContent as Preview);
};

async function run(name: "get_caption_preview" | "confirm_caption_review") {
  if (!preview) return;
  error.textContent = "";
  render(preview, true);
  try {
    const result = await app.callServerTool({ name, arguments: { id: preview.id } });
    if (result.isError || !result.structuredContent) {
      const message = result.content.find((item) => item.type === "text");
      throw new Error(message?.text ?? "The request did not return a preview.");
    }
    render(result.structuredContent as Preview);
  } catch (cause) {
    error.textContent = cause instanceof Error ? cause.message : "Try again.";
    render(preview);
  }
}

refresh.onclick = () => void run("get_caption_preview");
confirm.onclick = () => void run("confirm_caption_review");
void app.connect().catch(() => { error.textContent = "Could not connect to the preview host."; });
