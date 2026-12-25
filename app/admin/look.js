// shared by the admin page and its parts
export const C = { bg: '#050f0b', card: '#0b1d15', line: '#1f3a2c', ink: '#f3ead7', mute: '#9fb3a6', brass: '#d8b45a', bad: '#e58a8a' };
export const box = { background: C.card, border: `1px solid ${C.line}`, borderRadius: 14, padding: 16, margin: '12px 0' };
export const btn = (on) => ({ background: on ? C.brass : 'transparent', color: on ? '#1a1206' : C.ink, border: `1px solid ${on ? C.brass : C.line}`, borderRadius: 10, padding: '8px 14px', fontWeight: 600, cursor: 'pointer' });
