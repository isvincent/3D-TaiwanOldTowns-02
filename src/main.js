import '@fontsource/lxgw-wenkai-tc/chinese-traditional-700.css';
import '@fontsource/lxgw-wenkai-tc/latin-700.css';
import '@fontsource-variable/noto-sans-tc';
import './style.css';
import * as THREE from 'three';
import gsap from 'gsap';
import places from './data/places.js';
import scenes from './scenes/index.js';
import { initMats, U, setNight } from './engine/tex.js';
import { Stage, moodHour } from './engine/stage.js';
import { World } from './engine/world.js';
import './engine/machines.js';
import { gaugeList } from './engine/machines.js';
import { loadPhysics, Physics } from './engine/physics.js';
import { buildIsland, THEMES, REGIONS } from './island.js';
import { Audio } from './audio.js';
import { Gauge } from './gauges.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const I = { // 線條圖示
  home: 'M3 11l9-7 9 7M6 9.5V20h12V9.5', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', bird: 'M2 14q5-8 10-2q5-6 10 2q-5-3-10 2q-5-5-10-2z', tag: 'M4 4h8l8 8-8 8-8-8zM8 8h.01', reset: 'M4 12a8 8 0 1 0 3-6.2M4 4v4h4', snd: 'M4 9v6h4l5 4V5L8 9zM16 9q2 3 0 6M19 6q4 6 0 12', mute: 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', help: 'M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14M12 18h.01', play: 'M7 4l13 8-13 8z', pause: 'M7 4v16M17 4v16', back: 'M15 5l-7 7 7 7', x: 'M6 6l12 12M18 6L6 18', panel: 'M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M7 16v4', hi: 'M4 17l5-9 4 6 3-4 4 7z', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', install: 'M12 4v11M7 10l5 5 5-5M5 20h14' };
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
const btn = (k, label, cls = '') => `<button class="ib ${cls}" data-a="${k}" aria-label="${label}" title="${label}">${ic(k)}</button>`;

const stage = new Stage($('#stage')), audio = new Audio(); initMats(); setNight(0);
const S = { w: null, pl: null, era: 0, follow: true, labels: true, tour: false, gauges: [], year: 0, theme: null };
const save = (() => { try { return JSON.parse(localStorage.getItem('tw3d') || '{}'); } catch { return {}; } })(), store = () => { try { localStorage.setItem('tw3d', JSON.stringify(save)); } catch { /* 私密模式 */ } };
const rec = id => save[id] || (save[id] = { e: 0, t: 0, m: 0 }), bits = n => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; }, full = r => r && bits(r.e) >= 8 && r.t && r.m;
const ui = $('#ui'), lab = $('#labels');

// ---------- 介面骨架 ----------
ui.innerHTML = `
<header id="top"><button id="back" class="pill" data-a="back">${ic('back')}<span>全島</span></button><div id="title"><h1></h1><p></p></div></header>
<nav id="tools" aria-label="顯示與聲音">${btn('snd', '開啟環境音樂')}${btn('map', '真實地圖')}${btn('hi', '畫質')}${btn('help', '操作說明')}${btn('install', '安裝成 App')}</nav>
<nav id="cam" aria-label="鏡頭">${btn('home', '回到全景')}${btn('plus', '拉近')}${btn('minus', '拉遠')}${btn('bird', '小鳥飛行')}${btn('tag', '顯示或隱藏標籤')}${btn('reset', '物件歸位')}</nav>
<aside id="list" aria-label="四十個地點"><div class="lhead"><h1>小鳥視角<br>臺灣老城</h1><p>四十個地方，各有八段歷史。選一個地點飛進去，場景會隨年代改變。</p><button class="sheet" data-a="list" aria-label="展開或收合清單">${ic('list')}</button></div><div id="chips" role="group" aria-label="依主題篩選"></div><ol id="plist"></ol></aside>
<section id="river" aria-label="時間河"><div class="rgn" role="group" aria-label="區域"></div><div class="rv"><button class="ib big" data-a="yplay" aria-label="播放年代">${ic('play')}</button><output id="yr">1624</output><div class="rail"><div id="ticks"></div><input id="yslide" type="range" min="0" max="1" step="1" aria-label="年代"></div></div><div id="yev" aria-live="polite"></div></section>
<aside id="side" aria-label="場景面板"><button class="sheet" data-a="panel" aria-label="展開或收合面板">${ic('panel')}<span>控制台</span></button><div class="tabs" role="tablist"><button role="tab" data-t="con">控制台</button><button role="tab" data-t="vid">原片</button><button role="tab" data-t="ppl">人物</button></div><div class="pane" id="p-con"><div class="flight"></div><label class="sl"><span>日照時刻</span><output id="hourv"></output><input id="hour" type="range" min="5.5" max="21" step=".1"></label><div id="gz"></div><div id="ctl"></div><div id="acts"></div><div id="stamp"></div></div><div class="pane" id="p-vid"><video id="video" playsinline preload="metadata" controls></video><p class="note"></p><div class="row"><button class="pill" data-a="seg">聽這一幕的原片旁白</button></div></div><div class="pane" id="p-ppl"><ul id="npcs"></ul><p class="note">點場景中的人物也能交談。桶、箱、籃等小物可以直接拖曳、拋擲或堆疊。</p></div></aside>
<section id="dock" aria-label="年代"><div id="say"><button class="ib big" data-a="tour" aria-label="播放導覽">${ic('play')}</button><div class="cap"><b id="ctag"></b><p id="ctext" aria-live="polite"></p></div><div class="pn">${btn('left', '上一幕')}${btn('right', '下一幕')}</div></div><div id="eras" role="tablist" aria-label="八幕年代"></div></section>
<section id="talk" hidden aria-live="polite"><button class="ib x" data-a="bye" aria-label="結束交談">${ic('x')}</button><b></b><p></p><div class="opts"></div></section>
<div id="toast" role="status"></div><div id="mapw" hidden><div id="map"></div><div class="mbar"><button class="pill" data-a="mapx">${ic('back')}<span>回到 3D</span></button><div class="seg"></div></div><p id="maperr" hidden>地圖圖磚載入失敗。真實地圖需要網路連線，其他 3D 內容可離線使用。</p></div>
<dialog id="dlg"></dialog>`;
const vid = $('#video');
// 影片位置：預設與網站同資料夾的「影片/」。部署到 GitHub Pages 時可用 VITE_VIDEO_BASE 指向另一個支援 CORS 的網址。
const VIDEO_BASE = (b => b.endsWith('/') ? b : b + '/')(import.meta.env.VITE_VIDEO_BASE || '影片/');
if (/^https?:/.test(VIDEO_BASE) && new URL(VIDEO_BASE).origin !== location.origin) vid.crossOrigin = 'anonymous';
$('[data-a=install]').hidden = true;
const toast = (() => { let t; return m => { const o = $('#toast'); o.textContent = m; o.classList.add('on'); clearTimeout(t); t = setTimeout(() => o.classList.remove('on'), 3200); }; })();
const loading = (t, p) => { const l = $('#load'); l.classList.remove('off'); $('#loadt').textContent = t; $('#loadb').style.transform = `scaleX(${p})`; return new Promise(r => setTimeout(r, 24)); }, loaded = () => $('#load').classList.add('off');

