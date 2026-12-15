/* =========================================================
   TYPING BATTLE — เกมต่อสู้ด้วยการพิมพ์
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

/* ---------- เสียง ---------- */
let actx;
function beep(freq = 600, dur = 0.08, type = 'square', vol = 0.05) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.connect(g).connect(actx.destination);
    o.start(); o.stop(actx.currentTime + dur);
  } catch (e) {}
}
const sfx = {
  key:   () => beep(1400, .02, 'square', .015),
  err:   () => beep(140, .12, 'sawtooth', .04),
  shoot: () => { beep(1200, .06, 'sawtooth', .04); setTimeout(() => beep(600, .1, 'square', .03), 50); },
  hurt:  () => { beep(220, .2, 'sawtooth', .06); setTimeout(() => beep(110, .25, 'sawtooth', .05), 90); },
  kill:  () => [784, 659, 523, 392].forEach((f, i) => setTimeout(() => beep(f, .12, 'square', .05), i * 80)),
  win:   () => [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => beep(f, .18, 'triangle', .07), i * 120)),
  lose:  () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => beep(f, .25, 'triangle', .06), i * 180)),
};

/* ---------- XP (ใช้ร่วมกับหน้าหลัก) ---------- */
const RANKS = [{ min: 0, name: 'ROOKIE' }, { min: 150, name: 'CODER' }, { min: 400, name: 'HACKER' }, { min: 800, name: 'IT MASTER' }];
let xp = 0;
try { xp = +localStorage.getItem('itpt_xp') || 0; } catch (e) {}
const rankOf = v => RANKS.filter(r => v >= r.min).pop();
function renderXP() {
  const r = rankOf(xp), nx = RANKS[RANKS.indexOf(r) + 1];
  $('#hudRank').textContent = r.name;
  $('#hudXp').textContent = xp;
  $('#hudFill').style.width = nx ? ((xp - r.min) / (nx.min - r.min) * 100) + '%' : '100%';
}
function addXP(n) {
  if (n <= 0) return;
  const before = rankOf(xp);
  xp += n;
  try { localStorage.setItem('itpt_xp', xp); } catch (e) {}
  renderXP();
  $('#hud').classList.remove('pop'); void $('#hud').offsetWidth; $('#hud').classList.add('pop');
  if (rankOf(xp) !== before) toast(`🎉 LEVEL UP! น้องเป็น ${rankOf(xp).name} แล้ว!`);
}
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
}
renderXP();

// ปุ่มรีเซ็ต: กด 2 ครั้งเพื่อยืนยัน
$$('.xp-reset').forEach(btn => {
  const label = btn.textContent; let armT;
  btn.addEventListener('click', () => {
    if (!btn.classList.contains('armed')) {
      btn.classList.add('armed'); btn.textContent = 'ยืนยัน?';
      armT = setTimeout(() => { btn.classList.remove('armed'); btn.textContent = label; }, 3000);
      return;
    }
    clearTimeout(armT); btn.classList.remove('armed'); btn.textContent = label;
    xp = 0; try { localStorage.setItem('itpt_xp', 0); } catch (e) {}
    renderXP(); stopBattle(); showScreen('start');
    toast('🔄 รีเซ็ตแล้ว! พร้อมสำหรับผู้เล่นคนใหม่');
  });
});

/* =========================================================
   คำศัพท์ (แบ่ง 3 ระดับ สั้น → ยาว)
   ========================================================= */
