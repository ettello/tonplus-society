// Admin API. Runs only on the server: uses SUPABASE_SECRET_KEY (never sent to browsers) and
// requires the ADMIN_PASSWORD you set in Vercel. Every request must send that password.
import { timingSafeEqual } from 'node:crypto';
import { sb as db, URL_, KEY } from '../../lib-push';
import { KEEP, pageUrl, cut } from './pages.mjs';
export const dynamic = 'force-dynamic';

const PASS = process.env.ADMIN_PASSWORD;
const fail = (s, m) => Response.json({ error: m }, { status: s, headers: { 'cache-control': 'no-store' } });
function okPass(p) { if (!PASS || typeof p !== 'string') return false; const a = Buffer.from(p), b = Buffer.from(PASS); return a.length === b.length && timingSafeEqual(a, b); }
const sb = (path, opt = {}) => db(path, { ...opt, headers: { Prefer: 'return=representation', ...(opt.headers || {}) } });
const rpc = (fn, args = {}) => sb(`rpc/${fn}`, { method: 'POST', body: JSON.stringify(args) });
const enc = encodeURIComponent;

export async function POST(req) {
  if (!URL_ || !KEY || !PASS) return fail(500, 'Admin is not set up yet: add SUPABASE_SECRET_KEY and ADMIN_PASSWORD in Vercel, then redeploy.');
  let b; try { b = await req.json() } catch { return fail(400, 'Bad request') }
  // ten wrong passwords from one connection, then a 15 minute wait
  const who = '#admin:' + String(req.headers.get('x-forwarded-for') || '').split(',')[0].trim().slice(0, 60);
  const tries = await sb(`pin_attempts?select=at&email=eq.${enc(who)}&at=gte.${enc(new Date(Date.now() - 15 * 60e3).toISOString())}&limit=10`).catch(() => []);
  if ((tries || []).length >= 10) return fail(429, 'Too many wrong passwords. Try again in 15 minutes.');
  if (!okPass(b.password)) {
    await Promise.all([sb('pin_attempts', { method: 'POST', body: JSON.stringify({ email: who, ok: false }) }).catch(() => {}), new Promise(r => setTimeout(r, 800))]);
    return fail(401, 'Wrong admin password');
  }
  try {
    switch (b.action) {
      case 'overview': return Response.json(await rpc('admin_overview'));
      case 'members': {
        // works even if v9.sql (tester column) hasn't been run yet
        const q = c => `profiles?select=email,name,member_no,${c}country,created_at,updated_at,r01,rcr,pub:data->pub&order=created_at.desc&limit=1000`;
        try { return Response.json(await sb(q('tester,'))) } catch (e) { return Response.json(await sb(q(''))) }
      }
      case 'feedback': return Response.json(await sb(`feedback?select=*&order=id.desc&limit=300`));
      case 'errors': return Response.json(await sb(`errors?select=*&order=id.desc&limit=300`));
      case 'matches': {
        const q = b.email ? `&players=cs.${enc(JSON.stringify([{ email: String(b.email).toLowerCase() }]))}` : '';
        return Response.json(await sb(`matches?select=id,players,finished_at,created_at,game:data->>game,winner:data->>winner${q}&order=created_at.desc&limit=100`));
      }
      case 'deleteMatch': if (!b.id) return fail(400, 'Missing match id'); await sb(`matches?id=eq.${enc(b.id)}`, { method: 'DELETE' }); return Response.json({ ok: true });
      case 'setTester': if (!b.email) return fail(400, 'Missing email'); await sb(`profiles?email=eq.${enc(String(b.email).toLowerCase())}`, { method: 'PATCH', body: JSON.stringify({ tester: !!b.on }) }); return Response.json({ ok: true });
      case 'resetPin': if (!/^\d{4}$/.test(b.pin || '')) return fail(400, 'PIN must be 4 digits'); return Response.json({ ok: await rpc('admin_reset_pin', { p_email: b.email, p_pin: b.pin }) });
      case 'removeAccount': if (!b.email) return fail(400, 'Missing email'); await sb(`profiles?email=eq.${enc(String(b.email).toLowerCase())}`, { method: 'DELETE' }); return Response.json({ ok: true });
      // Backup: one page of one table. Without a table: the list of what there is
      case 'backup': {
        if (!Object.hasOwn(KEEP, String(b.table))) return Response.json({ tables: Object.keys(KEEP) });
        return Response.json(cut(b.table, await sb(pageUrl(b.table, b.after)) || []), { headers: { 'cache-control': 'no-store' } });
      }
      // everyone's email, however many there are: to see who a backup has that the club doesn't
      case 'roll': {
        const all = []; for (let last = '';;) { const p = await sb(`profiles?select=email&order=email.asc&limit=1000&email=gt.${enc(last)}`); if (!p || !p.length) return Response.json(all); all.push(...p); last = p[p.length - 1].email }
      }
      case 'restore': {
        if (!Object.hasOwn(KEEP, String(b.table)) || !Array.isArray(b.rows)) return fail(400, 'Nothing to put back');
        try { return Response.json({ put: await rpc('backup_put', { p_table: b.table, p_rows: b.rows }) }) }
        catch (e) { return fail(500, /find the function|not found/i.test(e.message) ? 'Run the v15 database update first (supabase/v15.sql).' : e.message) }
      }
      default: return fail(400, 'Unknown action');
    }
  } catch (e) { return fail(500, e.message) }
}