// ---------- 全島清單 ----------
$('#chips').innerHTML = `<button class="chip on" data-th="">全部</button>` + Object.entries(THEMES).map(([k, [n, c]]) => `<button class="chip" data-th="${k}" style="--c:${c}">${n}</button>`).join('');
function drawList() { $('#plist').innerHTML = places.filter(p => !S.theme || p.theme === S.theme).map(p => { const r = save[p.id] || { e: 0 }; return `<li><button data-go="${p.id}" style="--c:${THEMES[p.theme][1]}"><i></i><b>${p.name}</b><span>${p.county}</span><em>${full(r) ? '已蓋章' : r.e ? bits(r.e) + '／8 幕' : ''}</em></button></li>`; }).join(''); }
$('.rgn').innerHTML = REGIONS.map(([n], i) => `<button class="chip${i ? '' : ' on'}" data-rg="${i}">${n}</button>`).join('');
const EV = places.flatMap(p => p.ev.map(([y, e]) => ({ y, e, p }))).sort((a, b) => a.y - b.y), YS = [...new Set(EV.map(e => e.y))];
$('#yslide').max = YS.length - 1; $('#ticks').innerHTML = YS.map((y, i) => `<i style="left:${i / (YS.length - 1) * 100}%"></i>`).join('');
function setYear(i, quiet) { S.year = i = Math.max(0, Math.min(YS.length - 1, i)); $('#yslide').value = i; const y = YS[i]; $('#yr').textContent = y; $('#yslide').style.setProperty('--k', i / (YS.length - 1) * 100 + '%'); const L = EV.filter(e => e.y === y); $('#yev').innerHTML = L.map(e => `<button data-go="${e.p.id}" data-e="${e.e}"><b>${e.p.name}</b>${e.p.text[e.e]}</button>`).join(''); if (S.w?.pins) for (const p of S.w.pins) { const on = p.pl.ev.some(v => v[0] === y), was = p.pl.ev.some(v => v[0] <= y); p.now = on; gsap.to(p.g.scale, { x: on ? 2 : 1, y: on ? 2.6 : 1, z: on ? 2 : 1, duration: .7, ease: 'back.out(2)' }); p.was = was; } if (!quiet) audio.fx('pluck'); }
let yT; const yplay = v => { clearInterval(yT); yT = null; if (v) { if (S.year >= YS.length - 1) setYear(0); yT = setInterval(() => S.year >= YS.length - 1 ? yplay(false) : setYear(S.year + 1), 2600); } const b = $('[data-a=yplay]'); b.innerHTML = ic(v ? 'pause' : 'play'); b.setAttribute('aria-label', v ? '暫停年代' : '播放年代'); };

// ---------- 載入 ----------
let busy = false;
function clear() { stage.stop(); S.talk && bye(); S.tour = false; vid.pause(); if (S.w) { S.w.dispose(); S.w = null; } lab.innerHTML = ''; S.lb = []; S.gauges = []; }
async function island() {
  if (busy) return; busy = true; await loading('飛往臺灣上空', .3); clear(); S.pl = null; document.body.className = 'isle'; $('#title h1').textContent = ''; history.replaceState(null, '', '#');
  const w = S.w = buildIsland(stage); w.growAll(); stage.scene.add(w.g); stage.ground = null; stage.lim = 60; stage.fogMul = .55; stage.ctl.minDistance = 5; stage.ctl.maxDistance = 190; stage.sun.target.position.set(0, 0, 0); stage.mood('day', 0); U.wind.value = .3; drawList(); layout(); w.setEra(0, true);
  for (const p of w.pins) { const b = el(`<button class="lb pin" style="--c:${THEMES[p.pl.theme][1]}">${p.pl.name}</button>`); b.tabIndex = -1; b.onclick = () => go(p.pl); lab.append(b); S.lb.push({ b, v: p.v, p, w: p.pl.name.length * 15 + 22 }); }
  setYear(S.year, true); const h = w.home; stage.fly(h.t, h.d * 1.25, h.az + 40, 66, 0); stage.r.compile(stage.scene, stage.cam); loaded(); stage.fly(h.t, h.d, h.az, h.el, 3.2); audio.set({ water: .5, wind: .5, bird: .15, bug: 0, crowd: 0, rain: 0 }, 'C'); busy = false;
}
async function go(pl, era = 0) {
  if (busy || !pl) return; try { await enter(pl, era); } catch (e) { console.error(e); busy = false; if (import.meta.env.DEV) window.__last = e.stack; if (S.pl) { await island(); toast(`${pl.name}的場景沒有載入成功，請再試一次。`); } }
}
async function enter(pl, era) {
  busy = true; yplay(false); closeMap(); audio.fx('era');
  if (S.w?.pins) { const p = S.w.pins.find(p => p.pl === pl); if (p) { stage.fly(p.v.clone().setY(1), 7, stage.ctl.getAzimuthalAngle() * 57.3, 40, 1.1); await new Promise(r => setTimeout(r, 900)); } }
  await loading(`飛進${pl.name}`, .12); clear(); await document.fonts.load('700 54px "LXGW WenKai TC"', pl.name + pl.text.join('') + pl.tags.join('') + (scenes.words?.[pl.id] || '')).catch(() => { });
  S.pl = pl; S.era = era; document.body.className = 'town'; history.replaceState(null, '', '#' + pl.id); document.title = pl.name + '｜小鳥視角・臺灣老城 3D';
  const w = S.w = new World(pl, stage); w.sfx = k => audio.fx(k); w.ui = { toast, go: e => setEra(e) }; await loading('雕塑地形', .25);
  const f = scenes[pl.id] || scenes.fallback; f(w); if (!w.H) w.land(); await loading('鋪設道路與河海', .5); w.layTracks(); w.ground(); if (w.wmesh === undefined && !w.dry) w.water(); await loading('種樹、蓋屋、請大家就位', .7); w.growAll(); stage.scene.add(w.g);
  stage.ground = (x, z) => w.h(x, z); stage.lim = w.lim || 80; stage.fogMul = w.fog ?? 1; stage.ctl.minDistance = 3.2; stage.ctl.maxDistance = 170; w.setEra(era, true); stage.mood(w.moods[era], 0); layout(); panel(); labels();
  const h = w.home; stage.fly(h.t, h.d * 1.6, h.az - 50, Math.min(70, h.el + 24), 0); await loading('點亮場景', .9); stage.r.compile(stage.scene, stage.cam); stage.comp.render(0); loaded(); busy = false; audio.set({ water: .3, wind: .25, bird: .45, bug: 0, crowd: .2, rain: 0, ...w.amb }, w.key || ['C', 'A', 'D', 'F'][pl.n % 4]);
  vid.src = VIDEO_BASE + encodeURIComponent(pl.name) + '.mp4'; vid.load(); w.screen.material.map = vtex(); w.screen.material.needsUpdate = true; w.onScreen = () => { tab('vid'); tour(true); }; w.onConsole = () => tab('con', true); w.onCtl = syncCtl;
  setEra(era, true); loadPhysics().then(() => { if (S.w === w) w.physics = new Physics(w); }).catch(e => console.warn('物理引擎未載入', e)); $('#say [data-a=tour]').focus({ preventScroll: true });
}
let vt; const vtex = () => { vt?.dispose(); vt = new THREE.VideoTexture(vid); vt.colorSpace = THREE.SRGBColorSpace; return vt; };
vid.addEventListener('loadedmetadata', () => { if (!S.tour && vid.currentTime === 0) vid.currentTime = Math.min(5, S.pl?.cues[1] ?? 5); });