const WORDS = {
  th: [
    ['แมว', 'หมา', 'ปลา', 'ไก่', 'นก', 'ม้า', 'วัว', 'ปู', 'กบ', 'รถ', 'ดาว', 'ฟ้า', 'ฝน', 'ลม', 'ไฟ', 'น้ำ', 'ข้าว', 'นม', 'ส้ม', 'ยิ้ม', 'รัก', 'ครู', 'จอ', 'เกม', 'เน็ต', 'แอป', 'ไอที', 'มด', 'หมู', 'เป็ด'],
    ['บ้าน', 'ต้นไม้', 'ดอกไม้', 'ทะเล', 'ภูเขา', 'เพื่อน', 'หนังสือ', 'ดินสอ', 'ยางลบ', 'กระเป๋า', 'เมาส์', 'มือถือ', 'กล้อง', 'เพลง', 'ช้าง', 'ผีเสื้อ', 'กระต่าย', 'ขยัน', 'ใจดี', 'สนุก', 'ไวไฟ', 'ขนมปัง', 'ไอศกรีม', 'จักรยาน', 'นาฬิกา'],
    ['โรงเรียน', 'คอมพิวเตอร์', 'อินเทอร์เน็ต', 'วิทยาลัย', 'นักเรียน', 'โปรแกรม', 'เทคโนโลยี', 'ปทุมธานี', 'สารสนเทศ', 'หุ่นยนต์', 'ความฝัน', 'อนาคต', 'เว็บไซต์', 'คีย์บอร์ด', 'ช่างคอม', 'สมาร์ทโฟน', 'แท็บเล็ต', 'ข้อมูล'],
  ],
  en: [
    ['cat', 'dog', 'sun', 'car', 'pen', 'cup', 'red', 'box', 'fun', 'run', 'sky', 'map', 'key', 'web', 'app', 'bug', 'win', 'hat', 'egg', 'fox', 'bus', 'toy', 'pig', 'cow'],
    ['book', 'game', 'code', 'mouse', 'apple', 'happy', 'music', 'phone', 'smile', 'robot', 'pizza', 'tiger', 'water', 'hello', 'click', 'star', 'fish', 'cake', 'lion', 'green', 'light', 'smart'],
    ['school', 'laptop', 'rocket', 'friend', 'coding', 'player', 'monster', 'planet', 'garden', 'keyboard', 'network', 'website', 'program', 'battery', 'picture', 'dragon', 'banana', 'computer'],
  ],
};

/* ศัตรู 5 ตัว: เวลาต่อคำลดลง ดาเมจแรงขึ้น */
const FOES = [
  // time = เวลาต่อคำ, dmg = ดาเมจเมื่อพิมพ์ไม่ทัน, atk/atkDmg = ศัตรูชาร์จพลังโจมตีเองทุก ๆ atk วินาที
  { ic: '👾', name: 'BUG',         hp: 60,  time: 8.0, dmg: 10, atk: 7.0, atkDmg: 5,  tiers: [0] },
  { ic: '🦠', name: 'VIRUS',       hp: 80,  time: 7.0, dmg: 12, atk: 6.0, atkDmg: 6,  tiers: [0, 1] },
  { ic: '🐛', name: 'WORM',        hp: 100, time: 6.5, dmg: 14, atk: 5.5, atkDmg: 7,  tiers: [1] },
  { ic: '🕷️', name: 'SPYWARE',     hp: 120, time: 6.0, dmg: 16, atk: 5.0, atkDmg: 8,  tiers: [1, 2] },
  { ic: '💀', name: 'BOSS HACKER', hp: 170, time: 6.0, dmg: 20, atk: 4.5, atkDmg: 10, tiers: [1, 2, 2] },
];
const ME_MAX = 100;

/* ---------- จัดลำดับสระ/วรรณยุกต์ไทย (พิมพ์ "ที่" กับ "ท่ี" ถือว่าเท่ากัน) ---------- */
const isMark = c => /[ัิ-ฺ็-๎]/.test(c);
const markRank = c => (c === 'ั' || (c >= 'ิ' && c <= 'ฺ')) ? 0 : c === '็' ? 1 : (c >= '่' && c <= '๋') ? 2 : 3;
function norm(s) {
  let out = '', buf = [];
  const flush = () => { out += buf.sort((a, b) => markRank(a) - markRank(b)).join(''); buf = []; };
  for (const c of s.trim().toLowerCase()) { if (isMark(c)) buf.push(c); else { flush(); out += c; } }
  flush();
  return out;
}
const stripMarks = s => [...norm(s)].filter(c => !isMark(c)).join('');

/* =========================================================
   สถานะเกม
   ========================================================= */
let lang = 'th';
let G = null;      // state ของรอบปัจจุบัน
let raf = 0;

$$('.tb-lang-btn').forEach(b => b.addEventListener('click', () => {
  lang = b.dataset.lang;
  $$('.tb-lang-btn').forEach(x => x.classList.toggle('active', x === b));
  $('#tbKbHint').innerHTML = lang === 'th'
    ? '💡 เปลี่ยนแป้นพิมพ์เป็น <b>ภาษาไทย</b> ก่อนเริ่ม (กดปุ่ม <kbd>~</kbd> หรือ <kbd>Alt</kbd>+<kbd>Shift</kbd>)'
    : '💡 เปลี่ยนแป้นพิมพ์เป็น <b>ภาษาอังกฤษ</b> ก่อนเริ่ม (กดปุ่ม <kbd>~</kbd> หรือ <kbd>Alt</kbd>+<kbd>Shift</kbd>)';
  beep(900, .05);
}));

function showScreen(name) {
  $('#tbStart').hidden = name !== 'start';
  $('#tbArena').hidden = name !== 'arena';
  $('#tbResult').hidden = name !== 'result';
}

