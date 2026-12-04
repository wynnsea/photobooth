/**
 * Renders a preview thumbnail (360×480 webp) for every Template-mode design
 * into public/templates/, using the real canvas renderers in the browser.
 *
 * 1. npx next build && npx next start -p 3124
 * 2. google-chrome --headless=new --remote-debugging-port=9551 --user-data-dir=/tmp/thumbs-profile about:blank
 * 3. node scripts/template-thumbs.mjs [appUrl=http://localhost:3124] [debugPort=9551]
 *
 * Sample photos are plain drawn silhouettes, generated in the page.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const appUrl = process.argv[2] ?? "http://localhost:3124";
const port = process.argv[3] ?? "9551";
const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "templates");
mkdirSync(outDir, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let seq = 0;
const pending = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) {
    pending.get(d.id)(d.result ?? d.error);
    pending.delete(d.id);
  }
};
const send = (method, params = {}) =>
  new Promise((r) => {
    const i = ++seq;
    pending.set(i, r);
    ws.send(JSON.stringify({ id: i, method, params }));
  });
const ev = async (expression) =>
  (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.value;
const clickText = (text) =>
  ev(`(() => { const b = [...document.querySelectorAll("button")].find((b) => b.textContent.trim().includes(${JSON.stringify(text)})); b?.click(); return !!b; })()`);

await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: appUrl });
await sleep(3500);
await clickText("Mengerti");
await sleep(400);
await clickText("Template");
await sleep(2500);

const ids = await ev(`[...new Set([...document.querySelectorAll("[data-template-id]")].map((b) => b.dataset.templateId))]`);
console.log(`${ids.length} templates`);

// Fills every empty upload slot with generated sample photos.
const FILL = `(async () => {
  const input = document.querySelector('input[type=file][multiple]');
  const empty = [...document.querySelectorAll('[aria-label^="Tambah foto"]')].length;
  if (!input || !empty) return 0;
  const palette = [["#FFB8D2", "#F4A3C4", "#8E5DB8"], ["#A9D4F5", "#7FB6E6", "#2F5F8A"], ["#FFD59E", "#F7B26B", "#D9653B"], ["#B6EDCF", "#86D8AE", "#2E8A5E"], ["#D8C8FF", "#B7A2F2", "#5B45A8"], ["#FFE9A8", "#F9D46B", "#B07A1F"]];
  const dt = new DataTransfer();
  for (let i = 0; i < empty; i++) {
    const [a, b, fig] = palette[i % palette.length];
    const c = document.createElement("canvas");
    c.width = 900; c.height = 1200;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, 1200); g.addColorStop(0, a); g.addColorStop(1, b);
    x.fillStyle = g; x.fillRect(0, 0, 900, 1200);
    x.fillStyle = fig;
    x.beginPath(); x.arc(450, 470, 170, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.roundRect(210, 690, 480, 600, [240, 240, 0, 0]); x.fill();
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.9));
    dt.items.add(new File([blob], "sample-" + i + ".jpg", { type: "image/jpeg" }));
  }
  input.files = dt.files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
  return empty;
})()`;

// Waits for the editor preview to settle, then crops it to a 3:4 thumbnail.
const GRAB = (prev) => `(async () => {
  let src = null, stable = 0;
  for (let t = 0; t < 60 && stable < 4; t++) {
    await new Promise((r) => setTimeout(r, 300));
    const now = document.querySelector('img[alt="Preview poster"]')?.src ?? null;
    if (now && now !== ${JSON.stringify(prev)} && now === src) stable++; else stable = 0;
    src = now;
  }
  const img = document.querySelector('img[alt="Preview poster"]');
  if (!img) return null;
  await img.decode();
  const W = 360, H = 480;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  x.imageSmoothingQuality = "high";
  const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
  x.drawImage(img, (W - dw) / 2, (H - dh) * 0.12, dw, dh);
  return { src: img.src, data: c.toDataURL("image/webp", 0.8) };
})()`;

let prev = null;
for (const id of ids) {
  await ev(`document.querySelector('[data-template-id="${id}"]').click()`);
  await sleep(900);
  if (await ev(FILL)) await sleep(2500);
  if (!(await ev(`!!document.querySelector('img[alt="Preview poster"]')`))) await clickText("Lanjut edit");
  const res = await ev(GRAB(prev));
  if (!res) {
    console.log("✗", id);
  } else {
    prev = res.src;
    const file = join(outDir, `${id.replace(":", "-")}.webp`);
    writeFileSync(file, Buffer.from(res.data.split(",")[1], "base64"));
    console.log("✓", id);
  }
  await clickText("Ganti template");
  await sleep(900);
}
process.exit(0);
