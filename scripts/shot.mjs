import { chromium } from "playwright";

const [, , url = "http://localhost:3000", out = "shot.png", width = "1440", height = "1000", mode = "page"] = process.argv;

const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({
  viewport: { width: Number(width), height: Number(height) },
  deviceScaleFactor: 1,
});
const errors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});
page.on("pageerror", (err) => errors.push(`PAGEERROR: ${err.message}`));

await page.goto(url, { waitUntil: "networkidle" });
await page.evaluate(async () => {
  const step = window.innerHeight * 0.8;
  const max = document.body.scrollHeight;
  for (let y = 0; y < max; y += step) {
    window.scrollTo(0, y);
    await new Promise((resolve) => setTimeout(resolve, 90));
  }
  window.scrollTo(0, 0);
});
await page.waitForTimeout(700);

if (mode === "viewport") {
  await page.screenshot({ path: out });
} else {
  await page.screenshot({ path: out, fullPage: true });
}
console.log(`Saved ${out} | errors: ${errors.length}`);
if (errors.length) console.log(errors.join("\n"));
await browser.close();
