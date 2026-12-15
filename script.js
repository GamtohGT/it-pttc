/* =========================================================
   IT PATHUM TECH — script หลัก
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const shuffle = arr => arr.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);

/* ---------- เสียงเอฟเฟกต์ (สร้างด้วย WebAudio ไม่ต้องมีไฟล์) ---------- */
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
  } catch (e) { /* ไม่มีเสียงก็ไม่เป็นไร */ }
}
const sfx = {
  ok:   () => { beep(880, .08); setTimeout(() => beep(1320, .12), 80); },
  bad:  () => beep(160, .25, 'sawtooth', .06),
  tick: () => beep(1200, .03, 'square', .025),
  win:  () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .15, 'triangle', .07), i * 110)),
};

/* ---------- Boot screen ---------- */
(function boot() {
  const lines = [
    '> BOOTING IT_PATHUM_OS v2.0 ...',
    '> LOADING MODULES: [PROGRAMMING] [NETWORK] [WEB] [DATABASE]',
    '> CONNECTING TO วิทยาลัยเทคนิคปทุมธานี ... OK',
    '> CHECKING STUDENT POTENTIAL ... ∞',
    '> ACCESS GRANTED. WELCOME, FUTURE DEVELOPER!',
  ];
  const el = $('#bootText'), fill = $('#bootFill');
  let i = 0;
  const next = () => {
    if (i < lines.length) {
      el.textContent += lines[i] + '\n';
      fill.style.width = ((i + 1) / lines.length * 100) + '%';
      i++;
      setTimeout(next, 260);
    } else {
      setTimeout(() => $('#boot').classList.add('done'), 350);
    }
  };
  next();
  $('#boot').addEventListener('click', () => $('#boot').classList.add('done'));
})();

/* ---------- Navbar ---------- */
window.addEventListener('scroll', () => $('.nav').classList.toggle('scrolled', scrollY > 40));
$('#burger').addEventListener('click', () => {
  $('#burger').classList.toggle('open');
  $('#menu').classList.toggle('open');
});
$$('#menu a').forEach(a => a.addEventListener('click', () => {
  $('#burger').classList.remove('open');
  $('#menu').classList.remove('open');
}));

/* ---------- Hero: เครือข่ายจุดเชื่อมโยง (Network particles) ---------- */
(function network() {
  const cv = $('#net'), ctx = cv.getContext('2d');
  let W, H, pts = [], mouse = { x: -999, y: -999 };
  function size() {
    W = cv.width = cv.offsetWidth * devicePixelRatio;
    H = cv.height = cv.offsetHeight * devicePixelRatio;
    const n = Math.min(110, Math.floor(cv.offsetWidth * cv.offsetHeight / 12000));
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .6 * devicePixelRatio, vy: (Math.random() - .5) * .6 * devicePixelRatio,
      c: Math.random() < .25 ? '255,43,214' : '0,240,255',
    }));
  }
  size(); addEventListener('resize', size);
  cv.parentElement.addEventListener('mousemove', e => {
    const r = cv.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * devicePixelRatio; mouse.y = (e.clientY - r.top) * devicePixelRatio;
  });
  cv.parentElement.addEventListener('mouseleave', () => mouse.x = mouse.y = -999);
  const LINK = 130 * devicePixelRatio;
  (function loop() {
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (dm < LINK * 1.4) { p.x += (p.x - mouse.x) / dm * 1.2; p.y += (p.y - mouse.y) / dm * 1.2; }
      ctx.fillStyle = `rgba(${p.c},.9)`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2 * devicePixelRatio, 0, 7); ctx.fill();
    }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < LINK) {
        ctx.strokeStyle = `rgba(0,240,255,${(1 - d / LINK) * .35})`;
        ctx.lineWidth = devicePixelRatio * .8;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    requestAnimationFrame(loop);
  })();
})();

/* ---------- Hero: ข้อความพิมพ์เอง ---------- */
(function typing() {
  const words = [
    'อยากเขียนเกมเป็น?',
    'อยากสร้างเว็บไซต์เอง?',
    'อยากเป็น Programmer?',
    'อยากดูแลระบบเน็ตเวิร์ก?',
    'มาเรียน IT กับเรา!',
  ];
  const el = $('#typed');
  let w = 0, c = 0, del = false;
  (function step() {
    const word = words[w];
    el.textContent = word.slice(0, c);
    if (!del && c < word.length) c++;
    else if (!del) { del = true; return setTimeout(step, 1600); }
    else if (c > 0) c--;
    else { del = false; w = (w + 1) % words.length; }
    setTimeout(step, del ? 35 : 85);
  })();
})();

