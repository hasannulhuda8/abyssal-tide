// ABYSSAL TIDE — The Last Day at Lumina Bay.
// Cast into a bioluminescent bay, hook fish at different depths, win the
// timing-ring reel duel, fill the catch log, sell the day's worth at the
// tide shop and upgrade your gear — all before last light.
import { SPECIES, drawFish, RARITY_COLOR } from './fish.js';
import { W, H, SURFACE, SEABED, drawSky, drawWater, drawSurface, drawSeabed, drawPier, drawRod, drawBubbles, rr } from './scene.js';
import { drawTopLeft, drawTitle, drawTodayCard, drawCatchLog, drawShop, drawButtons, drawSellPanel, drawDayEnd, drawTitleScreen, UPGRADES, FONT } from './ui.js';
import { unlockAudio, toggleMute, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
let seed = Number(params.get('seed') || 7);
const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;

const DAY_LEN = 300; // seconds of golden day
const GOAL = 1200;

let S;
function newDay() {
  S = {
    state: 'title', t: 0, dayT: 0, coins: 40, goal: GOAL,
    status: 'Hold SPACE to aim your cast', statusColor: '#A8FFF2',
    power: 0, powerDir: 1, hook: null, fish: [], bubbles: [], ripples: [], particles: [],
    log: {}, catchCount: 0, catchValue: 0, bestCatch: null,
    owned: {}, buttons: [], shopButtons: [], sellButtons: [],
    tension: 0, ring: null, hooked: null, caught: null, caughtT: 0,
    message: '', messageT: 0, shake: 0, won: false, parade: SPECIES,
    sellOpen: false, muted: false,
  };
  spawnFish();
}
function spawnFish() {
  S.fish = [];
  // a living bay: common fish near the light, giants in the deep
  const plan = [0,0,0,1,1,2,2,3,4,5,3,6,7,1,2,4,5,0];
  plan.forEach((si, i) => {
    const sp = SPECIES[si];
    const depthU = lerp(sp.depth[0], sp.depth[1], rand());
    S.fish.push({
      sp, x: 380 + rand() * 820, y: SURFACE + 40 + depthU * (SEABED - SURFACE - 90),
      dir: rand() < 0.5 ? -1 : 1, speed: 14 + rand() * 26,
      phase: rand() * 6.28, homeY: 0, state: 'swim', biteT: 0,
    });
    S.fish[i].homeY = S.fish[i].y;
  });
}

function logRowsList() {
  return Object.entries(S.log)
    .map(([id, n]) => ({ sp: SPECIES.find(s => s.id === id), n }))
    .sort((a, b) => b.sp.value - a.sp.value);
}
function syncDerived() {
  S.logRows = logRowsList();
  S.catchCount = Object.values(S.log).reduce((a, b) => a + b, 0);
  const mult = S.owned.cooler ? 1.25 : 1;
  // per-row rounding, identical to the log/sell panels: rows always sum to total
  S.catchValue = S.logRows.reduce((a, r) => a + Math.round(r.sp.value * r.n * mult), 0);
}

function setStatus(text, color = '#A8FFF2') { S.status = text; S.statusColor = color; }
function toast(text) { S.message = text; S.messageT = 2.6; }

function startCastCharge() {
  if (S.state !== 'idle') return;
  S.state = 'charging'; S.power = 0; S.powerDir = 1;
  setStatus('Release to cast — farther = deeper!', '#FFD166');
}
function releaseCast() {
  if (S.state !== 'charging') return;
  const p = S.power;
  const tx = lerp(470, 1160, p);
  const depthU = lerp(0.10, 0.96, p);
  S.hook = { x: 356, y: 92, tx, ty: SURFACE + 6, depthY: SURFACE + 40 + depthU * (SEABED - SURFACE - 80),
             phase: 'fly', u: 0, sinkV: 0 };
  S.state = 'casting'; sfx.cast();
  setStatus('The prismatic lure flies…');
}
function landHook() {
  S.hook.phase = 'sink'; S.hook.x = S.hook.tx; S.hook.y = SURFACE + 4;
  sfx.splash();
  for (let i = 0; i < 3; i++) S.ripples.push({ x: S.hook.x, y: SURFACE + 4, r: 6 + i * 10, a: 0.8 - i * 0.2 });
  burst(S.hook.x, SURFACE, '#DFFFF6', 16, 130);
  setStatus('Lure sinking… watch for a bite!');
}
function burst(x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2, v = speed * (0.3 + rand() * 0.7);
    S.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.7 + rand() * 0.5, color, r: 2 + rand() * 3 });
  }
}

