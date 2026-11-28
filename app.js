import { build, pick, champion, roundName, roundRobin, standings } from './src/bracket.js';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
$('#names').value = ['Nadia Farouk', 'Omar Haddad', 'Lina Mostafa', 'Karim Saleh', 'Salma Adel', 'Tarek Younes', 'Hana Gamal', 'Ziad Fathy'].join('\n');
let mode = 'ko', tree = null, key = '', scores = {};
const names = () => $('#names').value.split('\n').map(s => s.trim()).filter(Boolean);
function ensure() { const n = names(); const k = n.join('|'); if (k !== key) { key = k; scores = {}; tree = n.length >= 2 ? build(n) : null; } return n; }
function ko() {
  if (!tree) return '<p class="empty">Add at least two players.</p>';
  const R = tree.rounds.length;
  return '<div class="rounds">' + tree.rounds.map((round, r) => `<div class="col"><h4>${roundName(r, R)}</h4><div class="ms">${round.map((m, i) => `<div class="m">${['a', 'b'].map(s => { const p = m[s]; const cls = (p && m.winner === p ? 'win ' : '') + (p && m.winner && m.winner !== p ? 'lose ' : '') + (!p ? 'tbd' : ''); return `<button class="${cls}" data-r="${r}" data-i="${i}" data-s="${s}" ${p && m.a && m.b ? '' : 'disabled'}>${p ? esc(p) : (r === 0 ? 'Bye' : 'TBD')}</button>`; }).join('')}</div>`).join('')}</div></div>`).join('') + '</div>';
}
function rr(n) {
  if (n.length < 2) return '<p class="empty">Add at least two players.</p>';
  const rounds = roundRobin(n), results = [];
  const html = rounds.map((r, ri) => `<div class="rr"><h4>Round ${ri + 1}</h4>${r.map(([a, b], mi) => { const id = `${ri}-${mi}`, sc = scores[id] || ['', '']; results.push({ a, b, sa: sc[0] === '' ? null : +sc[0], sb: sc[1] === '' ? null : +sc[1] }); return `<div class="fx"><span>${esc(a)}</span><input data-id="${id}" data-k="0" type="number" min="0" value="${sc[0]}"><i>:</i><input data-id="${id}" data-k="1" type="number" min="0" value="${sc[1]}"><span class="r">${esc(b)}</span></div>`; }).join('')}</div>`).join('');
  const st = standings(n, results);
  return `<div class="rrwrap"><div class="fxs">${html}</div><table class="tb"><thead><tr><th>#</th><th>Player</th><th>W</th><th>D</th><th>L</th><th>Pts</th></tr></thead><tbody>${st.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(p.name)}</td><td>${p.w}</td><td>${p.d}</td><td>${p.l}</td><td><b>${p.w * 3 + p.d}</b></td></tr>`).join('')}</tbody></table></div>`;
}
function render(keepFocus) {
  const n = ensure(); $('#cnt').textContent = n.length;
  if (mode === 'ko') { $('#stage').innerHTML = ko(); const c = tree && champion(tree); $('#champ').innerHTML = c ? `<div class="crown"><small>Champion</small><b>${esc(c)}</b></div>` : ''; }
  else { $('#champ').innerHTML = ''; if (!keepFocus) $('#stage').innerHTML = rr(n); }
}
$('#names').addEventListener('input', () => render());
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.m; document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('on', x === b)); render(); };
$('#stage').addEventListener('click', e => { const b = e.target.closest('.m button'); if (!b) return; pick(tree, +b.dataset.r, +b.dataset.i, b.dataset.s); render(); });
$('#stage').addEventListener('input', e => { const t = e.target; if (!t.dataset.id) return; (scores[t.dataset.id] ||= ['', ''])[+t.dataset.k] = t.value; const n = names(); const tmp = document.createElement('div'); tmp.innerHTML = rr(n); $('#stage .tb').replaceWith(tmp.querySelector('.tb')); });
$('#theme').onclick = () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark'; };
window.__pick = (r, i, s) => { pick(tree, r, i, s); render(); }; window.__mode = m => document.querySelector(`#tabs [data-m=${m}]`).click();
window.__score = (id, a, b) => { scores[id] = [String(a), String(b)]; render(); };
render(); window.__ready = true;