/* ---------- Scroll reveal + ตัวนับ + terminal ---------- */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.classList.add('in');
    $$('.count', el).forEach(countUp);
    if (el.classList.contains('terminal')) runTerminal();
    io.unobserve(el);
  });
}, { threshold: .15 });
$$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });

function countUp(el) {
  const to = +el.dataset.to, suf = el.dataset.suffix || '';
  let n = 0; const st = Math.max(1, Math.ceil(to / 40));
  const t = setInterval(() => { n = Math.min(to, n + st); el.textContent = n + suf; if (n >= to) clearInterval(t); }, 30);
}

let termDone = false;
function runTerminal() {
  if (termDone) return; termDone = true;
  const lines = [
    ['c', '$ whoami'],
    ['w', 'แผนกวิชาเทคโนโลยีสารสนเทศ (IT)'],
    ['c', '$ cat mission.txt'],
    ['w', 'สร้างคนไอทีที่ "คิดเป็น ทำเป็น" พร้อมทำงานจริง'],
    ['c', '$ ls ./programs'],
    ['', 'ปวช_IT/    ปวส_IT/ ', 'm', '← NEW!'],
    ['c', '$ ./check_requirement.sh'],
    ['', '[✓] ชอบคอมพิวเตอร์'],
    ['', '[✓] อยากลองสิ่งใหม่'],
    ['', '[✓] ไม่จำเป็นต้องเก่งมาก่อน มาเริ่มจากศูนย์ได้!'],
    ['c', '$ _'],
  ];
  const body = $('#termBody');
  let i = 0;
  (function add() {
    if (i >= lines.length) return;
    const l = lines[i++];
    let html = '';
    for (let k = 0; k < l.length; k += 2) html += `<span class="${l[k]}">${l[k + 1]}</span>`;
    body.innerHTML += html + '\n';
    setTimeout(add, 320);
  })();
}

/* =========================================================
   ระบบ XP สะสม (เก็บในเครื่อง)
   ========================================================= */
const RANKS = [
  { min: 0, name: 'ROOKIE' },
  { min: 150, name: 'CODER' },
  { min: 400, name: 'HACKER' },
  { min: 800, name: 'IT MASTER' },
];
let xp = 0;
try { xp = +localStorage.getItem('itpt_xp') || 0; } catch (e) {}

function rankOf(v) { return RANKS.filter(r => v >= r.min).pop(); }
function renderXP() {
  const r = rankOf(xp), idx = RANKS.indexOf(r), nx = RANKS[idx + 1];
  $('#hudRank').textContent = r.name;
  $('#hudXp').textContent = xp;
  $('#hudFill').style.width = nx ? ((xp - r.min) / (nx.min - r.min) * 100) + '%' : '100%';
  $$('.rank').forEach(el => el.classList.toggle('got', xp >= +el.dataset.min));
}
function addXP(n) {
  if (n <= 0) return;
  const before = rankOf(xp);
  xp += n;
  try { localStorage.setItem('itpt_xp', xp); } catch (e) {}
  renderXP();
  $('#hud').classList.remove('pop'); void $('#hud').offsetWidth; $('#hud').classList.add('pop');
  const after = rankOf(xp);
  if (after !== before) { toast(`🎉 LEVEL UP! น้องเป็น ${after.name} แล้ว!`); sfx.win(); }
}
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
}
renderXP();
// ปุ่มรีเซ็ตคะแนน (สำหรับบูธแนะแนว ให้เด็กคนต่อไปเริ่มใหม่) — กด 2 ครั้งเพื่อยืนยัน กันกดพลาด
$$('.xp-reset').forEach(btn => {
  const label = btn.textContent;
  let armT;
  btn.addEventListener('click', () => {
    if (!btn.classList.contains('armed')) {
      btn.classList.add('armed');
      btn.textContent = btn.classList.contains('hud-reset') ? 'ยืนยัน?' : '⚠️ กดอีกครั้งเพื่อยืนยันการรีเซ็ต';
      sfx.tick();
      armT = setTimeout(() => { btn.classList.remove('armed'); btn.textContent = label; }, 3000);
      return;
    }
    clearTimeout(armT);
    btn.classList.remove('armed'); btn.textContent = label;
    resetAll();
  });
});
function resetAll() {
  Object.values(stoppers).forEach(fn => fn());
  xp = 0; try { localStorage.setItem('itpt_xp', 0); } catch (e) {}
  renderXP();
  if (typeof newPlayerReset === 'function') newPlayerReset();
  toast('🔄 รีเซ็ตแล้ว! พร้อมสำหรับผู้เล่นคนใหม่');
  sfx.ok();
}

