'use client';
import { useEffect, useState } from 'react';

const C = { bg: '#050f0b', card: '#0b1d15', line: '#1f3a2c', ink: '#f3ead7', mute: '#9fb3a6', brass: '#d8b45a', bad: '#e58a8a' };
const box = { background: C.card, border: `1px solid ${C.line}`, borderRadius: 14, padding: 16, margin: '12px 0' };
const btn = (on) => ({ background: on ? C.brass : 'transparent', color: on ? '#1a1206' : C.ink, border: `1px solid ${on ? C.brass : C.line}`, borderRadius: 10, padding: '8px 14px', fontWeight: 600, cursor: 'pointer' });
const when = (t) => t ? new Date(t).toLocaleString() : '';

export default function Admin() {
  const [pw, setPw] = useState(''), [ok, setOk] = useState(false), [tab, setTab] = useState('overview'), [data, setData] = useState(null), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [q, setQ] = useState('');
  useEffect(() => { const s = sessionStorage.getItem('tpsAdmin'); if (s) { setPw(s); setOk(true) } }, []);
  async function call(action, extra = {}) {
    setBusy(true); setErr('');
    try { const r = await fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw, action, ...extra }) }); const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Failed'); return j }
    catch (e) { setErr(e.message); if (/password/i.test(e.message)) { setOk(false); sessionStorage.removeItem('tpsAdmin') } return null }
    finally { setBusy(false) }
  }
  async function load(t = tab) { setData(null); const d = await call(t === 'matches' ? 'matches' : t, t === 'matches' && q ? { email: q } : {}); if (d) setData(d) }
  useEffect(() => { setData(null); if (ok && tab !== 'setup') load() }, [ok, tab]);
  async function login(e) { e.preventDefault(); const r = await call('overview'); if (r) { sessionStorage.setItem('tpsAdmin', pw); setOk(true); setData(r) } }

  if (!ok) return (<main style={{ maxWidth: 420, margin: '10vh auto', padding: 24, color: C.ink }}>
    <h1 style={{ fontFamily: 'Georgia,serif', color: C.brass }}>Ton+ admin</h1>
    <form onSubmit={login}><input type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="Admin password" style={{ width: '100%', padding: 12, borderRadius: 10, border: `1px solid ${C.line}`, background: C.card, color: C.ink, fontSize: 16 }} />
      <button style={{ ...btn(true), width: '100%', marginTop: 12, padding: 12 }} disabled={busy}>{busy ? 'Checking…' : 'Sign in'}</button></form>
    {err && <p style={{ color: C.bad }}>{err}</p>}</main>);

  const tabs = [['overview', 'Overview'], ['feedback', 'Feedback'], ['errors', 'Errors'], ['members', 'Members'], ['matches', 'Matches'], ['setup', 'Push setup']];
  return (<main style={{ maxWidth: 1000, margin: '0 auto', padding: 20, color: C.ink }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h1 style={{ fontFamily: 'Georgia,serif', color: C.brass, margin: 0 }}>Ton+ admin</h1>
      <button style={btn(false)} onClick={() => { sessionStorage.removeItem('tpsAdmin'); setOk(false); setPw('') }}>Sign out</button></div>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '16px 0' }}>{tabs.map(([k, l]) => <button key={k} style={btn(tab === k)} onClick={() => setTab(k)}>{l}</button>)}<button style={btn(false)} onClick={() => load()}>↻ Refresh</button></div>
    {err && <p style={{ color: C.bad }}>{err}</p>}
    {busy && !data && <p style={{ color: C.mute }}>Loading…</p>}
    {tab === 'setup' && <PushSetup />}
    {data && tab === 'overview' && <Overview d={data} />}
    {Array.isArray(data) && tab === 'feedback' && (data.length ? data.map(f => <div key={f.id} style={box}><small style={{ color: C.mute }}>{when(f.created_at)}{f.meta?.v ? ` · ${f.meta.v}` : ''}</small><pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: '8px 0 0' }}>{f.body}</pre>{(f.meta?.imgs || []).length ? <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>{f.meta.imgs.filter(u => /^data:image\/jpeg;base64,/.test(u)).map((u, i) => <a key={i} href={u} target="_blank" rel="noreferrer"><img src={u} alt={`Screenshot ${i + 1}`} style={{ height: 160, borderRadius: 8, border: `1px solid ${C.line}` }} /></a>)}</div> : null}</div>) : <p>No feedback yet.</p>)}
    {Array.isArray(data) && tab === 'errors' && (data.length ? data.map(e => <div key={e.id} style={box}><small style={{ color: C.mute }}>{when(e.at)} · {e.view} · {e.ver}</small><div style={{ fontFamily: 'monospace', margin: '6px 0' }}>{e.msg}</div><small style={{ color: C.mute }}>{e.ua}</small></div>) : <p>No errors reported. 🎯</p>)}
    {Array.isArray(data) && tab === 'members' && <Members list={data} call={call} reload={() => load()} />}
    {tab === 'matches' && <div style={box}><input value={q} onChange={e => setQ(e.target.value)} placeholder="Filter by member email (optional)" style={{ padding: 10, borderRadius: 8, border: `1px solid ${C.line}`, background: C.bg, color: C.ink, width: '60%' }} /> <button style={btn(true)} onClick={() => load('matches')}>Search</button></div>}
    {Array.isArray(data) && tab === 'matches' && (data.length ? data.map(m => <div key={m.id} style={{ ...box, display: 'flex', justifyContent: 'space-between', gap: 12 }}><span><b>{m.game}</b> · {(m.players || []).map(p => p.name + (p.bot ? ' (bot)' : '')).join(' vs ')}<br /><small style={{ color: C.mute }}>{when(m.finished_at || m.created_at)} · winner: {m.players?.[m.winner]?.name ?? '–'}</small></span>
      <button style={{ ...btn(false), color: C.bad }} onClick={async () => { if (confirm('Delete this match record? Ratings are not changed.')) { await call('deleteMatch', { id: m.id }); load('matches') } }}>Delete</button></div>) : <p>No matches found.</p>)}
  </main>);
}

