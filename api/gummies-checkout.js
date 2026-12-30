// Vercel serverless function for the /gummies page (the Desire CRO page).
// /gummies is a separate static build, so it cannot use the main site's
// Supabase client. This function does the same work as the main checkout:
//   - province / city / barangay lists from Pancake (through pancake-proxy)
//   - creates the Pancake order, saves it in Supabase "orders",
//     and adds the email to the Email Router.
// Prices are taken from the server's own list, never from the browser.
// Keys are never in code: SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (or the
// VITE_ versions) come from the Vercel project's environment variables.

const SKU_MAP = {
  him: {
    1: { sku: "1 M", productId: "For him", price: 899 },
    2: { sku: "2 M", productId: "For him", price: 1598 },
    3: { sku: "3 M", productId: "For him", price: 2097 },
  },
  her: {
    1: { sku: "1 WM", productId: "For her", price: 899 },
    2: { sku: "2 WM", productId: "For her", price: 1598 },
    3: { sku: "3 WM", productId: "For her", price: 2097 },
  },
  couple: {
    1: { sku: "M1 WM1", productId: "For couple", price: 1598 },
    2: { sku: "M2 WM2", productId: "For couple", price: 2796 },
  },
};
const SHOP_ID = 1635271122;
const SOURCE_LABEL = "Source: wellnessforcouples.shop/gummies";
const EMAIL_ROUTER = "https://rrrtmwybwqquyyfxmcex.supabase.co/functions/v1/subscribe?brand=desire-philippines";

function config() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url: url.replace(/\/$/, ""), key } : null;
}

async function pancake(cfg, action, payload) {
  const res = await fetch(`${cfg.url}/functions/v1/pancake-proxy`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: cfg.key, Authorization: `Bearer ${cfg.key}` },
    body: JSON.stringify({ action, payload }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.error || "pancake_unreachable");
  return json;
}

const geoList = (json) =>
  (json?.data ?? [])
    .map((d) => ({ id: String(d.id), name: String(d.name) }))
    .sort((a, b) => a.name.localeCompare(b.name));