/* ---------- แท็บเกม ---------- */
const stoppers = {};
$$('.gtab').forEach(b => b.addEventListener('click', () => {
  Object.values(stoppers).forEach(fn => fn());
  $$('.gtab').forEach(x => x.classList.toggle('active', x === b));
  $$('.game').forEach(g => g.classList.toggle('active', g.id === 'g-' + b.dataset.game));
  sfx.tick();
}));

/* =========================================================
   GAME 1: จับคู่การ์ด (Memory Match) — ไม่ต้องมีความรู้ไอทีก็เล่นได้
   ========================================================= */
const MM_ITEMS = [
  ['💻', 'คอมพิวเตอร์'], ['📱', 'มือถือ'], ['🎮', 'เกม'], ['🖱️', 'เมาส์'],
  ['🎧', 'หูฟัง'], ['📷', 'กล้อง'], ['🤖', 'หุ่นยนต์'], ['🌐', 'อินเทอร์เน็ต'],
];
let mmFirst, mmLock, mmMoves, mmPairs, mmSec, mmTimer;

function memoStart() {
  clearInterval(mmTimer);
  mmFirst = null; mmLock = false; mmMoves = 0; mmPairs = 0; mmSec = 0;
  $('#mmMoves').textContent = 0; $('#mmPairs').textContent = 0; $('#mmTime').textContent = 0;
  $('#mmStart').textContent = 'เริ่มใหม่';
  const deck = shuffle([...MM_ITEMS, ...MM_ITEMS]);
  $('#mmBoard').innerHTML = deck.map(([ic, name]) =>
    `<button class="mm-card" data-k="${name}">
       <div class="face front">?</div>
       <div class="face back"><i>${ic}</i><span>${name}</span></div>
     </button>`).join('');
  $$('#mmBoard .mm-card').forEach(c => c.addEventListener('click', () => memoFlip(c)));
  mmTimer = setInterval(() => $('#mmTime').textContent = ++mmSec, 1000);
}
function memoFlip(c) {
  if (mmLock || c === mmFirst || c.classList.contains('done')) return;
  c.classList.add('open'); sfx.tick();
  if (!mmFirst) { mmFirst = c; return; }
  $('#mmMoves').textContent = ++mmMoves;
  const a = mmFirst; mmFirst = null;
  if (a.dataset.k === c.dataset.k) {
    setTimeout(() => { a.classList.add('done'); c.classList.add('done'); sfx.ok(); }, 300);
    $('#mmPairs').textContent = ++mmPairs;
    if (mmPairs === MM_ITEMS.length) setTimeout(memoEnd, 800);
  } else {
    mmLock = true;
    setTimeout(() => { a.classList.remove('open'); c.classList.remove('open'); mmLock = false; }, 800);
  }
}
function memoEnd() {
  clearInterval(mmTimer);
  const pts = Math.max(50, 220 - (mmMoves - 8) * 6 - mmSec);
  const msg = mmMoves <= 12 ? 'ความจำระดับซูเปอร์คอมพิวเตอร์! 🧠⚡' : mmMoves <= 18 ? 'เก่งมาก! ความจำดีแบบนี้เขียนโปรแกรมสบาย 💻' : 'ทำสำเร็จแล้ว! ลองอีกรอบให้ไวขึ้นดูสิ 😎';
  $('#mmBoard').innerHTML = `<div class="result"><div class="big">${pts}</div><p>${mmMoves} ครั้ง · ${mmSec} วินาที (+${pts} XP)</p><p>${msg}</p></div>`;
  $('#mmStart').textContent = 'PLAY AGAIN';
  addXP(pts); sfx.win();
}
$('#mmStart').addEventListener('click', memoStart);
stoppers.memo = () => clearInterval(mmTimer);

