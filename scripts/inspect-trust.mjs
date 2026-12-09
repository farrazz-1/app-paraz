import { chromium } from "playwright";

const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
await page.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 600) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 120));
  }
});
await page.waitForTimeout(800);
const info = await page.evaluate(() => {
  const section = document.querySelector("#cara-kerja");
  const imgs = [...section.querySelectorAll("img")];
  return {
    sectionRect: section.getBoundingClientRect().toJSON(),
    imgs: imgs.map((img) => ({
      src: img.currentSrc,
      nw: img.naturalWidth,
      nh: img.naturalHeight,
      rect: img.getBoundingClientRect().toJSON(),
      opacity: getComputedStyle(img).opacity,
    })),
  };
});
console.log(JSON.stringify(info, null, 2));
await page.locator("#cara-kerja").scrollIntoViewIfNeeded();
await page.waitForTimeout(500);
await page.locator("#cara-kerja").screenshot({ path: "trust-section.png" });
await browser.close();
