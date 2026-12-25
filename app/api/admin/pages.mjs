// What goes into a backup and how it is read: a page at a time, because Vercel won't send much more than 4 MB in one go.
// Each table with the columns that tell its rows apart. Members are read last, so nobody the rest mentions is missing.
// backup_put in supabase/v15.sql has the same list. A new table goes in both, or in SKIP. The tests check.
export const KEEP = {
  friendships: 'a,b', matches: 'id', bot_games: 'id', bot_cards: 'id', duels: 'id', weekly_scores: 'week,profile_id,drill', board_state: 'week,drill',
  friend_codes: 'code', stat_events: 'id', push_subs: 'device', feedback: 'id', usage_counts: 'day,kind', usage_days: 'day,device', profiles: 'id',
};
// left out on purpose: sign-in codes, wrong-PIN counts, the notification log and error reports expire or clear themselves
export const SKIP = ['confirms', 'pin_codes', 'pin_attempts', 'push_log', 'errors'];
const STEP = { profiles: 8, matches: 40, stat_events: 40, feedback: 3 }, MAX = 3.5e6;

const quote = v => '"' + String(v).replace(/["\\]/g, '\\$&') + '"';
// the address of the next page: rows after the last one sent (later in the first column, or the same there and later in the next one)
export function pageUrl(table, after) {
  const cols = KEEP[table].split(','), step = STEP[table] || 500;
  const past = Array.isArray(after) && after.length === cols.length ? '&or=' + encodeURIComponent('(' + cols.map((c, i) => {
    const same = cols.slice(0, i).map((x, j) => `${x}.eq.${quote(after[j])}`), t = [...same, `${c}.gt.${quote(after[i])}`];
    return t.length > 1 ? `and(${t.join()})` : t[0];
  }).join() + ')') : '';
  return `${table}?select=*&order=${cols.map(c => c + '.asc').join()}&limit=${step}${past}`;
}
// as many rows as fit, and where to carry on. An empty page is the end
export function cut(table, rows) {
  let n = 0, size = 0;
  for (const r of rows) { size += Buffer.byteLength(JSON.stringify(r)); if (n && size > MAX) break; n++ }
  const z = rows[n - 1];
  return { rows: rows.slice(0, n), after: z ? KEEP[table].split(',').map(c => z[c]) : null };
}
