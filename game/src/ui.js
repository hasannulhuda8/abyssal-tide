// Wooden dockside HUD: location plaque, title, today's catch card, catch log,
// tide shop, action buttons, and the sell / day-end panels.
import { rr, W } from './scene.js';
import { drawFish, RARITY_COLOR } from './fish.js';

export const FONT = '"Trebuchet MS","Segoe UI",system-ui,sans-serif';
const WOOD = '#452F32', WOOD2 = '#5C3D34', PARCH = '#F4D6A0', INK = '#3A2A24';

export function panel(ctx, x, y, w, h, title) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
  rr(ctx, x, y, w, h, 14);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(92,61,52,0.96)'); g.addColorStop(1, 'rgba(69,47,50,0.96)');
  ctx.fillStyle = g; ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 14);
  ctx.strokeStyle = '#B97952'; ctx.lineWidth = 2.4; ctx.stroke();
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 10);
  ctx.strokeStyle = 'rgba(244,214,160,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
  // corner rivets
  ctx.fillStyle = '#FFD166';
  for (const [cx, cy] of [[x + 13, y + 13], [x + w - 13, y + 13], [x + 13, y + h - 13], [x + w - 13, y + h - 13]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
  }
  if (title) {
    ctx.fillStyle = PARCH; ctx.font = `800 15px ${FONT}`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(title, x + 16, y + 20);
    ctx.strokeStyle = 'rgba(244,214,160,0.4)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x + 14, y + 33); ctx.lineTo(x + w - 14, y + 33); ctx.stroke();
  }
}

export function coinIcon(ctx, x, y, r = 9) {
  ctx.save(); ctx.shadowColor = 'rgba(255,209,102,0.8)'; ctx.shadowBlur = 6;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#FFD166'; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#C9973F'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(201,151,63,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#A8742A'; ctx.font = `900 ${r * 1.05}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('◉', x, y + 0.5);
}

export function drawTopLeft(ctx, s) {
  panel(ctx, 14, 12, 262, 72);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFE9C9'; ctx.font = `800 17px ${FONT}`;
  ctx.fillText('⚓ Lumina Bay', 30, 34);
  ctx.fillStyle = '#E8C9A0'; ctx.font = `600 13.5px ${FONT}`;
  const phase = s.dayT < 0.4 ? 'Golden hour' : s.dayT < 0.75 ? 'Dusk falls' : 'Last light';
  ctx.fillText(`${phase} · ☀ Clear · Tide rising`, 30, 57);
  ctx.fillStyle = '#FFD166'; ctx.font = `900 19px ${FONT}`; ctx.textAlign = 'right';
  ctx.fillText(String(s.coins), 262, 35);
  coinIcon(ctx, 262 - ctx.measureText(String(s.coins)).width - 16, 34, 10);
  ctx.textAlign = 'left';
  // day progress bar
  rr(ctx, 30, 68, 230, 7, 3.5); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
  rr(ctx, 30, 68, 230 * Math.min(1, s.dayT), 7, 3.5);
  const g = ctx.createLinearGradient(30, 0, 260, 0);
  g.addColorStop(0, '#FFD166'); g.addColorStop(1, '#FF6B6B');
  ctx.fillStyle = g; ctx.fill();
}

export function drawTitle(ctx, s) {
  const x = 420, y = 10, w = 440, h = 76;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
  rr(ctx, x, y, w, h, 16);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(18,56,90,0.94)'); g.addColorStop(1, 'rgba(7,27,53,0.94)');
  ctx.fillStyle = g; ctx.fill(); ctx.restore();
  rr(ctx, x, y, w, h, 16); ctx.strokeStyle = '#72F6E5'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.shadowColor = 'rgba(114,246,229,0.9)'; ctx.shadowBlur = 12;
  ctx.fillStyle = '#EFFFFB'; ctx.font = `900 31px ${FONT}`;
  ctx.fillText('✦ LUMINA BAY ✦', x + w / 2, y + 27);
  ctx.restore();
  ctx.fillStyle = s.statusColor || '#A8FFF2'; ctx.font = `700 15.5px ${FONT}`;
  ctx.fillText(s.status, x + w / 2, y + 58);
}