// ---------- 年代 ----------
const ph = () => S.era || 7, inEra = n => ph() >= n.info.from && ph() <= n.info.to;
// 取景：從預設角度開始，找一個不被房屋擋住的方位
const sray = new THREE.Raycaster(), V3 = THREE.Vector3;
function frameMark(m) {
  const w = S.w, t = [m.x, Math.max(w.h(m.x, m.z), w.waterY, m.py ?? -99) + Math.min(6, m.r * .22), m.z], d = Math.max(m.min || 24, m.r * (m.k || 2.5)), az0 = m.az ?? w.home.az, el0 = m.el ?? 24, key = ph(); m.vc ??= {}; if (m.vc[key]) return m.vc[key]; if (m.fix) return { t, d, az: az0, el: el0 };
  const M = []; for (const p of w.parts) if (p.hull && p.userData.from <= key && p.userData.to >= key) p.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.material.transparent) { o.updateWorldMatrix(true, false); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); M.push(o); } });
  const T = new V3(...t), dir = new V3(), side = new V3(), o = new V3(); let best, bs = 1e9; const cands = []; for (const e of [0, 12, 26]) for (const a of [0, 18, -18, 38, -38, 62, -62, 95, -95, 140, 180]) cands.push([a, e]); cands.sort((p, q) => (Math.abs(p[0]) + p[1] * 1.6) - (Math.abs(q[0]) + q[1] * 1.6));
  for (const [da, de] of cands) { const a = (az0 + da) / 57.3, e = Math.min(66, el0 + de) / 57.3; dir.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); side.set(Math.cos(a), 0, -Math.sin(a)); let hit = 0; for (const k of [0, -.55, .55]) { const r = Math.min(m.r * 1.02, d * .55), end = o.copy(T).addScaledVector(dir, d).clone(), st = T.clone().addScaledVector(side, k * m.r).addScaledVector(dir, r); st.y = Math.max(st.y, w.h(st.x, st.z) + 2); const v = end.clone().sub(st); sray.far = v.length() + 1.5; sray.set(st, v.normalize()); if (sray.intersectObjects(M, false).length) hit += k ? 1 : 2; } const c = T.clone().addScaledVector(dir, d); if (c.y < w.h(c.x, c.z) + 2) hit += 2; else for (let q = .35; q < 1; q += .15) if (w.h(T.x + (c.x - T.x) * q, T.z + (c.z - T.z) * q) > T.y + (c.y - T.y) * q - .5) { hit += 2; break; } const sc = hit * 100 + Math.abs(da) + de; if (sc < bs) { bs = sc; best = { t, d, az: az0 + da, el: Math.min(66, el0 + de) }; } if (!hit) break; }
  return m.vc[key] = best;
}
// 飛行路線：沿途向下量建築與山坡高度，把路線抬到屋頂上方
function safePath(pts) {
  const w = S.w, N = 44, c = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p)), true, 'centripetal'), P = c.getSpacedPoints(N).slice(0, N), M = [], dn = new V3(0, -1, 0), o = new V3(), bx = new THREE.Box3();
  for (const p of w.parts) if (p.userData.on !== false) p.traverseVisible(k => { if (k.isMesh && !k.isInstancedMesh && !k.material.transparent && !w.npcs.includes(k.parent)) { if (!k.geometry.boundingBox) k.geometry.computeBoundingBox(); M.push([k, bx.copy(k.geometry.boundingBox).applyMatrix4(k.matrixWorld).clone()]); } });
  const top = P.map(p => { let y = w.h(p.x, p.z) + 11; for (const [dx, dz] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]]) { o.set(p.x + dx, 140, p.z + dz); const L = M.filter(([, b]) => o.x > b.min.x && o.x < b.max.x && o.z > b.min.z && o.z < b.max.z && b.max.y + 7 > y).map(k => k[0]); if (!L.length) continue; sray.near = 0; sray.far = 200; sray.set(o, dn); const h = sray.intersectObjects(L, false)[0]; if (h) y = Math.max(y, h.point.y + 7); } return y; });
  const need = P.map((p, i) => Math.max(p.y, ...[-2, -1, 0, 1, 2].map(k => top[(i + k + N) % N])));
  return P.map((p, i) => [p.x, Math.max(need[i], [-2, -1, 0, 1, 2].reduce((s, k) => s + need[(i + k + N) % N], 0) / 5), p.z]);
}
function shot(i) { const w = S.w, m = i && w.marksFor(i)[0]; return m ? frameMark(m) : w.home; }
function setEra(i, first) {
  const w = S.w, p = S.pl; if (!w || !p) return; i = Math.max(0, Math.min(7, i)); const ch = i !== S.era || first; S.era = i; const r = rec(p.id), b = full(r); r.e |= 1 << i; store(); if (!b && full(r)) stamp(); $('#ctag').textContent = p.tags[i]; $('#ctext').textContent = p.text[i]; $('#title p').textContent = p.county;
  $$('#eras button').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.classList.toggle('seen', !!(r.e >> k & 1)); if (k === i) b.parentElement.scrollTo({ left: b.offsetLeft - b.parentElement.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' }); });
  if (ch) { if (!first) w.setEra(i); stage.mood(w.moods[i], first ? 0 : 2.2); $('#hour').value = moodHour[w.moods[i]]; hourTxt(); if (S.follow) { const s = first && !i ? w.home : shot(i); stage.fly(s.t, s.d, s.az, s.el, first ? 4 : 2.8); } const n = ['dusk', 'night'].includes(w.moods[i]); audio.set({ bug: n ? .6 : 0, bird: n ? 0 : w.amb?.bird ?? .45, crowd: (i > 1 ? .45 : .08) * (w.amb?.crowdK ?? 1) }); if (!first) audio.fx('era'); drawNpcs(); if (S.talk && !inEra(S.talk)) bye(); stampUI(); }
}
function pickEra(i) { if (S.tour) { vid.currentTime = S.pl.cues[i] + .05; } setEra(i); }
function tour(v) { S.tour = v; S.seg = null; const b = $('#say [data-a=tour]'); b.innerHTML = ic(v ? 'pause' : 'play'); b.setAttribute('aria-label', v ? '暫停導覽' : '播放導覽'); document.body.classList.toggle('touring', v); audio.duck = v ? .2 : 1; audio.apply(.6); if (v) { if (vid.ended || vid.currentTime >= S.pl.cues[8] - .3 || !S.era) vid.currentTime = S.era && !vid.ended ? S.pl.cues[S.era] : 0; else if (Math.abs(vid.currentTime - S.pl.cues[S.era]) > 9) vid.currentTime = S.pl.cues[S.era]; vid.play().catch(e => { S.tour = false; tour(false); toast('找不到影片檔。請確認「影片」資料夾與網站放在一起。'); }); } else vid.pause(); }
function segPlay(i) { tour(false); S.seg = S.pl.cues[i + 1]; vid.currentTime = S.pl.cues[i]; audio.duck = .2; audio.apply(.4); vid.play().catch(() => toast('找不到影片檔。')); }
vid.addEventListener('ended', () => tour(false)); vid.addEventListener('play', () => { audio.duck = .2; audio.apply(.4); }); vid.addEventListener('pause', () => { if (!S.seg && S.tour && !vid.seeking && !vid.ended) tour(false); audio.duck = 1; audio.apply(.6); });
function syncVid() { if (!S.pl || vid.paused) return; if (S.seg && vid.currentTime > S.seg) { S.seg = null; vid.pause(); return; } if (!S.tour) return; const c = S.pl.cues; let i = 0; while (i < 7 && vid.currentTime >= c[i + 1] - .15) i++; if (i !== S.era) setEra(i); }

// ---------- 面板 ----------
function tab(t, open) { $$('#side [role=tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t)); $$('#side .pane').forEach(p => p.hidden = p.id !== 'p-' + t); if (open) { $('#side').classList.add('open'); layout(); } }
function panel() {
  const w = S.w, p = S.pl; $('#title h1').textContent = p.name; $('#eras').innerHTML = p.tags.map((t, i) => { const m = t.match(/^(\d{4}(?:年代)?)・?(.*)$/); return `<button role="tab" data-era="${i}"><i></i><b>${m ? m[1] : t.split('・')[0]}</b><span>${m ? m[2] : t.split('・')[1] || ''}</span></button>`; }).join('');
  const F = $('.flight'), Z = $('#gz'); F.innerHTML = Z.innerHTML = ''; S.gauges = []; const add = (c, t, o) => { const g = new Gauge(t, o); c.append(g.el); S.gauges.push(g); };
  add(F, 'dial', { label: '飛行高度', min: 0, max: 120, unit: '公尺', get: () => Math.max(0, stage.cam.position.y - w.waterY) }); add(F, 'compass', { label: '航向', get: () => (Math.atan2(stage.ctl.target.x - stage.cam.position.x, -(stage.ctl.target.z - stage.cam.position.z)) * 57.2958 + 360) % 360 }); add(F, 'clock', { label: '日照', min: 0, max: 24, get: () => stage.hour });
  for (const g of gaugeList(w)) add(Z, g.g || (/溫/.test(g.label) ? 'thermo' : 'dial'), g);
  $('#ctl').innerHTML = w.ctrls.map(c => `<label class="sl"><span>${c.label}</span><output data-o="${c.key}"></output><input type="range" data-c="${c.key}" min="${c.min}" max="${c.max}" step="${(c.max - c.min) / 100}" value="${c.val}"></label>`).join(''); w.ctrls.forEach(c => syncCtl(c.key, w.v[c.key])); $('#acts').innerHTML = w.acts.map((a, i) => a.input ? `<form class="wish" data-w="${i}"><input maxlength="8" placeholder="${a.input}" aria-label="${a.input}"><button class="pill">${a.label}</button></form>` : `<button class="pill" data-act="${i}">${a.label}</button>`).join('');
  $('#p-vid .note').textContent = p.name === '大稻埕' ? '這支影片的旁白與彙編 PDF 的逐字稿不同，畫面下方的文字依 PDF 整理。' : `原片《${p.title || p.name}》，共 ${Math.round(p.cues[8] + 3)} 秒。播放導覽時，3D 場景會跟著旁白換幕。`; tab('con'); drawNpcs(); stampUI(); $('#hour').value = stage.hour; hourTxt();
}
const syncCtl = (k, v) => { const c = S.w?.ctrls.find(c => c.key === k), i = $(`[data-c="${k}"]`), o = $(`[data-o="${k}"]`); if (!c || !i) return; i.value = v; i.style.setProperty('--k', (v - c.min) / (c.max - c.min) * 100 + '%'); o.textContent = (c.max >= 50 ? Math.round(v) : (+v).toFixed(1)) + ' ' + c.unit; };
const hourTxt = () => { const h = +$('#hour').value; $('#hourv').textContent = `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`; $('#hour').style.setProperty('--k', (h - 5.5) / 15.5 * 100 + '%'); };
function drawNpcs() { const w = S.w; if (!w) return; $('#npcs').innerHTML = w.npcs.map((n, i) => { const here = inEra(n); return `<li><button data-npc="${i}"><b>${n.info.name}</b><span>${here ? '現在就在場景裡' : `出現在「${S.pl.tags[Math.max(1, n.info.from)]}」`}</span></button></li>`; }).join(''); }
function stampUI() { const r = rec(S.pl.id), o = $('#stamp'); const it = [['走完八幕', bits(r.e) >= 8, bits(r.e) + '／8'], ['與人交談', r.t], ['操作機具', r.m]]; o.className = full(r) ? 'done' : ''; o.innerHTML = full(r) ? `<div class="seal">${S.pl.name.slice(0, 4)}</div><p>這一站已蓋章</p>` : `<p>完成三件事，替這一站蓋章</p><ul>${it.map(([a, b, c]) => `<li class="${b ? 'ok' : ''}">${a}${c && !b ? ' ' + c : ''}</li>`).join('')}</ul>`; }
function stamp() { audio.fx('stamp'); toast(`${S.pl.name}蓋章完成`); stampUI(); }
const did = k => { if (!S.pl) return; const r = rec(S.pl.id), b = full(r); r[k] = 1; store(); if (!b && full(r)) stamp(); else stampUI(); };

// ---------- 人物對話 ----------
// 對話取景：從人物正面開始，找一個沒有被牆、攤位或山坡擋住的方位
const vTri = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
function nearTris(n, T, R) { // 只取人物周圍的三角形，避免對整座場景做射線檢查
  const w = S.w, out = [], bs = new THREE.Sphere(), L = new V3(), inv = new THREE.Matrix4(), a = new V3(), b = new V3(), c = new V3();
  const walk = o => { if (!o.visible || w.npcs.includes(o)) return; if (o.isMesh && !o.isInstancedMesh && !o.material.transparent) { const G = o.geometry; if (!G.boundingSphere) G.computeBoundingSphere(); if (bs.copy(G.boundingSphere).applyMatrix4(o.matrixWorld).distanceToPoint(T) < R) { L.copy(T).applyMatrix4(inv.copy(o.matrixWorld).invert()); const r = R / o.matrixWorld.getMaxScaleOnAxis() * 1.05, P = G.attributes.position, X = G.index, N = X ? X.count : P.count; for (let i = 0; i < N; i += 3) { const u = X ? X.getX(i) : i, v = X ? X.getX(i + 1) : i + 1, q = X ? X.getX(i + 2) : i + 2; a.fromBufferAttribute(P, u); b.fromBufferAttribute(P, v); c.fromBufferAttribute(P, q); if (Math.min(a.x, b.x, c.x) > L.x + r || Math.max(a.x, b.x, c.x) < L.x - r || Math.min(a.y, b.y, c.y) > L.y + r || Math.max(a.y, b.y, c.y) < L.y - r || Math.min(a.z, b.z, c.z) > L.z + r || Math.max(a.z, b.z, c.z) < L.z - r) continue; for (const k of [a, b, c]) { k.applyMatrix4(o.matrixWorld); out.push(k.x, k.y, k.z); } } } } for (const k of o.children) walk(k); };
  walk(w.g); const g = vTri.geometry = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); g.computeBoundingSphere(); return vTri;
}
function npcView(n, p) {
  const T = new V3(p.x, p.y + 1.35, p.z), M = nearTris(n, T, 5.2), dir = new V3(), az0 = (n.ry0 ?? n.rotation.y) * 57.3;
  let best, bs = -1e9; for (const el of [10, 30]) for (const da of [14, -14, 38, -38, 64, -64, 95, -95, 130, -130, 180]) {
    const a = (az0 + da) / 57.3, e = el / 57.3, d = 4.6; let free = d + .5; for (const s of [-.12, .12]) { dir.set(Math.sin(a + s) * Math.cos(e), Math.sin(e), Math.cos(a + s) * Math.cos(e)); sray.set(T, dir); sray.near = .45; sray.far = d + .5; const h = M.geometry.attributes.position.count && sray.intersectObject(M, false)[0]; if (h) free = Math.min(free, h.distance); } sray.near = 0;
    const k = Math.min(d, free - .5), sc = Math.min(k, 4) * 60 - Math.abs(da) * .7 - el; if (k > 1.6 && sc > bs) { bs = sc; best = { d: k, az: az0 + da, el, turn: da > 0 ? Math.max(0, da - 14) : Math.min(0, da + 14) }; }
  }
  return best || { d: 4.6, az: az0 + 14, el: 38, turn: 0, bad: 1 };
}
function talk(n) { const w = S.w; if (S.talk) S.talk.talk = 0; if (!inEra(n)) pickEra(Math.max(1, n.info.from)); for (const q of w.parts) if (q.userData.on) { gsap.killTweensOf(q.scale); q.scale.y = q.userData.sy || 1; q.visible = true; } w.g.updateMatrixWorld(true); S.talk = n; n.wave = 1.6; n.talk = 1; audio.fx('pop'); stage.stop(); const p = new THREE.Vector3(); n.getWorldPosition(p); const f = npcView(n, p); stage.fly([p.x, p.y + 1.25, p.z], f.d, f.az, f.el, 1.9); n.ry0 ??= n.rotation.y; gsap.to(n.rotation, { y: n.ry0 + f.turn / 57.3, duration: .8 }); $('#talk').hidden = false; document.body.classList.add('talking'); $('#talk b').textContent = n.info.name; say(n.info.say); opts(n); did('t'); layout(); }
let typ; function say(t) { const p = $('#talk p'); clearInterval(typ); let i = 0; p.textContent = ''; if (matchMedia('(prefers-reduced-motion:reduce)').matches) { p.textContent = t; S.talk.talk = 0; return; } S.talk.talk = 1; const n = S.talk; typ = setInterval(() => { i += 2; p.textContent = t.slice(0, i); if (i >= t.length) { clearInterval(typ); n.talk = 0; } }, 45); }
function opts(n) { const T = n.info.topics || [n.info.from, Math.min(7, n.info.from + 1), 7]; $('#talk .opts').innerHTML = T.map(i => `<button class="pill" data-ask="${i}">${S.pl.tags[i]}</button>`).join('') + `<button class="pill ghost" data-a="bye">再見</button>`; }
function bye() { clearInterval(typ); if (S.talk) S.talk.talk = 0; S.talk = null; $('#talk').hidden = true; document.body.classList.remove('talking'); layout(); }

// ---------- 標籤 ----------
function labels() { lab.innerHTML = ''; S.lb = []; for (const m of Object.values(S.w.marks)) { if (m.hide) continue; const b = el(`<button class="lb">${m.name}</button>`); b.tabIndex = -1; b.onclick = () => { const i = m.st?.[0]; bye(); const f = frameMark(m); stage.fly(f.t, f.d, f.az, f.el); if (i !== undefined) toast(S.pl.text[i]); audio.fx('click'); }; lab.append(b); S.lb.push({ b, m, v: new THREE.Vector3(m.x, m.y, m.z), w: m.name.length * 14 + 22 }); } for (const n of S.w.npcs) { const b = el(`<button class="lb who">${n.info.name}</button>`); b.tabIndex = -1; b.onclick = () => talk(n); lab.append(b); S.lb.push({ b, n, v: new THREE.Vector3(n.position.x, n.position.y + 2.25, n.position.z), w: n.info.name.length * 14 + 22 }); } }
const pv = new THREE.Vector3(); function drawLabels() { const W = innerWidth, H = innerHeight, box = [], isle = !S.pl, cam = stage.cam; const L = S.lb || []; for (const l of L) { pv.copy(l.v).project(cam); l.d = l.v.distanceTo(cam.position); l.x = (pv.x * .5 + .5) * W; l.y = (-pv.y * .5 + .5) * H; l.on = pv.z < 1 && l.x > 8 && l.x < W - 8 && l.y > 8 && l.y < H - 8 && S.labels; if (l.m) l.on = l.on && ph() >= l.m.from && ph() <= l.m.to && l.d > 12 && l.d < 190 && !S.talk; if (l.n) l.on = l.on && inEra(l.n) && l.d < 60 && S.talk !== l.n && !S.talk; if (l.p) { l.on = l.on && (!S.theme || l.p.pl.theme === S.theme); l.b.classList.toggle('now', !!l.p.now); } l.pr = (l.p?.now ? -1e4 : 0) + (l.n ? -20 : 0) + l.d; } for (const l of [...L].sort((a, b) => a.pr - b.pr)) { if (!l.on) { if (l.vis !== 0) { l.b.style.display = 'none'; l.vis = 0; } continue; } const a = [l.x - l.w / 2, l.y - 30, l.x + l.w / 2, l.y - 2], hit = box.some(b => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]); if (hit && !isle) { if (l.vis !== 0) { l.b.style.display = 'none'; l.vis = 0; } continue; } if (!hit) box.push(a); if (l.vis === 0 || l.vis === undefined) l.b.style.display = ''; l.vis = 1; l.b.classList.toggle('dot', hit); l.b.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px) translate(-50%,-100%)`; } }

// ---------- 指標互動 ----------
const ray = new THREE.Raycaster(), P2 = new THREE.Vector2(), plane = new THREE.Plane(), hitP = new THREE.Vector3(); let dn = null, drag = null;
const aim = e => { P2.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(P2, stage.cam); };
const vis = o => { for (let p = o; p; p = p.parent) if (!p.visible && !(p === o)) return false; return true; };
function pick(e, what) { aim(e); const w = S.w; if (!w) return null; if (what !== 'hit') { const l = w.props.filter(g => g.visible && g.position.distanceTo(stage.cam.position) < 75), h = ray.intersectObjects(l, true)[0]; if (h && !blocked(h)) return { prop: h.object.userData.propRoot, pt: h.point, d: h.distance }; } if (what === 'prop') return null; const h = ray.intersectObjects([...w.npcs.filter(n => vis(n)).map(n => n.hit), ...w.hits.filter(vis)], false)[0]; return h ? { o: h.object, d: h.distance } : null; }
const blocked = h => { const g = S.w.gmesh && ray.intersectObject(S.w.gmesh, false)[0]; return g && g.distance < h.distance - .5; };
const root = $('#stage');
root.addEventListener('pointerdown', e => { if (stage.mv && !S.w?.island) stage.stop(); if (stage.bird) stage.endBird(); dn = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; if (e.button || !e.isPrimary || !S.w?.physics) return; const h = pick(e, 'prop'); if (h) { e.stopPropagation(); drag = h.prop; const n = stage.cam.getWorldDirection(new THREE.Vector3()).negate(); plane.setFromNormalAndCoplanarPoint(n, h.pt); S.w.physics.grab(drag, h.pt); root.classList.add('grab'); audio.fx('pluck'); } }, true);
addEventListener('pointermove', e => { if (drag) { aim(e); if (ray.ray.intersectPlane(plane, hitP)) { hitP.y = Math.max(hitP.y, S.w.h(hitP.x, hitP.z) + .5); S.w.physics.aim.copy(hitP); } } else if (e.pointerType === 'mouse' && e.target.tagName === 'CANVAS' && !e.buttons) hov = e; });
addEventListener('pointerup', e => { if (drag) { S.w.physics?.drop(); drag = null; root.classList.remove('grab'); audio.fx('thud'); return; } if (!dn || e.pointerId !== dn.id) return; const c = Math.hypot(e.clientX - dn.x, e.clientY - dn.y) < 7 && performance.now() - dn.t < 450; dn = null; if (!c || e.target.tagName !== 'CANVAS' || busy) return; const h = pick(e, 'hit'); if (!h) return; const u = h.o.userData; if (u.place) return go(u.place); if (u.npc) return talk(u.npc); if (u.fn) { const m = u.fn(); audio.fx('click'); if (m) toast(m); did('m'); } });
addEventListener('pointercancel', () => { if (drag) { S.w?.physics?.drop(); drag = null; root.classList.remove('grab'); } dn = null; });
let hov = null, ht = 0; function hover(t) { if (!hov || t - ht < .12) return; ht = t; const h = pick(hov); hov = null; root.style.cursor = h ? (h.prop ? 'grab' : 'pointer') : ''; const n = h && (h.prop ? h.prop.userData.prop.n + '：拖曳可搬動' : h.o.userData.npc ? h.o.userData.npc.info.name + '：點一下交談' : h.o.userData.place ? '' : h.o.userData.hit); const o = $('#toast'); if (n && !o.classList.contains('on')) { o.textContent = n; o.classList.add('hint'); } else if (!n) o.classList.remove('hint'); }

// ---------- 事件 ----------
const home = () => { bye(); const h = S.w.home; stage.fly(h.t, h.d, h.az, h.el, 1.8); if (S.w.island) rg(0); };
const rg = i => $$('.rgn .chip').forEach((b, k) => b.classList.toggle('on', k === i));
const ACT = {
  back: () => island(), home, plus: () => stage.zoom(.7), minus: () => stage.zoom(1.42), bird: () => { if (stage.bird) return stage.endBird(); bye(); const w = S.w; if (w.island) stage.flyBird([[-26, 26, 50], [-30, 20, 10], [-14, 17, -34], [12, 14, -50], [30, 20, -30], [26, 18, 4], [12, 15, 34], [-6, 22, 54]], 60); else stage.flyBird(safePath(w.birdPath || [[62, 34, 40], [22, 15, 30], [-14, 12, 16], [-50, 28, 2], [-40, 36, -46], [0, 20, -34], [34, 14, -12], [66, 26, 6]].map(([x, y, z]) => [x, Math.max(y, w.h(x, z) + 9), z])), 44); toast('小鳥飛行中，拖曳畫面即可停下'); },
  tag: b => { S.labels = !S.labels; b.setAttribute('aria-pressed', S.labels); }, reset: () => { S.w.physics?.reset(); toast('物件已歸位'); }, snd: async b => { const v = await audio.toggle(); b.innerHTML = ic(v ? 'snd' : 'mute'); b.setAttribute('aria-label', v ? '關閉環境音樂' : '開啟環境音樂'); b.classList.toggle('on', v); }, map: () => openM(), mapx: closeMap, hi: () => { const q = (stage.q + 2) % 3; stage.lockQ = true; stage.quality(q); toast(['畫質：流暢', '畫質：平衡', '畫質：精緻'][q]); }, help,
  yplay: () => yplay(!yT), list: () => { $('#list').classList.toggle('open'); }, panel: () => { $('#side').classList.toggle('open'); layout(); }, tour: () => tour(!S.tour), left: () => pickEra(S.era - 1), right: () => pickEra(S.era + 1), seg: () => segPlay(S.era), bye: () => { bye(); const s = shot(S.era); stage.fly(s.t, s.d, s.az, s.el, 1.6); }, dlgx: () => $('#dlg').close(), install: async () => { if (!pwa) return; pwa.prompt(); const r = await pwa.userChoice; pwa = null; $('[data-a=install]').hidden = true; if (r.outcome === 'accepted') toast('已安裝，之後可從主畫面開啟'); },
};
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.a && ACT[d.a]) { ACT[d.a](b); if (!['tour', 'left', 'right', 'bye'].includes(d.a)) audio.fx('click'); } else if (d.go) go(places.find(p => p.id === d.go), +(d.e || 0)); else if (d.era) pickEra(+d.era); else if (d.t) { tab(d.t); } else if (d.th !== undefined) { S.theme = d.th || null; $$('#chips .chip').forEach(c => c.classList.toggle('on', c === b)); drawList(); S.w?.pins?.forEach(p => p.g.visible = !S.theme || p.pl.theme === S.theme); } else if (d.rg) { const r = REGIONS[+d.rg][1]; rg(+d.rg); if (!r) home(); else import('./island.js').then(({ proj }) => { const [x, z] = proj(r[0], r[1]); stage.fly([x, .5, z], r[2], 8, 48, 1.8); }); } else if (d.act) { const a = S.w.acts[+d.act], m = a.fn(); if (m) toast(m); audio.fx('click'); did('m'); } else if (d.npc) talk(S.w.npcs[+d.npc]); else if (d.ask) { const i = +d.ask; if (i !== S.era && i >= S.talk.info.from && i <= S.talk.info.to) { const f = S.follow; S.follow = false; setEra(i); S.follow = f; } say(S.pl.text[i]); } else if (d.ml) { import('./map.js').then(m => m.mapLayer(d.ml)); $$('.mbar .seg button').forEach(q => q.classList.toggle('on', q === b)); } });
document.addEventListener('input', e => { const t = e.target; if (t.dataset.c) { const c = S.w.ctrls.find(c => c.key === t.dataset.c); S.w.v[c.key] = +t.value; c.fn?.(+t.value); syncCtl(c.key, +t.value); if (!t.did) { t.did = 1; did('m'); } } else if (t.id === 'hour') { stage.setHour(+t.value); hourTxt(); } else if (t.id === 'yslide') { yplay(false); setYear(+t.value); } });
document.addEventListener('submit', e => { const w = e.target.dataset.w; if (w === undefined) return; e.preventDefault(); const i = e.target.querySelector('input'), m = S.w.acts[+w].fn(i.value.trim()); if (m) toast(m); did('m'); });
addEventListener('keydown', e => { if (/INPUT|TEXTAREA|VIDEO/.test(e.target.tagName) || e.metaKey || e.ctrlKey || $('#dlg').open) return; const k = e.key; const m = { ArrowLeft: () => stage.spin(-.09), ArrowRight: () => stage.spin(.09), ArrowUp: () => stage.spin(0, -.06), ArrowDown: () => stage.spin(0, .06), '+': () => stage.zoom(.8), '=': () => stage.zoom(.8), '-': () => stage.zoom(1.25), 0: home, Home: home, ',': () => S.pl && pickEra(S.era - 1), '.': () => S.pl && pickEra(S.era + 1), b: () => ACT.bird(), l: () => ACT.tag($('[data-a=tag]')), Escape: () => S.talk ? ACT.bye() : !$('#mapw').hidden ? closeMap() : 0 }[k]; if (m) { stage.mv && stage.stop(); m(); e.preventDefault(); } });
async function openM() { $('#mapw').hidden = false; $('#maperr').hidden = true; const m = await import('./map.js'); $('.mbar .seg').innerHTML = m.LAYERS.map(([k, n], i) => `<button class="${i ? '' : 'on'}" data-ml="${k}">${n}</button>`).join(''); m.mapLayer('emap'); try { await m.openMap($('#map'), S.pl, p => go(p), () => $('#maperr').hidden = false); } catch (e) { console.warn(e); $('#maperr').hidden = false; } }
function closeMap() { $('#mapw').hidden = true; }
function help() { const d = $('#dlg'); d.innerHTML = `<h2>怎麼飛</h2><dl><dt>旋轉</dt><dd>滑鼠拖曳，或單指滑動</dd><dt>縮放</dt><dd>滾輪，或雙指開合</dd><dt>平移</dt><dd>右鍵拖曳，或雙指一起移動</dd><dt>回到全景</dt><dd>左側屋形按鈕，或按 0</dd><dt>換幕</dt><dd>點下方年代，或按「,」與「.」</dd><dt>互動</dt><dd>點人物交談；點火車、船、燈塔等機具操作；拖曳木箱、陶甕、香蕉等小物</dd></dl><p>內容依據四十支「小鳥視角」影片與說明彙編 PDF。建築為示意重建，位置與比例經過濃縮，並非測繪復原。</p><button class="pill" data-a="dlgx">開始飛行</button>`; d.showModal(); }
function layout() { const m = innerWidth < 900; stage.offset(m || !document.body.classList.contains('town') ? (m ? 0 : -300) : 300, m ? (S.talk ? 150 : 110) : 60); }
addEventListener('resize', layout); stage.onBird = v => $('[data-a=bird]').classList.toggle('on', v); stage.onQ = () => toast('已自動調低畫質以保持流暢');

// ---------- 主迴圈 ----------
let last = performance.now(), gt = 0; function loop(n) { requestAnimationFrame(loop); const dt = Math.min(.08, (n - last) / 1000), raw = (n - last) / 1000; last = n; if (!S.w || busy) { if (S.w) stage.frame(dt); return; } U.time.value += dt; S.w.update(dt, U.time.value, stage.cam); S.w.physics?.tick(dt); stage.frame(raw < .4 ? dt : .016); drawLabels(); hover(n / 1000); syncVid(); if ((gt += dt) > .05 && S.pl) { const d = gt; gt = 0; for (const g of S.gauges) g.draw(d); } }
requestAnimationFrame(loop); window.__app = { S, stage, go, island, setEra, places, audio };
const h0 = places.find(p => p.id === location.hash.slice(1)); (h0 ? go(h0) : island()).catch(e => { console.error(e); $('#loadt').textContent = '場景載入失敗：' + e.message; });

if (import.meta.env.DEV) { // 開發用：逐一檢查場景
  window.S = S; window.stage = stage; window.npcView = (n, p) => npcView(n, p); window.nearTris = nearTris; window.safePath = safePath; window.sray = sray; window.V3 = V3;
  const E = window.__errs = []; const ce = console.error; console.error = (...a) => { E.push(a.map(x => x?.stack || String(x)).join(' ').slice(0, 700)); ce(...a); }; addEventListener('error', e => E.push(e.message)); addEventListener('unhandledrejection', e => E.push('rej ' + (e.reason?.stack || e.reason)));
  window.G = async (id, e = 0, v, ms = 5200) => { const p = places.find(p => p.id === id), t = performance.now(); if (S.pl !== p) await go(p, e); else if (S.era !== e) setEra(e); const L = performance.now() - t; await new Promise(r => setTimeout(r, 900)); if (v) stage.fly(v[0], v[1], v[2], v[3], 0); await new Promise(r => setTimeout(r, v ? 900 : ms)); stage.r.info.autoReset = false; stage.r.info.reset(); const f0 = performance.now(); let n = 0; await new Promise(r => { const k = () => ++n > 20 ? r() : requestAnimationFrame(k); k(); }); const i = stage.r.info.render; const o = { load: Math.round(L), fps: Math.round(20000 / (performance.now() - f0)), calls: Math.round(i.calls / 20), tris: Math.round(i.triangles / 20), q: stage.q, err: E.splice(0) }; stage.r.info.autoReset = true; return o; };
  window.sheet = async (id, views) => { const r = await G(id, 0, null, 100); const c = document.createElement('canvas'), W = innerWidth, H = innerHeight, g = c.getContext('2d'); c.width = W; c.height = H; c.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#000'; c.onclick = () => c.remove(); const V = views || [0, 1, 2, 3, 4, 5, 6, 7, ['top', 7]]; const tw = W / 3, th = H / 3, R = stage.r, b = stage.cam.view && { ...stage.cam.view }; window.__sheet?.remove(); window.__sheet = c; for (let i = 0; i < V.length; i++) { const v = V[i], a = Array.isArray(v), e = a ? v[1] : v; S.era = e; S.w.setEra(e, true); stage.mood(S.w.moods[e], 0); const s = a ? (v[0] === 'top' ? { t: [0, 0, 0], d: 150, az: S.w.home.az, el: 62 } : { t: [v[2], v[3], v[4]], d: v[5], az: v[6], el: v[7] }) : e ? shot(e) : S.w.home; stage.fly(s.t, s.d, s.az, s.el, 0); for (let k = 0; k < 14; k++) S.w.update(.05, performance.now() / 1e3 + k * .05, stage.cam); await new Promise(r => setTimeout(r, 130)); stage.cam.clearViewOffset(); stage.cam.updateProjectionMatrix(); stage.comp.render(0); const x = i % 3 * tw, y = (i / 3 | 0) * th; g.drawImage(R.domElement, x, y, tw - 2, th - 2); g.fillStyle = '#000a'; g.fillRect(x, y, 26, 18); g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText(a ? v[0] : e, x + 4, y + 14); } document.body.append(c); layout(); await new Promise(r => setTimeout(r, 700)); return r; };
}

// ---------- PWA ----------
let pwa = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); pwa = e; $('[data-a=install]').hidden = false; });
addEventListener('appinstalled', () => { pwa = null; $('[data-a=install]').hidden = true; });
if (import.meta.env.PROD && 'serviceWorker' in navigator && isSecureContext) addEventListener('load', () => navigator.serviceWorker.register('./sw.js').then(r => { r.onupdatefound = () => { const n = r.installing; n && (n.onstatechange = () => { if (n.state === 'installed' && navigator.serviceWorker.controller) toast('網站已更新，重新整理即可使用新版'); }); }; }).catch(e => console.warn('Service Worker 註冊失敗', e)));
