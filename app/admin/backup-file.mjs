// The backup file. It is locked and opened here in the browser: the club's emails, PIN codes and sign-ins are in it, so it is never saved unlocked.
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s) };
const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const through = async (u, t) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(t)).arrayBuffer());
async function keyFor(pw, salt, it) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: it }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function seal(data, pw) {
  let raw = new TextEncoder().encode(JSON.stringify(data)); const zip = typeof CompressionStream === 'function';
  if (zip) raw = await through(raw, new CompressionStream('gzip'));
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), it = 600000;
  const box = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFor(pw, salt, it), raw);
  return JSON.stringify({ app: 'Ton+ Society', kind: 'backup', v: 1, made: data.made, note: 'Locked with the admin password. Open it on the admin page.', zip, it, salt: b64(salt), iv: b64(iv), box: b64(new Uint8Array(box)) });
}
export async function unseal(text, pw) {
  let f = null; try { f = JSON.parse(text) } catch {}
  if (!f || f.kind !== 'backup' || !f.box) throw Error('That is not a Ton+ backup file.');
  let raw; try { raw = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(f.iv) }, await keyFor(pw, un64(f.salt), f.it), un64(f.box))) } catch { throw Error('That password does not open this file.') }
  if (f.zip) { if (typeof DecompressionStream !== 'function') throw Error('This browser is too old to open it. Try a newer one.'); raw = await through(raw, new DecompressionStream('gzip')) }
  return JSON.parse(new TextDecoder().decode(raw));
}

// "5 members, 3 matches and 2 friendships"
const NAMES = [['profiles', 'member'], ['matches', 'match', 'matches'], ['friendships', 'friendship'], ['duels', 'duel'], ['feedback', 'feedback report']];
export function countLine(t) { const L = NAMES.map(([k, one, many]) => [(t[k] || []).length, one, many || one + 's']).filter(x => x[0]).map(([n, a, b]) => `${n.toLocaleString()} ${n === 1 ? a : b}`); return L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0] || 'nothing' }

// Bringing back some members of a club that is still running: only what is theirs. ids and emails are everyone who is here or coming back, back is who is coming back
const OWN = { friendships: ['a', 'b'], bot_games: ['owner', 'player'], bot_cards: ['from_id', 'to_id'], duels: ['from_id', 'to_id'], weekly_scores: ['profile_id'], friend_codes: ['profile_id'], stat_events: ['profile_id'], push_subs: ['profile_id'] };
export function partOf(tables, back, here) {
  const id = new Set(back.map(p => p.id)), em = new Set(back.map(p => p.email)), all = new Set([...em, ...here.map(p => p.email)]), out = { profiles: tables.profiles.filter(p => id.has(p.id)) };
  for (const k in OWN) out[k] = (tables[k] || []).filter(r => OWN[k].some(c => id.has(r[c])));
  out.matches = (tables.matches || []).filter(m => { const L = (m.players || []).map(p => p.email).filter(Boolean); return L.some(e => em.has(e)) && L.every(e => all.has(e)) });
  return out;
}
// pieces small enough to send
export function pieces(rows, max = 2.5e6) { const out = [], te = new TextEncoder(); let cur = [], size = 0; for (const r of rows) { const n = te.encode(JSON.stringify(r)).length; if (cur.length && (size + n > max || cur.length >= 200)) { out.push(cur); cur = []; size = 0 } cur.push(r); size += n } if (cur.length) out.push(cur); return out }