/* =========================================================
   GAME 2: หุ่นยนต์หาแบต (เขียนโปรแกรมด้วยลูกศร)
   R = หุ่นยนต์, B = แบตเตอรี่, # = กำแพง
   ========================================================= */
const RB_LEVELS = [
  ['.....', '.....', 'R...B', '.....', '.....'],
  ['R....', '.###.', '.....', '...#.', '..#.B'],
  ['R.#..', '..#..', '..#.B', '..#..', '.....'],
  ['..#.B', 'R.#..', '..#.#', '....#', '##...'],
];
const RB_DIR = { U: [-1, 0, '⬆'], D: [1, 0, '⬇'], L: [0, -1, '⬅'], R: [0, 1, '➡'] };
let rbLv = 0, rbQ = [], rbBusy = false, rbStop = false, rbMap, rbStart;

function rbLoad() {
  rbMap = RB_LEVELS[rbLv];
  rbMap.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === 'R') rbStart = [r, c]; }));
  $('#rbLevel').textContent = rbLv + 1;
  rbDraw(rbStart);
}
function rbDraw(pos, trail = []) {
  const n = rbMap.length;
  $('#rbGrid').style.gridTemplateColumns = `repeat(${n}, 1fr)`;
  let html = '';
  rbMap.forEach((row, r) => [...row].forEach((ch, c) => {
    const isBot = pos[0] === r && pos[1] === c;
    const cls = ch === '#' ? 'wall' : trail.some(t => t[0] === r && t[1] === c) ? 'trail' : '';
    html += `<div class="rb-cell ${cls}" data-rc="${r}-${c}">${isBot ? '🤖' : ch === 'B' ? '🔋' : ''}</div>`;
  }));
  $('#rbGrid').innerHTML = html;
}
function rbRenderQ(now = -1) {
  $('#rbCount').textContent = rbQ.length;
  $('#rbQueue').innerHTML = rbQ.length
    ? rbQ.map((d, i) => `<span class="q ${i === now ? 'now' : ''}">${RB_DIR[d][2]}</span>`).join('')
    : '<span class="rb-empty">ยังไม่มีคำสั่ง...</span>';
}
$$('.rb-btn').forEach(b => b.addEventListener('click', () => {
  if (rbBusy || rbQ.length >= 20) return;
  rbQ.push(b.dataset.d); rbRenderQ(); beep(700, .04);
}));
$('#rbUndo').addEventListener('click', () => { if (!rbBusy) { rbQ.pop(); rbRenderQ(); } });
$('#rbClear').addEventListener('click', () => { if (!rbBusy) { rbQ = []; rbRenderQ(); rbDraw(rbStart); } });
$('#rbRun').addEventListener('click', async () => {
  if (rbBusy) return;
  if (!rbQ.length) return toast('กดลูกศรเพื่อใส่คำสั่งก่อนนะ!');
  rbBusy = true; rbStop = false;
  let pos = [...rbStart]; const trail = [[...pos]];
  rbDraw(pos);
  for (let i = 0; i < rbQ.length; i++) {
    await new Promise(r => setTimeout(r, 380));
    if (rbStop) { rbBusy = false; return; }
    rbRenderQ(i);
    const [dr, dc] = RB_DIR[rbQ[i]];
    const nr = pos[0] + dr, nc = pos[1] + dc;
    const cell = rbMap[nr] && rbMap[nr][nc];
    if (!cell || cell === '#') {
      sfx.bad(); toast('💥 โอ๊ะ! ชนกำแพง ลองแก้คำสั่งใหม่นะ');
      const el = $(`[data-rc="${pos[0]}-${pos[1]}"]`); el && el.classList.add('boom');
      setTimeout(() => { rbDraw(rbStart); rbRenderQ(); }, 900);
      rbBusy = false; return;
    }
    pos = [nr, nc]; trail.push([...pos]);
    rbDraw(pos, trail); beep(500 + i * 40, .05, 'triangle');
    if (cell === 'B') return rbWin();
  }
  sfx.bad(); toast('ยังไม่ถึงแบตเตอรี่เลย เพิ่มคำสั่งอีกหน่อย!');
  setTimeout(() => { rbDraw(rbStart); rbRenderQ(); }, 900);
  rbBusy = false;
});
function rbWin() {
  sfx.win(); addXP(40);
  const last = rbLv === RB_LEVELS.length - 1;
  toast(last ? '🏆 ผ่านครบทุกด่าน! น้องเขียนโปรแกรมเป็นแล้ว! +40 XP' : `⚡ ชาร์จแบตสำเร็จ! +40 XP ไปด่าน ${rbLv + 2} กัน`);
  setTimeout(() => {
    rbLv = last ? 0 : rbLv + 1;
    rbQ = []; rbRenderQ(); rbLoad(); rbBusy = false;
  }, 1500);
}
stoppers.robot = () => { rbStop = true; };
rbLoad();

