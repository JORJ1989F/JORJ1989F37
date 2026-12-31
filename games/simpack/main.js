// SimPack - front page. Produced by Jack Orville Rose Jr
import { Sim } from './core/engine.js';
import { h, fullscreen } from './core/ui.js';
import { store, slots } from './core/save.js';
import { GAMES } from './games/index.js';

const app = document.getElementById('app'), mods = {}, first = GAMES.find(g => g.id === (location.hash.slice(1).replace('play-', '') || store.get('last')));
const SIMS = GAMES.filter(g => !g.of), partsOf = g => [g, ...GAMES.filter(p => p.of === g.id)], part = {}; let cur = Math.max(0, SIMS.findIndex(g => g.id === (first?.of || first?.id))); if (first?.of) part[first.of] = first.id;
const chosen = i => partsOf(SIMS[i]).find(p => p.id === part[SIMS[i].id]) || SIMS[i];
let home;
const get = id => mods[id] ||= import(`./games/${id}/game.js`).then(m => m.default);
const sim = new Sim(app, { onQuit: () => showHome() });
async function play(g, saved) { store.set('last', g.id); sim.ui.closeAll(); home = null; sim.audio.start(); try { const def = await get(g.id); await sim.launch({ ...def, id: g.id, title: g.title }, saved); } catch (e) { console.error(e); delete mods[g.id]; showHome(); sim.ui.toast('That sim did not load. Check your connection and try again.', 'bad'); } }
function showHome() {
  const bg = h('div', { class: 'bg' }), pick = h('div', { class: 'pick' }), shelf = h('nav', { class: 'shelf', 'aria-label': 'Choose a sim' });
  const select = i => { cur = i; const g = chosen(i), ps = partsOf(SIMS[i]), s = slots.list(g.id).filter(Boolean).sort((a, b) => b.at - a.at)[0], best = store.get('best:' + g.id, {})._text; bg.style.backgroundImage = `url(games/${g.id}/poster.jpg)`; pick.replaceChildren(...[ps.length > 1 && h('div', { class: 'parts', role: 'group', 'aria-label': 'Choose a part' }, ps.map((p, k) => h('button', { class: 'btn', type: 'button', 'aria-pressed': String(p === g), onclick: () => { part[SIMS[i].id] = p.id; select(i); [...pick.querySelectorAll('.parts button')][k].focus({ preventScroll: true }); } }, `Part ${k + 1}`))), h('div', { class: 'hour' }, g.hour), h('h1', {}, g.title), h('p', {}, g.blurb), best && h('p', { class: 'best' }, best), h('div', { class: 'go' }, h('button', { class: 'btn main', id: 'play', onclick: () => play(g) }, s ? 'New session' : 'Play'), s && h('button', { class: 'btn', onclick: () => play(g, s.data) }, 'Continue'))].filter(Boolean)); [...shelf.children].forEach((b, k) => b.setAttribute('aria-current', k === i)); };
  shelf.append(...SIMS.map((g, i) => h('button', { type: 'button', onfocus: () => cur !== i && select(i), onclick: () => { if (cur === i && document.body.dataset.device !== 'touch' && shelf.dataset.armed === String(i)) play(chosen(i)); else { select(i); shelf.dataset.armed = i; shelf.children[i].scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } } }, h('img', { src: `games/${g.id}/poster.jpg`, alt: '', loading: 'lazy' }), h('span', {}, h('em', {}, g.hour), g.title))));
  home = h('section', { class: 'screen home' }, bg, h('div', { class: 'top' }, h('b', {}, 'SimPack'), h('div', {}, document.fullscreenEnabled && h('button', { class: 'btn', onclick: fullscreen }, 'Full screen'), h('button', { class: 'btn', onclick: () => sim.ui.settings({ id: 'home' }) }, 'Settings'), h('button', { class: 'btn', onclick: credits }, 'Credits'))), pick, shelf); select(cur); sim.ui.open(home, { keep: true }); pick.querySelector('.main').focus({ preventScroll: true });
}
function credits() { const p = t => h('p', {}, t); sim.ui.open(h('section', { class: 'screen panel' }, h('div', { class: 'card' }, h('header', {}, h('h2', {}, 'Credits'), h('button', { class: 'btn', onclick: () => sim.ui.back() }, 'Back')), p('Produced by Jack Orville Rose Jr.'), p('Photo-scanned materials and sky photos: Poly Haven and ambientCG (public domain).'), p('Trees: ez-tree by Daniel Greenheck (MIT). 3D library: three.js (MIT). Typeface: Archivo (Open Font License).'), p('Lantern and barramundi models: Microsoft, from the Khronos sample set (public domain). Concept car: based on a public domain model by Unity Fan, from the Khronos sample set (CC BY 4.0). Some fish and the gull: Babylon.js asset library (CC BY 4.0).'), p('All sound is made live by the sims.')))); }
window.__sim = sim; window.__play = (id, saved) => play(GAMES.find(g => g.id === id) || { id, title: id }, saved);
if (/^#play-/.test(location.hash)) play(chosen(cur)); else showHome();
document.getElementById('boot')?.remove();
