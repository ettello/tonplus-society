// Forgot PIN: email a 6-digit code, then set a new PIN with it.
// Needs RESEND_API_KEY and EMAIL_FROM (an address on your verified domain) in Vercel.
import { createHash, randomInt } from 'crypto';
import { sb, URL_, KEY } from '../../lib-push';
export const dynamic = 'force-dynamic';
const ok = (x = {}) => Response.json({ ok: true, ...x });
const bad = (msg, s = 400) => Response.json({ ok: false, error: msg }, { status: s });
const norm = e => String(e || '').trim().toLowerCase();
const hash = (e, c) => createHash('sha256').update(`tps-pin|${e}|${c}|${KEY}`).digest('hex');
const enc = encodeURIComponent;
export async function POST(req) {
  if (!URL_ || !KEY) return bad('Server not set up', 503);
  let b; try { b = await req.json() } catch { return bad('Bad request') }
  const e = norm(b.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) || e.length > 200) return bad('Enter a valid email.');
  const now = Date.now();
  if (b.step === 'send') {
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return ok({ off: true });
    const prof = await sb(`profiles?select=name&email=eq.${enc(e)}`);
    if (!prof || !prof.length) return ok();                 // never reveal whether an email is a member
    const row = (await sb(`pin_codes?select=sent,window_start&email=eq.${enc(e)}`))?.[0];
    const fresh = !row || now - Date.parse(row.window_start) > 3600e3;
    if (!fresh && row.sent >= 3) return ok();                // at most 3 emails an hour per member
    const code = String(randomInt(100000, 1000000));
    await sb('pin_codes', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ email: e, code_hash: hash(e, code), expires_at: new Date(now + 15 * 60e3).toISOString(), tries: 0, sent: fresh ? 1 : row.sent + 1, window_start: fresh ? new Date(now).toISOString() : row.window_start }) });
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [e], subject: `Your Ton+ Society code: ${code}`,
        text: `Hi ${prof[0].name},\n\nYour code to set a new PIN is ${code}. It works for 15 minutes.\n\nIf you didn't ask for this, you can ignore this email. Your PIN hasn't changed.\n\nTon+ Society`,
        html: `<div style="font-family:Georgia,serif;max-width:420px;margin:auto;padding:28px;background:#0f3d2e;color:#f2ebd9;border-radius:16px"><p style="color:#e6c983;font-size:20px;margin:0 0 16px"><b>Ton+ Society</b></p><p>Hi ${String(prof[0].name).replace(/[<>&]/g, '')},</p><p>Your code to set a new PIN:</p><p style="font-size:36px;letter-spacing:8px;color:#e6c983;margin:8px 0"><b>${code}</b></p><p style="color:#b7c9bd;font-size:14px">It works for 15 minutes. If you didn't ask for this, ignore this email. Your PIN hasn't changed.</p></div>` }) });
    if (!r.ok) return bad('Could not send the email. Try again in a minute.', 502);
    return ok();
  }
  if (b.step === 'reset') {
    const code = String(b.code || '').replace(/\D/g, ''), pin = String(b.pin || '');
    if (!/^\d{6}$/.test(code)) return bad('Enter the 6-digit code from the email.');
    if (!/^\d{4}$/.test(pin)) return bad('Choose a 4-digit PIN.');
    const row = (await sb(`pin_codes?select=code_hash,expires_at,tries&email=eq.${enc(e)}`))?.[0];
    if (!row || Date.parse(row.expires_at) < now) return bad('That code has expired. Send a new one.');
    if (row.tries >= 5) return bad('Too many tries. Send a new code.');
    if (row.code_hash !== hash(e, code)) { await sb(`pin_codes?email=eq.${enc(e)}`, { method: 'PATCH', body: JSON.stringify({ tries: row.tries + 1 }) }); return bad('That code is not right.'); }
    const done = await sb('rpc/admin_reset_pin', { method: 'POST', body: JSON.stringify({ p_email: e, p_pin: pin }) });
    await sb(`pin_codes?email=eq.${enc(e)}`, { method: 'DELETE' });
    return done ? ok() : bad('No member with that email.');
  }
  return bad('Bad request');
}
