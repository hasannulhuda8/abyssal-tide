// The eight fish of Lumina Bay: data, rarity, and their hand-drawn canvas sprites.
// Every species has its own silhouette, palette, fin shape, markings and glow,
// so a catch reads at a glance even as a thumbnail.

export const SPECIES = [
  { id:'sunfin',    name:'Sunfin Minnow',    value:8,   rarity:'Common',    depth:[0.06,0.30], size:0.55, body:'#FFC94D', belly:'#FFF0C2', fin:'#FF9E4F', mark:'#E86A2A', kind:'minnow' },
  { id:'glasskoi',  name:'Glass Koi',        value:22,  rarity:'Uncommon',  depth:[0.14,0.42], size:0.80, body:'#DFFBF4', belly:'#FFFFFF', fin:'#39C6C8', mark:'#7FE3DC', kind:'koi' },
  { id:'coral',     name:'Coral Pike',       value:35,  rarity:'Uncommon',  depth:[0.28,0.55], size:0.95, body:'#FF8A7A', belly:'#FFD9B0', fin:'#FF6B6B', mark:'#C93B4A', kind:'pike' },
  { id:'jelly',     name:'Moon Jellyfish',   value:60,  rarity:'Rare',      depth:[0.35,0.65], size:0.85, body:'#C9A6FF', belly:'#EFE4FF', fin:'#B68CFF', mark:'#72F6E5', kind:'jelly' },
  { id:'eel',       name:'Ember Eel',        value:85,  rarity:'Rare',      depth:[0.52,0.82], size:1.00, body:'#5A3A3E', belly:'#8A5A4A', fin:'#FF7B3F', mark:'#FFB347', kind:'eel' },
  { id:'tuna',      name:'Crown Tuna',       value:140, rarity:'Epic',      depth:[0.40,0.72], size:1.25, body:'#1E7FA8', belly:'#D8F2F2', fin:'#FFD166', mark:'#0E4A6E', kind:'tuna' },
  { id:'ray',       name:'Abyss Ray',        value:300, rarity:'Legendary', depth:[0.68,0.94], size:1.55, body:'#1B3E63', belly:'#7FA8C9', fin:'#12385A', mark:'#72F6E5', kind:'ray' },
  { id:'leviathan', name:'Lumina Leviathan', value:650, rarity:'Mythic',    depth:[0.78,0.98], size:1.90, body:'#2A2A6E', belly:'#8E7BD8', fin:'#B68CFF', mark:'#FFD166', kind:'leviathan' },
];

const OUTLINE = 'rgba(24,32,54,0.55)';

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

// A classic fish body: nose at (-L/2,0) facing left, tail at (+L/2,0).
function bodyPath(ctx, L, H, snout = 0) {
  ctx.beginPath();
  ctx.moveTo(-L / 2 - snout, 0);
  ctx.bezierCurveTo(-L * 0.34, -H * 0.62, L * 0.10, -H * 0.58, L * 0.42, -H * 0.16);
  ctx.bezierCurveTo(L * 0.50, -H * 0.05, L * 0.50, H * 0.05, L * 0.42, H * 0.16);
  ctx.bezierCurveTo(L * 0.10, H * 0.58, -L * 0.34, H * 0.62, -L / 2 - snout, 0);
  ctx.closePath();
}

function tailFin(ctx, L, H, sp, wag, fork = 1) {
  ctx.beginPath();
  const tx = L * 0.44, ty = wag * H * 0.22;
  ctx.moveTo(tx, 0);
  ctx.quadraticCurveTo(L * 0.72, -H * 0.62 * fork + ty, L * 0.86, -H * 0.78 * fork + ty);
  ctx.quadraticCurveTo(L * 0.70, -H * 0.10 + ty, L * 0.78, ty);
  ctx.quadraticCurveTo(L * 0.70, H * 0.10 + ty, L * 0.86, H * 0.78 * fork + ty);
  ctx.quadraticCurveTo(L * 0.72, H * 0.62 * fork + ty, tx, 0);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, tx, -H, L * 0.9, H, [[0, sp.fin], [1, sp.mark]]);
  ctx.globalAlpha *= 0.92; ctx.fill(); ctx.globalAlpha /= 0.92;
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.4; ctx.stroke();
}