export function drawTodayCard(ctx, s) {
  panel(ctx, W - 276, 12, 262, 72, "TODAY'S CATCH");
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFE9C9'; ctx.font = `900 26px ${FONT}`; ctx.textAlign = 'left';
  ctx.fillText(`${s.catchCount} fish`, W - 260, 60);
  ctx.fillStyle = '#FFD166'; ctx.font = `900 26px ${FONT}`; ctx.textAlign = 'right';
  ctx.fillText(String(s.catchValue), W - 28, 61);
  coinIcon(ctx, W - 28 - ctx.measureText(String(s.catchValue)).width - 18, 60, 11);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#E8C9A0'; ctx.font = `600 12.5px ${FONT}`; ctx.textAlign = 'right';
  ctx.fillText(`goal ${s.goal}`, W - 30, 32);
}

export function drawCatchLog(ctx, s, t) {
  const x = 14, y = 452, w = 282, h = 208;
  panel(ctx, x, y, w, h, '✦ CATCH LOG');
  const rows = s.logRows; // [{sp, n}] most valuable first — ALL species shown,
  // so the visible rows always add up to Day's worth / TODAY'S CATCH.
  if (!rows.length) {
    ctx.fillStyle = '#E8C9A0'; ctx.font = `600 14px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('No catch yet — cast your line!', x + 18, y + 62);
  }
  const mult = s.owned.cooler ? 1.25 : 1;
  const compact = rows.length > 5;
  const rowH = compact ? 17.5 : 29;
  const y0 = compact ? y + 45 : y + 52;
  rows.forEach((r, i) => {
    const ry = y0 + i * rowH;
    if (i % 2 === 0) { rr(ctx, x + 10, ry - rowH / 2 + 1, w - 20, rowH - 2, 7); ctx.fillStyle = 'rgba(255,233,201,0.08)'; ctx.fill(); }
    drawFish(ctx, r.sp, x + 40, ry, compact ? 0.24 : 0.34, -1, t, i * 1.7);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = RARITY_COLOR[r.sp.rarity]; ctx.font = `700 ${compact ? 11.5 : 12.5}px ${FONT}`;
    ctx.fillText(r.sp.name, x + 74, ry);
    ctx.fillStyle = '#FFE9C9'; ctx.font = `800 ${compact ? 12 : 13.5}px ${FONT}`; ctx.textAlign = 'right';
    ctx.fillText(`×${r.n}`, x + w - 64, ry);
    ctx.fillStyle = '#FFD166';
    ctx.fillText(`${Math.round(r.sp.value * r.n * mult)}`, x + w - 18, ry);
  });
  ctx.strokeStyle = 'rgba(244,214,160,0.4)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x + 14, y + h - 32); ctx.lineTo(x + w - 14, y + h - 32); ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#E8C9A0'; ctx.font = `700 13.5px ${FONT}`;
  ctx.fillText("Day's worth", x + 18, y + h - 17);
  coinIcon(ctx, x + w - 92, y + h - 17, 8);
  ctx.fillStyle = '#FFD166'; ctx.font = `900 16px ${FONT}`; ctx.textAlign = 'right';
  ctx.fillText(String(s.catchValue), x + w - 18, y + h - 17);
}

export const UPGRADES = [
  { id:'reel',   icon:'◎', name:'Calibrated Reel', desc:'Wider perfect zone', price:60 },
  { id:'kevlar', icon:'≋', name:'Kevlar Line',     desc:'Tension rises slower', price:80 },
  { id:'bait',   icon:'◆', name:'Prismatic Bait',  desc:'Rare fish bite more', price:120 },
  { id:'cooler', icon:'▣', name:'Deep Cooler',     desc:'Catch worth +25%', price:150 },
  { id:'sonar',  icon:'◉', name:'Mini Sonar',      desc:'Reveals deep giants', price:100 },
];

export function drawShop(ctx, s) {
  const x = W - 296, y = 452, w = 282, h = 208;
  panel(ctx, x, y, w, h, '⚓ TIDE SHOP');
  coinIcon(ctx, x + w - 86, y + 20, 8);
  ctx.fillStyle = '#FFD166'; ctx.font = `900 15px ${FONT}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(String(s.coins), x + w - 72, y + 21);
  s.shopButtons = [];
  UPGRADES.forEach((u, i) => {
    const ry = y + 50 + i * 31;
    const owned = s.owned[u.id];
    const afford = s.coins >= u.price;
    rr(ctx, x + 10, ry - 14, w - 20, 28, 8);
    ctx.fillStyle = owned ? 'rgba(114,246,229,0.16)' : 'rgba(255,233,201,0.07)'; ctx.fill();
    ctx.strokeStyle = owned ? 'rgba(114,246,229,0.6)' : 'rgba(244,214,160,0.25)';
    ctx.lineWidth = 1.2; ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = owned ? '#72F6E5' : '#FFD166';
    ctx.font = `16px ${FONT}`; ctx.fillText(u.icon, x + 18, ry + 1);
    ctx.fillStyle = owned ? '#A8FFF2' : '#FFE9C9'; ctx.font = `800 13.5px ${FONT}`;
    ctx.fillText(u.name, x + 44, ry - 5);
    ctx.fillStyle = '#D8B98F'; ctx.font = `600 11px ${FONT}`;
    ctx.fillText(u.desc, x + 44, ry + 8);
    // buy button
    const bx = x + w - 76, bw = 62;
    rr(ctx, bx, ry - 11, bw, 22, 7);
    ctx.fillStyle = owned ? '#1E6E5E' : afford ? '#E8A93D' : '#6E5A4A'; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = owned ? '#DFFFF6' : '#3A2A24'; ctx.font = `900 12.5px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(owned ? '✓ OWNED' : `◉ ${u.price}`, bx + bw / 2, ry + 0.5);
    s.shopButtons.push({ id: u.id, x: bx, y: ry - 11, w: bw, h: 22 });
  });
}

export const BUTTONS = [
  { id:'cast',    label:'CAST',       key:'SPACE' },
  { id:'reel',    label:'REEL',       key:'SPACE' },
  { id:'sell',    label:'SELL CATCH', key:'S' },
  { id:'upgrade', label:'⬆ UPGRADE',    key:'U' },
];

export function drawButtons(ctx, s, t) {
  const bw = 148, bh = 52, gap = 14;
  const total = BUTTONS.length * bw + (BUTTONS.length - 1) * gap;
  const x0 = (W - total) / 2, y = 656;
  s.buttons = [];
  BUTTONS.forEach((b, i) => {
    const x = x0 + i * (bw + gap);
    const active = !s.sellOpen && ((b.id === 'cast' && (s.state === 'idle' || s.state === 'charging'))
      || (b.id === 'reel' && (s.state === 'bite' || s.state === 'reeling')));
    const pulse = active ? 1 + Math.sin(t * 6) * 0.03 : 1;
    ctx.save(); ctx.translate(x + bw / 2, y + bh / 2); ctx.scale(pulse, pulse);
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    rr(ctx, -bw / 2, -bh / 2, bw, bh, 14);
    const g = ctx.createLinearGradient(0, -bh / 2, 0, bh / 2);
    if (active) { g.addColorStop(0, '#FFD166'); g.addColorStop(1, '#F08A3C'); }
    else { g.addColorStop(0, '#8A5A3C'); g.addColorStop(1, '#5C3D34'); }
    ctx.fillStyle = g; ctx.fill(); ctx.restore();
    rr(ctx, x, y, bw, bh, 14);
    ctx.strokeStyle = active ? '#FFF0C2' : '#B97952'; ctx.lineWidth = active ? 2.6 : 2; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = active ? '#452F32' : '#F4D6A0'; ctx.font = `900 17px ${FONT}`;
    ctx.fillText(b.label, x + bw / 2, y + 20);
    ctx.fillStyle = active ? 'rgba(69,47,50,0.75)' : 'rgba(244,214,160,0.7)';
    ctx.font = `700 10.5px ${FONT}`;
    ctx.fillText(b.key, x + bw / 2, y + 40);
    s.buttons.push({ id: b.id, x, y, w: bw, h: bh });
  });
}

export function drawSellPanel(ctx, s, t) {
  ctx.fillStyle = 'rgba(7,27,53,0.55)'; ctx.fillRect(0, 0, W, 720);
  const x = 390, y = 128, w = 500, h = 440;
  panel(ctx, x, y, w, h, '◉ SELL TODAY\'S CATCH');
  ctx.textBaseline = 'middle';
  const rows = s.logRows; // every species — rows always sum to TOTAL
  const mult = s.owned.cooler ? 1.25 : 1;
  const compact = rows.length > 6;
  const rowH = compact ? 31 : 40;
  rows.forEach((r, i) => {
    const ry = y + (compact ? 60 : 68) + i * rowH;
    if (i % 2 === 0) { rr(ctx, x + 18, ry - rowH / 2 + 2, w - 36, rowH - 4, 8); ctx.fillStyle = 'rgba(255,233,201,0.08)'; ctx.fill(); }
    drawFish(ctx, r.sp, x + 58, ry, compact ? 0.34 : 0.42, -1, t, i * 2.1);
    ctx.textAlign = 'left';
    ctx.fillStyle = RARITY_COLOR[r.sp.rarity]; ctx.font = `800 ${compact ? 14.5 : 16}px ${FONT}`;
    ctx.fillText(r.sp.name, x + 104, ry - (compact ? 6 : 7));
    ctx.fillStyle = '#D8B98F'; ctx.font = `600 12.5px ${FONT}`;
    ctx.fillText(`${r.sp.rarity} · ◉ ${Math.round(r.sp.value * mult)} each${mult > 1 ? ' (cooler +25%)' : ''}`, x + 104, ry + (compact ? 8 : 10));
    ctx.fillStyle = '#FFE9C9'; ctx.font = `800 16px ${FONT}`; ctx.textAlign = 'right';
    ctx.fillText(`×${r.n}`, x + w - 110, ry);
    ctx.fillStyle = '#FFD166'; ctx.font = `900 17px ${FONT}`;
    ctx.fillText(`◉ ${Math.round(r.sp.value * r.n * mult)}`, x + w - 30, ry);
  });
  if (!rows.length) {
    ctx.fillStyle = '#E8C9A0'; ctx.font = `700 16px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('The cooler is empty — go catch something!', x + w / 2, y + 120);
  }
  const ty = y + h - 118;
  ctx.strokeStyle = 'rgba(244,214,160,0.45)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x + 22, ty - 24); ctx.lineTo(x + w - 22, ty - 24); ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = '#E8C9A0'; ctx.font = `700 15px ${FONT}`;
  ctx.fillText(`${s.catchCount} fish today`, x + 26, ty);
  if (s.bestCatch) {
    ctx.fillText(`Best: ${s.bestCatch.name}`, x + 26, ty + 26);
  }
  ctx.textAlign = 'right'; ctx.fillStyle = '#FFE9C9'; ctx.font = `800 15px ${FONT}`;
  ctx.fillText('TOTAL', x + w - 150, ty + 8);
  coinIcon(ctx, x + w - 128, ty + 8, 12);
  ctx.fillStyle = '#FFD166'; ctx.font = `900 30px ${FONT}`;
  ctx.fillText(String(s.catchValue), x + w - 28, ty + 9);
  // confirm / close buttons
  s.sellButtons = [];
  const mk = (id, label, bx, primary) => {
    rr(ctx, bx, y + h - 58, 200, 42, 12);
    const g = ctx.createLinearGradient(0, y + h - 58, 0, y + h - 16);
    if (primary) { g.addColorStop(0, '#FFD166'); g.addColorStop(1, '#F08A3C'); }
    else { g.addColorStop(0, '#8A5A3C'); g.addColorStop(1, '#5C3D34'); }
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = primary ? '#FFF0C2' : '#B97952'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = primary ? '#452F32' : '#F4D6A0'; ctx.font = `900 16px ${FONT}`;
    ctx.textAlign = 'center'; ctx.fillText(label, bx + 100, y + h - 36);
    s.sellButtons.push({ id, x: bx, y: y + h - 58, w: 200, h: 42 });
  };
  mk('confirm', `SELL ALL ◉ ${s.catchValue}`, x + 36, true);
  mk('close', 'KEEP FISHING', x + w - 236, false);
}

export function drawDayEnd(ctx, s, t) {
  ctx.fillStyle = 'rgba(7,20,40,0.62)'; ctx.fillRect(0, 0, W, 720);
  const x = 365, y = 110, w = 550, h = 470;
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.shadowColor = 'rgba(255,209,102,0.9)'; ctx.shadowBlur = 16;
  ctx.fillStyle = '#FFE9C9'; ctx.font = `900 34px ${FONT}`;
  ctx.fillText(s.won ? '✦ A LEGENDARY DAY!' : '☾ THE TIDE RESTS', x + w / 2, y + 48);
  ctx.restore();
  ctx.fillStyle = '#E8C9A0'; ctx.font = `700 16px ${FONT}`;
  ctx.fillText(s.won
    ? `You beat the ${s.goal}-coin goal before last light.`
    : `The bay keeps its secrets… goal was ${s.goal} coins.`, x + w / 2, y + 84);
  if (s.bestCatch) {
    drawFish(ctx, s.bestCatch, x + w / 2, y + 168, 1.55, -1, t, 0.5);
    ctx.fillStyle = RARITY_COLOR[s.bestCatch.rarity]; ctx.font = `900 20px ${FONT}`;
    ctx.fillText(`Best catch: ${s.bestCatch.name}`, x + w / 2, y + 238);
    ctx.fillStyle = '#FFD166'; ctx.font = `800 16px ${FONT}`;
    ctx.fillText(`${s.bestCatch.rarity} · ◉ ${s.bestCatch.value}`, x + w / 2, y + 264);
  }
  const stats = [
    ['Fish caught', String(s.catchCount)],
    ["Day's worth", `◉ ${s.catchValue}`],
    ['Coins in purse', `◉ ${s.coins}`],
    ['Species found', `${s.logRows.length} / 8`],
  ];
  stats.forEach(([k, v], i) => {
    const ry = y + 302 + i * 30;
    ctx.textAlign = 'left'; ctx.fillStyle = '#D8B98F'; ctx.font = `700 15px ${FONT}`;
    ctx.fillText(k, x + 90, ry);
    ctx.textAlign = 'right'; ctx.fillStyle = '#FFE9C9'; ctx.font = `900 16px ${FONT}`;
    ctx.fillText(v, x + w - 90, ry);
  });
  rr(ctx, x + w / 2 - 130, y + h - 62, 260, 44, 13);
  const g = ctx.createLinearGradient(0, y + h - 62, 0, y + h - 18);
  g.addColorStop(0, '#FFD166'); g.addColorStop(1, '#F08A3C');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#FFF0C2'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#452F32'; ctx.font = `900 17px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText('↻ NEW DAY  (R)', x + w / 2, y + h - 39);
  s.buttons = [{ id: 'restart', x: x + w / 2 - 130, y: y + h - 62, w: 260, h: 44 }];
}

export function drawTitleScreen(ctx, s, t) {
  ctx.fillStyle = 'rgba(7,27,53,0.42)'; ctx.fillRect(0, 0, W, 720);
  const x = 320, y = 96, w = 640, h = 500;
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#72F6E5'; ctx.font = `800 17px ${FONT}`;
  ctx.fillText('✦ THE LAST DAY AT LUMINA BAY ✦', x + w / 2, y + 44);
  ctx.save(); ctx.shadowColor = 'rgba(114,246,229,0.95)'; ctx.shadowBlur = 20;
  ctx.fillStyle = '#EFFFFB'; ctx.font = `900 58px ${FONT}`;
  ctx.fillText('ABYSSAL TIDE', x + w / 2, y + 96);
  ctx.restore();
  ctx.fillStyle = '#F4D6A0'; ctx.font = `700 16.5px ${FONT}`;
  ctx.fillText('One golden day. Eight glowing species. Earn 1,200 coins before last light.', x + w / 2, y + 140);
  // species parade
  s.parade.forEach((sp, i) => {
    const fx = x + 78 + (i % 4) * 162;
    const fy = y + 208 + Math.floor(i / 4) * 108 + Math.sin(t * 2.4 + i * 1.6) * 5;
    drawFish(ctx, sp, fx, fy, 0.72, i % 2 ? 1 : -1, t, i * 1.9);
    ctx.fillStyle = RARITY_COLOR[sp.rarity]; ctx.font = `800 12.5px ${FONT}`;
    ctx.fillText(sp.name, fx, fy + 42);
    ctx.fillStyle = '#FFD166'; ctx.font = `800 12px ${FONT}`;
    ctx.fillText(`◉ ${sp.value}`, fx, fy + 58);
  });
  ctx.fillStyle = '#FFE9C9'; ctx.font = `700 15px ${FONT}`;
  ctx.fillText('Hold SPACE to aim the cast · release to throw · SPACE in the ring to reel', x + w / 2, y + 428);
  const pulse = 1 + Math.sin(t * 5) * 0.03;
  ctx.save(); ctx.translate(x + w / 2, y + h - 42); ctx.scale(pulse, pulse);
  rr(ctx, -150, -23, 300, 46, 14);
  const g = ctx.createLinearGradient(0, -23, 0, 23);
  g.addColorStop(0, '#FFD166'); g.addColorStop(1, '#F08A3C');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#FFF0C2'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#452F32'; ctx.font = `900 18px ${FONT}`;
  ctx.fillText('START FISHING', 0, 1);
  ctx.restore();
  s.buttons = [{ id: 'start', x: x + w / 2 - 150, y: y + h - 65, w: 300, h: 46 }];
}
