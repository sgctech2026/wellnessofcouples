// Vercel serverless function: /gummies checkout (logic in _lib/gummies-checkout.js).
import { handleGummiesCheckout } from "./_lib/gummies-checkout.js";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "content-type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "method_not_allowed" });
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  const { status, json } = await handleGummiesCheckout(body);
  return res.status(status).json(json);
}