function eye(ctx, x, y, r, glow) {
  if (glow) { ctx.save(); ctx.shadowColor = glow; ctx.shadowBlur = 12; }
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#FFFDF4'; ctx.fill();
  ctx.beginPath(); ctx.arc(x - r * 0.25, y, r * 0.58, 0, Math.PI * 2); ctx.fillStyle = '#16233C'; ctx.fill();
  ctx.beginPath(); ctx.arc(x - r * 0.45, y - r * 0.35, r * 0.22, 0, Math.PI * 2); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  if (glow) ctx.restore();
}

function scales(ctx, L, H, color, rows = 3) {
  ctx.save(); bodyPath(ctx, L, H); ctx.clip();
  ctx.strokeStyle = color; ctx.globalAlpha *= 0.35; ctx.lineWidth = 1.3;
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < 7; i++) {
      const x = -L * 0.30 + i * L * 0.115 + (r % 2) * L * 0.05;
      const y = -H * 0.34 + r * H * 0.32;
      ctx.beginPath(); ctx.arc(x, y, L * 0.075, Math.PI * 0.15, Math.PI * 0.95); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawGeneric(ctx, sp, L, H, t, phase) {
  const wag = Math.sin(t * 6 + phase);
  tailFin(ctx, L, H, sp, wag, sp.kind === 'tuna' ? 1.25 : 1);
  // dorsal fin
  ctx.beginPath();
  if (sp.kind === 'tuna') { // golden crown spikes
    for (let i = 0; i < 5; i++) {
      const x = -L * 0.18 + i * L * 0.11, h = H * (0.55 - Math.abs(i - 2) * 0.11);
      ctx.moveTo(x, -H * 0.42); ctx.lineTo(x + L * 0.045, -H * 0.42 - h); ctx.lineTo(x + L * 0.09, -H * 0.42);
    }
    ctx.fillStyle = '#FFD166';
  } else if (sp.kind === 'minnow') { // sun-ray dorsal
    for (let i = 0; i < 7; i++) {
      const x = -L * 0.22 + i * L * 0.085;
      ctx.moveTo(x, -H * 0.40); ctx.lineTo(x + L * 0.03, -H * 0.95); ctx.lineTo(x + L * 0.07, -H * 0.40);
    }
    ctx.fillStyle = sp.fin;
  } else if (sp.kind === 'coral' || sp.kind === 'pike') { // coral-branch dorsal
    ctx.moveTo(-L * 0.05, -H * 0.44);
    ctx.quadraticCurveTo(L * 0.10, -H * 1.05, L * 0.30, -H * 0.95);
    ctx.quadraticCurveTo(L * 0.22, -H * 0.62, L * 0.34, -H * 0.40);
    ctx.closePath(); ctx.fillStyle = sp.fin;
  } else {
    ctx.moveTo(-L * 0.16, -H * 0.46);
    ctx.quadraticCurveTo(L * 0.08, -H * 0.98, L * 0.32, -H * 0.42);
    ctx.quadraticCurveTo(L * 0.05, -H * 0.60, -L * 0.16, -H * 0.46);
    ctx.closePath(); ctx.fillStyle = sp.fin;
  }
  ctx.globalAlpha *= 0.95; ctx.fill(); ctx.globalAlpha /= 0.95;
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.3; ctx.stroke();

  const snout = sp.kind === 'pike' ? L * 0.20 : 0;
  bodyPath(ctx, L, H, snout);
  ctx.fillStyle = grad(ctx, 0, -H * 0.6, 0, H * 0.6, [[0, sp.body], [0.55, sp.body], [1, sp.belly]]);
  ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.stroke();
  scales(ctx, L, H, sp.mark, sp.kind === 'koi' ? 2 : 3);

  // species markings
  ctx.save(); bodyPath(ctx, L, H, snout); ctx.clip();
  if (sp.kind === 'tuna') {
    ctx.fillStyle = 'rgba(255,209,102,0.85)';
    ctx.fillRect(-L * 0.5, -H * 0.10, L, H * 0.13);
    ctx.fillStyle = 'rgba(14,74,110,0.5)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-L * 0.28 + i * L * 0.15, -H * 0.6, L * 0.05, H * 0.5);
  } else if (sp.kind === 'pike') {
    ctx.fillStyle = sp.mark; ctx.globalAlpha *= 0.55;
    for (let i = 0; i < 14; i++) {
      const x = -L * 0.4 + (i * 37 % 80) / 100 * L, y = -H * 0.35 + (i * 53 % 70) / 100 * H;
      ctx.beginPath(); ctx.arc(x, y, H * 0.07, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha /= 0.55;
  } else if (sp.kind === 'koi') {
    ctx.fillStyle = 'rgba(57,198,200,0.45)';
    ctx.beginPath(); ctx.ellipse(-L * 0.18, -H * 0.18, L * 0.16, H * 0.22, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(L * 0.16, H * 0.10, L * 0.13, H * 0.18, 0.3, 0, Math.PI * 2); ctx.fill();
  } else if (sp.kind === 'minnow') {
    ctx.fillStyle = 'rgba(232,106,42,0.75)';
    ctx.beginPath(); ctx.ellipse(0, 0, L * 0.30, H * 0.16, 0, 0, Math.PI * 2); ctx.fill();
  }
  // glassy highlight
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(-L * 0.12, -H * 0.34, L * 0.30, H * 0.13, -0.12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // pectoral fin, flapping
  const flap = Math.sin(t * 8 + phase) * 0.35;
  ctx.save(); ctx.translate(-L * 0.16, H * 0.16); ctx.rotate(0.7 + flap);
  ctx.beginPath(); ctx.ellipse(L * 0.10, 0, L * 0.13, H * 0.16, 0, 0, Math.PI * 2);
  ctx.fillStyle = sp.fin; ctx.globalAlpha *= 0.9; ctx.fill(); ctx.globalAlpha /= 0.9;
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();

  // gill + mouth + eye
  ctx.beginPath(); ctx.arc(-L * 0.26, 0, H * 0.34, -Math.PI * 0.42, Math.PI * 0.42);
  ctx.strokeStyle = 'rgba(24,32,54,0.4)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath(); ctx.arc(-L / 2 - snout + L * 0.03, H * 0.06, L * 0.035, Math.PI * 0.2, Math.PI * 1.1);
  ctx.strokeStyle = 'rgba(24,32,54,0.65)'; ctx.lineWidth = 1.8; ctx.stroke();
  eye(ctx, -L * 0.36, -H * 0.14, Math.max(3, H * 0.11), sp.kind === 'tuna' ? '#FFD166' : null);

  if (sp.kind === 'koi') { // flowing veil fins + whiskers
    ctx.strokeStyle = 'rgba(127,227,220,0.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(L * 0.30, H * 0.1);
      ctx.bezierCurveTo(L * 0.62, H * (0.3 + i * 0.22) + Math.sin(t * 4 + i) * 4,
                        L * 0.85, H * (0.15 + i * 0.3), L * 1.02, H * (0.35 + i * 0.26) + wag * 5);
      ctx.stroke();
    }
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-L * 0.48, H * 0.05);
    ctx.quadraticCurveTo(-L * 0.62, H * 0.22, -L * 0.58, H * 0.38); ctx.stroke();
  }
}

function drawJelly(ctx, sp, L, H, t, phase) {
  const pulse = 1 + Math.sin(t * 3 + phase) * 0.07;
  ctx.save(); ctx.scale(pulse, 2 - pulse > 1.1 ? 1 : 1 / pulse);
  // tentacles
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const x = -L * 0.34 + i * L * 0.115;
    ctx.strokeStyle = i % 2 ? 'rgba(182,140,255,0.85)' : 'rgba(114,246,229,0.8)';
    ctx.lineWidth = 3.2 - Math.abs(i - 3) * 0.3;
    ctx.beginPath(); ctx.moveTo(x, H * 0.08);
    ctx.bezierCurveTo(x + Math.sin(t * 3 + i) * 8, H * 0.45, x - Math.sin(t * 3 + i * 1.3) * 10, H * 0.8,
                      x + Math.sin(t * 2.4 + i * 2) * 7, H * 1.18);
    ctx.stroke();
  }
  // bell
  ctx.save(); ctx.shadowColor = '#B68CFF'; ctx.shadowBlur = 26;
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, H * 0.14);
  ctx.bezierCurveTo(-L * 0.46, -H * 0.72, L * 0.46, -H * 0.72, L * 0.46, H * 0.14);
  for (let i = 0; i < 6; i++) {
    const x = L * 0.46 - (i + 0.5) * L * 0.92 / 6;
    ctx.quadraticCurveTo(x, H * 0.30, L * 0.46 - (i + 1) * L * 0.92 / 6, H * 0.14);
  }
  ctx.closePath();
  ctx.fillStyle = grad(ctx, 0, -H * 0.7, 0, H * 0.3, [[0, '#EFE4FF'], [0.5, sp.body], [1, 'rgba(182,140,255,0.55)']]);
  ctx.globalAlpha *= 0.92; ctx.fill(); ctx.globalAlpha /= 0.92;
  ctx.restore();
  ctx.strokeStyle = 'rgba(90,60,160,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  // moon crescent + glow spots inside the bell
  ctx.fillStyle = 'rgba(255,244,200,0.95)';
  ctx.beginPath(); ctx.arc(-L * 0.05, -H * 0.30, H * 0.20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(201,166,255,0.9)';
  ctx.beginPath(); ctx.arc(L * 0.03, -H * 0.36, H * 0.17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#72F6E5';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(-L * 0.32 + i * L * 0.13, -H * 0.02 + (i % 2) * H * 0.08, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  eye(ctx, -L * 0.22, -H * 0.08, Math.max(3, H * 0.09), '#72F6E5');
  ctx.restore();
}

function drawEel(ctx, sp, L, H, t, phase) {
  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16;
    pts.push([-L / 2 + u * L * 1.15, Math.sin(u * 5.2 - t * 7 + phase) * H * 0.34 * u]);
  }
  ctx.lineCap = 'round';
  for (let i = pts.length - 2; i >= 0; i--) {
    const u = i / (pts.length - 1);
    ctx.strokeStyle = i % 3 === 0 ? '#6E4548' : sp.body;
    ctx.lineWidth = H * 0.52 * (1 - u * 0.72);
    ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.stroke();
  }
  // ember spots glowing along the back
  ctx.save(); ctx.shadowColor = '#FF7B3F'; ctx.shadowBlur = 10; ctx.fillStyle = '#FFB347';
  for (let i = 2; i < 15; i += 2) {
    ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1] - H * 0.16, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // head
  ctx.beginPath(); ctx.ellipse(-L * 0.52, pts[0][1], L * 0.13, H * 0.30, 0.15, 0, Math.PI * 2);
  ctx.fillStyle = sp.body; ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(-L * 0.60, pts[0][1] + H * 0.08, L * 0.045, Math.PI * 0.1, Math.PI * 1.05);
  ctx.strokeStyle = 'rgba(255,179,71,0.9)'; ctx.lineWidth = 2; ctx.stroke();
  eye(ctx, -L * 0.55, pts[0][1] - H * 0.10, Math.max(3, H * 0.10), '#FF7B3F');
}

function drawRay(ctx, sp, L, H, t, phase) {
  const flap = Math.sin(t * 2.6 + phase) * H * 0.30;
  // long tail with glowing tip
  ctx.strokeStyle = sp.body; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(L * 0.30, 0);
  ctx.bezierCurveTo(L * 0.62, H * 0.18, L * 0.85, -H * 0.10 + flap * 0.4, L * 1.05, H * 0.22);
  ctx.stroke();
  ctx.save(); ctx.shadowColor = '#72F6E5'; ctx.shadowBlur = 14; ctx.fillStyle = '#72F6E5';
  ctx.beginPath(); ctx.arc(L * 1.05, H * 0.22, 4, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  // wings
  const wing = (s) => {
    ctx.beginPath();
    ctx.moveTo(-L * 0.48, 0);
    ctx.bezierCurveTo(-L * 0.20, s * (H * 1.05 + flap), L * 0.28, s * (H * 0.92 + flap), L * 0.44, s * H * 0.10);
    ctx.bezierCurveTo(L * 0.10, s * H * 0.34, -L * 0.28, s * H * 0.30, -L * 0.48, 0);
    ctx.closePath();
    ctx.fillStyle = grad(ctx, 0, 0, 0, s * H, [[0, '#2A5A86'], [1, sp.body]]);
    ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.stroke();
  };
  wing(-1); wing(1);
  // bioluminescent constellation on the wings
  ctx.save(); ctx.shadowColor = '#72F6E5'; ctx.shadowBlur = 9; ctx.fillStyle = '#A8FFF2';
  const spots = [[-0.30,-0.34],[-0.12,-0.55],[0.08,-0.42],[0.24,-0.24],[-0.30,0.34],[-0.10,0.58],[0.10,0.44],[0.26,0.22],[-0.05,0],[0.16,-0.08]];
  for (const [sx, sy] of spots) { ctx.beginPath(); ctx.arc(sx * L, sy * H + Math.sign(sy) * flap * 0.55, 3.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  eye(ctx, -L * 0.38, -H * 0.13, Math.max(3, H * 0.09), '#72F6E5');
  eye(ctx, -L * 0.38, H * 0.13, Math.max(3, H * 0.09), '#72F6E5');
}

function drawLeviathan(ctx, sp, L, H, t, phase) {
  const wag = Math.sin(t * 3.4 + phase);
  // great forked tail
  ctx.beginPath();
  ctx.moveTo(L * 0.40, 0);
  ctx.quadraticCurveTo(L * 0.62, -H * 0.42 + wag * 6, L * 0.82, -H * 0.66 + wag * 8);
  ctx.quadraticCurveTo(L * 0.68, -H * 0.18, L * 0.72, wag * 5);
  ctx.quadraticCurveTo(L * 0.68, H * 0.18, L * 0.82, H * 0.66 + wag * 8);
  ctx.quadraticCurveTo(L * 0.66, H * 0.55 + wag * 6, L * 0.40, 0);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, L * 0.4, -H, L * 0.9, H, [[0, '#4A3E9E'], [1, '#B68CFF']]);
  ctx.globalAlpha *= 0.94; ctx.fill(); ctx.globalAlpha /= 0.94;
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6; ctx.stroke();
  // sail fin along the back
  ctx.beginPath();
  ctx.moveTo(-L * 0.30, -H * 0.44);
  ctx.quadraticCurveTo(L * 0.02, -H * 1.18, L * 0.38, -H * 0.40);
  ctx.quadraticCurveTo(L * 0.02, -H * 0.66, -L * 0.30, -H * 0.44);
  ctx.closePath();
  ctx.fillStyle = 'rgba(182,140,255,0.75)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.8)'; ctx.lineWidth = 1.6; ctx.stroke();
  // body
  bodyPath(ctx, L * 1.12, H * 0.94);
  ctx.fillStyle = grad(ctx, 0, -H * 0.6, 0, H * 0.65, [[0, '#3B3486'], [0.55, sp.body], [1, sp.belly]]);
  ctx.fill(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.save(); bodyPath(ctx, L * 1.12, H * 0.94); ctx.clip();
  // belly plates
  ctx.strokeStyle = 'rgba(230,220,255,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(-L * 0.34 + i * L * 0.13, H * 0.62, L * 0.085, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  // glowing rune spots
  ctx.shadowColor = '#72F6E5'; ctx.shadowBlur = 12; ctx.fillStyle = '#A8FFF2';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath(); ctx.arc(-L * 0.36 + i * L * 0.105, -H * 0.18 + Math.sin(i * 1.7) * H * 0.13, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // golden horn + brow
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, -H * 0.30); ctx.quadraticCurveTo(-L * 0.58, -H * 0.58, -L * 0.63, -H * 0.74);
  ctx.quadraticCurveTo(-L * 0.50, -H * 0.50, -L * 0.36, -H * 0.38); ctx.closePath();
  ctx.fillStyle = grad(ctx, -L * 0.7, -H * 0.9, -L * 0.35, -H * 0.35, [[0, '#FFE9A8'], [1, '#E8A93D']]);
  ctx.fill(); ctx.strokeStyle = 'rgba(120,80,20,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();
  // pectoral wing-fin
  ctx.save(); ctx.translate(-L * 0.10, H * 0.30); ctx.rotate(0.55 + Math.sin(t * 3 + phase) * 0.18);
  ctx.beginPath(); ctx.ellipse(L * 0.13, 0, L * 0.17, H * 0.20, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(182,140,255,0.9)'; ctx.fill();
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();
  eye(ctx, -L * 0.42, -H * 0.14, Math.max(3.5, H * 0.085), '#FFD166');
}

// Draw one fish. dir: 1 faces right (sprite is drawn facing left, so we flip).
export function drawFish(ctx, sp, x, y, scale, dir, t, phase = 0, alpha = 1) {
  const L = 96 * sp.size * scale, H = 46 * sp.size * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir < 0 ? 1 : -1, 1);
  ctx.globalAlpha = alpha;
  if (sp.kind === 'jelly') drawJelly(ctx, sp, L, H, t, phase);
  else if (sp.kind === 'eel') drawEel(ctx, sp, L, H, t, phase);
  else if (sp.kind === 'ray') drawRay(ctx, sp, L, H, t, phase);
  else if (sp.kind === 'leviathan') drawLeviathan(ctx, sp, L, H, t, phase);
  else drawGeneric(ctx, sp, L, H, t, phase);
  ctx.restore();
}

export const RARITY_COLOR = {
  Common: '#F4D6A0', Uncommon: '#72F6E5', Rare: '#B68CFF',
  Epic: '#FF9E4F', Legendary: '#FF6B6B', Mythic: '#FFD166',
};