/* =========================================================
   GAME 3: BUG HUNTER
   ========================================================= */
const CODE_BG = `function main() {\n  let student = new Student("น้องใหม่");\n  student.learn("HTML", "CSS", "JS");\n  if (student.love(IT)) {\n    return "FUTURE_DEVELOPER";\n  }\n  for (let i = 0; i < dreams.length; i++) {\n    build(dreams[i]);\n  }\n  network.connect("PATHUM_TECH");\n  database.save(student.skills);\n}\n`;
$('#bugBoard').textContent = CODE_BG.repeat(3);
let bugScore, bugTime, bugTimer, bugSpawn, bugOn = false;

function bugStart() {
  bugScore = 0; bugTime = 20; bugOn = true;
  $('#bugScore').textContent = 0; $('#bugTime').textContent = 20;
  $('#bugStart').style.display = 'none';
  $$('#bugBoard .bug, #bugBoard .result').forEach(e => e.remove());
  bugTimer = setInterval(() => {
    bugTime--; $('#bugTime').textContent = bugTime;
    if (bugTime <= 0) bugEnd();
  }, 1000);
  (function spawnLoop() {
    if (!bugOn) return;
    spawnBug();
    bugSpawn = setTimeout(spawnLoop, Math.max(350, 850 - (20 - bugTime) * 25));
  })();
}
function spawnBug() {
  const board = $('#bugBoard');
  const good = Math.random() < .2;
  const b = document.createElement('button');
  b.className = 'bug' + (good ? ' good' : '');
  b.textContent = good ? '✅' : ['🐞', '🐛', '🪲', '👾'][rand(0, 3)];
  b.style.left = rand(4, board.clientWidth - 50) + 'px';
  b.style.top = rand(4, board.clientHeight - 50) + 'px';
  b.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (b.classList.contains('hit') || !bugOn) return;
    b.classList.add('hit');
    const pts = good ? -15 : 10;
    bugScore = Math.max(0, bugScore + pts);
    $('#bugScore').textContent = bugScore;
    floatText(board, b.offsetLeft, b.offsetTop, (pts > 0 ? '+' : '') + pts, pts > 0 ? 'var(--lime)' : 'var(--red)');
    pts > 0 ? beep(rand(700, 1100), .06) : sfx.bad();
    setTimeout(() => b.remove(), 350);
  });
  board.appendChild(b);
  setTimeout(() => b.isConnected && !b.classList.contains('hit') && b.remove(), good ? 1600 : 1300);
}
function floatText(parent, x, y, txt, color) {
  const f = document.createElement('div');
  f.className = 'float-txt'; f.textContent = txt;
  f.style.cssText = `left:${x}px;top:${y}px;color:${color}`;
  parent.appendChild(f); setTimeout(() => f.remove(), 800);
}
function bugEnd() {
  bugOn = false; clearInterval(bugTimer); clearTimeout(bugSpawn);
  $$('#bugBoard .bug').forEach(e => e.remove());
  const r = document.createElement('div');
  r.className = 'result';
  r.style.cssText = 'position:absolute;inset:0;display:grid;place-content:center;background:rgba(5,6,15,.85);color:var(--text)';
  const msg = bugScore >= 200 ? 'นักล่าบั๊กระดับตำนาน! 🏆' : bugScore >= 100 ? 'มือไวมาก! เหมาะเป็น Tester 🔍' : 'ฝึกอีกนิด เดี๋ยวก็โปร! 😎';
  r.innerHTML = `<div class="big">${bugScore}</div><p>จับบั๊กได้ (+${bugScore} XP)</p><p>${msg}</p>`;
  $('#bugBoard').appendChild(r);
  $('#bugStart').textContent = 'PLAY AGAIN'; $('#bugStart').style.display = '';
  addXP(bugScore); sfx.win();
}
$('#bugStart').addEventListener('click', bugStart);
stoppers.bug = () => { if (bugOn) bugEnd(); };

