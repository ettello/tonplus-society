// Sends duel and leaderboard notifications after a member's own action. The device token proves who is asking.
import { pushReady, sb, sendCapped, DRILL } from '../../lib-push';
export const dynamic = 'force-dynamic';
const uuid = /^[0-9a-f-]{36}$/i;
export async function POST(req) {
  if (!pushReady()) return Response.json({ ok: false, reason: 'push not set up' });
  let b; try { b = await req.json() } catch { return Response.json({ error: 'bad request' }, { status: 400 }) }
  if (!uuid.test(b.device || '')) return Response.json({ error: 'bad request' }, { status: 400 });
  const me = (await sb(`profiles?select=id,name&device_token=eq.${b.device}`))?.[0];
  if (!me) return Response.json({ error: 'not allowed' }, { status: 403 });
  if ((b.event === 'duel_new' || b.event === 'duel_done') && uuid.test(b.id || '')) {
    const d = (await sb(`duels?select=*&id=eq.${b.id}`))?.[0];
    if (!d || (d.from_id !== me.id && d.to_id !== me.id)) return Response.json({ error: 'not allowed' }, { status: 403 });
    const other = d.from_id === me.id ? d.to_id : d.from_id;
    if (b.event === 'duel_new' && d.from_id === me.id && d.status === 'open')
      await sendCapped(other, 'duel_new', { title: `${me.name} challenged you`, body: `${DRILL[d.drill]} duel. You have 3 days to play.`, tag: 'duel-' + d.id, url: '/?go=battles' });
    if (b.event === 'duel_done' && d.status === 'done')
      await sendCapped(other, 'duel_done', { title: d.winner === other ? `You beat ${me.name}` : `${me.name} won your duel`, body: `${DRILL[d.drill]}. Tap to see the scores.`, tag: 'duel-' + d.id, url: '/?go=battles' });
    if (b.event === 'duel_done' && d.status === 'tiebreak')
      await sendCapped(other, 'duel_tie', { title: `Tied with ${me.name}`, body: 'One checkout decides it. Fewest darts wins.', tag: 'duel-' + d.id, url: '/?go=battles' });
    return Response.json({ ok: true });
  }
  // friend requests: only sent if the matching row really exists and was just made
  if ((b.event === 'friend_new' || b.event === 'friend_ok' || b.event === 'friend_link') && uuid.test(b.id || '') && b.id !== me.id) {
    const [lo, hi] = [me.id, b.id].sort();
    const f = (await sb(`friendships?select=from_id,status,created_at&a=eq.${lo}&b=eq.${hi}`))?.[0];
    if (b.event === 'friend_new' && f && f.status === 'pending' && f.from_id === me.id && Date.now() - Date.parse(f.created_at) < 10 * 60e3)
      await sendCapped(b.id, 'friend_new', { title: `${me.name} wants to be friends`, body: 'Tap to accept.', tag: 'friend-' + me.id, url: '/?go=friends' });
    if (b.event === 'friend_ok' && f && f.status === 'ok')
      await sendCapped(b.id, 'friend_ok', { title: `${me.name} accepted`, body: 'You can see each other\'s stats now.', tag: 'friend-' + me.id, url: '/?go=friends' });
    if (b.event === 'friend_link' && f && f.status === 'ok' && f.from_id === me.id && Date.now() - Date.parse(f.created_at) < 10 * 60e3)
      await sendCapped(b.id, 'friend_link', { title: `${me.name} added you`, body: 'You\'re friends now. Tap to see their card.', tag: 'friend-' + me.id, url: '/?go=friends' });
    return Response.json({ ok: true });
  }
  // friend bot cards and answers: only sent if the row really exists and was just made
  if ((b.event === 'bot_card' || b.event === 'bot_reply') && uuid.test(b.id || '')) {
    const c = (await sb(`bot_cards?select=from_id,to_id,reply,created_at,replied_at&id=eq.${b.id}`))?.[0], g = c && (await sb(`bot_games?select=bot_won&id=eq.${b.id}`))?.[0];
    const fresh = t => t && Date.now() - Date.parse(t) < 10 * 60e3;
    if (b.event === 'bot_card' && g && c.from_id === me.id && fresh(c.created_at))
      await sendCapped(c.to_id, 'bot_card', { title: g.bot_won ? `Your bot beat ${me.name}` : `${me.name} beat your bot`, body: g.bot_won ? 'They tipped their cap. Open Ton+ to rub it in.' : 'They left you a message. Open Ton+ to answer.', tag: 'bot-' + b.id, url: '/' });
    if (b.event === 'bot_reply' && g && c.to_id === me.id && c.reply != null && fresh(c.replied_at))
      await sendCapped(c.from_id, 'bot_reply', { title: `${me.name} answered`, body: 'About that match with their bot. Open Ton+ to see it.', tag: 'bot-' + b.id, url: '/' });
    return Response.json({ ok: true });
  }
  if (b.event === 'board' && (b.drill === 'bobs' || b.drill === 'cc')) {
    const wk = (await sb('rpc/_week', { method: 'POST', body: '{}' }).catch(() => null)) || null;
    const week = typeof wk === 'string' ? wk : null;
    if (!week) return Response.json({ ok: true });
    const order = b.drill === 'bobs' ? 'best.desc' : 'best.asc';
    const top = ((await sb(`weekly_scores?select=profile_id,best&week=eq.${week}&drill=eq.${b.drill}&best=not.is.null&order=${order}&limit=3`)) || []).map(r => r.profile_id);
    const st = (await sb(`board_state?select=top3&week=eq.${week}&drill=eq.${b.drill}`))?.[0];
    const before = (st && st.top3) || [];
    for (const id of before) if (!top.includes(id) && id !== me.id)
      await sendCapped(id, 'board_out', { title: 'Knocked out of the top 3', body: `${me.name} passed you on this week's ${DRILL[b.drill]} board. You have tries left to take it back.`, tag: 'board-' + b.drill, url: '/?go=battles' });
    await sb('board_state', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ week, drill: b.drill, top3: top }) });
    return Response.json({ ok: true });
  }
  return Response.json({ error: 'bad request' }, { status: 400 });
}
