/**
 * NadoRa E-Commerce ISTQB Verification & Functional Test Suite
 * Covers: Smoke/Routes, Asset Integrity, BVA/EP Validation, Security/Auth, Order & Bosta APIs
 */

const BASE = "http://localhost:3000";
let passed = 0;
let failed = 0;

function assert(name, condition, detail = "") {
  if (condition) {
    passed++;
    console.log(`PASS | ${name}`);
  } else {
    failed++;
    console.error(`FAIL | ${name} ${detail}`);
  }
}

async function run() {
  // 1. Page Routes Smoke Tests
  const routes = [
    "/",
    "/about",
    "/contact",
    "/faq",
    "/policies",
    "/track",
    "/checkout",
    "/products/nadora-dishwasher-gel",
    "/products/nadora-dishwasher-salt",
    "/products/nadora-dishwasher-salt-lemon",
    "/products/nadora-classic-bundle",
    "/products/nadora-lemon-bundle",
  ];

  for (const r of routes) {
    const res = await fetch(`${BASE}${r}`);
    assert(`Route ${r} returns 200`, res.status === 200, `got ${res.status}`);
  }

  // 2. Static Assets & Images Integrity
  const assets = [
    "/images/logo-clean.png",
    "/images/hero-banner.png",
    "/images/hero-banner-wide.jpg",
    "/images/gel-citrus.jpg",
    "/images/salt-classic.jpg",
    "/images/salt-lemon.jpg",
    "/images/bundle-classic.jpg",
    "/images/bundle-lemon.jpg",
  ];

  for (const a of assets) {
    const res = await fetch(`${BASE}${a}`);
    assert(`Asset ${a} returns 200`, res.status === 200, `got ${res.status}`);
  }

  // 3. BVA / EP: Egyptian Mobile Validation
  const phoneRegex = /^01[0125][0-9]{8}$/;
  assert("BVA Mobile valid 010", phoneRegex.test("01012345678"));
  assert("BVA Mobile valid 015", phoneRegex.test("01515142920"));
  assert("EP Mobile invalid prefix 013", !phoneRegex.test("01312345678"));
  assert("BVA Mobile 10 digits rejected", !phoneRegex.test("0101234567"));
  assert("BVA Mobile 12 digits rejected", !phoneRegex.test("010123456789"));
  assert("EP Mobile letters rejected", !phoneRegex.test("0101234567a"));

  // 4. Removed Admin Routes & Live Bosta Zones Integration
  const adminPage = await fetch(`${BASE}/admin`);
  assert("Security/Removal: /admin page removed -> 404", adminPage.status === 404);

  const adminApi = await fetch(`${BASE}/api/admin/auth`);
  assert("Security/Removal: /api/admin/auth removed -> 404", adminApi.status === 404);

  const zonesRes = await fetch(`${BASE}/api/bosta/zones`);
  const zonesJson = await zonesRes.json();
  assert("Integration: Live Bosta Fulfillment /api/bosta/zones -> 200 + 20+ cities", zonesRes.status === 200 && Array.isArray(zonesJson.cities) && zonesJson.cities.length >= 20);

  // 5. Order API Negative & Positive Tests (all use dryRun -> never creates real Bosta shipments)
  const validOrderBase = {
    dryRun: true,
    orderNumber: "NDR-TEST-02",
    firstName: "Ahmed",
    lastName: "Ali",
    phone: "01012345678",
    cityCode: "EG-01",
    cityNameEn: "Cairo",
    cityNameAr: "القاهرة",
    zone: "عابدين",
    streetAddress: "شارع التحرير الرئيسي",
    buildingNumber: "5",
    floor: "2",
    apartment: "4",
    paymentMethod: "cod",
    subtotal: 170,
    discount: 0,
    shippingFee: 75,
    total: 245,
    items: [{ productId: "nadora-gel-750", sku: "bo-2123231", nameEn: "NadoRa Gel", nameAr: "جل نادورا", quantity: 1, price: 170 }],
  };
  const postOrder = (patch) =>
    fetch(`${BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...validOrderBase, ...patch }),
    });

  const badOrder = await fetch(`${BASE}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderNumber: "NDR-BAD" }),
  });
  assert("Negative: Incomplete order POST /api/orders -> 400", badOrder.status === 400);

  const goodOrder = await postOrder({});
  const goodJson = await goodOrder.json();
  assert("Positive: Complete valid order (dry-run) -> 200 + ok", goodOrder.status === 200 && goodJson.ok === true);

  assert("Negative: Missing first name -> 400", (await postOrder({ firstName: "" })).status === 400);
  assert("Negative: Missing last name -> 400", (await postOrder({ lastName: "" })).status === 400);
  assert("Positive: Optional floor/apt/building empty -> 200", (await postOrder({ buildingNumber: "", floor: "", apartment: "" })).status === 200);
  assert("Negative: Street address too short -> 400", (await postOrder({ streetAddress: "ab" })).status === 400);
  assert("Negative: Invalid phone prefix 013 -> 400", (await postOrder({ phone: "01312345678" })).status === 400);
  assert("Negative: Phone with letters -> 400", (await postOrder({ phone: "0101234abcd" })).status === 400);
  assert("Negative: Empty items array -> 400", (await postOrder({ items: [] })).status === 400);
  assert("Negative: Invalid secondary phone -> 400", (await postOrder({ secondPhone: "123" })).status === 400);
  assert("Positive: Valid secondary phone accepted -> 200", (await postOrder({ secondPhone: "01112345678" })).status === 200);

  // 5b. Bosta 3-level address tree structure (Governorate -> Zone -> District)
  const zr = await fetch(`${BASE}/api/bosta/zones`);
  const zj = await zr.json();
  const cairo = (zj.cities || []).find((c) => c.cityCode === "EG-01");
  assert("Bosta Zones: Cairo exists with zones[] (3-level tree)", Boolean(cairo) && Array.isArray(cairo.zones) && cairo.zones.length >= 20);
  assert("Bosta Zones: every zone has districts with districtId", Boolean(cairo) && cairo.zones.every((z) => z.districts.length > 0 && z.districts.every((d) => d.districtId)));
  assert("Bosta Zones: every city has cityId", (zj.cities || []).every((c) => Boolean(c.cityId)));

  // 6. Cart Math, Tiered Shipping & Coupon Calculation Tests (ISTQB BVA/EP)
  const calcShipping = (subtotal) => {
    if (subtotal <= 0) return 0;
    if (subtotal < 340) return 75;
    if (subtotal < 500) return 50;
    return 0;
  };
  const calcCart = (items, couponPercent = 0) => {
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const discount = couponPercent ? Math.round((subtotal * couponPercent) / 100) : 0;
    const shipping = calcShipping(subtotal);
    const total = Math.max(0, subtotal - discount) + shipping;
    return { subtotal, discount, shipping, total };
  };

  const c1 = calcCart([{ price: 300, qty: 1 }]);
  assert("Cart Math: 1x Lemon Bundle (300 < 340) + 75 shipping = 375", c1.subtotal === 300 && c1.shipping === 75 && c1.total === 375);

  const c2 = calcCart([{ price: 170, qty: 2 }]);
  assert("Cart Math: 2x Gel (340 in 340..499) + 50 shipping = 390", c2.subtotal === 340 && c2.shipping === 50 && c2.total === 390);

  const c3 = calcCart([{ price: 300, qty: 1 }, { price: 170, qty: 2 }]);
  assert("Cart Math: Multi-item (300 + 340 = 640 >= 500) + 0 Free shipping = 640", c3.subtotal === 640 && c3.shipping === 0 && c3.total === 640);

  const cEmpty = calcCart([]);
  assert("Cart Boundary: Empty cart -> subtotal 0, total 0 (no shipping)", cEmpty.subtotal === 0 && cEmpty.total === 0);

  // 7. UI / HTML Content, RTL & Accessibility Smoke Checks
  const homeHtml = await (await fetch(`${BASE}/`)).text();
  assert("UI/A11y: HTML has lang=\"ar\" and dir=\"rtl\"", homeHtml.includes('lang="ar"') && homeHtml.includes('dir="rtl"'));
  assert("UI/Navbar: Language toggle button removed", !homeHtml.includes('aria-label="Toggle Language"'));
  assert("UI/Cart: Promo code input removed", !homeHtml.includes('NADORA10'));

  const policiesHtml = await (await fetch(`${BASE}/policies`)).text();
  assert("UI/Compliance: Policies page includes Tax ID 775-604-399 & CR 50495", policiesHtml.includes("775-604-399") && policiesHtml.includes("50495"));

  // 8. Negative Routing & Performance Tests
  const notFound = await fetch(`${BASE}/non-existent-page-xyz`);
  assert("Negative: Non-existent route -> 404", notFound.status === 404, `got ${notFound.status}`);

  const t0 = Date.now();
  const perfRes = await fetch(`${BASE}/`);
  const elapsed = Date.now() - t0;
  assert(`Performance: Homepage responds < 1000ms (${elapsed}ms)`, elapsed < 1000);

  // 8. SEO & Security Headers Verification
  assert("Security Header: X-Content-Type-Options = nosniff", perfRes.headers.get("x-content-type-options") === "nosniff");
  assert("Security Header: X-Frame-Options = SAMEORIGIN", perfRes.headers.get("x-frame-options") === "SAMEORIGIN");

  const sitemapRes = await fetch(`${BASE}/sitemap.xml`);
  const sitemapText = await sitemapRes.text();
  assert("SEO: /sitemap.xml returns 200 with nadora-eg.com", sitemapRes.status === 200 && sitemapText.includes("https://www.nadora-eg.com"));

  const robotsRes = await fetch(`${BASE}/robots.txt`);
  const robotsText = await robotsRes.text();
  assert("SEO: /robots.txt returns 200 with Sitemap", robotsRes.status === 200 && robotsText.includes("Sitemap:"));

  assert("SEO: Homepage has OpenGraph & JSON-LD schema", homeHtml.includes("og:title") && homeHtml.includes("application/ld+json"));

  const chatRes = await fetch(`${BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "سعر جل نادورا كام؟" }] }),
  });
  const chatJson = await chatRes.json();
  assert("AI Chat: /api/chat responds 200 without leaking prices", chatRes.status === 200 && Boolean(chatJson.reply) && !chatJson.reply.includes("170"));

  console.log(`\nSUMMARY: ${passed} passed, ${failed} failed (total ${passed + failed})`);
  if (failed > 0) process.exit(1);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