function Overview({ d }) {
  const mb = (d.db_bytes / 1048576), pct = mb / 500 * 100, n = (k) => Object.entries(d.counts_30d || {}).filter(([x]) => x.startsWith(k)).sort((a, b) => b[1] - a[1]);
  const tile = (v, l) => <div style={{ ...box, margin: 0, textAlign: 'center' }}><div style={{ fontSize: 30, fontWeight: 700, color: C.brass }}>{v}</div><small style={{ color: C.mute }}>{l}</small></div>;
  const max = Math.max(1, ...(d.active_by_day || []).map(x => x.n));
  return (<>
    {pct >= 70 && <div style={{ ...box, borderColor: C.bad }}><b style={{ color: C.bad }}>Database at {pct.toFixed(0)}% of the free 500 MB.</b> Time to decide on a plan.</div>}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 10 }}>
      {tile(d.members, 'members')}{tile(d.new_7d, 'joined this week')}{tile(d.active_today, 'active devices today')}{tile(d.active_7d, 'active devices, 7 days')}{tile(d.matches, 'matches synced')}{tile(d.feedback, 'feedback reports')}{tile(d.errors_7d, 'errors, 7 days')}{tile(mb.toFixed(1) + ' MB', `database (${pct.toFixed(0)}% of free)`)}</div>
    <div style={box}><b>Active devices, last 14 days</b><div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 120, marginTop: 10 }}>{(d.active_by_day || []).map(x => <div key={x.day} title={`${x.day}: ${x.n}`} style={{ flex: 1, background: C.brass, height: `${x.n / max * 100}%`, borderRadius: 4, minHeight: 2 }} />)}</div></div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 10 }}>
      <div style={box}><b>Games played, 30 days</b>{n('game:').map(([k, v]) => <div key={k} style={{ display: 'flex', justifyContent: 'space-between' }}><span>{k.slice(5)}</span><b>{v}</b></div>)}{!n('game:').length && <p style={{ color: C.mute }}>None yet.</p>}</div>
      <div style={box}><b>Drills & features, 30 days</b>{[...n('drill:'), ...n('feature:')].map(([k, v]) => <div key={k} style={{ display: 'flex', justifyContent: 'space-between' }}><span>{k}</span><b>{v}</b></div>)}</div></div>
  </>);
}

