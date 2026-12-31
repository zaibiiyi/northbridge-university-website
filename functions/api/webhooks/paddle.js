import { json, sendBrevo } from "../../_lib.js";

// Paddle Billing webhook. Signature: header "Paddle-Signature: ts=<unix>;h1=<hex>"
// where h1 = HMAC-SHA256(secret, `${ts}:${rawBody}`). Verify on the RAW body
// before parsing. Browser checkout success alone must never unlock anything.
async function verifySignature(secret, header, raw) {
  if (!header) return false;
  let ts = "";
  const signatures = [];
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    const key = part.slice(0, i).trim();
    const value = part.slice(i + 1).trim();
    if (key === "ts") ts = value;
    if (key === "h1") signatures.push(value.toLowerCase());
  }
  if (!/^\d+$/.test(ts) || !signatures.length) return false;
  // Reject stale/replayed events (Paddle retries send a fresh timestamp).
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const digest = await crypto.subtle.sign("HMAC", key, enc.encode(`${ts}:${raw}`));
  const expected = [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0")).join("");
  return signatures.some((sig) => {
    if (sig.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
    return diff === 0;
  });
}

export async function onRequestPost({ request, env }) {
  const raw = await request.text();
  if (!env.PADDLE_WEBHOOK_SECRET) {
    return json({ ok: false, message: "PADDLE_WEBHOOK_SECRET not set; webhook not processed" }, 501);
  }
  const valid = await verifySignature(
    env.PADDLE_WEBHOOK_SECRET, request.headers.get("paddle-signature"), raw
  );
  if (!valid) return json({ ok: false, error: "invalid signature" }, 401);

  let evt;
  try { evt = JSON.parse(raw); } catch { return json({ error: "bad json" }, 400); }
  const cert = evt?.data?.custom_data?.cert || evt?.data?.customData?.cert || null;

  if (env.DB && evt.event_id) {
    const seen = await env.DB
      .prepare("SELECT event_id FROM paddle_payment_events WHERE event_id=?")
      .bind(evt.event_id).first().catch(() => null);
    if (seen) return json({ ok: true, duplicate: true });
  }
  if (env.DB) {
    await env.DB
      .prepare("INSERT OR IGNORE INTO paddle_payment_events(event_id,event_type,cert_number,raw) VALUES(?,?,?,?)")
      .bind(evt.event_id || null, evt.event_type || null, cert, raw).run().catch(() => {});
  }

  const paidEvent = ["transaction.completed", "transaction.paid"].includes(evt.event_type);
  if (cert && paidEvent && env.DB) {
    await env.DB
      .prepare("UPDATE certificates SET payment_status='paid',status='verified',paid_at=CURRENT_TIMESTAMP WHERE cert_number=?")
      .bind(cert).run();
    const row = await env.DB
      .prepare("SELECT * FROM certificates WHERE cert_number=?").bind(cert).first();
    if (row) {
      await sendBrevo(env, {
        to: row.email,
        subject: "Payment confirmed — your certificate",
        html: `<p>Payment Paid. Certificate ${cert} is ready to download from Retrieve Certificate.</p>`,
      });
    }
  }
  return json({ ok: true });
}
