// Hourly clock (called by Supabase pg_cron with CRON_SECRET): practice reminders at each
// member's chosen hour, and the Monday 9am weekly recap.
import { pushReady, sb, sendTo } from '../../lib-push';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  const sec = process.env.CRON_SECRET;
  if (!sec || req.headers.get('x-cron-secret') !== sec) return Response.json({ error: 'not allowed' }, { status: 401 });
  if (!pushReady()) return Response.json({ ok: false, reason: 'push not set up' });
  const subs = await sb('push_subs?select=device,sub,tz,remind_hour,recap,last_remind');
  let sent = 0;
  for (const s of subs || []) {
    let parts; try { parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: s.tz, hour: 'numeric', hourCycle: 'h23', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map(p => [p.type, p.value])) } catch { continue }
    const hour = +parts.hour, day = `${parts.year}-${parts.month}-${parts.day}`;
    if (s.recap && parts.weekday === 'Mon' && hour === 9) sent += await sendTo([s], { title: 'Your weekly recap is ready', body: 'See how last week went and what to work on.', tag: 'recap', url: '/' });
    if (s.remind_hour != null && hour === s.remind_hour && s.last_remind !== day) {
      sent += await sendTo([s], { title: 'Time to throw 🎯', body: "Today's training is ready. One drill keeps your streak going.", tag: 'remind', url: '/' });
      await sb(`push_subs?device=eq.${s.device}`, { method: 'PATCH', body: JSON.stringify({ last_remind: day }) }).catch(() => {});
    }
  }
  return Response.json({ ok: true, sent });
}