function pickBiter() {
  // Depth decides who can bite: a shallow lure never draws abyss giants, no
  // matter the bait. Within the lure's depth band the nearest fish wins;
  // prismatic bait only nudges rare fish closer, and legendary/mythic fish
  // stay reluctant (score penalty) so the 1,200 goal takes a real day.
  const hookDepthU = clamp((S.hook.depthY - (SURFACE + 40)) / (SEABED - SURFACE - 80), 0, 1);
  let best = null, bestScore = 1e9;
  for (const f of S.fish) {
    if (f.state !== 'swim') continue;
    const [d0, d1] = f.sp.depth;
    if (hookDepthU < d0 - 0.06 || hookDepthU > d1 + 0.10) continue;
    const d = Math.hypot(f.x - S.hook.x, (f.y - S.hook.depthY) * 1.4);
    let score = d - (S.owned.bait ? f.sp.value * 0.08 : f.sp.value * 0.02);
    if (f.sp.value >= 300) score += S.owned.bait ? 300 : 460;
    else if (f.sp.value >= 140) score += S.owned.bait ? 90 : 170;
    if (score < bestScore) { bestScore = score; best = f; }
  }
  if (!best) {
    // giants already caught / out of band: a mid-depth fish rises to the lure
    // instead of a dead 9-second wait — but never a legendary/mythic one.
    for (const f of S.fish) {
      if (f.state !== 'swim' || f.sp.value >= 300) continue;
      const d = Math.hypot(f.x - S.hook.x, (f.y - S.hook.depthY) * 1.4);
      if (d < bestScore) { bestScore = d; best = f; }
    }
  }
  return best;
}

function startBite(f) {
  f.state = 'hooked'; S.hooked = f;
  S.state = 'bite'; S.tension = 0.25;
  S.ring = { r: 92, speed: 62 + f.sp.value * 0.055, hits: 0, need: f.sp.value >= 300 ? 4 : f.sp.value >= 85 ? 3 : 2 };
  sfx.bite(); S.shake = 0.25;
  setStatus(`⚡ ${f.sp.name} took the lure — SPACE in the ring!`, '#FFD166');
  burst(S.hook.x, S.hook.y, '#72F6E5', 12, 90);
}

function reelPress() {
  if (S.state !== 'bite' || !S.ring) return;
  const perfectR = S.owned.reel ? 34 : 27;
  const goodR = perfectR + 20;
  const r = S.ring.r;
  if (r <= perfectR) {
    S.ring.hits++; S.tension = clamp(S.tension - 0.16, 0, 1);
    sfx.good(); burst(S.hook.x, S.hook.y, '#FFD166', 14, 120);
    toast(S.ring.hits >= S.ring.need ? 'PERFECT — GOT IT!' : `PERFECT! ${S.ring.hits}/${S.ring.need}`);
  } else if (r <= goodR) {
    S.ring.hits++; S.tension = clamp(S.tension + 0.05, 0, 1);
    sfx.reel(); toast(`Good reel! ${S.ring.hits}/${S.ring.need}`);
  } else {
    S.tension = clamp(S.tension + 0.24, 0, 1);
    sfx.bad(); S.shake = 0.3; toast(r > goodR ? 'Too early — the fish surges!' : 'Too late!');
  }
  S.ring.r = 92;
  if (S.tension >= 1) return lineSnap();
  if (S.ring.hits >= S.ring.need) return landCatch();
}

function lineSnap() {
  const f = S.hooked;
  if (f) { f.state = 'swim'; f.x = clamp(f.x + 160, 380, 1220); }
  S.hooked = null; S.hook = null; S.ring = null; S.state = 'idle';
  sfx.snap(); S.shake = 0.45;
  setStatus('💥 The line snapped! Cast again.', '#FF9E8A');
  toast('Line snapped!');
}