/* =========================================================
   GAME 4: สายไหนใช่เรา (Personality match)
   ========================================================= */
const TYPES = {
  dev:  { ic: '👨‍💻', name: 'PROGRAMMER / DEVELOPER', d: 'ชอบคิด ชอบแก้ปัญหา เหมาะกับการเขียนโปรแกรม สร้างแอป สร้างเกม' },
  web:  { ic: '🎨', name: 'WEB & GRAPHIC CREATOR', d: 'มีความคิดสร้างสรรค์ ชอบความสวยงาม เหมาะกับงานออกแบบเว็บ กราฟิก มัลติมีเดีย' },
  net:  { ic: '🌐', name: 'NETWORK & SYSTEM ADMIN', d: 'ชอบลงมือจับอุปกรณ์จริง เหมาะกับงานเครือข่าย ฮาร์ดแวร์ ดูแลระบบ' },
  sec:  { ic: '🛡️', name: 'CYBER SECURITY', d: 'ช่างสังเกต รอบคอบ ชอบความท้าทาย เหมาะกับสายความปลอดภัยไซเบอร์' },
};
const MQ = [
  { q: 'วันหยุดน้องชอบทำอะไรมากที่สุด?', a: [['เล่นเกมแนววางแผน', 'dev'], ['วาดรูป / แต่งรูป / ตัดต่อคลิป', 'web'], ['แกะของเล่น ซ่อมของ', 'net'], ['ดูหนังสืบสวน', 'sec']] },
  { q: 'ถ้าเน็ตที่บ้านหลุด น้องจะ...', a: [['หาสาเหตุทีละขั้นอย่างมีระบบ', 'dev'], ['ไปทำอย่างอื่นที่สร้างสรรค์รอ', 'web'], ['ไปรีสตาร์ทเราเตอร์ เช็คสายเอง', 'net'], ['สงสัยว่ามีใครแอบใช้ Wi-Fi!', 'sec']] },
  { q: 'วิชาไหนที่น้องชอบที่สุด?', a: [['คณิตศาสตร์', 'dev'], ['ศิลปะ', 'web'], ['การงานอาชีพ / ช่าง', 'net'], ['วิทยาศาสตร์', 'sec']] },
  { q: 'ถ้าได้ทำโปรเจกต์ น้องอยากทำ...', a: [['เกมมือถือของตัวเอง', 'dev'], ['เว็บไซต์ร้านค้าสวย ๆ', 'web'], ['บ้านอัจฉริยะ IoT', 'net'], ['ระบบกันแฮกเกอร์', 'sec']] },
  { q: 'เพื่อนมักจะบอกว่าน้องเป็นคน...', a: [['ขี้สงสัย ชอบลองผิดลองถูก', 'dev'], ['มีไอเดียแปลกใหม่', 'web'], ['ช่วยเหลือคนอื่นเก่ง', 'net'], ['รอบคอบ ช่างสังเกต', 'sec']] },
];
let mi, mScore, mGiven = false;
function matchStart() {
  mi = 0; mScore = { dev: 0, web: 0, net: 0, sec: 0 };
  $('#mStart').style.display = 'none';
  matchShow();
}
function matchShow() {
  const it = MQ[mi];
  $('#mStep').textContent = mi + 1;
  $('#mText').textContent = it.q;
  $('#mOpts').innerHTML = shuffle(it.a).map((o, k) => `<button class="opt" data-t="${o[1]}" data-k="${'ABCD'[k]}">${o[0]}</button>`).join('');
  $$('#mOpts .opt').forEach(b => b.addEventListener('click', () => {
    mScore[b.dataset.t]++; sfx.tick();
    mi++; mi < MQ.length ? matchShow() : matchEnd();
  }));
}
function matchEnd() {
  $('#mOpts').innerHTML = '';
  $('#mText').innerHTML = '<span class="mono" style="color:var(--lime)">ANALYZING... ▓▓▓▓▓▓▓░░░</span>';
  setTimeout(() => {
    const best = Object.keys(mScore).sort((a, b) => mScore[b] - mScore[a])[0];
    const t = TYPES[best];
    $('#mText').innerHTML = `<div class="match-res"><div class="ic">${t.ic}</div><p>น้องเหมาะกับสาย</p><h3>${t.name}</h3><p>${t.d}</p><p style="color:var(--mag)">ทุกสายนี้ เรียนได้ที่แผนก IT วิทยาลัยเทคนิคปทุมธานี!</p></div>`;
    $('#mStart').textContent = 'SCAN AGAIN'; $('#mStart').style.display = '';
    sfx.win();
    if (!mGiven) { mGiven = true; addXP(50); toast('+50 XP สำหรับการค้นหาตัวเอง!'); }
  }, 1300);
}
$('#mStart').addEventListener('click', matchStart);