function startBattle() {
  stopBattle();
  G = {
    foeIdx: 0, foeHp: 0, meHp: ME_MAX,
    word: '', next: '', timeLeft: 0, timeMax: 0,
    combo: 0, maxCombo: 0, words: 0, chars: 0,
    keys: 0, errs: 0, prevLen: 0,
    activeMs: 0, lastTs: 0, paused: true, over: false, wrongLangWarned: false,
    charge: 0, rage: false, hurtBy: '',
  };
  showScreen('arena');
  updateMe();
  loadFoe(0);
  $('#tbInput').value = '';
  $('#tbInput').focus();
  G.lastTs = performance.now();
  raf = setInterval(loop, 50);
}
function stopBattle() { clearInterval(raf); if (G) G.over = true; }

function loadFoe(i) {
  const f = FOES[i];
  G.foeIdx = i; G.foeHp = f.hp; G.paused = true; G.charge = 0; G.rage = false;
  $('#tbFoe').classList.remove('rage');
  updateCharge();
  const foe = $('#tbFoe');
  foe.classList.remove('dead', 'hit');
  $('#tbFoeIc').textContent = f.ic;
  $('#tbFoeName').textContent = f.name;
  $('#tbFoeHpMax').textContent = f.hp;
  $('#tbWave').textContent = i + 1;
  updateFoe();
  banner(i === FOES.length - 1 ? `⚠️ BOSS FIGHT!<small>${f.name}</small>` : `ENEMY ${i + 1}<small>${f.name} ปรากฏตัว!</small>`);
  G.next = randomWord();
  setTimeout(() => { if (!G.over) { G.paused = false; nextWord(); $('#tbInput').focus(); } }, 1300);
}

function randomWord() {
  const tiers = FOES[G.foeIdx].tiers;
  let w;
  do { w = pick(WORDS[lang][pick(tiers)]); } while (w === G.word || w === G.next);
  return w;
}
function nextWord() {
  G.word = G.next || randomWord();
  G.next = randomWord();
  G.timeMax = G.timeLeft = FOES[G.foeIdx].time + Math.min(3, [...G.word].length * 0.15);
  G.prevLen = 0;
  const w = $('#tbWord');
  w.textContent = G.word; w.classList.remove('pop'); void w.offsetWidth; w.classList.add('pop');
  $('#tbNext').textContent = G.next;
  $('#tbInput').value = '';
  $('#tbInput').classList.remove('err', 'ok');
  $('#tbProg').style.width = '0';
}

/* ---------- ลูปเวลา ---------- */
function loop() {
  if (!G || G.over) return clearInterval(raf);
  const ts = performance.now();
  const dt = Math.min(250, ts - G.lastTs);   // กันกระโดดถ้าแท็บถูกพักไว้
  G.lastTs = ts;
  if (!G.paused) {
    G.activeMs += dt;
    G.timeLeft -= dt / 1000;
    if (G.timeLeft <= 0) { foeAttack(); if (G.over) return; }
    // ศัตรูชาร์จพลังโจมตีเอง (ยิ่งพิมพ์ช้า ยิ่งโดนบ่อย)
    const f = FOES[G.foeIdx];
    G.charge += dt / 1000 / (f.atk * (G.rage ? 0.65 : 1));
    if (G.charge >= 1) { G.charge = 0; foeSpecial(); if (G.over) return; }
    updateCharge();
    const ratio = Math.max(0, G.timeLeft / G.timeMax);
    $('#tbTimer').style.transform = `scaleX(${ratio})`;
    $('.tb-timer').classList.toggle('danger', ratio < .3);
    $('#tbTime').textContent = Math.floor(G.activeMs / 1000);
    $('#tbLiveWpm').textContent = calcWpm();
  }
}
const calcWpm = () => G.activeMs < 2000 ? 0 : Math.round((G.chars / 5) / (G.activeMs / 60000));