function landCatch() {
  const f = S.hooked, sp = f.sp;
  S.log[sp.id] = (S.log[sp.id] || 0) + 1;
  if (!S.bestCatch || sp.value > S.bestCatch.value) S.bestCatch = sp;
  syncDerived();
  S.caught = sp; S.caughtT = 0; S.state = 'caught';
  S.hooked = null; S.ring = null;
  // the caught fish leaves the bay; a fresh one drifts in
  S.fish = S.fish.filter(x => x !== f);
  // a landed giant does not instantly respawn as itself — a common fish
  // drifts in, so epic+ catches cannot be farmed back to back
  const repl = sp.value >= 140 ? SPECIES[Math.floor(rand() * 5)] : sp;
  setTimeout(() => { if (S.state !== 'dayend') spawnOne(repl); }, 4000);
  sfx.catchJingle(sp.value >= 85); sfx.splash();
  burst(640, SURFACE - 30, '#FFD166', 34, 200);
  burst(640, SURFACE - 30, '#72F6E5', 22, 150);
  for (let i = 0; i < 4; i++) S.ripples.push({ x: 640, y: SURFACE + 4, r: 14 + i * 22, a: 0.85 - i * 0.18 });
  setStatus(`🎉 ${sp.name} — ${sp.rarity} · ◉ ${sp.value} added to the log!`, RARITY_COLOR[sp.rarity]);
}
function spawnOne(sp) {
  const depthU = lerp(sp.depth[0], sp.depth[1], rand());
  const y = SURFACE + 40 + depthU * (SEABED - SURFACE - 90);
  S.fish.push({ sp, x: rand() < 0.5 ? 360 : 1240, y, homeY: y, dir: rand() < 0.5 ? -1 : 1,
                speed: 14 + rand() * 26, phase: rand() * 6.28, state: 'swim', biteT: 0 });
}

const shopLocked = () => !['idle', 'caught'].includes(S.state);
function buyUpgrade(id) {
  const u = UPGRADES.find(x => x.id === id);
  if (!u || S.owned[id]) return;
  if (shopLocked()) { sfx.deny(); toast(S.state === 'bite' ? 'Land the fish first!' : 'The shop waits for calm water'); return; }
  if (S.coins < u.price) { sfx.deny(); toast(`Need ◉ ${u.price} for ${u.name}`); return; }
  S.coins -= u.price; S.owned[id] = true; syncDerived();
  sfx.buy(); toast(`${u.name} installed!`);
  setStatus(`${u.name}: ${u.desc}.`);
}
function openSell() {
  if (shopLocked()) { sfx.deny(); toast(S.state === 'bite' ? 'Land the fish first!' : 'The shop waits for calm water'); return; }
  S.sellOpen = true;
}
function sellAll() {
  if (shopLocked()) { S.sellOpen = false; return; }
  if (S.catchValue <= 0) { sfx.deny(); toast('Cooler is empty!'); return; }
  const total = S.catchValue;
  S.coins += total; S.log = {}; syncDerived();
  S.sellOpen = false; sfx.coin();
  toast(`Sold the day's catch for ◉ ${total}!`);
  setStatus(`Purse: ◉ ${S.coins}. The bay still glows — keep fishing!`, '#FFD166');
  checkWin();
}
function checkWin() {
  if (S.coins + S.catchValue >= GOAL && S.state !== 'dayend') {
    S.won = true; S.state = 'dayend'; sfx.catchJingle(true);
  }
}
function endDay() {
  S.won = S.coins + S.catchValue >= GOAL;
  S.state = 'dayend'; S.sellOpen = false;
  setStatus(S.won ? 'A legendary day at Lumina Bay!' : 'Last light fades over the bay…');
}

