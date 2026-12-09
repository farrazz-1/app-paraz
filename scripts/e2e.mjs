import { chromium } from "playwright";

const BASE = process.env.BASE ?? "http://localhost:3000";
const only = process.env.ONLY ? process.env.ONLY.split(",") : null;

const results = [];

function log(...args) {
  console.log(...args);
}

async function scenario(name, fn) {
  if (only && !only.includes(name)) return;
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  page.setDefaultTimeout(45_000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(`PAGEERROR: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().includes("404")) errors.push(message.text());
  });
  const started = Date.now();
  try {
    await fn(page);
    const realErrors = errors.filter((error) => !error.includes("favicon"));
    if (realErrors.length) throw new Error(`Console errors:\n${realErrors.join("\n")}`);
    results.push({ name, ok: true, ms: Date.now() - started });
    log(`✓ ${name} (${Date.now() - started}ms)`);
  } catch (error) {
    results.push({ name, ok: false, ms: Date.now() - started, error: String(error) });
    log(`✗ ${name}\n  ${String(error).split("\n").join("\n  ")}`);
    try {
      await page.screenshot({ path: `shots/e2e-fail-${name}.png`, fullPage: true });
      log(`  screenshot: shots/e2e-fail-${name}.png`);
    } catch {}
  } finally {
    await browser.close();
  }
}

async function text(page, value, options = {}) {
  const locator = page.getByText(value, { exact: false, ...options }).first();
  await locator.waitFor({ state: "visible" });
}

async function toast(page, value) {
  const locator = page.getByText(value, { exact: false }).first();
  await locator.waitFor({ state: "visible", timeout: 10_000 });
}

await scenario("beli", async (page) => {
  await page.goto(`${BASE}/produk/p8`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Beli sekarang" }).click();
  await page.waitForURL(/\/checkout\?produk=p8/);
  await page.locator('input[type="checkbox"]').last().check();
  await page.getByRole("button", { name: /^Bayar Rp/ }).click();
  await page.waitForURL(/\/checkout\/sukses/, { timeout: 20_000 });
  await text(page, "Pembayaran diterima");
  await page.goto(`${BASE}/pesanan`, { waitUntil: "networkidle" });
  await text(page, "Lampu Meja Industrial");
  log("  order paid and visible in /pesanan");
});

await scenario("listing", async (page) => {
  const title = `Kotak Penyimpanan Kayu Uji ${Date.now().toString().slice(-5)}`;
  await page.goto(`${BASE}/jual/baru`, { waitUntil: "networkidle" });
  await page.getByPlaceholder(/Kursi kayu jati/).fill(title);
  await page.getByPlaceholder(/Ceritakan kondisi, alasan dijual/).fill(
    "Kotak penyimpanan kayu solid dengan penutup engsel kuningan. Dipakai dua tahun di ruang kerja, kokoh dan tidak berbau.",
  );
  const categoryButtons = page.locator("button", { hasText: "Rumah Tangga" });
  await categoryButtons.first().click();
  await page.getByPlaceholder(/ada lecet 2 cm/).fill("Ada goresan halus di tutup bagian kanan, tidak memengaruhi fungsi.");
  await page.getByPlaceholder(/kursi, bantal dudukan/).fill("Kotak kayu dan kunci kecil.");
  await page.getByRole("button", { name: /^Lanjut/ }).click();

  const photoGrid = page.locator(".grid.grid-cols-3 > button");
  await photoGrid.nth(0).click();
  await photoGrid.nth(1).click();
  await photoGrid.nth(2).click();
  await page.getByRole("button", { name: /^Lanjut/ }).click();

  await page.getByLabel("Harga").fill("185000");
  await page.getByPlaceholder(/Contoh: 1200/).fill("1400");
  await page.getByPlaceholder(/Kemang, Jakarta Selatan/).fill("Coblong, Bandung");
  await page.getByRole("button", { name: /Kirim ke moderasi/ }).click();
  await page.waitForURL(/\/jual\?baru=/);
  await toast(page, "Listing masuk antrean moderasi");

  await page.goto(`${BASE}/admin/moderasi`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: title }).first().click();
  await page.waitForURL(/\/admin\/moderasi\/listing_/);
  await page.getByRole("button", { name: "Setujui & tayangkan", exact: true }).click();
  await page.getByRole("button", { name: "Ya, lanjutkan" }).click();
  await page.waitForURL(/\/admin\/moderasi$/);
  await toast(page, "Listing disetujui dan tayang");

  await page.goto(`${BASE}/jelajah`, { waitUntil: "networkidle" });
  await page.getByRole("textbox", { name: "Cari barang" }).fill(title);
  await text(page, title);
  log("  listing created, approved, and visible in catalog");
});

await scenario("dispute", async (page) => {
  await page.goto(`${BASE}/admin/sengketa/d1`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Refund ke pembeli/ }).click();
  await page.getByPlaceholder(/layar terbukti bergaris/).fill(
    "Video unboxing menunjukkan garis hijau sejak paket dibuka; penjual tidak dapat membuktikan kondisi sebelum pengiriman.",
  );
  await page.getByRole("button", { name: /Ajukan ke checker/ }).click();
  await page.getByRole("button", { name: "Ya, ajukan" }).click();
  await toast(page, "Keputusan diajukan ke checker");
  await page.getByRole("button", { name: /^Setujui$/ }).click();
  await page.getByRole("button", { name: /Setujui & selesaikan/ }).click();
  await toast(page, "Keputusan checker disetujui");
  await text(page, "Sengketa selesai");
  await page.goto(`${BASE}/pesanan/o5`, { waitUntil: "networkidle" });
  await text(page, "Dana dikembalikan");
  log("  dispute resolved with maker-checker; order refunded");
});

await scenario("payout", async (page) => {
  await page.goto(`${BASE}/admin/payout`, { waitUntil: "networkidle" });
  const row = page.locator("div", { hasText: "Bagas Pratama" }).filter({ has: page.getByRole("button", { name: /^Checker/ }) }).last();
  await row.getByRole("button", { name: /^Checker/ }).click();
  await page.getByRole("button", { name: /Setujui sebagai checker/ }).click();
  await toast(page, "Checker menyetujui payout");
  const row2 = page.locator("div", { hasText: "Bagas Pratama" }).filter({ has: page.getByRole("button", { name: /^Selesai/ }) }).last();
  await row2.getByRole("button", { name: /^Selesai/ }).click();
  await page.getByRole("button", { name: /Tandai selesai/ }).click();
  await toast(page, "Payout selesai");
  log("  payout moved checker → processing → completed");
});

await scenario("kyc", async (page) => {
  await page.goto(`${BASE}/admin/kyc`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /^Review/ }).first().click();
  for (const label of [
    "Foto KTP jelas & tidak terpotong",
    "Selfie memegang KTP cocok dengan wajah",
    "Nama KTP sama dengan nama rekening",
    "NIK valid & belum dipakai akun lain",
    "Rekening aktif atas nama sendiri",
  ]) {
    await page.getByRole("button", { name: label }).click();
  }
  await page.getByRole("button", { name: /Setujui KYC/ }).click();
  await toast(page, "KYC disetujui");
  log("  KYC approved after checklist");
});

await scenario("settings", async (page) => {
  await page.goto(`${BASE}/admin/pengaturan`, { waitUntil: "networkidle" });
  const fee = page.locator('input[type="number"]').first();
  await fee.fill("3");
  await page.getByRole("button", { name: "Simpan", exact: true }).click();
  await toast(page, "Konfigurasi disimpan");
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(
    () => document.querySelector('input[type="number"]')?.value === "3",
    undefined,
    { timeout: 10_000 },
  );
  const value = await page.locator('input[type="number"]').first().inputValue();
  if (value !== "3") throw new Error(`fee not persisted: ${value}`);
  log("  settings saved and persisted");
});

await scenario("users", async (page) => {
  await page.goto(`${BASE}/admin/pengguna`, { waitUntil: "networkidle" });
  const row = page.locator("tr", { hasText: "Alya Nuraini" });
  await row.getByRole("button", { name: /Tangguhkan/ }).click();
  await page.getByRole("button", { name: "Ya, lanjutkan" }).click();
  await toast(page, "Pengguna ditangguhkan");
  await row.getByText("Ditangguhkan").waitFor();
  log("  user suspended and row updated");
});

await scenario("offer", async (page) => {
  await page.goto(`${BASE}/produk/p2`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Tawar harga" }).click();
  await page.waitForURL(/\/chat\?c=/);
  await page.getByRole("button", { name: "Ajukan penawaran" }).click();
  await page.getByRole("textbox", { name: "Nominal tawaran" }).fill("2200000");
  await page.getByRole("button", { name: "Kirim", exact: true }).click();
  await text(page, "Harga disepakati");
  const offer = await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem("sirkula-demo-v1")).state;
    return state.conversations.find((c) => c.acceptedOffer)?.acceptedOffer;
  });
  if (offer?.amount !== 2_200_000) throw new Error(`accepted offer mismatch: ${JSON.stringify(offer)}`);
  await page.getByRole("link", { name: /^Checkout/ }).click();
  await page.waitForURL(/offer=2200000/);
  await text(page, "Rp 2.200.000");
  log("  offer accepted, price locked, checkout carries negotiated amount");
});

await scenario("split", async (page) => {
  await page.goto(`${BASE}/produk/p2`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Masukkan keranjang" }).click();
  await page.goto(`${BASE}/produk/p9`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Masukkan keranjang" }).click();
  await page.goto(`${BASE}/keranjang`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /^Checkout \(2\)/ }).click();
  await page.waitForURL(/\/checkout$/);
  await page.locator('input[type="checkbox"]').last().check();
  await page.getByRole("button", { name: /^Bayar Rp/ }).click();
  await page.waitForURL(/\/checkout\/sukses\?ids=/, { timeout: 20_000 });
  const ids = new URL(page.url()).searchParams.get("ids").split(",");
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem("sirkula-demo-v1")).state);
  const created = state.orders.filter((order) => ids.includes(order.id));
  if (created.length !== 2) throw new Error(`expected 2 split orders, got ${created.length}`);
  if (new Set(created.map((order) => order.sellerId)).size !== 2) throw new Error("orders were not split per seller");
  if (!created.every((order) => order.paymentStatus === "PAID")) throw new Error("split orders not paid");
  log(`  cart split into ${created.length} seller orders and paid`);
});

await scenario("wallet", async (page) => {
  await page.goto(`${BASE}/dompet`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Tarik saldo" }).click();
  await page.getByRole("textbox", { name: "Nominal pencairan" }).fill("100000");
  await page.getByRole("button", { name: /Ajukan pencairan/ }).click();
  await toast(page, "Permintaan pencairan dikirim");
  const requested = await page.evaluate(() => JSON.parse(localStorage.getItem("sirkula-demo-v1")).state.wallet);

  await page.goto(`${BASE}/admin/payout`, { waitUntil: "networkidle" });
  const row = page.locator("div", { hasText: "Alya Nuraini" }).filter({ has: page.getByRole("button", { name: /^Tinjau/ }) }).last();
  await row.getByRole("button", { name: /^Tinjau/ }).click();
  await page.getByRole("button", { name: /Setujui payout/ }).click();
  await toast(page, "Maker menyetujui payout");
  const row2 = page.locator("div", { hasText: "Alya Nuraini" }).filter({ has: page.getByRole("button", { name: /^Selesai/ }) }).last();
  await row2.getByRole("button", { name: /^Selesai/ }).click();
  await page.getByRole("button", { name: /Tandai selesai/ }).click();
  await toast(page, "Payout selesai");

  await page.goto(`${BASE}/dompet`, { waitUntil: "networkidle" });
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem("sirkula-demo-v1")).state.wallet);
  const payout = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("sirkula-demo-v1")).state.payouts.find((p) => p.fromUser && p.status === "COMPLETED"),
  );
  if (!payout) throw new Error("demo payout not completed");
  if (after.hold !== requested.hold - 100_000) throw new Error(`hold mismatch: ${requested.hold} → ${after.hold}`);
  if (!after.transactions.some((tx) => tx.ref === payout.id && tx.status === "SELESAI")) {
    throw new Error("wallet mutation not marked SELESAI");
  }
  log("  wallet withdrawal completed via maker-checker; hold released");
});

log("\nSummary:");
results.forEach((result) => log(`${result.ok ? "PASS" : "FAIL"}  ${result.name}  ${result.ms}ms`));
if (results.some((result) => !result.ok)) process.exitCode = 1;
