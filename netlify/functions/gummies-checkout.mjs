// Netlify serverless function: /gummies checkout (logic in api/_lib/gummies-checkout.js).
// Wired up in netlify.toml: /api/gummies-checkout -> /.netlify/functions/gummies-checkout
import { handleGummiesCheckout } from "../../api/_lib/gummies-checkout.js";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type" };

export default async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "POST") return Response.json({ ok: false, error: "method_not_allowed" }, { status: 405, headers: cors });
  const body = await request.json().catch(() => null);
  const { status, json } = await handleGummiesCheckout(body);
  return Response.json(json, { status, headers: cors });
};