/* =========================================================
   CAREER PATH — ชี้เมาส์/แตะ เพื่อดูรายละเอียดอาชีพ
   ========================================================= */
const CAREERS = {
  'Programmer':           ['👨‍💻', 'นักเขียนโปรแกรม', 'เขียนโค้ดสร้างโปรแกรม แอปพลิเคชัน และระบบต่าง ๆ ตามที่ผู้ใช้ต้องการ', ['Python', 'Java', 'ตรรกะ']],
  'Web Developer':        ['🌐', 'นักพัฒนาเว็บไซต์', 'ออกแบบและสร้างเว็บไซต์ ตั้งแต่หน้าตาที่ผู้ใช้เห็นไปจนถึงระบบหลังบ้าน', ['HTML/CSS', 'JavaScript', 'Database']],
  'Network Admin':        ['🔌', 'ผู้ดูแลระบบเครือข่าย', 'ติดตั้ง ตั้งค่า และดูแลระบบเน็ตเวิร์กขององค์กร ให้อินเทอร์เน็ตใช้งานได้ลื่นไหลและปลอดภัย', ['Router/Switch', 'LAN/Wi-Fi', 'แก้ปัญหา']],
  'IT Support':           ['🛠️', 'เจ้าหน้าที่สนับสนุนด้านไอที', 'ช่วยเหลือผู้ใช้เมื่อคอมพิวเตอร์ โปรแกรม หรือปริ้นเตอร์มีปัญหา เป็นด่านหน้าของทุกองค์กร', ['Hardware', 'Windows', 'การสื่อสาร']],
  'Graphic Designer':     ['🎨', 'นักออกแบบกราฟิก', 'ออกแบบโลโก้ โปสเตอร์ สื่อโฆษณา และภาพสำหรับโซเชียลมีเดีย', ['Photoshop', 'Illustrator', 'ความคิดสร้างสรรค์']],
  'Game Developer':       ['🎮', 'นักพัฒนาเกม', 'สร้างเกมบนมือถือ คอมพิวเตอร์ หรือคอนโซล ทั้งเขียนโค้ด ออกแบบด่าน และระบบเกม', ['Unity', 'C#', 'Game Design']],
  'Database Admin':       ['🗄️', 'ผู้ดูแลฐานข้อมูล', 'ออกแบบ จัดเก็บ และดูแลข้อมูลสำคัญขององค์กรให้ถูกต้อง ค้นหาได้เร็ว และไม่สูญหาย', ['SQL', 'MySQL', 'สำรองข้อมูล']],
  'Content Creator':      ['🎬', 'ผู้สร้างคอนเทนต์', 'ผลิตวิดีโอ ภาพ และบทความลงโซเชียลมีเดีย สร้างรายได้จากผู้ติดตามและสปอนเซอร์', ['ตัดต่อวิดีโอ', 'กราฟิก', 'การเล่าเรื่อง']],
  'YouTuber สายเทค':      ['📺', 'ยูทูบเบอร์สายเทคโนโลยี', 'รีวิวแกดเจ็ต สอนใช้โปรแกรม หรือแชร์ความรู้ไอทีผ่านช่อง YouTube และ TikTok', ['ความรู้ไอที', 'ตัดต่อ', 'พูดนำเสนอ']],
  'Cyber Security':       ['🛡️', 'ผู้เชี่ยวชาญความปลอดภัยไซเบอร์', 'ปกป้องระบบและข้อมูลจากแฮกเกอร์ ตรวจหาช่องโหว่ก่อนที่คนร้ายจะเจอ', ['Network', 'Linux', 'ช่างสังเกต']],
  'ช่างคอมพิวเตอร์':       ['🖥️', 'ช่างเทคนิคคอมพิวเตอร์', 'ประกอบ ซ่อม อัปเกรด และบำรุงรักษาคอมพิวเตอร์และอุปกรณ์ต่อพ่วง เปิดร้านของตัวเองได้', ['Hardware', 'ติดตั้ง OS', 'แก้ปัญหา']],
  'เจ้าของธุรกิจออนไลน์': ['🛒', 'ผู้ประกอบการออนไลน์', 'เปิดร้านค้าออนไลน์ ทำเว็บ ทำการตลาดดิจิทัล และใช้เทคโนโลยีช่วยขายของ', ['เว็บไซต์', 'Digital Marketing', 'กราฟิก']],
};
(function careerTips() {
  const tip = $('#careerTip');
  let cur = null;
  function show(el) {
    const d = CAREERS[el.textContent.trim()];
    if (!d) return;
    cur = el;
    tip.innerHTML = `<div class="ct-head"><span class="ct-ic">${d[0]}</span><div><b>${el.textContent}</b><small>${d[1]}</small></div></div>
      <p>${d[2]}</p><div class="ct-tags">${d[3].map(t => `<span>${t}</span>`).join('')}</div>
      <div class="ct-foot">เรียนได้ที่แผนก IT ✓</div>`;
    tip.classList.add('show');
    const r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = r.left + r.width / 2 - tw / 2;
    x = Math.max(12, Math.min(x, innerWidth - tw - 12));
    let y = r.top - th - 14;
    tip.classList.toggle('below', y < 70);
    if (y < 70) y = r.bottom + 14;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
    tip.style.setProperty('--ax', (r.left + r.width / 2 - x) + 'px');
    beep(1000, .03, 'sine', .03);
  }
  function hide() { cur = null; tip.classList.remove('show'); }
  $$('.career-cloud span').forEach(el => {
    el.tabIndex = 0;
    el.addEventListener('mouseenter', () => show(el));
    el.addEventListener('mouseleave', hide);
    el.addEventListener('focus', () => show(el));
    el.addEventListener('blur', hide);
    el.addEventListener('click', e => { e.stopPropagation(); cur === el ? hide() : show(el); });
  });
  document.addEventListener('click', hide);
  addEventListener('scroll', hide, { passive: true });
})();

