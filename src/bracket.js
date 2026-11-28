export function seedOrder(size) {
  let order = [1];
  while (order.length < size) { const n = order.length * 2 + 1; order = order.flatMap(s => [s, n - s]); }
  return order;
}
export function nextPow2(n) { let p = 1; while (p < n) p *= 2; return p; }
export function build(names) {
  if (names.length < 2) throw new Error('need at least 2 players');
  const size = nextPow2(names.length), order = seedOrder(size);
  const slot = s => (s <= names.length ? names[s - 1] : null);
  const rounds = [];
  rounds.push(Array.from({ length: size / 2 }, (_, i) => ({ a: slot(order[2 * i]), b: slot(order[2 * i + 1]), winner: null })));
  for (let r = 1; r < Math.log2(size); r++) rounds.push(Array.from({ length: size / 2 ** (r + 1) }, () => ({ a: null, b: null, winner: null })));
  const t = { rounds };
  for (const m of rounds[0]) if (m.a && !m.b) m.winner = m.a; else if (m.b && !m.a) m.winner = m.b;
  propagate(t); return t;
}
export function propagate(t) {
  t.rounds.forEach((round, r) => { if (r === 0) return; round.forEach((m, i) => { const A = t.rounds[r - 1][2 * i], B = t.rounds[r - 1][2 * i + 1]; const na = A.winner, nb = B.winner; if (m.a !== na || m.b !== nb) { m.a = na; m.b = nb; if (m.winner !== m.a && m.winner !== m.b) m.winner = null; } }); });
}
export function pick(t, r, i, side) {
  const m = t.rounds[r][i]; const w = side === 'a' ? m.a : m.b;
  if (!w || !m.a || !m.b) return t; m.winner = m.winner === w ? null : w; propagate(t); return t;
}
export function champion(t) { return t.rounds.at(-1)[0].winner; }
export function roundName(r, total) { const left = total - r; return left === 1 ? 'Final' : left === 2 ? 'Semifinals' : left === 3 ? 'Quarterfinals' : `Round ${r + 1}`; }
export function roundRobin(names) {
  const ps = [...names]; if (ps.length % 2) ps.push(null); const n = ps.length, rounds = [];
  for (let r = 0; r < n - 1; r++) {
    const pairs = []; for (let i = 0; i < n / 2; i++) { const a = ps[i], b = ps[n - 1 - i]; if (a && b) pairs.push(r % 2 && i === 0 ? [b, a] : [a, b]); }
    rounds.push(pairs); ps.splice(1, 0, ps.pop());
  }
  return rounds;
}
export function standings(names, results) {
  const t = Object.fromEntries(names.map(n => [n, { name: n, w: 0, l: 0, d: 0, pf: 0, pa: 0 }]));
  for (const { a, b, sa, sb } of results) { if (sa == null || sb == null) continue; t[a].pf += sa; t[a].pa += sb; t[b].pf += sb; t[b].pa += sa; if (sa > sb) { t[a].w++; t[b].l++; } else if (sb > sa) { t[b].w++; t[a].l++; } else { t[a].d++; t[b].d++; } }
  return Object.values(t).sort((x, y) => (y.w * 3 + y.d) - (x.w * 3 + x.d) || (y.pf - y.pa) - (x.pf - x.pa) || y.pf - x.pf || x.name.localeCompare(y.name));
}