function Members({ list, call, reload }) {
  const [f, setF] = useState('');
  const L = list.filter(m => !f || (m.email + m.name).toLowerCase().includes(f.toLowerCase()));
  return (<>
    <input value={f} onChange={e => setF(e.target.value)} placeholder={`Search ${list.length} members`} style={{ padding: 10, borderRadius: 8, border: `1px solid ${C.line}`, background: C.card, color: C.ink, width: '100%', margin: '4px 0 8px' }} />
    {L.map(m => <div key={m.email} style={{ ...box, display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
      <span><b>{m.name}</b> · #{String(m.member_no).padStart(4, '0')} · {m.email}<br /><small style={{ color: C.mute }}>joined {when(m.created_at)} · {m.pub?.games ?? 0} games · 01 {m.r01 ?? '–'} · Cricket {m.rcr ?? '–'} · avg {m.pub?.avg ?? '–'}</small></span>
      <span style={{ display: 'flex', gap: 6 }}>
        <button style={btn(!!m.tester)} onClick={async () => { await call('setTester', { email: m.email, on: !m.tester }); reload() }}>{m.tester ? 'Tester ✓' : 'Make tester'}</button>
        <button style={btn(false)} onClick={async () => { const p = prompt(`New 4-digit PIN for ${m.name}:`); if (p) { const r = await call('resetPin', { email: m.email, pin: p }); if (r) alert(r.ok ? 'PIN reset. Tell them the new PIN.' : 'Member not found.') } }}>Reset PIN</button>
        <button style={{ ...btn(false), color: C.bad }} onClick={async () => { if (prompt(`Type ${m.email} to permanently remove this account:`) === m.email) { await call('removeAccount', { email: m.email }); reload() } }}>Remove</button></span>
    </div>)}
  </>);
}

function PushSetup() {
  const [k, setK] = useState(null);
  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  async function gen() {
    const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const jwk = await crypto.subtle.exportKey('jwk', pair.privateKey), raw = await crypto.subtle.exportKey('raw', pair.publicKey);
    const sec = b64(crypto.getRandomValues(new Uint8Array(24)));
    setK({ pub: b64(raw), priv: jwk.d, cron: sec });
  }
  const row = (name, val, note) => <div style={{ margin: '12px 0' }}><b>{name}</b> <small style={{ color: C.mute }}>{note}</small><div style={{ display: 'flex', gap: 8, marginTop: 6 }}><input readOnly value={val} style={{ flex: 1, padding: 10, borderRadius: 8, border: `1px solid ${C.line}`, background: C.bg, color: C.ink, fontFamily: 'monospace' }} /><button style={btn(false)} onClick={() => navigator.clipboard.writeText(val)}>Copy</button></div></div>;
  return (<div style={box}>
    <p>Push notifications need 3 settings in <b>Vercel → Settings → Environment Variables</b>. These are made right here in your browser and never sent anywhere. Generate once, add all 3, then redeploy. Don't generate again later, or everyone's notifications stop until they turn them back on.</p>
    <button style={btn(true)} onClick={gen}>Generate push keys</button>
    {k && <>{row('NEXT_PUBLIC_VAPID_PUBLIC_KEY', k.pub, '(public)')}{row('VAPID_PRIVATE_KEY', k.priv, '(secret: mark Sensitive)')}{row('CRON_SECRET', k.cron, '(secret: mark Sensitive; also goes into v6-cron.sql)')}</>}
  </div>);
}
