// A device that just scored a match tells a confirmed player's other devices about it.
// Allowed only with a live confirm token for that player on that device (the PIN was entered).
import { pushReady, sb, sendTo } from '../../lib-push';
export const dynamic = 'force-dynamic';
const uuid = /^[0-9a-f-]{36}$/i;
export async function POST(req) {
  if (!pushReady()) return Response.json({ ok: false, reason: 'push not set up' });
  let b; try { b = await req.json() } catch { return Response.json({ error: 'bad request' }, { status: 400 }) }
  if (!uuid.test(b.device || '') || !uuid.test(b.confirm || '') || typeof b.email !== 'string') return Response.json({ error: 'bad request' }, { status: 400 });
  const now = new Date().toISOString(), email = b.email.toLowerCase();
  const c = await sb(`confirms?select=profile_id,profiles!inner(email,name)&token=eq.${b.confirm}&device_token=eq.${b.device}&expires_at=gt.${encodeURIComponent(now)}&profiles.email=eq.${encodeURIComponent(email)}`);
  if (!c || !c.length) return Response.json({ error: 'not allowed' }, { status: 403 });
  const subs = await sb(`push_subs?select=device,sub&profile_id=eq.${c[0].profile_id}&device=neq.${b.device}`);
  const body = String(b.body || 'A new match was added to your stats.').slice(0, 140);
  const sent = await sendTo(subs || [], { title: 'Ton+ Society', body, tag: 'match', url: '/?go=stats' });
  return Response.json({ ok: true, sent });
}