/* ---------- รีเซ็ตทุกเกมกลับสู่สถานะเริ่มต้น (เรียกจาก resetAll) ---------- */
function newPlayerReset() {
  // จับคู่การ์ด
  clearInterval(mmTimer);
  $('#mmMoves').textContent = 0; $('#mmPairs').textContent = 0; $('#mmTime').textContent = 0;
  $('#mmBoard').innerHTML = '<div class="result"><div class="big">16</div><p>การ์ดรอน้องอยู่ กด START เลย!</p></div>';
  $('#mmStart').textContent = 'START';
  // หุ่นยนต์
  rbLv = 0; rbQ = []; rbBusy = false; rbRenderQ(); rbLoad();
  // Bug Hunter
  $$('#bugBoard .bug, #bugBoard .result, #bugBoard .float-txt').forEach(e => e.remove());
  $('#bugScore').textContent = 0; $('#bugTime').textContent = 20;
  $('#bugStart').textContent = 'START'; $('#bugStart').style.display = '';
  // สายไหนใช่เรา
  mGiven = false;
  $('#mStep').textContent = 0; $('#mOpts').innerHTML = '';
  $('#mText').textContent = 'ตอบ 5 ข้อ แล้วระบบจะวิเคราะห์ว่าน้องเหมาะกับสาย IT แบบไหน';
  $('#mStart').textContent = 'SCAN ME'; $('#mStart').style.display = '';
  // กลับไปแท็บแรก
  $$('.gtab').forEach((x, i) => x.classList.toggle('active', i === 0));
  $$('.game').forEach((g, i) => g.classList.toggle('active', i === 0));
}
