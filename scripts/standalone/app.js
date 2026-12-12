{
const D = JSON.parse(document.getElementById('flagdata').textContent);
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[.'’‘`]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9\s-]/g,' ').replace(/\s+/g,' ').trim();
const ITEMS = D.items.map(([id,answer,aliases,region,sub,type,diff]) => ({id,answer,aliases,region,sub,type,diff,names:new Set([answer,...aliases].map(norm))}));
const BY = Object.fromEntries(ITEMS.map(i => [i.id,i]));
const urls = {};
const flag = id => urls[id] || (urls[id] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(D.svgs[id]));
const fmt = s => Math.floor(s/60) + ':' + String(s%60).padStart(2,'0');
const pct = (a,b) => b ? Math.floor(a/b*100) : 0;

const TYPE_LABEL = {'un-member':'UN member state','un-observer':'UN observer state','territory':'Territory','disputed':'Disputed or partially recognised','other':'No sovereign state'};
const ALL_TYPES = ['un-member','un-observer','territory','disputed','other'];
const SETS = [
  {id:'un', label:'UN members', desc:'The classic Sporcle set of 193.', types:['un-member']},
  {id:'un-plus', label:'UN + observers', desc:'Adds Palestine and Vatican City.', types:['un-member','un-observer']},
  {id:'all', label:'Everything', desc:'All 242, territories included.', types:ALL_TYPES},
  {id:'nonun', label:'Beyond the UN', desc:'Observers, territories, disputed regions, Antarctica.', types:['un-observer','territory','disputed','other']},
  {id:'last', label:"Last run's misses", practice:true},
  {id:'weak', label:'Weak flags', practice:true},
];
const CHECKS = [
  {id:'one', label:'One flag at a time', desc:'Sporcle style. Your answer only counts for the highlighted flag.'},
  {id:'free', label:'Free typing', desc:'Name any flag in any order. Faster, but looser.'},
];
const ORDERS = [
  {id:'random', label:'Random', desc:'Shuffled every game.'},
  {id:'alpha', label:'Alphabetical', desc:'A to Z by name.'},
  {id:'region', label:'By region', desc:'Continent by continent.'},
  {id:'diff', label:'By difficulty', desc:'Easiest first, obscure last.'},
];
const TIMERS = [
  {id:'10m', label:'10 min', desc:'Sporcle classic.', s:600},
  {id:'15m', label:'15 min', desc:'Steady pace.', s:900},
  {id:'20m', label:'20 min', desc:'Room for all 242.', s:1200},
  {id:'30m', label:'30 min', desc:'Thinking time.', s:1800},
  {id:'watch', label:'Stopwatch', desc:'No limit, timed.', s:-1},
  {id:'none', label:'Untimed', desc:'Study pace.', s:0},
];

const ls = {
  get(k){ try { return JSON.parse(localStorage.getItem('flagdex:'+k)); } catch { return null; } },
  set(k,v){ try { localStorage.setItem('flagdex:'+k, JSON.stringify(v)); } catch {} },
};

/* ---------- progress store: account-synced when hosted, browser otherwise ---------- */
const emptyP = () => ({v:1, flags:{}, runs:[], last:[]});
const clone = o => JSON.parse(JSON.stringify(o));
const Store = {
  P: ls.get('progress') || emptyP(),
  mode: 'local', state: 'ready', ref: null,
  emit(){ renderSync(); if (!$('setup').hidden) renderSetup(); if (!$('progress').hidden) renderProgress(); if (!$('explore').hidden) renderExplore(); },
  async init(){
    if (!window.claude?.use) return;
    this.state = 'connecting'; renderSync();
    const timeout = new Promise(r => setTimeout(() => r(null), 15000));
    try {
      const [db, user] = await Promise.all([Promise.race([claude.use('db'), timeout]), Promise.race([claude.use('user'), timeout])]);
      const uid = db && user ? await user.id() : null;
      if (!uid) { this.state = 'ready'; renderSync(); return; }
      this.ref = db.doc('data/users/' + uid + '/progress');
      this.mode = 'cloud'; this.state = 'loading'; renderSync();
      const slow = setTimeout(() => { if (this.state === 'loading') { this.state = 'slow'; renderSync(); } }, 10000);
      this.ref.onSnapshot(snap => {
        if (snap.metadata.hasPendingWrites) return;
        if (snap.exists) { this.P = clone(snap.data()); ls.set('progress', this.P); }
        if (!snap.metadata.fromCache) { clearTimeout(slow); this.state = 'ready'; }
        this.emit();
      }, () => { clearTimeout(slow); this.mode = 'local'; this.ref = null; this.state = 'ready'; renderSync(); });
    } catch { this.state = 'ready'; renderSync(); }
  },
  async record(run, solvedIds, missedIds){
    let base = this.P;
    if (this.ref) { try { const s = await this.ref.get(); if (s.exists) base = clone(s.data()); } catch {} }
    const P = {...emptyP(), ...base, flags:{...(base.flags||{})}, runs:[...(base.runs||[])]};
    const now = Date.now();
    for (const id of solvedIds) { const f = {s:0,r:0,m:0,st:0,...P.flags[id]}; f.s++; f.r++; f.st++; f.l = now; P.flags[id] = f; }
    for (const id of missedIds) { const f = {s:0,r:0,m:0,st:0,...P.flags[id]}; f.s++; f.m++; f.st = 0; f.l = now; P.flags[id] = f; }
    P.runs.push(run); if (P.runs.length > 300) P.runs = P.runs.slice(-300);
    P.last = missedIds;
    this.P = P; ls.set('progress', P); this.err = null; this.emit();
    if (this.ref) { try { await this.ref.set(P); } catch (e) { this.err = e?.code || 'error'; } renderSync(); }
  },
  async wipe(){
    this.P = emptyP(); ls.set('progress', this.P); this.emit();
    if (this.ref) { try { await this.ref.set(emptyP()); } catch (e) { this.err = e?.code || 'error'; renderSync(); } }
  },
};
function renderSync(){
  const el = $('sync');
  const msg = Store.err ? "Couldn't save your last run to your account" :
    Store.mode === 'cloud' ? (Store.state === 'loading' ? 'Loading your progress…' : Store.state === 'slow' ? "Can't reach your saved progress yet" : 'Progress synced to your account') :
    Store.state === 'connecting' ? 'Connecting…' : 'Progress saved in this browser';
  el.textContent = msg; el.classList.toggle('err', !!Store.err || Store.state === 'slow');
}
const weakIds = () => Object.entries(Store.P.flags).filter(([id,f]) => BY[id] && f.m > 0 && f.st < 3)
  .sort((a,b) => (b[1].m/b[1].s - a[1].m/a[1].s) || b[1].m - a[1].m).map(([id]) => id);
const lastIds = () => (Store.P.last || []).filter(id => BY[id]);
const mastery = id => { const f = Store.P.flags[id]; return !f ? 'u' : f.st >= 3 ? 'm' : 'p'; };

/* ---------- setup ---------- */
let choice = {set:'all', check:'one', order:'random', timer:'20m'};
const setOf = id => SETS.find(s => s.id === id);
function pool(){
  const s = setOf(choice.set);
  if (s.id === 'last') return lastIds().map(id => BY[id]);
  if (s.id === 'weak') return weakIds().map(id => BY[id]);
  return ITEMS.filter(i => s.types.includes(i.type));
}
function renderSetup(){
  const nLast = lastIds().length, nWeak = weakIds().length;
  if ((choice.set === 'last' && !nLast) || (choice.set === 'weak' && !nWeak)) choice.set = 'all';
  const desc = s => s.id === 'last' ? (nLast ? `${nLast} flag${nLast>1?'s':''} you missed in your last run.` : 'Play a run first.')
    : s.id === 'weak' ? (nWeak ? `${nWeak} flag${nWeak>1?'s':''} you miss until you get them right 3 times in a row.` : 'Nothing weak yet. Play a few runs.') : s.desc;
  const opt = (o, key, d, dis, cls='') => `<button type="button" class="opt${choice[key]===o.id?' on':''}${cls}" data-k="${key}" data-v="${o.id}"${dis?' disabled':''}><strong>${esc(o.label)}</strong><small>${esc(d)}</small></button>`;
  $('optSet').innerHTML = SETS.map(s => opt(s,'set',desc(s), (s.id==='last'&&!nLast)||(s.id==='weak'&&!nWeak), s.practice?' prac':'')).join('');
  $('optCheck').innerHTML = CHECKS.map(o => opt(o,'check',o.desc)).join('');
  $('optOrder').innerHTML = ORDERS.map(o => opt(o,'order',o.desc)).join('');
  $('optTimer').innerHTML = TIMERS.map(o => opt(o,'timer',o.desc)).join('');
  $('sum').innerHTML = `<b>${pool().length}</b> flags · ${esc(CHECKS.find(c=>c.id===choice.check).label.toLowerCase())} · ${esc(ORDERS.find(o=>o.id===choice.order).label.toLowerCase())} · ${esc(TIMERS.find(t=>t.id===choice.timer).label.toLowerCase())}`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('.opt'); if (!b || b.disabled) return;
  choice[b.dataset.k] = b.dataset.v; ls.set('choice', choice); renderSetup();
});

/* ---------- views ---------- */
const VIEWS = ['setup','game','results','explore','progress'];
function show(view){
  for (const v of VIEWS) $(v).hidden = v !== view;
  $('nav').hidden = view === 'game';
  const tab = view === 'explore' ? 'explore' : view === 'progress' ? 'progress' : 'play';
  for (const t of document.querySelectorAll('.tab')) t.classList.toggle('on', t.dataset.tab === tab);
  window.scrollTo(0,0);
}
function goTab(tab){
  if (S && !S.done) { if (tab === 'play') return show('game'); }
  if (tab === 'explore') { renderExplore(); show('explore'); }
  else if (tab === 'progress') { renderProgress(); show('progress'); }
  else { renderSetup(); show('setup'); }
}
for (const t of document.querySelectorAll('.tab')) t.onclick = () => { history.replaceState(null,'', t.dataset.tab === 'play' ? location.pathname + location.search : '#' + t.dataset.tab); goTab(t.dataset.tab); };

/* ---------- game ---------- */
let S = null, tick = null;
function ordered(items){
  const a = items.slice();
  if (choice.order === 'alpha') return a.sort((x,y) => x.answer.localeCompare(y.answer));
  if (choice.order === 'region') return a.sort((x,y) => x.region.localeCompare(y.region) || x.answer.localeCompare(y.answer));
  if (choice.order === 'diff') return a.sort((x,y) => x.diff - y.diff || x.answer.localeCompare(y.answer));
  for (let i = a.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; }
  return a;
}
function start(){
  const items = ordered(pool());
  if (!items.length) return;
  const index = new Map(), names = [];
  for (const it of items) for (const n of it.names) { if (!index.has(n)) index.set(n, it.id); names.push([n, it.id]); }
  S = {items, index, names, pos:Object.fromEntries(items.map((it,i) => [it.id,i])), state:Object.fromEntries(items.map(i => [i.id,'blank'])),
       solved:0, t0:Date.now(), t1:0, limit:TIMERS.find(t=>t.id===choice.timer).s, study:false, done:false,
       check:choice.check, set:choice.set, cur:0, pend:null};
  $('gameSet').textContent = setOf(S.set).label + ' · ' + items.length + ' flags';
  $('bar').classList.toggle('free', S.check === 'free');
  $('guess').placeholder = S.check === 'one' ? 'Name this flag…' : 'Type any country or territory…';
  $('grid').innerHTML = items.map(it => `<button type="button" class="cell" id="c-${it.id}" data-id="${it.id}" aria-label="Unsolved flag"><img alt="" src="${flag(it.id)}" loading="lazy" decoding="async"><span class="nm"><span>?</span></span></button>`).join('');
  setStudy(false);
  $('guess').value = '';
  $('timeBox').hidden = S.limit === 0;
  updateScore(); updateTime();
  clearInterval(tick); tick = setInterval(updateTime, 250);
  show('game');
  measureBar();
  if (S.check === 'one') setCur(0, false);
  $('guess').focus();
}
function measureBar(){ document.documentElement.style.setProperty('--barh', ($('bar').offsetHeight + 12) + 'px'); }
window.addEventListener('resize', () => { if (!$('game').hidden) measureBar(); });

const elapsed = () => Math.floor(((S.t1 || Date.now()) - S.t0) / 1000);
function updateTime(){
  if (!S || S.done) return;
  const e = elapsed();
  if (S.limit > 0) {
    const r = Math.max(0, S.limit - e);
    $('timeN').textContent = fmt(r); $('timeL').textContent = 'remaining';
    $('timeBox').classList.toggle('low', r <= 30);
    if (r === 0) finish();
  } else if (S.limit < 0) { $('timeN').textContent = fmt(e); $('timeL').textContent = 'elapsed'; }
}
function updateScore(){
  const n = S.items.length;
  $('scoreN').innerHTML = `${S.solved}<i>/${n}</i>`;
  $('scoreL').textContent = pct(S.solved, n) + '% solved';
}
function paintCell(id){
  const it = BY[id], st = S.state[id], c = $('c-'+id);
  c.classList.toggle('solved', st === 'solved'); c.classList.toggle('given', st === 'given');
  const shown = st !== 'blank' || S.study;
  c.querySelector('.nm span').textContent = shown ? it.answer : '?';
  c.setAttribute('aria-label', st === 'solved' ? it.answer : 'Unsolved flag');
}
function setStudy(on){
  S.study = on;
  $('studyBtn').classList.toggle('on', on); $('studyBtn').setAttribute('aria-pressed', on);
  $('studyNote').hidden = !on;
  for (const it of S.items) if (S.state[it.id] === 'blank') paintCell(it.id);
}
function flash(cls){ const g = $('guess'); g.classList.remove('hit','miss'); void g.offsetWidth; g.classList.add(cls); setTimeout(() => g.classList.remove(cls), 350); }

function setCur(i, scroll = true){
  const prev = S.items[S.cur]; if (prev) $('c-'+prev.id).classList.remove('cur');
  S.cur = i;
  const it = S.items[i]; const c = $('c-'+it.id);
  c.classList.add('cur');
  $('thumb').src = flag(it.id);
  if (scroll) c.scrollIntoView({block:'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
}
function step(dir){
  const n = S.items.length;
  for (let k = 1; k <= n; k++) { const i = (S.cur + dir*k + n*k) % n; if (S.state[S.items[i].id] === 'blank') return setCur(i); }
}
function solve(id){
  S.state[id] = 'solved'; S.solved++;
  paintCell(id);
  const c = $('c-'+id); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
  $('guess').value = '';
  flash('hit'); updateScore();
  if (S.solved === S.items.length) return finish();
  if (S.check === 'one' && id === S.items[S.cur].id) step(1);
}
function tryOne(){
  const it = S.items[S.cur];
  if (S.state[it.id] === 'blank' && it.names.has(norm($('guess').value))) solve(it.id);
}
function freeMatch(n){ const id = S.index.get(n); return id && S.state[id] === 'blank' ? id : null; }
function longerExists(n, id){ return S.names.some(([m, mid]) => mid !== id && S.state[mid] === 'blank' && m.length > n.length && m.startsWith(n)); }
function tryFree(force){
  clearTimeout(S.pend); S.pend = null;
  const n = norm($('guess').value), id = freeMatch(n);
  if (!id) return false;
  if (!force && longerExists(n, id)) { S.pend = setTimeout(() => { if (norm($('guess').value) === n) tryFree(true); }, 900); return false; }
  solve(id); return true;
}
$('guess').addEventListener('input', () => { if (!S || S.done) return; S.check === 'one' ? tryOne() : tryFree(false); });
$('guess').addEventListener('keydown', e => {
  if (!S || S.done) return;
  const empty = !e.target.value;
  if (e.key === 'Enter') {
    if (S.check === 'free' && tryFree(true)) return;
    if (!empty) flash('miss');
    else if (S.check === 'one') step(1);
  } else if (S.check === 'one' && empty && (e.key === 'ArrowRight' || e.key === 'ArrowDown')) { e.preventDefault(); step(1); }
  else if (S.check === 'one' && empty && (e.key === 'ArrowLeft' || e.key === 'ArrowUp')) { e.preventDefault(); step(-1); }
});
$('grid').addEventListener('click', e => {
  const c = e.target.closest('.cell'); if (!c || !S || S.done || S.check !== 'one') return;
  const id = c.dataset.id; if (S.state[id] !== 'blank') return;
  setCur(S.pos[id], false); tryOne(); $('guess').focus();
});
$('prevBtn').onclick = () => { step(-1); tryOne(); $('guess').focus(); };
$('nextBtn').onclick = () => { step(1); tryOne(); $('guess').focus(); };
$('studyBtn').onclick = () => { setStudy(!S.study); $('guess').focus(); };
$('giveBtn').onclick = () => { for (const it of S.items) if (S.state[it.id] === 'blank') S.state[it.id] = 'given'; finish(); };
$('resetBtn').onclick = start;
$('quitBtn').onclick = () => { clearInterval(tick); S.done = true; S = null; renderSetup(); show('setup'); };

let lastResults = [];
function finish(){
  if (S.done) return;
  S.done = true; S.t1 = Date.now(); clearInterval(tick); clearTimeout(S.pend);
  const n = S.items.length, e = elapsed();
  const missed = S.items.filter(i => S.state[i.id] !== 'solved'), solved = S.items.filter(i => S.state[i.id] === 'solved');
  $('finalN').innerHTML = `${S.solved}<i> / ${n}</i>`;
  $('finalL').textContent = `${pct(S.solved,n)}% in ${fmt(e)} · ${setOf(S.set).label}, ${CHECKS.find(c=>c.id===S.check).label.toLowerCase()}`;
  const row = it => `<li><button type="button" class="row" data-open="${it.id}"><img alt="" src="${flag(it.id)}" loading="lazy"><span class="t">${esc(it.answer)}</span><span class="i">About</span></button></li>`;
  $('missedSec').hidden = !missed.length; $('solvedSec').hidden = !solved.length;
  $('missedH').textContent = `Missed: ${missed.length}`; $('solvedH').textContent = `Solved: ${solved.length}`;
  $('missedList').innerHTML = missed.map(row).join(''); $('solvedList').innerHTML = solved.map(row).join('');
  $('pracBtn').hidden = !missed.length;
  lastResults = [...missed, ...solved].map(i => i.id);
  show('results');
  Store.record({t:Date.now(), set:S.set, chk:S.check, n, ok:S.solved, sec:e}, solved.map(i => i.id), missed.map(i => i.id));
}
$('againBtn').onclick = start;
$('pracBtn').onclick = () => { choice.set = 'last'; ls.set('choice', choice); start(); };
$('resSetBtn').onclick = () => { renderSetup(); show('setup'); };
$('startBtn').onclick = start;

/* ---------- detail sheet (Explore, results, progress) ---------- */
const SW = {red:'#d52b1e',crimson:'#c8102e',scarlet:'#e4002b',maroon:'#8a1538',carmine:'#a50021',white:'#ffffff',blue:'#0038a8',navy:'#012169','dark blue':'#00247d','light blue':'#75aadb','sky blue':'#6cace4',azure:'#3a75c4',turquoise:'#00a3a1',aquamarine:'#00abc9',ultramarine:'#00267f',cerulean:'#2a7fff',green:'#009a44','dark green':'#01411c','light green':'#6ab023',yellow:'#fcd116',gold:'#f4c430',golden:'#f4c430',orange:'#ff8200',saffron:'#ff9933',black:'#111111',grey:'#8a8d8f',silver:'#c0c0c0',brown:'#7b3f00',purple:'#6a2c91',copper:'#b87333',apricot:'#f2a800',pink:'#e75480'};
const swatch = name => { const k = name.toLowerCase(); return SW[k] || SW[k.split(' ').pop()] || '#777'; };
let sheetList = [], sheetIdx = 0;
function openSheet(id, list){
  sheetList = list && list.length ? list : [id]; sheetIdx = Math.max(0, sheetList.indexOf(id));
  renderSheet(); $('sheet').hidden = false; $('sheetBack').hidden = false; $('sClose').focus();
}
function closeSheet(){ $('sheet').hidden = true; $('sheetBack').hidden = true; }
function renderSheet(){
  const it = BY[sheetList[sheetIdx]], F = D.facts[it.id] || {}, st = D.stories[it.id], rec = Store.P.flags[it.id];
  const status = F.st || TYPE_LABEL[it.type];
  const facts = [['Capital', F.cap], ['Flag adopted', F.yr], ['Region', it.sub ? `${it.sub}` : it.region], ['Also accepted', it.aliases.join(', ')]].filter(r => r[1]);
  const col = Object.entries(F.col || {}), sym = Object.entries(F.sym || {});
  $('sBody').innerHTML = `
    <img class="sflag" src="${flag(it.id)}" alt="Flag of ${esc(it.answer)}">
    <h2>${esc(it.answer)}</h2>
    <p class="meta">${esc(status)}</p>
    ${facts.length ? `<dl class="facts">${facts.map(([k,v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
    ${col.length ? `<section class="sec"><h3>Colours</h3><ul class="cl">${col.map(([c,m]) => `<li><span class="sw" style="background:${swatch(c)}"></span><span><b>${esc(c[0].toUpperCase()+c.slice(1))}</b>: ${esc(m)}</span></li>`).join('')}</ul></section>` : ''}
    ${sym.length ? `<section class="sec"><h3>Symbols</h3><ul class="cl sym">${sym.map(([s,m]) => `<li><span><b>${esc(s[0].toUpperCase()+s.slice(1))}</b>: ${esc(m)}</span></li>`).join('')}</ul></section>` : ''}
    ${F.note ? `<section class="sec"><h3>Worth knowing</h3><p class="story">${esc(F.note)}</p></section>` : ''}
    ${st ? `<section class="sec"><h3>The story</h3><p class="story">${esc(st)}</p></section>` : ''}
    <section class="sec"><h3>Your record</h3><p class="rec">${rec ? `Seen ${rec.s} time${rec.s>1?'s':''}: right ${rec.r}, missed ${rec.m}. ${rec.st >= 3 ? 'Nailed: ' + rec.st + ' right in a row.' : rec.st ? rec.st + ' right in a row so far.' : 'Missed last time.'}` : 'Not played yet.'}</p></section>`;
  $('sPrev').disabled = sheetIdx === 0; $('sNext').disabled = sheetIdx >= sheetList.length - 1;
  $('sheet').scrollTop = 0;
}
$('sPrev').onclick = () => { if (sheetIdx > 0) { sheetIdx--; renderSheet(); } };
$('sNext').onclick = () => { if (sheetIdx < sheetList.length - 1) { sheetIdx++; renderSheet(); } };
$('sClose').onclick = closeSheet; $('sheetBack').onclick = closeSheet;
document.addEventListener('keydown', e => {
  if ($('sheet').hidden) return;
  if (e.key === 'Escape') closeSheet();
  else if (e.key === 'ArrowRight') $('sNext').click();
  else if (e.key === 'ArrowLeft') $('sPrev').click();
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-open]'); if (!b) return;
  const scope = b.closest('#results') ? lastResults : [...b.closest('ul,div').querySelectorAll('[data-open]')].map(x => x.dataset.open);
  openSheet(b.dataset.open, scope);
});

/* ---------- explore ---------- */
const REGIONS = ['All','Africa','Americas','Asia','Europe','Oceania','Antarctica'];
const KINDS = [['all','Everything'],['un','UN members'],['non','Beyond the UN']];
let ex = {q:'', region:'All', kind:'all'};
function renderExplore(){
  $('regionChips').innerHTML = REGIONS.map(r => `<button type="button" class="chip${ex.region===r?' on':''}" data-region="${r}">${r}</button>`).join('');
  $('kindChips').innerHTML = KINDS.map(([k,l]) => `<button type="button" class="chip${ex.kind===k?' on':''}" data-kind="${k}">${l}</button>`).join('');
  const q = norm(ex.q);
  const list = ITEMS.filter(i => (ex.region === 'All' || i.region === ex.region)
    && (ex.kind === 'all' || (ex.kind === 'un' ? i.type === 'un-member' : i.type !== 'un-member'))
    && (!q || [...i.names].some(n => n.includes(q)))).sort((a,b) => a.answer.localeCompare(b.answer));
  $('egrid').innerHTML = list.length ? list.map(i => `<button type="button" class="card" data-open="${i.id}"><img alt="" src="${flag(i.id)}" loading="lazy" decoding="async"><div><b><span class="dot ${mastery(i.id)}"></span>${esc(i.answer)}</b><small>${esc(D.facts[i.id]?.st || TYPE_LABEL[i.type])}</small></div></button>`).join('')
    : `<p class="empty">No flags match “${esc(ex.q)}”.</p>`;
}
$('search').addEventListener('input', e => { ex.q = e.target.value; renderExplore(); });
document.addEventListener('click', e => {
  const r = e.target.closest('[data-region]'); if (r) { ex.region = r.dataset.region; renderExplore(); }
  const k = e.target.closest('[data-kind]'); if (k) { ex.kind = k.dataset.kind; renderExplore(); }
});

/* ---------- progress ---------- */
let chartRO = null;
function renderProgress(){
  const P = Store.P, runs = P.runs || [], flags = Object.entries(P.flags).filter(([id]) => BY[id]);
  const mastered = flags.filter(([,f]) => f.st >= 3).length;
  const tot = flags.reduce((a,[,f]) => [a[0]+f.r, a[1]+f.s], [0,0]);
  const best = runs.reduce((b,r) => Math.max(b, pct(r.ok,r.n)), 0);
  $('progLede').textContent = runs.length ? `${runs.length} run${runs.length>1?'s':''} played. A flag counts as nailed once you get it right 3 runs in a row.` : 'Play a run and your scores, weak flags and history will show up here.';
  $('tiles').innerHTML = [[runs.length,'Runs played'],[best+'%','Best score'],[`${mastered}<i style="font-style:normal;color:var(--sub)">/${ITEMS.length}</i>`,'Flags nailed'],[flags.length ? pct(tot[0],tot[1])+'%' : '–','Accuracy, all runs']]
    .map(([v,k]) => `<div class="tile"><div class="v mono">${v}</div><div class="k">${k}</div></div>`).join('');
  const weak = weakIds().slice(0, 16);
  $('weakList').innerHTML = weak.length ? weak.map(id => { const f = P.flags[id]; return `<li><button type="button" class="row" data-open="${id}"><img alt="" src="${flag(id)}" loading="lazy"><span class="t">${esc(BY[id].answer)}</span><span class="i">missed ${f.m} of ${f.s}</span></button></li>`; }).join('') : '<li class="empty">No weak flags yet.</li>';
  const SETL = Object.fromEntries(SETS.map(s => [s.id, s.label]));
  $('runRows').innerHTML = runs.length ? runs.slice(-12).reverse().map(r => `<tr><td>${esc(new Date(r.t).toLocaleDateString(undefined,{month:'short',day:'numeric'}))}</td><td>${esc(SETL[r.set] || r.set)}</td><td class="num">${r.ok}/${r.n}</td><td class="num">${fmt(r.sec)}</td></tr>`).join('') : '<tr><td colspan="4" class="empty">No runs yet.</td></tr>';
  $('resetArea').innerHTML = '<button class="btn danger" id="wipeBtn" type="button">Reset all progress</button>';
  $('wipeBtn').disabled = !runs.length;
  const box = $('chart');
  const draw = () => {
    const W = box.clientWidth, H = box.clientHeight, L = 40, R = 16, T = 12, B = 26;
    const pts = runs.slice(-40).map(r => pct(r.ok, r.n));
    if (pts.length < 2) { box.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><text x="${W/2}" y="${H/2}" text-anchor="middle">${pts.length ? 'One run so far. Play another to see a trend.' : 'No runs yet.'}</text></svg>`; return; }
    const x = i => L + i * (W - L - R) / (pts.length - 1), y = v => T + (100 - v) * (H - T - B) / 100;
    const grid = [0,25,50,75,100].map(v => `<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end">${v}</text>`).join('');
    const line = pts.map((v,i) => `${i?'L':'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
    const area = `${line}L${x(pts.length-1).toFixed(1)},${y(0)}L${x(0)},${y(0)}Z`;
    const first = runs.length - pts.length + 1;
    const step = Math.ceil(pts.length / (W < 520 ? 5 : 10));
    const xl = pts.map((v,i) => i % step === 0 || i === pts.length-1 ? `<text x="${x(i)}" y="${H-6}" text-anchor="middle">${first+i}</text>` : '').join('');
    const last = pts[pts.length-1];
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${grid}<path d="${area}" fill="var(--acc)" opacity=".12"/><path d="${line}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round"/>${pts.map((v,i) => `<circle cx="${x(i)}" cy="${y(v)}" r="${i===pts.length-1?4.5:2.5}" fill="var(--acc)"/>`).join('')}<text x="${x(pts.length-1)-8}" y="${y(last)-10}" text-anchor="end" style="fill:var(--ink);font-weight:600;paint-order:stroke;stroke:var(--el);stroke-width:4px">${last}%</text>${xl}</svg>`;
  };
  if (!chartRO) { chartRO = new ResizeObserver(() => { if (!$('progress').hidden) draw(); }); chartRO.observe(box); }
  draw();
}
document.addEventListener('click', e => {
  if (e.target.id === 'wipeBtn') {
    $('resetArea').innerHTML = '<span>Delete every run and flag record? This can’t be undone.</span><button class="btn danger" id="wipeYes" type="button">Yes, reset</button><button class="btn" id="wipeNo" type="button">Cancel</button>';
  } else if (e.target.id === 'wipeYes') { Store.wipe(); }
  else if (e.target.id === 'wipeNo') { renderProgress(); }
});

/* ---------- theme & boot ---------- */
function applyTheme(light){
  document.documentElement.classList.toggle('light', light);
  for (const b of document.querySelectorAll('.themeBtn')) b.textContent = light ? 'Dark mode' : 'Light mode';
}
let light = ls.get('light') === true;
document.addEventListener('click', e => { if (e.target.closest('.themeBtn')) { light = !light; ls.set('light', light); applyTheme(light); } });

function boot(data){
  const saved = (data && data.choice) || ls.get('choice');
  if (saved) for (const [k, list] of [['set',SETS],['check',CHECKS],['order',ORDERS],['timer',TIMERS]]) if (list.some(o => o.id === saved[k])) choice[k] = saved[k];
  applyTheme(light);
  renderSync();
  const h = location.hash.slice(1);
  goTab(h === 'explore' || h === 'progress' ? h : 'play');
  window.claude?.hot?.snapshot?.(() => ({choice}));
  Store.init();
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
}