/* ---------- การพิมพ์ ---------- */
$('#tbInput').addEventListener('input', e => {
  if (!G || G.paused || G.over) return;
  const val = e.target.value;
  const target = norm(G.word);
  const typed = norm(val);

  // เตือนถ้าแป้นพิมพ์ผิดภาษา
  if (!G.wrongLangWarned && val) {
    const last = val.slice(-1);
    if ((lang === 'th' && /[a-z]/i.test(last)) || (lang === 'en' && /[฀-๿]/.test(last))) {
      G.wrongLangWarned = true;
      toast(lang === 'th' ? '⌨️ แป้นพิมพ์ยังเป็นภาษาอังกฤษอยู่! กดปุ่ม ~ เพื่อเปลี่ยนเป็นภาษาไทย' : '⌨️ แป้นพิมพ์ยังเป็นภาษาไทยอยู่! กดปุ่ม ~ เพื่อเปลี่ยนเป็นภาษาอังกฤษ');
    }
  }

  if (typed === target) { return hitFoe(); }

  const okPrefix = stripMarks(G.word).startsWith(stripMarks(val));
  if (val.length > G.prevLen) {        // นับเฉพาะตอนพิมพ์เพิ่ม (ไม่นับลบ)
    G.keys++;
    if (!okPrefix) { G.errs++; sfx.err(); } else sfx.key();
  }
  G.prevLen = val.length;
  const inp = $('#tbInput');
  inp.classList.toggle('err', !okPrefix);
  inp.classList.toggle('ok', okPrefix && val.length > 0);
  $('#tbProg').style.width = okPrefix ? Math.min(100, stripMarks(val).length / stripMarks(G.word).length * 100) + '%' : '0';
});

// คลิกตรงไหนในสนามก็โฟกัสช่องพิมพ์
$('#tbArena').addEventListener('click', e => { if (e.target.id !== 'tbGiveUp') $('#tbInput').focus(); });

/* ---------- โจมตี ---------- */
function hitFoe() {
  const len = [...G.word].length;
  G.keys++;
  G.words++; G.chars += len + 1;        // +1 แทนการเว้นวรรคระหว่างคำ
  G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo);
  const crit = G.combo > 0 && G.combo % 5 === 0;
  let dmg = Math.round((10 + len * 2) * (1 + Math.min(G.combo, 10) * 0.08));
  if (crit) dmg *= 2;
  G.foeHp = Math.max(0, G.foeHp - dmg);
  if (crit) { G.meHp = Math.min(ME_MAX, G.meHp + 10); updateMe(); }

  $('#tbCombo').textContent = G.combo;
  fire('#tbMe', '#tbFoe', 'fire');
  sfx.shoot();
  floatDmg('#tbFoe', crit ? `CRIT -${dmg}` : `-${dmg}`, crit ? 'var(--yellow)' : 'var(--cyan)', crit);
  if (crit) toast(`🔥 COMBO x${G.combo}! โจมตีคริติคอล + ฟื้นพลัง 10 HP`);
  updateFoe();

  G.charge = Math.max(0, G.charge - 0.2);    // โจมตีโดน = ขัดจังหวะการชาร์จของศัตรู
  updateCharge();
  if (G.foeHp <= 0) return foeDown();
  const f = FOES[G.foeIdx];
  if (!G.rage && G.foeIdx === FOES.length - 1 && G.foeHp <= f.hp / 2) {
    G.rage = true;
    $('#tbFoe').classList.add('rage');
    banner('😡 RAGE MODE!<small>บอสโกรธแล้ว! โจมตีเร็วขึ้น</small>');
    sfx.hurt();
  }
  nextWord();
}

function foeAttack() {
  const f = FOES[G.foeIdx];
  G.combo = 0; $('#tbCombo').textContent = 0;
  G.meHp = Math.max(0, G.meHp - f.dmg);
  G.hurtBy = f.name;
  fire('#tbFoe', '#tbMe', 'foe-fire');
  sfx.hurt();
  floatDmg('#tbMe', `-${f.dmg}`, 'var(--red)');
  const arena = $('#tbArena');
  arena.classList.remove('shake', 'flash'); void arena.offsetWidth; arena.classList.add('shake', 'flash');
  updateMe();
  if (G.meHp <= 0) return endBattle(false);
  nextWord();
}

/* ศัตรูใช้ท่าพิเศษเมื่อชาร์จเต็ม — ดาเมจน้อยกว่า แต่ไม่ล้างคำที่กำลังพิมพ์ */
const FOE_MOVES = ['⚡ ช็อตไฟฟ้า', '🔥 ปล่อยไวรัส', '💣 ระเบิดโค้ด', '🌀 สแปมป๊อปอัป', '☠️ แฮกระบบ'];
function foeSpecial() {
  const f = FOES[G.foeIdx];
  const dmg = f.atkDmg + (G.rage ? 4 : 0);
  G.meHp = Math.max(0, G.meHp - dmg);
  G.hurtBy = f.name;
  fire('#tbFoe', '#tbMe', 'foe-fire');
  sfx.hurt();
  floatDmg('#tbMe', `-${dmg}`, 'var(--red)');
  floatDmg('#tbFoe', FOE_MOVES[G.foeIdx], 'var(--yellow)', false, 'move');
  const arena = $('#tbArena');
  arena.classList.remove('shake', 'flash'); void arena.offsetWidth; arena.classList.add('shake', 'flash');
  updateMe();
  if (G.meHp <= 0) endBattle(false);
}
function updateCharge() {
  const el = $('#tbCharge');
  if (!el) return;
  el.style.width = Math.min(100, G.charge * 100) + '%';
  $('#tbFoe .charge').classList.toggle('warn', G.charge > .75);
}

