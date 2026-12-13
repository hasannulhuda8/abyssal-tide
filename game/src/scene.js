// Lumina Bay itself: sunset sky, layered bioluminescent water, the little pier,
// coral gardens, kelp, a sunken chest and volumetric light. Pure canvas, no assets.

export const W = 1280, H = 720, SURFACE = 196, SEABED = 668;
export const ROD_TIP = { x: 356, y: 92 };
export const ROD_BASE = { x: 252, y: 196 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export { rr };

export function drawSky(ctx, t, dusk) {
  const g = ctx.createLinearGradient(0, 0, 0, SURFACE + 30);
  g.addColorStop(0, dusk > 0.6 ? '#7A5A9E' : '#FFB86B');
  g.addColorStop(0.55, '#FCE8B2');
  g.addColorStop(1, '#FFE9C9');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, SURFACE + 30);
  // low sun with halo
  const sunX = 1010, sunY = 150;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,224,150,0.95)'); halo.addColorStop(0.35, 'rgba(255,184,107,0.45)');
  halo.addColorStop(1, 'rgba(255,184,107,0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.beginPath(); ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF3C4'; ctx.fill();
  ctx.beginPath(); ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
  ctx.fillStyle = '#FFE29A'; ctx.fill();
  // storybook clouds
  ctx.fillStyle = 'rgba(255,244,220,0.92)';
  const cloud = (x, y, s) => {
    ctx.beginPath();
    ctx.ellipse(x, y, 58 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 34 * s, y + 5 * s, 36 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 38 * s, y + 4 * s, 40 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 2 * s, y - 13 * s, 34 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  cloud(210 + Math.sin(t * 0.05) * 8, 62, 1.0);
  cloud(620 + Math.cos(t * 0.04) * 10, 44, 0.8);
  cloud(880, 96, 0.62);
  ctx.fillStyle = 'rgba(255,205,160,0.75)';
  cloud(430, 108, 0.7); cloud(1160, 58, 0.85);
  // distant headlands + lighthouse
  ctx.fillStyle = '#8A6A8E';
  ctx.beginPath(); ctx.moveTo(0, SURFACE); ctx.quadraticCurveTo(120, 128, 300, SURFACE); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#75587F';
  ctx.beginPath(); ctx.moveTo(1080, SURFACE); ctx.quadraticCurveTo(1190, 118, 1280, 160); ctx.lineTo(1280, SURFACE); ctx.closePath(); ctx.fill();
  // lighthouse on the right headland
  ctx.save(); ctx.translate(1244, 196); ctx.scale(0.72,0.72);
  ctx.fillStyle = '#F7EFE0'; ctx.fillRect(-9, -52, 18, 54);
  ctx.fillStyle = '#D95F4B'; ctx.fillRect(-9, -40, 18, 10); ctx.fillRect(-9, -20, 18, 10);
  ctx.fillStyle = '#452F32'; ctx.beginPath(); ctx.moveTo(-12, -52); ctx.lineTo(0, -66); ctx.lineTo(12, -52); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.shadowColor = '#FFD166'; ctx.shadowBlur = 18;
  ctx.fillStyle = '#FFE9A8'; ctx.fillRect(-5, -58, 10, 8); ctx.restore();
  ctx.restore();
  // gulls
  ctx.strokeStyle = 'rgba(69,47,50,0.75)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const gx = 480 + i * 90 + Math.sin(t * 0.7 + i * 2) * 14;
    const gy = 66 + (i % 3) * 22 + Math.cos(t * 1.3 + i) * 4;
    const flap = Math.sin(t * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 11, gy + flap); ctx.quadraticCurveTo(gx - 4, gy - 4, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 4, gx + 11, gy + flap);
    ctx.stroke();
  }
}

export function drawWater(ctx, t) {
  const g = ctx.createLinearGradient(0, SURFACE, 0, H);
  g.addColorStop(0, '#39C6C8'); g.addColorStop(0.16, '#187C9E');
  g.addColorStop(0.48, '#12385A'); g.addColorStop(1, '#071B35');
  ctx.fillStyle = g; ctx.fillRect(0, SURFACE, W, H - SURFACE);
  // volumetric god-rays slanting from the sun side
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x = 560 + i * 118 + Math.sin(t * 0.4 + i) * 16;
    const rg = ctx.createLinearGradient(x, SURFACE, x - 150, SEABED);
    rg.addColorStop(0, 'rgba(255,232,178,0.20)'); rg.addColorStop(1, 'rgba(114,246,229,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE); ctx.lineTo(x + 52, SURFACE);
    ctx.lineTo(x - 90, SEABED); ctx.lineTo(x - 190, SEABED);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // drifting plankton sparkle
  ctx.fillStyle = 'rgba(168,255,242,0.75)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173 + Math.sin(t * 0.6 + i) * 12) % W;
    const y = SURFACE + 26 + ((i * 97) % (SEABED - SURFACE - 40)) + Math.cos(t * 0.8 + i * 1.3) * 5;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.6 + i * 2.1));
    ctx.globalAlpha = a * (y > 460 ? 1 : 0.45);
    ctx.beginPath(); ctx.arc(x, y, i % 5 === 0 ? 2.4 : 1.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawSurface(ctx, t) {
  // sun glitter path
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) {
    const y = SURFACE + 4 + i * 4.6;
    const wdt = 26 + i * 7 + Math.sin(t * 3 + i * 1.8) * 16;
    ctx.fillStyle = `rgba(255,214,130,${0.30 - i * 0.010})`;
    ctx.beginPath(); ctx.ellipse(1010 + Math.sin(t * 2 + i) * 9, y, wdt, 2.1, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // rolling wave crest line
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE + Math.sin(x * 0.02 + t * 2.2) * 3.4 + Math.sin(x * 0.007 - t * 1.3) * 2.4;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.strokeStyle = 'rgba(240,255,250,0.9)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE + 9 + Math.sin(x * 0.016 - t * 1.8) * 3;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.strokeStyle = 'rgba(168,255,242,0.4)'; ctx.lineWidth = 2; ctx.stroke();
}

function kelp(ctx, x, baseY, hgt, t, phase, color) {
  ctx.strokeStyle = color; ctx.lineCap = 'round';
  for (let s = 0; s < 3; s++) {
    ctx.lineWidth = 5 - s;
    ctx.beginPath(); ctx.moveTo(x + s * 9 - 9, baseY);
    const sway = Math.sin(t * 1.4 + phase + s) * 16;
    ctx.bezierCurveTo(x + s * 9 - 9 + sway * 0.3, baseY - hgt * 0.4,
                      x + s * 9 - 9 - sway * 0.4, baseY - hgt * 0.72,
                      x + s * 9 - 9 + sway, baseY - hgt);
    ctx.stroke();
    ctx.fillStyle = color;
    for (let i = 1; i <= 4; i++) {
      const u = i / 5, lx = x + s * 9 - 9 + Math.sin(t * 1.4 + phase + s + u * 2) * 12 * u;
      ctx.beginPath(); ctx.ellipse(lx + (i % 2 ? 8 : -8), baseY - hgt * u, 9, 4, i % 2 ? 0.6 : -0.6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function coral(ctx, x, y, s, color, glow) {
  ctx.strokeStyle = color; ctx.lineCap = 'round';
  if (glow) { ctx.save(); ctx.shadowColor = glow; ctx.shadowBlur = 12; }
  const branch = (bx, by, len, ang, wdt, depth) => {
    if (depth === 0 || len < 5) {
      ctx.fillStyle = glow || color;
      ctx.beginPath(); ctx.arc(bx, by, wdt * 0.85, 0, Math.PI * 2); ctx.fill();
      return;
    }
    const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
    ctx.lineWidth = wdt;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
    branch(ex, ey, len * 0.72, ang - 0.48, wdt * 0.72, depth - 1);
    branch(ex, ey, len * 0.78, ang + 0.34, wdt * 0.72, depth - 1);
  };
  branch(x, y, 34 * s, -Math.PI / 2, 7 * s, 4);
  branch(x - 16 * s, y, 24 * s, -Math.PI / 2 - 0.4, 5 * s, 3);
  branch(x + 16 * s, y, 26 * s, -Math.PI / 2 + 0.42, 5 * s, 3);
  if (glow) ctx.restore();
}

export function drawSeabed(ctx, t) {
  // sandy floor with dunes
  ctx.beginPath(); ctx.moveTo(0, H);
  ctx.lineTo(0, SEABED + 8);
  ctx.bezierCurveTo(260, SEABED - 22, 520, SEABED + 20, 780, SEABED - 8);
  ctx.bezierCurveTo(1020, SEABED - 30, 1160, SEABED + 14, W, SEABED - 4);
  ctx.lineTo(W, H); ctx.closePath();
  const g = ctx.createLinearGradient(0, SEABED - 30, 0, H);
  g.addColorStop(0, '#3E6E7E'); g.addColorStop(1, '#122E44');
  ctx.fillStyle = g; ctx.fill();
  // rocks
  ctx.fillStyle = '#1E4258';
  const rock = (x, y, w, h) => {
    ctx.beginPath(); ctx.moveTo(x - w, y);
    ctx.quadraticCurveTo(x - w * 0.5, y - h, x, y - h * 0.92);
    ctx.quadraticCurveTo(x + w * 0.6, y - h * 0.8, x + w, y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(114,246,229,0.16)';
    ctx.beginPath(); ctx.ellipse(x - w * 0.25, y - h * 0.72, w * 0.42, h * 0.20, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1E4258';
  };
  rock(420, SEABED + 16, 92, 44); rock(880, SEABED + 20, 118, 54); rock(1150, SEABED + 14, 76, 38);
  rock(150, SEABED + 22, 104, 40);
  // kelp forests
  kelp(ctx, 352, SEABED + 14, 150, t, 0.4, 'rgba(46,160,140,0.9)');
  kelp(ctx, 742, SEABED + 18, 118, t, 2.1, 'rgba(38,140,130,0.9)');
  kelp(ctx, 1088, SEABED + 12, 168, t, 4.0, 'rgba(52,175,150,0.9)');
  kelp(ctx, 92, SEABED + 20, 96, t, 1.2, 'rgba(38,140,130,0.85)');
  // coral gardens
  coral(ctx, 500, SEABED + 18, 1.15, '#FF7A6B', '#FFB86B');
  coral(ctx, 640, SEABED + 24, 0.85, '#FF9E7A', null);
  coral(ctx, 960, SEABED + 20, 1.25, '#B68CFF', '#72F6E5');
  coral(ctx, 250, SEABED + 26, 0.8, '#FF8A9E', null);
  // anemone puffs
  for (const [ax, col] of [[566, '#72F6E5'], [1018, '#FF9EC6'], [318, '#B68CFF']]) {
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 8;
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.30;
      ctx.beginPath(); ctx.moveTo(ax, SEABED + 16);
      ctx.quadraticCurveTo(ax + Math.cos(a) * 15, SEABED + 16 + Math.sin(a) * 15,
                           ax + Math.cos(a) * 24 + Math.sin(t * 3 + i) * 3, SEABED + 16 + Math.sin(a) * 24);
      ctx.stroke();
    }
    ctx.restore();
  }
  // sunken treasure chest, lid ajar, coins glowing
  ctx.save(); ctx.translate(455, SEABED + 2); ctx.rotate(-0.05);
  ctx.fillStyle = '#5A3A2E'; rr(ctx, -42, -16, 84, 34, 5); ctx.fill();
  ctx.strokeStyle = '#2E1D16'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.translate(-42, -16); ctx.rotate(-0.52);
  ctx.fillStyle = '#6E4636'; rr(ctx, 0, -22, 84, 24, 10); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.shadowColor = '#FFD166'; ctx.shadowBlur = 16;
  ctx.fillStyle = '#FFD166';
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-30 + i * 8, -18 - (i % 3) * 3, 5.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle = '#C9973F'; ctx.fillRect(-6, -14, 12, 16);
  ctx.fillStyle = '#452F32'; ctx.beginPath(); ctx.arc(0, -6, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // starfish + shells
  const star = (x, y, s, col) => {
    ctx.fillStyle = col; ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.45 : s;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  };
  star(452, SEABED + 34, 15, '#FF9E6B'); star(918, SEABED + 40, 12, '#FF7A9E');
  ctx.fillStyle = '#F4D6A0';
  for (const sx of [600, 700, 1040]) {
    ctx.beginPath(); ctx.arc(sx, SEABED + 38, 9, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(185,121,82,0.8)'; ctx.lineWidth = 1.4;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(sx, SEABED + 38); ctx.lineTo(sx + i * 4, SEABED + 30); ctx.stroke(); }
  }
}

export function drawPier(ctx, t) {
  // posts going down into the water (drawn over water, under deck)
  ctx.fillStyle = '#4A3226';
  for (const px of [36, 128, 220, 296]) {
    ctx.fillRect(px, SURFACE - 6, 17, 300);
    ctx.fillStyle = 'rgba(114,246,229,0.20)'; ctx.fillRect(px, SURFACE + 26, 17, 5);
    ctx.fillStyle = '#4A3226';
  }
  // cross braces
  ctx.strokeStyle = '#3E2A20'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(44, SURFACE + 90); ctx.lineTo(136, SURFACE + 190); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(228, SURFACE + 80); ctx.lineTo(304, SURFACE + 180); ctx.stroke();
  // deck planks
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#B97952' : '#C98A5E';
    ctx.fillRect(i * 38 - 6, SURFACE - 24, 36, 24);
    ctx.strokeStyle = 'rgba(69,47,50,0.55)'; ctx.lineWidth = 1.6;
    ctx.strokeRect(i * 38 - 6, SURFACE - 24, 36, 24);
    ctx.fillStyle = 'rgba(69,47,50,0.5)';
    ctx.beginPath(); ctx.arc(i * 38 + 4, SURFACE - 12, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(i * 38 + 26, SURFACE - 12, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#8A5A3C'; ctx.fillRect(0, SURFACE - 3, 338, 7);
  // crates, barrel, cooler box, coiled rope, bucket of bait
  const crate = (x, y, s) => {
    ctx.fillStyle = '#A96F47'; ctx.fillRect(x, y, s, s);
    ctx.strokeStyle = '#5F3D28'; ctx.lineWidth = 2.4; ctx.strokeRect(x, y, s, s);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s, y + s);
    ctx.moveTo(x + s, y); ctx.lineTo(x, y + s); ctx.stroke();
  };
  crate(18, SURFACE - 24 - 46, 46); crate(66, SURFACE - 24 - 34, 34);
  ctx.fillStyle = '#7A4E33';
  ctx.beginPath(); ctx.ellipse(150, SURFACE - 24 - 24, 21, 25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#452F32'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(150, SURFACE - 24 - 38, 19, 6, 0, 0, Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(150, SURFACE - 24 - 12, 20, 6, 0, 0, Math.PI); ctx.stroke();
  // cooler (the catch box) with a fish tail poking out
  ctx.fillStyle = '#2E8C9E'; rr(ctx, 182, SURFACE - 24 - 30, 56, 30, 5); ctx.fill();
  ctx.fillStyle = '#F4D6A0'; rr(ctx, 180, SURFACE - 24 - 38, 60, 11, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(24,32,54,0.45)'; ctx.lineWidth = 1.6;
  rr(ctx, 182, SURFACE - 24 - 30, 56, 30, 5); ctx.stroke();
  ctx.fillStyle = '#FFC94D';
  ctx.beginPath(); ctx.moveTo(222, SURFACE - 62); ctx.lineTo(238, SURFACE - 80); ctx.lineTo(240, SURFACE - 58); ctx.closePath(); ctx.fill();
  // bait bucket
  ctx.fillStyle = '#8A94A6';
  ctx.beginPath(); ctx.moveTo(288, SURFACE - 24 - 26); ctx.lineTo(318, SURFACE - 24 - 26);
  ctx.lineTo(313, SURFACE - 24); ctx.lineTo(293, SURFACE - 24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#39C6C8'; ctx.beginPath(); ctx.ellipse(303, SURFACE - 50, 15, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  // lantern post with warm glow
  ctx.fillStyle = '#452F32'; ctx.fillRect(112, 62, 7, SURFACE - 24 - 62);
  ctx.beginPath(); ctx.moveTo(115, 62); ctx.quadraticCurveTo(150, 52, 162, 66); ctx.lineWidth = 6;
  ctx.strokeStyle = '#452F32'; ctx.stroke();
  const sway = Math.sin(t * 1.6) * 3;
  ctx.save(); ctx.translate(162 + sway, 74);
  const lg = ctx.createRadialGradient(0, 8, 2, 0, 8, 62);
  lg.addColorStop(0, 'rgba(255,209,102,0.85)'); lg.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = lg; ctx.fillRect(-62, -54, 124, 124);
  ctx.fillStyle = '#452F32'; rr(ctx, -11, -6, 22, 30, 4); ctx.fill();
  ctx.fillStyle = '#FFE9A8'; rr(ctx, -7, -2, 14, 22, 3); ctx.fill();
  ctx.fillStyle = '#FF9E4F'; ctx.beginPath(); ctx.ellipse(0, 10, 4, 7 + Math.sin(t * 9) * 1.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // bunting flags from lantern post to rod stand
  ctx.strokeStyle = 'rgba(69,47,50,0.7)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(118, 70); ctx.quadraticCurveTo(190, 104, 258, 128); ctx.stroke();
  const flagCols = ['#FF6B6B', '#FFD166', '#72F6E5', '#B68CFF', '#FF9E4F', '#39C6C8'];
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.5) / 6;
    const fx = (1 - u) * (1 - u) * 118 + 2 * (1 - u) * u * 190 + u * u * 258;
    const fy = (1 - u) * (1 - u) * 70 + 2 * (1 - u) * u * 104 + u * u * 128;
    ctx.fillStyle = flagCols[i];
    ctx.beginPath(); ctx.moveTo(fx - 8, fy); ctx.lineTo(fx + 8, fy); ctx.lineTo(fx, fy + 17); ctx.closePath(); ctx.fill();
  }
}

export function drawRod(ctx, bend) {
  // rod stand on the pier edge
  ctx.fillStyle = '#452F32';
  ctx.fillRect(ROD_BASE.x - 6, ROD_BASE.y - 34, 12, 34);
  ctx.beginPath(); ctx.moveTo(ROD_BASE.x - 16, ROD_BASE.y); ctx.lineTo(ROD_BASE.x + 16, ROD_BASE.y);
  ctx.lineTo(ROD_BASE.x + 6, ROD_BASE.y - 12); ctx.lineTo(ROD_BASE.x - 6, ROD_BASE.y - 12); ctx.closePath(); ctx.fill();
  // curved rod, bending under load
  const tipX = ROD_TIP.x - bend * 26, tipY = ROD_TIP.y + bend * 34;
  ctx.strokeStyle = '#6E4636'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ROD_BASE.x - 34, ROD_BASE.y - 8);
  ctx.quadraticCurveTo(ROD_BASE.x + 46, ROD_BASE.y - 96 + bend * 20, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = '#B97952'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(ROD_BASE.x - 34, ROD_BASE.y - 10);
  ctx.quadraticCurveTo(ROD_BASE.x + 46, ROD_BASE.y - 98 + bend * 20, tipX, tipY - 2);
  ctx.stroke();
  // cork handle + reel
  ctx.strokeStyle = '#E8C98F'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(ROD_BASE.x - 38, ROD_BASE.y - 6); ctx.lineTo(ROD_BASE.x - 6, ROD_BASE.y - 26); ctx.stroke();
  ctx.save(); ctx.translate(ROD_BASE.x + 2, ROD_BASE.y - 18);
  ctx.fillStyle = '#8A94A6'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#452F32'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#452F32'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, 9); ctx.stroke();
  ctx.fillStyle = '#FFD166'; ctx.beginPath(); ctx.arc(15, 10, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // line guides
  ctx.strokeStyle = 'rgba(240,240,240,0.85)'; ctx.lineWidth = 1.6;
  for (const u of [0.45, 0.68, 0.87]) {
    const gx = (1 - u) * (1 - u) * (ROD_BASE.x - 34) + 2 * (1 - u) * u * (ROD_BASE.x + 46) + u * u * tipX;
    const gy = (1 - u) * (1 - u) * (ROD_BASE.y - 8) + 2 * (1 - u) * u * (ROD_BASE.y - 96 + bend * 20) + u * u * tipY;
    ctx.beginPath(); ctx.arc(gx, gy + 5, 4, 0, Math.PI * 2); ctx.stroke();
  }
  return { x: tipX, y: tipY };
}

export function drawBubbles(ctx, bubbles) {
  ctx.strokeStyle = 'rgba(220,255,250,0.75)'; ctx.lineWidth = 1.4;
  for (const b of bubbles) {
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath(); ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.28, 0, Math.PI * 2); ctx.fill();
  }
}
