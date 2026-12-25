// Hourly clock (called by Supabase pg_cron with CRON_SECRET): practice reminders at each
// member's chosen hour, and the Monday 9am weekly recap.
import { pushReady, sb, sendTo, sendCapped, DRILL } from '../../lib-push';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  const sec = process.env.CRON_SECRET;
  if (!sec || req.headers.get('x-cron-secret') !== sec) return Response.json({ error: 'not allowed' }, { status: 401 });
  if (!pushReady()) return Response.json({ ok: false, reason: 'push not set up' });
  // duels with about 12 hours left: nudge whoever hasn't played
  const soon = new Date(Date.now() + 12 * 3600e3).toISOString(), now = new Date().toISOString();
  const due = (await sb(`duels?select=id,drill,from_id,to_id,from_score,to_score,status,tb_from,tb_to&warned=eq.false&status=in.(open,tiebreak)&expires_at=lte.${encodeURIComponent(soon)}&expires_at=gt.${encodeURIComponent(now)}`)) || [];
  for (const d of due) try { // one bad row must not stop everyone else's reminders
    const late = d.status === 'open' ? [d.from_score == null && d.from_id, d.to_score == null && d.to_id] : [d.tb_from == null && d.from_id, d.tb_to == null && d.to_id];
    for (const id of late.filter(Boolean)) await sendCapped(id, 'duel_late', { title: '12 hours left on a duel', body: `Play your ${DRILL[d.drill]} turn before it expires.`, tag: 'duel-' + d.id, url: '/?go=battles' });
    await sb(`duels?id=eq.${d.id}`, { method: 'PATCH', body: JSON.stringify({ warned: true }) });
  } catch (e) { console.warn('duel reminder', d.id, e.message) }
  // once a day: clear out expired sign-ins, old logs and updates every phone has taken in
  if (new Date().getUTCHours() === 9) await sb('rpc/housekeep', { method: 'POST', body: '{}' }).catch(e => console.warn('housekeep', e.message));
  // last week's champions for the Monday recap
  let champs = '';
  try { const lw = await sb('rpc/board_champs_last', { method: 'POST', body: '{}' }); if (lw) champs = String(lw); } catch {}
  const subs = await sb('push_subs?select=device,sub,tz,remind_hour,recap,last_remind');
  let sent = 0;
  for (const s of subs || []) {
    let parts; try { parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: s.tz, hour: 'numeric', hourCycle: 'h23', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map(p => [p.type, p.value])) } catch { continue }
    const hour = +parts.hour, day = `${parts.year}-${parts.month}-${parts.day}`;
    if (s.recap && parts.weekday === 'Mon' && hour === 9) sent += await sendTo([s], { title: 'Your weekly recap is ready', body: champs ? `${champs} See how your week went.` : 'See how last week went and what to work on.', tag: 'recap', url: '/?go=recap' });
    if (s.remind_hour != null && hour === s.remind_hour && s.last_remind !== day) {
      sent += await sendTo([s], { title: 'Time to throw 🎯', body: "Today's training is ready. Finish Today's task to keep your streak going.", tag: 'remind', url: '/?go=train' });
      await sb(`push_subs?device=eq.${s.device}`, { method: 'PATCH', body: JSON.stringify({ last_remind: day }) }).catch(() => {});
    }
  }
  return Response.json({ ok: true, sent });
}