function foeDown() {
  G.paused = true;
  $('#tbFoe').classList.add('dead');
  sfx.kill();
  if (G.foeIdx === FOES.length - 1) return setTimeout(() => endBattle(true), 900);
  setTimeout(() => { if (!G.over) loadFoe(G.foeIdx + 1); }, 900);
}

/* ---------- เอฟเฟกต์ ---------- */
function fire(fromSel, toSel, cls) {
  const from = $(fromSel), to = $(toSel), laser = $('#tbLaser');
  from.classList.remove('attack'); void from.offsetWidth; from.classList.add('attack');
  laser.className = 'tb-laser'; void laser.offsetWidth; laser.classList.add(cls);
  setTimeout(() => { to.classList.remove('hit'); void to.offsetWidth; to.classList.add('hit'); }, 150);
}
function floatDmg(sel, txt, color, crit, cls = '') {
  const host = $(sel), d = document.createElement('div');
  d.className = 'dmg' + (crit ? ' crit' : '') + (cls ? ' ' + cls : '');
  d.textContent = txt; d.style.color = color;
  d.style.left = (30 + Math.random() * 30) + '%';
  host.appendChild(d); setTimeout(() => d.remove(), 900);
}
function banner(html) {
  const b = $('#tbBanner');
  b.innerHTML = html; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
}
function updateMe() {
  $('#tbMeHp').style.width = (G.meHp / ME_MAX * 100) + '%';
  $('#tbMeHpNum').textContent = G.meHp;
  $('#tbMe .hp').classList.toggle('low', G.meHp <= 30);
}
function updateFoe() {
  const max = FOES[G.foeIdx].hp;
  $('#tbFoeHp').style.width = (G.foeHp / max * 100) + '%';
  $('#tbFoeHpNum').textContent = G.foeHp;
}

/* ---------- จบเกม + สรุป WPM ---------- */
function endBattle(win) {
  if (G.over) return;
  G.over = true; G.paused = true;
  clearInterval(raf);
  const wpm = calcWpm();
  const acc = G.keys ? Math.round((G.keys - G.errs) / G.keys * 100) : 0;
  const foes = win ? FOES.length : G.foeIdx;
  const secs = Math.round(G.activeMs / 1000);
  const gained = wpm * 2 + foes * 30 + (win ? 100 : 0);

  const rank = wpm >= 35 ? '🔥 เทพคีย์บอร์ด! นิ้วไวระดับโปรแกรมเมอร์' :
               wpm >= 20 ? '⚡ นิ้วสายฟ้า! พิมพ์ไวมาก' :
               wpm >= 10 ? '⌨️ นักพิมพ์ฝึกหัด กำลังมาแรง' :
                           '🐣 มือใหม่หัดพิมพ์ ฝึกอีกนิดเดี๋ยวก็เก่ง!';
  $('#tbResult').classList.toggle('lose', !win);
  $('#tbResTitle').textContent = win ? 'VICTORY!' : 'GAME OVER';
  $('#tbResSub').textContent = win
    ? 'ปราบไวรัสได้ครบทุกตัว! น้องปกป้องระบบได้สำเร็จ 🛡️'
    : G.meHp > 0 ? 'ยอมแพ้ก่อน... ไว้มาสู้ใหม่นะ 💪' : `โดน ${FOES[G.foeIdx].name} โจมตีจนพลังหมด... ลองใหม่อีกครั้งนะ 💪`;
  $('#tbResWpm').textContent = wpm;
  $('#tbResRank').textContent = rank;
  $('#tbResAcc').textContent = acc + '%';
  $('#tbResWords').textContent = G.words;
  $('#tbResCombo').textContent = G.maxCombo;
  $('#tbResFoes').textContent = `${foes}/${FOES.length}`;
  $('#tbResTime').textContent = secs + 's';
  $('#tbResXp').textContent = '+' + gained;

  setTimeout(() => {
    showScreen('result');
    win ? sfx.win() : sfx.lose();
    addXP(gained);
  }, win ? 300 : 700);
}

$('#tbGo').addEventListener('click', startBattle);
$('#tbAgain').addEventListener('click', startBattle);
$('#tbGiveUp').addEventListener('click', () => { if (G && !G.over) endBattle(false); });