const str = (v, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const geo = (v) => (v && typeof v === "object" && str(v.id) && str(v.name) ? { id: str(v.id), name: str(v.name) } : null);

async function createOrder(cfg, body) {
  const c = body?.customer ?? {};
  const name = str(c.name, 120);
  const phone = str(c.phone, 20).replace(/[\s\-()]/g, "");
  const email = str(c.email, 200);
  const street = str(c.street, 300);
  const landmark = str(c.landmark, 300);
  const province = geo(c.province);
  const city = geo(c.city);
  const barangay = geo(c.barangay);
  if (!name || !/^\d{10,11}$/.test(phone) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !street || !province || !city || !barangay) {
    return { status: 400, json: { ok: false, error: "Please fill in every field." } };
  }

  // Cart lines: id is "<him|her|couple>-<bundle size>".
  const lines = (Array.isArray(body?.items) ? body.items : []).slice(0, 10).map((it) => {
    const [variant, size] = String(it?.id ?? "").split("-");
    const entry = SKU_MAP[variant]?.[Number(size)];
    const qty = Math.min(Math.max(parseInt(it?.qty, 10) || 1, 1), 20);
    return entry ? { entry, qty, variant, size: Number(size) } : null;
  });
  if (!lines.length || lines.some((l) => !l)) {
    return { status: 400, json: { ok: false, error: "Your cart has an item we could not find. Please refresh and try again." } };
  }

  const variations = await pancake(cfg, "getVariations");
  const variationId = new Map((variations?.data ?? []).map((v) => [v.display_id, v.id]));
  const items = [];
  for (const l of lines) {
    const id = variationId.get(l.entry.sku);
    if (!id) return { status: 400, json: { ok: false, error: "Product not found. Please refresh and try again." } };
    items.push({ product_id: l.entry.productId, variation_id: id, quantity: l.qty, retail_price: l.entry.price });
  }
  const total = lines.reduce((s, l) => s + l.entry.price * l.qty, 0);
  const label = (l) =>
    l.variant === "couple" ? `${l.size}M + ${l.size}W` : `${l.size} Bottle${l.size > 1 ? "s" : ""}`;
  const productText = lines.map((l) => `${l.entry.productId} - ${label(l)} x${l.qty}`).join("; ");
  const websiteOrderId = String(Date.now());
  const fullAddress = [street, barangay.name, city.name, province.name].join(", ");

  const order = await pancake(cfg, "createOrder", {
    shop_id: SHOP_ID,
    bill_full_name: name,
    bill_phone_number: phone,
    shipping_address: {
      address: street,
      full_address: fullAddress,
      full_name: name,
      phone_number: phone,
      country_code: "63",
      province_id: province.id,
      province_name: province.name,
      district_id: city.id,
      district_name: city.name,
      commune_id: barangay.id,
      commnue_name: barangay.name,
      commune_name: barangay.name,
    },
    province_id: province.id,
    district_id: city.id,
    commune_id: barangay.id,
    bill_province: province.name,
    bill_district: city.name,
    bill_commune: barangay.name,
    note_print: landmark ? `Landmark: ${landmark}` : "",
    note: [
      SOURCE_LABEL,
      "Payment: Cash on Delivery (COD)",
      `Amount: ₱${total.toLocaleString("en-PH")}`,
      `Website Order ID: ${websiteOrderId}`,
      `Product: ${productText}`,
    ].join("\n"),
    is_free_shipping: true,
    cod: total,
    cash: 0,
    items,
  });
  if (order && order.success === false) {
    return { status: 400, json: { ok: false, error: order.message || "We could not place the order. Please try again." } };
  }
  const pancakeOrderId = order?.data?.id ?? order?.id ?? null;
  const orderId = crypto.randomUUID();

  // Email Router and Supabase copy: never block the order.
  await Promise.allSettled([
    fetch(EMAIL_ROUTER, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name, phone, amount: total, ...(pancakeOrderId != null ? { order_id: String(pancakeOrderId) } : {}) }),
    }),
    fetch(`${cfg.url}/rest/v1/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, Prefer: "return=minimal" },
      body: JSON.stringify({
        id: orderId,
        name,
        email,
        phone,
        street_address: street,
        province_code: province.id,
        province_name: province.name,
        city_code: city.id,
        city_name: city.name,
        barangay_code: barangay.id,
        barangay_name: barangay.name,
        landmark: landmark || null,
        variant: productText,
        quantity: lines.reduce((s, l) => s + l.qty, 0),
        total_amount: total,
        status: "pending",
      }),
    }),
  ]);

  return { status: 200, json: { ok: true, orderId, total } };
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "content-type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "method_not_allowed" });

  const cfg = config();
  if (!cfg) return res.status(500).json({ ok: false, error: "missing_config" });

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  const action = body?.action;
  try {
    if (action === "provinces") return res.status(200).json({ ok: true, list: geoList(await pancake(cfg, "getProvinces")) });
    if (action === "cities") {
      const id = str(body?.provinceId, 50);
      if (!id) return res.status(400).json({ ok: false, error: "missing_province" });
      return res.status(200).json({ ok: true, list: geoList(await pancake(cfg, "getDistricts", { province_id: id })) });
    }
    if (action === "barangays") {
      const id = str(body?.cityId, 50);
      if (!id) return res.status(400).json({ ok: false, error: "missing_city" });
      return res.status(200).json({ ok: true, list: geoList(await pancake(cfg, "getCommunes", { district_id: id })) });
    }
    if (action === "order") {
      const { status, json } = await createOrder(cfg, body);
      return res.status(status).json(json);
    }
    return res.status(400).json({ ok: false, error: "unknown_action" });
  } catch (err) {
    console.error("[gummies-checkout]", action, err);
    return res.status(502).json({ ok: false, error: "We could not reach the store. Please try again." });
  }
}