// ---------- update ----------
function update(dt) {
  S.t += dt;
  if (S.messageT > 0) S.messageT -= dt;
  if (S.shake > 0) S.shake = Math.max(0, S.shake - dt);
  if (['idle','charging','casting','waiting','bite','caught'].includes(S.state)) {
    S.dayT += dt / DAY_LEN;
    if (S.dayT >= 1 && S.state !== 'caught') { S.dayT = 1; endDay(); }
  }
  // fish swimming
  for (const f of S.fish) {
    if (f.state === 'hooked') {
      // thrash on the line with the lure in its MOUTH: the sprite's nose is
      // at -L/2 facing left, so the body hangs right of the hook, head
      // toward the rod — the line never spears the middle of the fish.
      const L = 96 * f.sp.size;
      f.dir = -1;
      f.x = lerp(f.x, S.hook.x + L / 2 - 8 + Math.sin(S.t * 9) * 10, dt * 6);
      f.y = lerp(f.y, S.hook.y + 6 + Math.cos(S.t * 11) * 7, dt * 6);
      if (rand() < dt * 8) S.bubbles.push({ x: S.hook.x - 6, y: S.hook.y, r: 2.5 + rand() * 3.5, v: 34 + rand() * 30 });
      continue;
    }
    f.x += f.dir * f.speed * dt;
    f.y = f.homeY + Math.sin(S.t * 0.9 + f.phase) * 12;
    if (f.x < 350) { f.x = 350; f.dir = 1; }
    if (f.x > 1245) { f.x = 1245; f.dir = -1; }
    if (rand() < dt * 0.55) {
      S.bubbles.push({ x: f.x + (f.dir < 0 ? -34 : 34) * f.sp.size, y: f.y - 4, r: 2 + rand() * 3.4, v: 26 + rand() * 30 });
    }
    // curious fish drift toward a sunken lure
    if (S.state === 'waiting' && S.hook && Math.abs(f.y - S.hook.depthY) < 120) {
      const dx = S.hook.x - f.x;
      if (Math.abs(dx) > 60) { f.x += Math.sign(dx) * dt * 30; f.dir = dx > 0 ? 1 : -1; }
    }
  }
  // bubbles + ripples + particles
  S.bubbles = S.bubbles.filter(b => (b.y -= b.v * dt) > SURFACE + 6);
  for (const b of S.bubbles) b.x += Math.sin(S.t * 5 + b.r * 7) * dt * 9;
  S.ripples = S.ripples.filter(r => (r.r += dt * 66, r.a -= dt * 0.55, r.a > 0));
  S.particles = S.particles.filter(p => {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt;
    return p.life > 0;
  });

  if (S.state === 'charging') {
    S.power += S.powerDir * dt * 0.85;
    if (S.power >= 1) { S.power = 1; S.powerDir = -1; }
    if (S.power <= 0) { S.power = 0; S.powerDir = 1; }
  }
  if (S.state === 'casting' && S.hook) {
    S.hook.u += dt * 1.5;
    const u = Math.min(1, S.hook.u);
    S.hook.x = lerp(356, S.hook.tx, u);
    S.hook.y = lerp(92, SURFACE + 4, u) - Math.sin(u * Math.PI) * 150;
    if (u >= 1) { landHook(); S.state = 'waiting'; S.waitT = 0; S.biter = pickBiter(); S.biteIn = 1.1 + rand() * 1.8; }
  }
  if (S.state === 'waiting' && S.hook) {
    S.hook.y = Math.min(S.hook.depthY, S.hook.y + dt * 95);
    S.hook.x += Math.sin(S.t * 2.2) * dt * 7;
    S.waitT += dt;
    if (S.hook.y >= S.hook.depthY - 2 && S.waitT > S.biteIn) {
      const f = S.biter && S.biter.state === 'swim' ? S.biter : pickBiter();
      if (f) startBite(f);
    }
    if (S.waitT > 9) { // nothing biting: reel the lure back in
      S.hook = null; S.state = 'idle';
      setStatus('Nothing bit. Cast farther — deeper water, richer fish!');
    }
  }
  if (S.state === 'bite' && S.ring) {
    S.ring.r -= S.ring.speed * dt;
    S.tension = clamp(S.tension + dt * (S.owned.kevlar ? 0.045 : 0.085), 0, 1);
    if (S.tension >= 1) lineSnap();
    else if (S.ring.r < 8) { // ring closed with no press: fish surges
      S.tension = clamp(S.tension + 0.18, 0, 1);
      sfx.bad(); toast('It surges — press in the ring!');
      S.ring.r = 92;
      if (S.tension >= 1) lineSnap();
    }
  }
  if (S.state === 'caught') {
    S.caughtT += dt;
    if (S.caughtT > 3.4) {
      S.caught = null; S.hook = null; S.state = 'idle';
      setStatus('Hold SPACE to aim your next cast');
      checkWin();
    }
  }
}

