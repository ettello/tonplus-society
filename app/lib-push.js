// Shared server helpers for sending web push (never shipped to browsers).
import webpush from 'web-push';
export const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL, KEY = process.env.SUPABASE_SECRET_KEY;
let ready = false;
export function pushReady() {
  if (ready) return true;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv || !URL_ || !KEY) return false;
  webpush.setVapidDetails('https://tonplus-society.vercel.app', pub, priv); ready = true; return true;
}
export async function sb(path, opt = {}) {
  const r = await fetch(`${URL_}/rest/v1/${path}`, { ...opt, headers: { apikey: KEY, 'Content-Type': 'application/json', ...(opt.headers || {}) }, cache: 'no-store' });
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null } catch {}
  if (!r.ok) throw new Error((j && (j.message || j.hint)) || `Supabase ${r.status}`); return j;
}
// Send to every device subscribed for a member; drop subscriptions the browser has retired
export async function sendTo(subs, payload) {
  let sent = 0;
  for (const s of subs) {
    try { await webpush.sendNotification(s.sub, JSON.stringify(payload)); sent++ }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await sb(`push_subs?device=eq.${s.device}`, { method: 'DELETE' }).catch(() => {}) }
  }
  return sent;
}

// Social pushes (duels, leaderboard) are capped at 5 per member per week; match-landed alerts aren't counted.
export async function sendCapped(profileId, kind, payload) {
  const since = new Date(Date.now() - 7 * 864e5).toISOString();
  const n = await sb(`push_log?select=id&profile_id=eq.${profileId}&at=gte.${encodeURIComponent(since)}`);
  if ((n || []).length >= 5) return 0;
  const subs = await sb(`push_subs?select=device,sub&profile_id=eq.${profileId}`);
  if (!subs || !subs.length) return 0;
  const sent = await sendTo(subs, payload);
  if (sent) await sb('push_log', { method: 'POST', body: JSON.stringify({ profile_id: profileId, kind }) });
  return sent;
}
export const DRILL = { bobs: "Bob's 27", cc: 'Checkout Challenge' };
