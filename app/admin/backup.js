'use client';
import { useEffect, useRef, useState } from 'react';
import { seal, unseal, countLine, partOf, pieces } from './backup-file.mjs';
import { C, box, btn } from './look';

const LAST = 'tpsBackup';
const day = t => new Date(t).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function Backup({ pw }) {
  const [busy, setBusy] = useState(''), [err, setErr] = useState(''), [last, setLast] = useState(null), [made, setMade] = useState(null);
  const [lock, setLock] = useState(null), [pw2, setPw2] = useState(''), [open, setOpen] = useState(null), [tick, setTick] = useState({}), [done, setDone] = useState('');
  const file = useRef(null);
  useEffect(() => { try { setLast(localStorage.getItem(LAST)) } catch {} }, []);

  // one request, tried again if the connection drops for a moment
  async function ask(action, extra = {}) {
    for (let i = 0; ; i++) {
      let r, j; try { r = await fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw, action, ...extra }) }); j = await r.json() } catch { r = null }
      if (r && r.ok) return j;
      if (r && r.status < 500 || i >= 2) throw Error((j && j.error) || 'No connection. Try again.');
      await new Promise(z => setTimeout(z, 800 * (i + 1)));
    }
  }
  const run = (label, fn) => async (...a) => { setErr(''); setDone(''); setBusy(label); try { await fn(...a) } catch (e) { setErr(e.message) } setBusy('') };

  const save = run('Saving…', async () => {
    setMade(null); setOpen(null); setLock(null);
    const { tables } = await ask('backup'), data = { v: 1, made: new Date().toISOString(), tables: {} }; let n = 0;
    for (const t of tables) { const L = data.tables[t] = []; let after = null; do { const p = await ask('backup', { table: t, after }); for (const r of p.rows) L.push(r); after = p.after; n += p.rows.length; setBusy(`Saving… ${n.toLocaleString()} records`) } while (after) }
    setBusy('Locking the file…');
    const text = await seal(data, pw), back = await unseal(text, pw); // open it again before calling it saved
    if (tables.some(t => back.tables[t].length !== data.tables[t].length)) throw Error('The file did not come out right. Try again.');
    const f = new File([text], `tonplus-backup-${data.made.slice(0, 10)}.json`, { type: 'application/json' }), url = URL.createObjectURL(f);
    setMade({ url, name: f.name, line: countLine(data.tables), f });
    const a = document.createElement('a'); a.href = url; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
    try { localStorage.setItem(LAST, data.made) } catch {} setLast(data.made);
  });
  const show = async (text, p) => {
    const d = await unseal(text, p), here = await ask('roll'), gone = (d.tables.profiles || []).filter(x => !here.some(h => h.email === x.email));
    setLock(null); setPw2(''); setTick({}); setOpen({ d, here, gone });
  };
  const pick = run('Opening…', async e => {
    const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; setMade(null); setOpen(null); setLock(null); const text = await f.text();
    try { await show(text, pw) } catch (x) { if (/password/.test(x.message)) setLock(text); else throw x }
  });
  const unlock = run('Opening…', () => show(lock, pw2));
  const putBack = run('Putting it back…', async () => {
    const { d, here, gone } = open, all = !here.length, back = gone.filter(x => all || tick[x.id]), t = all ? d.tables : partOf(d.tables, back, here), put = {};
    if (!confirm(all ? 'Put everything in this backup back?' : `Bring back ${back.map(x => x.name).join(', ')}?`)) return;
    for (const k of ['profiles', ...Object.keys(t).filter(x => x !== 'profiles')]) for (const rows of pieces(t[k] || [])) { const r = await ask('restore', { table: k, rows }); put[k] = (put[k] || 0) + r.put; setBusy(`Putting it back… ${Object.values(put).reduce((a, b) => a + b, 0).toLocaleString()} records`) }
    const now = await ask('roll'), miss = back.filter(x => !now.some(h => h.email === x.email));
    setOpen(null); setDone(`Put back ${countLine(Object.fromEntries(Object.entries(put).map(([k, n]) => [k, { length: n }])))}.` + (miss.length ? ` ${miss.map(x => x.name).join(', ')} could not come back: someone else has that name now.` : ''));
  });

  const ticked = open ? open.gone.filter(x => tick[x.id]).length : 0;
  return (<div style={box}>
    <b>Backup</b>
    <p style={{ margin: '6px 0 12px', color: C.mute }}>Everything the club has in one file, locked with your admin password.<br />{last ? `Last one from this device: ${day(last)}` : 'None made on this device yet.'}</p>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <button style={{ ...btn(true), opacity: busy ? .5 : 1 }} disabled={!!busy} onClick={save}>Download a backup</button>
      <button style={{ ...btn(false), opacity: busy ? .5 : 1 }} disabled={!!busy} onClick={() => file.current.click()}>Open a backup</button>
      <input ref={file} type="file" accept=".json,application/json" aria-label="Backup file" onChange={pick} style={{ display: 'none' }} /></div>
    <div role="status">
      {busy && <p style={{ color: C.mute }}>{busy}</p>}
      {err && <p style={{ color: C.bad }}>{err}</p>}
      {done && <p><b>{done}</b></p>}
      {made && !busy && <p><b>Saved {made.line}.</b> The file is called {made.name}. Keep it somewhere safe, like your cloud drive. <a href={made.url} download={made.name} style={{ color: C.brass }}>Save it again</a>
        {typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [made.f] }) && <> or <button style={{ background: 'none', border: 0, padding: 0, color: C.brass, font: 'inherit', textDecoration: 'underline', cursor: 'pointer' }} onClick={() => navigator.share({ files: [made.f] }).catch(() => {})}>send it somewhere</button></>}</p>}
    </div>
    {lock && !busy && <form onSubmit={e => { e.preventDefault(); unlock() }} style={{ marginTop: 12 }}><label>This file was made with a different admin password. Type that one:<input type="password" value={pw2} onChange={e => setPw2(e.target.value)} autoComplete="off" style={{ display: 'block', width: '100%', maxWidth: 340, padding: 10, margin: '8px 0', borderRadius: 8, border: `1px solid ${C.line}`, background: C.bg, color: C.ink, fontSize: 16 }} /></label><button style={btn(true)}>Open</button></form>}
    {open && !busy && <div style={{ marginTop: 14, borderTop: `1px solid ${C.line}`, paddingTop: 12 }}>
      <p style={{ margin: '0 0 8px' }}><b>Made {day(open.d.made)}</b><br />{countLine(open.d.tables)}</p>
      {!open.here.length ? <button style={btn(true)} onClick={putBack}>Put everything back</button>
        : !open.gone.length ? <p style={{ color: C.mute, margin: 0 }}>The file is fine, and everyone in it is still in the club. There is nothing to put back.</p>
          : <><p style={{ margin: '0 0 8px' }}>These members are in the file but not in the club now. If someone deleted their own account, leave them out.</p>
            {open.gone.map(x => <label key={x.id} style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44 }}><input type="checkbox" checked={!!tick[x.id]} onChange={e => setTick({ ...tick, [x.id]: e.target.checked })} style={{ width: 22, height: 22 }} />{x.name} <small style={{ color: C.mute }}>No. {x.member_no} · {x.email}</small></label>)}
            <button style={{ ...btn(ticked > 0), marginTop: 10 }} disabled={!ticked} onClick={putBack}>{ticked ? `Bring back ${ticked === 1 ? 'this member' : ticked + ' members'}` : 'Tick who to bring back'}</button></>}
    </div>}
  </div>);
}