// ---------- draw ----------
function drawLine(tip) {
  if (!S.hook) return;
  const h = S.hook;
  ctx.strokeStyle = 'rgba(245,250,255,0.92)'; ctx.lineWidth = 1.9;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  const sag = S.state === 'bite' ? 4 : 26;
  ctx.quadraticCurveTo((tip.x + h.x) / 2, Math.max(tip.y, h.y) + sag, h.x, h.y);
  ctx.stroke();
  // bobber at the surface when the lure is down
  if (h.phase === 'sink') {
    const bobY = SURFACE + 2 + Math.sin(S.t * 3.4) * 2.6;
    const bx = lerp(tip.x, h.x, 0.86);
    ctx.beginPath(); ctx.arc(bx, bobY, 8, Math.PI, 0); ctx.fillStyle = '#FF6B6B'; ctx.fill();
    ctx.beginPath(); ctx.arc(bx, bobY, 8, 0, Math.PI); ctx.fillStyle = '#FFF6E8'; ctx.fill();
    ctx.strokeStyle = 'rgba(24,32,54,0.5)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(bx, bobY, 8, 0, Math.PI * 2); ctx.stroke();
  }
  // prismatic lure + hook
  ctx.save(); ctx.shadowColor = '#72F6E5'; ctx.shadowBlur = 14;
  const lg = ctx.createLinearGradient(h.x - 6, h.y - 8, h.x + 6, h.y + 8);
  lg.addColorStop(0, '#B68CFF'); lg.addColorStop(0.5, '#72F6E5'); lg.addColorStop(1, '#FFD166');
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.ellipse(h.x, h.y, 6.5, 10, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#E8EEF4'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(h.x, h.y + 8);
  ctx.quadraticCurveTo(h.x + 1, h.y + 20, h.x - 8, h.y + 19);
  ctx.quadraticCurveTo(h.x - 14, h.y + 18, h.x - 12, h.y + 10);
  ctx.stroke();
}

function drawCastAim() {
  // dotted arc + power meter while charging (and a faint arc at idle)
  const p = S.state === 'charging' ? S.power : 0.45 + Math.sin(S.t * 1.6) * 0.06;
  const tx = lerp(470, 1160, p);
  for (let i = 1; i < 22; i++) {
    const u = i / 22;
    const x = lerp(356, tx, u);
    const y = lerp(92, SURFACE + 4, u) - Math.sin(u * Math.PI) * 150;
    ctx.beginPath(); ctx.arc(x, y, S.state === 'charging' ? 5 : 3.4, 0, Math.PI * 2);
    ctx.fillStyle = S.state === 'charging' ? '#FFD166' : 'rgba(255,255,255,0.55)'; ctx.fill();
    ctx.strokeStyle = 'rgba(69,47,50,0.75)'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  // landing ring + depth label
  ctx.strokeStyle = 'rgba(255,209,102,0.9)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(tx, SURFACE + 5, 26 + Math.sin(S.t * 5) * 4, 7, 0, 0, Math.PI * 2); ctx.stroke();
  const depthName = p < 0.33 ? 'Shallows · minnows & koi' : p < 0.66 ? 'Coral shelf · pike & jellies' : 'The Abyss · rays & leviathans';
  ctx.font = `800 14px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw = ctx.measureText(depthName).width + 26;
  rr(ctx, tx - tw / 2, SURFACE - 34, tw, 24, 12);
  ctx.fillStyle = 'rgba(7,27,53,0.78)'; ctx.fill();
  ctx.strokeStyle = 'rgba(114,246,229,0.7)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#DFFFF6'; ctx.fillText(depthName, tx, SURFACE - 21);
  if (S.state === 'charging') {
    const bx = 470, bw = 340;
    rr(ctx, bx, 624, bw, 18, 9); ctx.fillStyle = 'rgba(7,27,53,0.8)'; ctx.fill();
    const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    g.addColorStop(0, '#72F6E5'); g.addColorStop(0.6, '#FFD166'); g.addColorStop(1, '#FF6B6B');
    rr(ctx, bx + 2, 626, (bw - 4) * p, 14, 7); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.font = `900 12px ${FONT}`;
    ctx.fillText('CAST POWER', bx + bw / 2, 633.5);
  }
}

function drawRing() {
  if (S.state !== 'bite' || !S.ring || !S.hook) return;
  const { x, y } = S.hook;
  const perfectR = S.owned.reel ? 34 : 27;
  // target zones
  ctx.beginPath(); ctx.arc(x, y, perfectR + 20, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(114,246,229,0.55)'; ctx.lineWidth = 13; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, perfectR, 0, Math.PI * 2);
  ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 5; ctx.stroke();
  // shrinking ring
  ctx.save(); ctx.shadowColor = '#FF6B6B'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.arc(x, y, Math.max(6, S.ring.r), 0, Math.PI * 2);
  ctx.strokeStyle = '#FF6B6B'; ctx.lineWidth = 4.5; ctx.stroke(); ctx.restore();
  // tension bar
  const bx = x - 75, by = y - 128;
  rr(ctx, bx, by, 150, 15, 7.5); ctx.fillStyle = 'rgba(7,27,53,0.85)'; ctx.fill();
  const g = ctx.createLinearGradient(bx, 0, bx + 150, 0);
  g.addColorStop(0, '#72F6E5'); g.addColorStop(0.65, '#FFD166'); g.addColorStop(1, '#FF3B3B');
  rr(ctx, bx + 2, by + 2, 146 * S.tension, 11, 5.5); ctx.fillStyle = g; ctx.fill();
  ctx.font = `900 11px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  rr(ctx, x - 52, by - 40, 104, 17, 8.5); ctx.fillStyle = 'rgba(7,27,53,0.88)'; ctx.fill();
  ctx.fillStyle = '#FFD166'; ctx.fillText('LINE TENSION', x, by - 31);
  // hits pips
  for (let i = 0; i < S.ring.need; i++) {
    ctx.beginPath(); ctx.arc(x - (S.ring.need - 1) * 13 + i * 26, by - 58, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < S.ring.hits ? '#FFD166' : 'rgba(255,255,255,0.25)'; ctx.fill();
    ctx.strokeStyle = 'rgba(7,27,53,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
  }
}

function drawCaught() {
  if (S.state !== 'caught' || !S.caught) return;
  const sp = S.caught;
  const u = Math.min(1, S.caughtT / 0.45);
  const pop = 1 + Math.sin(u * Math.PI) * 0.16;
  const cx = 640, cy = 300 + Math.sin(S.t * 2.6) * 8;
  // sunburst rays
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(S.t * 0.35);
  ctx.fillStyle = 'rgba(255,209,102,0.20)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(330, -26); ctx.lineTo(330, 26); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const halo = ctx.createRadialGradient(cx, cy, 20, cx, cy, 300);
  halo.addColorStop(0, 'rgba(255,240,200,0.55)'); halo.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = halo; ctx.fillRect(cx - 300, cy - 300, 600, 600);
  // the fish, enlarged above the water, still on the line
  drawFish(ctx, sp, cx, cy, 2.05 * pop, -1, S.t, 1.2);
  // name plaque
  const label = `${sp.name}`;
  ctx.font = `900 34px ${FONT}`;
  const tw = Math.max(ctx.measureText(label).width, 300) + 70;
  rr(ctx, cx - tw / 2, cy + 108, tw, 78, 16);
  ctx.fillStyle = 'rgba(7,27,53,0.92)'; ctx.fill();
  ctx.strokeStyle = RARITY_COLOR[sp.rarity]; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, cx, cy + 134);
  ctx.font = `800 17px ${FONT}`;
  ctx.fillStyle = RARITY_COLOR[sp.rarity];
  ctx.fillText(`✦ ${sp.rarity.toUpperCase()} ✦`, cx - 62, cy + 164);
  ctx.fillStyle = '#FFD166';
  ctx.fillText(`◉ ${sp.value} coins`, cx + 74, cy + 164);
}

function draw() {
  ctx.save();
  if (S.shake > 0) ctx.translate((rand() - 0.5) * S.shake * 22, (rand() - 0.5) * S.shake * 16);
  drawSky(ctx, S.t, S.dayT);
  drawWater(ctx, S.t);
  // deep giants are silhouettes until sonar reveals them
  for (const f of S.fish) {
    const deep = f.sp.value >= 300;
    const alpha = deep && !S.owned.sonar ? 0.55 : 1;
    drawFish(ctx, f.sp, f.x, f.y, 1, f.dir, S.t, f.phase, alpha);
    if (deep && S.owned.sonar) {
      ctx.save(); ctx.strokeStyle = 'rgba(114,246,229,0.75)'; ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.arc(f.x, f.y, 74 * f.sp.size * 0.62, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
  drawSeabed(ctx, S.t);
  drawBubbles(ctx, S.bubbles);
  drawSurface(ctx, S.t);
  for (const r of S.ripples) {
    ctx.strokeStyle = `rgba(220,255,250,${Math.max(0, r.a)})`; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
  }
  drawPier(ctx, S.t);
  const bend = S.state === 'bite' ? 0.55 + S.tension * 0.45 : S.state === 'charging' ? -S.power * 0.4 : S.state === 'caught' ? 0.3 : 0.06;
  const tip = drawRod(ctx, bend);
  if (S.state === 'idle' || S.state === 'charging') drawCastAim();
  drawLine(tip);
  drawRing();
  for (const p of S.particles) {
    ctx.globalAlpha = clamp(p.life, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawCaught();
  ctx.restore();

  // HUD
  syncDerived();
  drawTopLeft(ctx, S);
  drawTitle(ctx, S);
  drawTodayCard(ctx, S);
  drawCatchLog(ctx, S, S.t);
  drawShop(ctx, S);
  drawButtons(ctx, S, S.t);
  if (S.messageT > 0 && S.message) {
    ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(S.message).width + 44;
    rr(ctx, 640 - tw / 2, 108, tw, 42, 21);
    ctx.fillStyle = 'rgba(7,27,53,0.88)'; ctx.fill();
    ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#FFE9C9'; ctx.fillText(S.message, 640, 130);
  }
  if (S.sellOpen) drawSellPanel(ctx, S, S.t);
  if (S.state === 'title') drawTitleScreen(ctx, S, S.t);
  if (S.state === 'dayend') drawDayEnd(ctx, S, S.t);
}

// ---------- input ----------
function pressAction() {
  unlockAudio();
  if (S.state === 'title') { S.state = 'idle'; setStatus('Hold SPACE to aim your cast'); return; }
  if (S.state === 'dayend') { newDay(); S.state = 'idle'; return; }
  if (S.sellOpen) return;
  if (S.state === 'idle') startCastCharge();
  else if (S.state === 'bite') reelPress();
}
function releaseAction() {
  if (S.state === 'charging') releaseCast();
}
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space') { e.preventDefault(); pressAction(); }
  else if (e.code === 'KeyS' && S.state !== 'title') { unlockAudio(); if (S.sellOpen) S.sellOpen = false; else openSell(); }
  else if (e.code === 'KeyU') { /* shop is always on the dock */ toast('Tide Shop is on the right — click BUY!'); }
  else if (e.code === 'KeyM') { S.muted = toggleMute(); toast(S.muted ? 'Sound off' : 'Sound on'); }
  else if (e.code === 'KeyR' && S.state === 'dayend') { newDay(); S.state = 'idle'; }
  else if (e.code === 'Escape') S.sellOpen = false;
});
addEventListener('keyup', (e) => { if (e.code === 'Space') releaseAction(); });

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
const hit = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
canvas.addEventListener('pointerdown', (e) => {
  unlockAudio();
  const p = canvasPos(e);
  if (S.sellOpen) {
    for (const b of S.sellButtons || []) if (hit(p, b)) {
      if (b.id === 'confirm') sellAll(); else S.sellOpen = false;
      return;
    }
    return;
  }
  for (const b of S.shopButtons || []) if (hit(p, b)) { buyUpgrade(b.id); return; }
  for (const b of S.buttons || []) if (hit(p, b)) {
    if (b.id === 'cast') { if (S.state === 'idle') startCastCharge(); return; }
    if (b.id === 'reel') { reelPress(); return; }
    if (b.id === 'sell') { openSell(); return; }
    if (b.id === 'upgrade') { toast('Tide Shop is on the right — click a price!'); return; }
    if (b.id === 'start' || b.id === 'restart') { pressAction(); return; }
  }
  pressAction();
});
canvas.addEventListener('pointerup', () => releaseAction());

// ---------- screenshot staging (real game states, seeded) ----------
function stageShot(name) {
  newDay();
  S.t = 12.4;
  // a day already in progress: log, coins, one upgrade owned
  S.log = { sunfin: 4, glasskoi: 3, coral: 2, jelly: 1, tuna: 1 };
  S.coins = 186; S.owned = { bait: true }; S.bestCatch = SPECIES[5];
  S.dayT = 0.42;
  syncDerived();
  // spread the bay nicely for the camera
  const spots = [[560,268,-1],[760,300,1],[980,262,-1],[1130,330,1],[660,392,1],[900,430,-1],
                 [520,470,1],[1060,500,-1],[720,540,1],[1180,580,-1],[860,612,1],[470,352,1]];
  S.fish.forEach((f, i) => {
    const s = spots[i % spots.length];
    f.x = s[0]; f.y = s[1]; f.homeY = s[1]; f.dir = s[2];
    if (f.sp.id === 'leviathan') { f.x = 1120; f.y = 618; f.homeY = 618; f.dir = -1; }
    if (f.sp.id === 'ray') { f.x = 500; f.y = 600; f.homeY = 600; f.dir = 1; }
  });
  if (name === 'cover') {
    // Crown Tuna thrashing on the line, ring closing, log + shop + catch card full
    S.state = 'bite';
    const tuna = S.fish.find(f => f.sp.id === 'tuna') || S.fish[9];
    // mouth on the lure: nose at hook (812,386), body hanging right of it
    tuna.sp = SPECIES[5]; tuna.x = 812 + 96 * SPECIES[5].size / 2 - 8; tuna.y = 392; tuna.dir = -1; tuna.state = 'hooked';
    for (const f of S.fish) {
      if (f === tuna) continue;
      if (f.sp.id === 'leviathan') { f.x = 1150; f.y = 622; f.homeY = 622; }
      if (f.sp.id === 'ray') { f.x = 470; f.y = 596; f.homeY = 596; }
      if (Math.hypot(f.x - 840, f.y - 400) < 190) { f.x -= 260; f.y -= 90; f.homeY = f.y; }
    }
    S.hooked = tuna;
    S.hook = { x: 812, y: 386, tx: 812, depthY: 386, phase: 'sink', u: 1 };
    S.ring = { r: 44, speed: 70, hits: 2, need: 3 };
    S.tension = 0.46;
    setStatus('⚡ Crown Tuna on the line — SPACE in the ring!', '#FFD166');
    toast('PERFECT! 2/3');
    // bubbles streaming from the fight
    for (let i = 0; i < 16; i++) S.bubbles.push({ x: 780 + rand() * 90, y: 360 + rand() * 90, r: 2 + rand() * 4, v: 30 });
  } else if (name === 'cast') {
    S.state = 'charging'; S.power = 0.78;
    setStatus('Release to cast — farther = deeper!', '#FFD166');
  } else if (name === 'catch') {
    S.state = 'caught'; S.caught = SPECIES[7]; S.caughtT = 1.2;
    S.log.leviathan = 1; S.bestCatch = SPECIES[7]; syncDerived();
    S.hook = { x: 452, y: 292, tx: 640, depthY: 292, phase: 'sink', u: 1 };
    setStatus('🎉 Lumina Leviathan — Mythic · ◉ 650 added to the log!', '#FFD166');
    for (let i = 0; i < 4; i++) S.ripples.push({ x: 640, y: SURFACE + 4, r: 30 + i * 34, a: 0.8 - i * 0.16 });
  } else if (name === 'shop') {
    S.state = 'idle'; S.sellOpen = true;
    S.log = { sunfin: 4, glasskoi: 3, coral: 2, jelly: 2, eel: 1, tuna: 1 };
    syncDerived();
    setStatus('The tide shop buys the whole day at dusk prices');
  } else if (name === 'title') {
    S.state = 'title';
  }
  // a few ambient bubbles everywhere
  for (let i = 0; i < 22; i++) {
    S.bubbles.push({ x: 380 + rand() * 840, y: SURFACE + 60 + rand() * 400, r: 1.8 + rand() * 3.6, v: 28 });
  }
}

newDay();
if (SHOT) stageShot(SHOT);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!SHOT) update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
