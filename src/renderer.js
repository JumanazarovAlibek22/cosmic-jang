/* ─── Canvas renderer with AIRCRAFT visuals ─── */

import { hexToRgb } from './engine';

// ═══════════════════════════════════════════
//  AIRCRAFT SHAPE DRAWING FUNCTIONS
// ═══════════════════════════════════════════

function drawFighterJet(ctx, w, color, glowColor) {
  // Sleek fighter jet (player)
  const s = w / 20; // scale factor

  // Engine glow
  ctx.beginPath();
  ctx.moveTo(-8 * s, -2 * s);
  ctx.lineTo(-14 * s - Math.random() * 6 * s, 0);
  ctx.lineTo(-8 * s, 2 * s);
  ctx.closePath();
  ctx.fillStyle = `rgba(0,200,255,${0.5 + Math.random() * 0.5})`;
  ctx.fill();

  // Tail fins
  ctx.beginPath();
  ctx.moveTo(-8 * s, -1 * s);
  ctx.lineTo(-12 * s, -7 * s);
  ctx.lineTo(-6 * s, -2 * s);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-8 * s, 1 * s);
  ctx.lineTo(-12 * s, 7 * s);
  ctx.lineTo(-6 * s, 2 * s);
  ctx.closePath();
  ctx.fill();

  // Main wings
  ctx.beginPath();
  ctx.moveTo(2 * s, -1 * s);
  ctx.lineTo(-4 * s, -12 * s);
  ctx.lineTo(-8 * s, -10 * s);
  ctx.lineTo(-4 * s, -2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2 * s, 1 * s);
  ctx.lineTo(-4 * s, 12 * s);
  ctx.lineTo(-8 * s, 10 * s);
  ctx.lineTo(-4 * s, 2 * s);
  ctx.closePath();
  ctx.fill();

  // Fuselage
  ctx.beginPath();
  ctx.moveTo(14 * s, 0);
  ctx.lineTo(8 * s, -2.5 * s);
  ctx.lineTo(-2 * s, -3 * s);
  ctx.lineTo(-10 * s, -1.5 * s);
  ctx.lineTo(-10 * s, 1.5 * s);
  ctx.lineTo(-2 * s, 3 * s);
  ctx.lineTo(8 * s, 2.5 * s);
  ctx.closePath();
  const bodyGrad = ctx.createLinearGradient(0, -3 * s, 0, 3 * s);
  bodyGrad.addColorStop(0, glowColor || '#00ccff');
  bodyGrad.addColorStop(0.5, '#ffffff');
  bodyGrad.addColorStop(1, color || '#004466');
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = glowColor || '#0ff';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Cockpit
  ctx.beginPath();
  ctx.ellipse(6 * s, 0, 3 * s, 1.5 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,255,255,0.6)';
  ctx.fill();
}

function drawEnemyFighter(ctx, w, color) {
  // Basic enemy: angular aggressive fighter
  const s = w / 22;

  // Engine flames
  ctx.beginPath();
  ctx.moveTo(8 * s, -1 * s);
  ctx.lineTo(12 * s + Math.random() * 4 * s, 0);
  ctx.lineTo(8 * s, 1 * s);
  ctx.closePath();
  ctx.fillStyle = `rgba(255,100,50,${0.4 + Math.random() * 0.4})`;
  ctx.fill();

  // Wings
  ctx.beginPath();
  ctx.moveTo(-2 * s, -2 * s);
  ctx.lineTo(4 * s, -12 * s);
  ctx.lineTo(8 * s, -9 * s);
  ctx.lineTo(3 * s, -2 * s);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-2 * s, 2 * s);
  ctx.lineTo(4 * s, 12 * s);
  ctx.lineTo(8 * s, 9 * s);
  ctx.lineTo(3 * s, 2 * s);
  ctx.closePath();
  ctx.fill();

  // Tail
  ctx.beginPath();
  ctx.moveTo(8 * s, -1 * s);
  ctx.lineTo(11 * s, -5 * s);
  ctx.lineTo(9 * s, -1 * s);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8 * s, 1 * s);
  ctx.lineTo(11 * s, 5 * s);
  ctx.lineTo(9 * s, 1 * s);
  ctx.closePath();
  ctx.fill();

  // Body
  ctx.beginPath();
  ctx.moveTo(-12 * s, 0);
  ctx.lineTo(-6 * s, -2.5 * s);
  ctx.lineTo(4 * s, -3 * s);
  ctx.lineTo(10 * s, -1 * s);
  ctx.lineTo(10 * s, 1 * s);
  ctx.lineTo(4 * s, 3 * s);
  ctx.lineTo(-6 * s, 2.5 * s);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Cockpit
  ctx.beginPath();
  ctx.ellipse(-4 * s, 0, 2.5 * s, 1.5 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,200,50,0.6)';
  ctx.fill();
}

function drawGunship(ctx, w, color) {
  // Shooter enemy: attack helicopter / gunship
  const s = w / 26;

  // Rotor (spinning)
  const rotorAngle = performance.now() * 0.02;
  ctx.save();
  ctx.rotate(rotorAngle);
  ctx.strokeStyle = `rgba(${hexToRgb(color)},0.4)`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-14 * s, 0); ctx.lineTo(14 * s, 0);
  ctx.moveTo(0, -14 * s); ctx.lineTo(0, 14 * s);
  ctx.stroke();
  ctx.restore();

  // Body
  ctx.beginPath();
  ctx.moveTo(-8 * s, 0);
  ctx.lineTo(-5 * s, -3 * s);
  ctx.lineTo(4 * s, -3.5 * s);
  ctx.lineTo(8 * s, -1.5 * s);
  ctx.lineTo(8 * s, 1.5 * s);
  ctx.lineTo(4 * s, 3.5 * s);
  ctx.lineTo(-5 * s, 3 * s);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  // Tail boom
  ctx.beginPath();
  ctx.moveTo(5 * s, -1 * s);
  ctx.lineTo(13 * s, -1 * s);
  ctx.lineTo(13 * s, 1 * s);
  ctx.lineTo(5 * s, 1 * s);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  // Tail rotor
  ctx.beginPath();
  ctx.moveTo(13 * s, -4 * s);
  ctx.lineTo(14 * s, 0);
  ctx.lineTo(13 * s, 4 * s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Guns
  ctx.fillStyle = '#888';
  ctx.fillRect(-10 * s, -1 * s, 4 * s, 2 * s);

  // Cockpit
  ctx.beginPath();
  ctx.ellipse(-3 * s, 0, 3 * s, 2.5 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,150,0,0.5)';
  ctx.fill();
}

function drawSpeedster(ctx, w, color) {
  // Fast enemy: sleek delta-wing jet
  const s = w / 16;

  // Engine flame
  ctx.beginPath();
  ctx.moveTo(6 * s, 0);
  ctx.lineTo(10 * s + Math.random() * 5 * s, 0);
  ctx.lineTo(6 * s, 1 * s);
  ctx.closePath();
  ctx.fillStyle = `rgba(255,255,0,${0.4 + Math.random() * 0.5})`;
  ctx.fill();

  // Delta wings
  ctx.beginPath();
  ctx.moveTo(-10 * s, 0);
  ctx.lineTo(2 * s, -10 * s);
  ctx.lineTo(6 * s, -6 * s);
  ctx.lineTo(3 * s, -1 * s);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-10 * s, 0);
  ctx.lineTo(2 * s, 10 * s);
  ctx.lineTo(6 * s, 6 * s);
  ctx.lineTo(3 * s, 1 * s);
  ctx.closePath();
  ctx.fill();

  // Body
  ctx.beginPath();
  ctx.moveTo(-10 * s, 0);
  ctx.lineTo(-4 * s, -2 * s);
  ctx.lineTo(6 * s, -1 * s);
  ctx.lineTo(6 * s, 1 * s);
  ctx.lineTo(-4 * s, 2 * s);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawBomber(ctx, w, color) {
  // Tank enemy: heavy bomber — wide and bulky
  const s = w / 32;

  // Twin engine flames
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(10 * s, side * 6 * s);
    ctx.lineTo(14 * s + Math.random() * 4 * s, side * 6 * s);
    ctx.lineTo(10 * s, side * 7 * s);
    ctx.closePath();
    ctx.fillStyle = `rgba(255,0,255,${0.4 + Math.random() * 0.4})`;
    ctx.fill();
  }

  // Wide wings
  ctx.beginPath();
  ctx.moveTo(-4 * s, -3 * s);
  ctx.lineTo(2 * s, -16 * s);
  ctx.lineTo(8 * s, -14 * s);
  ctx.lineTo(6 * s, -4 * s);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-4 * s, 3 * s);
  ctx.lineTo(2 * s, 16 * s);
  ctx.lineTo(8 * s, 14 * s);
  ctx.lineTo(6 * s, 4 * s);
  ctx.closePath();
  ctx.fill();

  // Wing engines
  ctx.fillStyle = '#666';
  ctx.beginPath();
  ctx.ellipse(4 * s, -7 * s, 3 * s, 2 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(4 * s, 7 * s, 3 * s, 2 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fuselage
  ctx.beginPath();
  ctx.moveTo(-14 * s, 0);
  ctx.lineTo(-8 * s, -4 * s);
  ctx.lineTo(6 * s, -4 * s);
  ctx.lineTo(12 * s, -2 * s);
  ctx.lineTo(12 * s, 2 * s);
  ctx.lineTo(6 * s, 4 * s);
  ctx.lineTo(-8 * s, 4 * s);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Tail
  ctx.beginPath();
  ctx.moveTo(10 * s, -2 * s);
  ctx.lineTo(14 * s, -6 * s);
  ctx.lineTo(12 * s, -2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10 * s, 2 * s);
  ctx.lineTo(14 * s, 6 * s);
  ctx.lineTo(12 * s, 2 * s);
  ctx.closePath();
  ctx.fill();

  // Cockpit
  ctx.beginPath();
  ctx.ellipse(-6 * s, 0, 3 * s, 2 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,0,255,0.5)';
  ctx.fill();
}

function drawStealthJet(ctx, w, color) {
  // Sniper: stealth angular aircraft
  const s = w / 20;

  // Engine glow
  ctx.beginPath();
  ctx.moveTo(7 * s, -1.5 * s);
  ctx.lineTo(11 * s + Math.random() * 3 * s, 0);
  ctx.lineTo(7 * s, 1.5 * s);
  ctx.closePath();
  ctx.fillStyle = `rgba(0,255,136,${0.3 + Math.random() * 0.4})`;
  ctx.fill();

  // Angular stealth wings
  ctx.beginPath();
  ctx.moveTo(-8 * s, 0);
  ctx.lineTo(-2 * s, -9 * s);
  ctx.lineTo(5 * s, -5 * s);
  ctx.lineTo(2 * s, -1 * s);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-8 * s, 0);
  ctx.lineTo(-2 * s, 9 * s);
  ctx.lineTo(5 * s, 5 * s);
  ctx.lineTo(2 * s, 1 * s);
  ctx.closePath();
  ctx.fill();

  // Flat body
  ctx.beginPath();
  ctx.moveTo(-8 * s, 0);
  ctx.lineTo(-3 * s, -2 * s);
  ctx.lineTo(8 * s, -1.5 * s);
  ctx.lineTo(8 * s, 1.5 * s);
  ctx.lineTo(-3 * s, 2 * s);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  // Cockpit slit
  ctx.beginPath();
  ctx.moveTo(-4 * s, -0.5 * s);
  ctx.lineTo(-1 * s, -0.5 * s);
  ctx.lineTo(-1 * s, 0.5 * s);
  ctx.lineTo(-4 * s, 0.5 * s);
  ctx.closePath();
  ctx.fillStyle = 'rgba(0,255,136,0.7)';
  ctx.fill();
}

function drawDrone(ctx, w, color) {
  // Swarm: tiny drone / UAV
  const s = w / 12;

  // Props spinning
  const ra = performance.now() * 0.04;
  ctx.strokeStyle = `rgba(${hexToRgb(color)},0.3)`;
  ctx.lineWidth = 1;
  for (const pos of [[-3, -3], [-3, 3], [3, -3], [3, 3]]) {
    ctx.save();
    ctx.translate(pos[0] * s, pos[1] * s);
    ctx.rotate(ra);
    ctx.beginPath();
    ctx.moveTo(-3 * s, 0); ctx.lineTo(3 * s, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Arms
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-3 * s, -3 * s); ctx.lineTo(3 * s, 3 * s);
  ctx.moveTo(3 * s, -3 * s); ctx.lineTo(-3 * s, 3 * s);
  ctx.stroke();

  // Center body
  ctx.beginPath();
  ctx.arc(0, 0, 2.5 * s, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();

  // Camera/eye
  ctx.beginPath();
  ctx.arc(0, 0, 1 * s, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,68,136,0.8)';
  ctx.fill();
}

// ═══════════════════════════════════════════
//  BOSS AIRCRAFT SHAPES
// ═══════════════════════════════════════════

function drawBossViperJet(ctx, e, time, s) {
  // Boss 1: Shadow Viper — twin-engine stealth fighter
  const sc = s;

  // Twin engine flames
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(16 * sc, side * 5 * sc);
    ctx.lineTo(22 * sc + Math.random() * 8 * sc, side * 5 * sc);
    ctx.lineTo(16 * sc, side * 6 * sc);
    ctx.closePath();
    ctx.fillStyle = `rgba(255,0,60,${0.5 + Math.random() * 0.5})`;
    ctx.fill();
  }

  // Swept wings
  ctx.fillStyle = e.flash > 0 ? '#fff' : '#8b0000';
  ctx.beginPath();
  ctx.moveTo(-2 * sc, -3 * sc);
  ctx.lineTo(8 * sc, -22 * sc);
  ctx.lineTo(14 * sc, -18 * sc);
  ctx.lineTo(10 * sc, -5 * sc);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-2 * sc, 3 * sc);
  ctx.lineTo(8 * sc, 22 * sc);
  ctx.lineTo(14 * sc, 18 * sc);
  ctx.lineTo(10 * sc, 5 * sc);
  ctx.closePath();
  ctx.fill();

  // Forward canards
  ctx.beginPath();
  ctx.moveTo(-10 * sc, -2 * sc);
  ctx.lineTo(-6 * sc, -10 * sc);
  ctx.lineTo(-3 * sc, -8 * sc);
  ctx.lineTo(-6 * sc, -2 * sc);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-10 * sc, 2 * sc);
  ctx.lineTo(-6 * sc, 10 * sc);
  ctx.lineTo(-3 * sc, 8 * sc);
  ctx.lineTo(-6 * sc, 2 * sc);
  ctx.closePath();
  ctx.fill();

  // Twin tail fins
  ctx.beginPath();
  ctx.moveTo(14 * sc, -5 * sc);
  ctx.lineTo(18 * sc, -10 * sc);
  ctx.lineTo(16 * sc, -5 * sc);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14 * sc, 5 * sc);
  ctx.lineTo(18 * sc, 10 * sc);
  ctx.lineTo(16 * sc, 5 * sc);
  ctx.closePath();
  ctx.fill();

  // Fuselage
  ctx.beginPath();
  ctx.moveTo(-16 * sc, 0);
  ctx.lineTo(-10 * sc, -3.5 * sc);
  ctx.lineTo(8 * sc, -5 * sc);
  ctx.lineTo(18 * sc, -2 * sc);
  ctx.lineTo(18 * sc, 2 * sc);
  ctx.lineTo(8 * sc, 5 * sc);
  ctx.lineTo(-10 * sc, 3.5 * sc);
  ctx.closePath();
  const bodyGrad = ctx.createLinearGradient(0, -5 * sc, 0, 5 * sc);
  bodyGrad.addColorStop(0, e.flash > 0 ? '#fff' : '#cc0033');
  bodyGrad.addColorStop(0.5, e.flash > 0 ? '#fff' : '#ff003c');
  bodyGrad.addColorStop(1, e.flash > 0 ? '#fff' : '#800020');
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = '#ff003c';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Cockpit
  ctx.beginPath();
  ctx.ellipse(-8 * sc, 0, 4 * sc, 2 * sc, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,0,60,0.7)';
  ctx.fill();
}

function drawBossHydraPlane(ctx, e, time, s) {
  // Boss 2: Neon Hydra — triple-fuselage aircraft
  const sc = s;

  // Three engine flames
  for (const yOff of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(14 * sc, yOff * sc);
    ctx.lineTo(20 * sc + Math.random() * 6 * sc, yOff * sc);
    ctx.lineTo(14 * sc, (yOff + 1) * sc);
    ctx.closePath();
    ctx.fillStyle = `rgba(0,255,170,${0.4 + Math.random() * 0.5})`;
    ctx.fill();
  }

  const fc = e.flash > 0 ? '#fff' : e.color;

  // Three fuselages
  for (const yOff of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(-12 * sc, yOff * sc);
    ctx.lineTo(-6 * sc, (yOff - 2) * sc);
    ctx.lineTo(12 * sc, (yOff - 1.5) * sc);
    ctx.lineTo(16 * sc, yOff * sc);
    ctx.lineTo(12 * sc, (yOff + 1.5) * sc);
    ctx.lineTo(-6 * sc, (yOff + 2) * sc);
    ctx.closePath();
    ctx.fillStyle = fc;
    ctx.fill();
  }

  // Connecting wings
  ctx.fillStyle = fc;
  ctx.beginPath();
  ctx.moveTo(-2 * sc, -10 * sc);
  ctx.lineTo(6 * sc, -22 * sc);
  ctx.lineTo(12 * sc, -18 * sc);
  ctx.lineTo(8 * sc, -10 * sc);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-2 * sc, 10 * sc);
  ctx.lineTo(6 * sc, 22 * sc);
  ctx.lineTo(12 * sc, 18 * sc);
  ctx.lineTo(8 * sc, 10 * sc);
  ctx.closePath();
  ctx.fill();

  // Cross beams connecting fuselages
  ctx.fillRect(-4 * sc, -8 * sc, 10 * sc, 16 * sc);
  ctx.fillStyle = fc;

  // Central cockpit dome
  ctx.beginPath();
  ctx.arc(0, 0, 5 * sc, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,255,170,0.6)';
  ctx.fill();
  ctx.strokeStyle = '#00ffaa';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Rotating sensor ring
  ctx.save();
  ctx.rotate(time * 0.03);
  ctx.strokeStyle = 'rgba(0,255,170,0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 10 * sc, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI / 2) * i;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 10 * sc, Math.sin(a) * 10 * sc, 2 * sc, 0, Math.PI * 2);
    ctx.fillStyle = '#00ffaa';
    ctx.fill();
  }
  ctx.restore();
}

function drawBossTitanBomber(ctx, e, time, s) {
  // Boss 3: Void Titan — massive stealth bomber (B-2 style)
  const sc = s;
  const fc = e.flash > 0 ? '#fff' : e.color;

  // Engine glows (4 engines hidden in wings)
  for (const xPos of [-6, -2, 2, 6]) {
    ctx.beginPath();
    ctx.arc(8 * sc, xPos * sc * 2, 2 * sc + Math.random() * sc, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,0,255,${0.3 + Math.random() * 0.3})`;
    ctx.fill();
  }

  // Flying wing shape (B-2 bomber)
  ctx.beginPath();
  ctx.moveTo(-20 * sc, 0);
  ctx.quadraticCurveTo(-14 * sc, -4 * sc, -8 * sc, -4 * sc);
  ctx.lineTo(4 * sc, -24 * sc);
  ctx.lineTo(10 * sc, -20 * sc);
  ctx.lineTo(6 * sc, -6 * sc);
  ctx.lineTo(12 * sc, -4 * sc);
  ctx.lineTo(12 * sc, 4 * sc);
  ctx.lineTo(6 * sc, 6 * sc);
  ctx.lineTo(10 * sc, 20 * sc);
  ctx.lineTo(4 * sc, 24 * sc);
  ctx.lineTo(-8 * sc, 4 * sc);
  ctx.quadraticCurveTo(-14 * sc, 4 * sc, -20 * sc, 0);
  ctx.closePath();
  const bGrad = ctx.createLinearGradient(0, -20 * sc, 0, 20 * sc);
  bGrad.addColorStop(0, e.flash > 0 ? '#fff' : '#660066');
  bGrad.addColorStop(0.5, e.flash > 0 ? '#fff' : '#ff00ff');
  bGrad.addColorStop(1, e.flash > 0 ? '#fff' : '#660066');
  ctx.fillStyle = bGrad;
  ctx.fill();
  ctx.strokeStyle = '#f0f';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Panel lines
  ctx.strokeStyle = 'rgba(255,0,255,0.3)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(-16 * sc, 0);
  ctx.lineTo(10 * sc, -16 * sc);
  ctx.moveTo(-16 * sc, 0);
  ctx.lineTo(10 * sc, 16 * sc);
  ctx.stroke();

  // Cockpit
  ctx.beginPath();
  ctx.ellipse(-10 * sc, 0, 5 * sc, 3 * sc, 0, 0, Math.PI * 2);
  const cpGrad = ctx.createRadialGradient(-10 * sc, 0, 0, -10 * sc, 0, 5 * sc);
  cpGrad.addColorStop(0, '#fff');
  cpGrad.addColorStop(0.5, '#f0f');
  cpGrad.addColorStop(1, 'rgba(255,0,255,0.3)');
  ctx.fillStyle = cpGrad;
  ctx.fill();

  // Pulsing void core
  ctx.save();
  ctx.rotate(time * 0.015);
  const voidR = 4 * sc + Math.sin(time * 0.06) * sc;
  ctx.beginPath();
  ctx.arc(0, 0, voidR, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(128,0,128,0.5)';
  ctx.fill();
  ctx.strokeStyle = '#f0f';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function drawBossReaperShip(ctx, e, time, s) {
  // Boss 4: Cosmic Reaper — alien warship
  const sc = s;
  const fc = e.flash > 0 ? '#fff' : e.color;

  // Multiple engine flames
  for (const side of [-1, 0, 1]) {
    ctx.beginPath();
    ctx.moveTo(18 * sc, side * 4 * sc);
    ctx.lineTo(24 * sc + Math.random() * 10 * sc, side * 4 * sc);
    ctx.lineTo(18 * sc, side * 5 * sc);
    ctx.closePath();
    ctx.fillStyle = `rgba(255,102,0,${0.5 + Math.random() * 0.5})`;
    ctx.fill();
  }

  // Angular blade wings
  ctx.beginPath();
  ctx.moveTo(-4 * sc, -4 * sc);
  ctx.lineTo(-10 * sc, -28 * sc);
  ctx.lineTo(2 * sc, -24 * sc);
  ctx.lineTo(12 * sc, -8 * sc);
  ctx.lineTo(6 * sc, -4 * sc);
  ctx.closePath();
  ctx.fillStyle = fc;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-4 * sc, 4 * sc);
  ctx.lineTo(-10 * sc, 28 * sc);
  ctx.lineTo(2 * sc, 24 * sc);
  ctx.lineTo(12 * sc, 8 * sc);
  ctx.lineTo(6 * sc, 4 * sc);
  ctx.closePath();
  ctx.fill();

  // Weapons pods on wings
  ctx.fillStyle = '#884400';
  ctx.beginPath();
  ctx.ellipse(-2 * sc, -14 * sc, 3 * sc, 2 * sc, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-2 * sc, 14 * sc, 3 * sc, 2 * sc, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Main fuselage
  ctx.beginPath();
  ctx.moveTo(-22 * sc, 0);
  ctx.lineTo(-14 * sc, -4 * sc);
  ctx.lineTo(10 * sc, -5 * sc);
  ctx.lineTo(20 * sc, -2 * sc);
  ctx.lineTo(20 * sc, 2 * sc);
  ctx.lineTo(10 * sc, 5 * sc);
  ctx.lineTo(-14 * sc, 4 * sc);
  ctx.closePath();
  const rGrad = ctx.createLinearGradient(0, -5 * sc, 0, 5 * sc);
  rGrad.addColorStop(0, e.flash > 0 ? '#fff' : '#cc5500');
  rGrad.addColorStop(0.5, e.flash > 0 ? '#fff' : '#ff6600');
  rGrad.addColorStop(1, e.flash > 0 ? '#fff' : '#993300');
  ctx.fillStyle = rGrad;
  ctx.fill();
  ctx.strokeStyle = '#ff6600';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Dual tail fins
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(16 * sc, side * 3 * sc);
    ctx.lineTo(22 * sc, side * 8 * sc);
    ctx.lineTo(20 * sc, side * 3 * sc);
    ctx.closePath();
    ctx.fillStyle = fc;
    ctx.fill();
  }

  // Command bridge
  ctx.beginPath();
  ctx.ellipse(-10 * sc, 0, 6 * sc, 3 * sc, 0, 0, Math.PI * 2);
  const brGrad = ctx.createRadialGradient(-10 * sc, 0, 0, -10 * sc, 0, 6 * sc);
  brGrad.addColorStop(0, '#fff');
  brGrad.addColorStop(0.5, '#ff6600');
  brGrad.addColorStop(1, 'rgba(255,102,0,0.2)');
  ctx.fillStyle = brGrad;
  ctx.fill();

  // Rotating fire ring
  ctx.save();
  ctx.rotate(time * 0.02);
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 / 6) * i;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 8 * sc, Math.sin(a) * 8 * sc, 2 * sc, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,102,0,${0.3 + Math.sin(time * 0.05 + i) * 0.3})`;
    ctx.fill();
  }
  ctx.restore();
}

function drawBossOmegaDestroyer(ctx, e, time, s) {
  // Boss 5: Omega Destroyer — massive carrier/dreadnought
  const sc = s;
  const fc = e.flash > 0 ? '#fff' : '#ddd';

  // Massive engine array (6 engines)
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    const ey = i * 5 * sc;
    ctx.moveTo(22 * sc, ey);
    ctx.lineTo(28 * sc + Math.random() * 12 * sc, ey);
    ctx.lineTo(22 * sc, ey + 2 * sc);
    ctx.closePath();
    const colors = ['#0ff', '#f0f', '#ff0', '#0ff', '#f0f'];
    ctx.fillStyle = `rgba(${hexToRgb(colors[i + 2])},${0.4 + Math.random() * 0.5})`;
    ctx.fill();
  }

  // Massive angular wings
  ctx.fillStyle = fc;
  ctx.beginPath();
  ctx.moveTo(-6 * sc, -5 * sc);
  ctx.lineTo(-14 * sc, -34 * sc);
  ctx.lineTo(0 * sc, -30 * sc);
  ctx.lineTo(14 * sc, -12 * sc);
  ctx.lineTo(10 * sc, -6 * sc);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-6 * sc, 5 * sc);
  ctx.lineTo(-14 * sc, 34 * sc);
  ctx.lineTo(0 * sc, 30 * sc);
  ctx.lineTo(14 * sc, 12 * sc);
  ctx.lineTo(10 * sc, 6 * sc);
  ctx.closePath();
  ctx.fill();

  // Wing-mounted turrets
  for (const pos of [[-4, -18], [6, -14], [-4, 18], [6, 14]]) {
    ctx.beginPath();
    ctx.arc(pos[0] * sc, pos[1] * sc, 3 * sc, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,255,255,0.5)';
    ctx.fill();
    ctx.strokeStyle = '#0ff';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Main hull
  ctx.beginPath();
  ctx.moveTo(-28 * sc, 0);
  ctx.lineTo(-18 * sc, -6 * sc);
  ctx.lineTo(12 * sc, -8 * sc);
  ctx.lineTo(24 * sc, -3 * sc);
  ctx.lineTo(24 * sc, 3 * sc);
  ctx.lineTo(12 * sc, 8 * sc);
  ctx.lineTo(-18 * sc, 6 * sc);
  ctx.closePath();
  const mGrad = ctx.createLinearGradient(0, -8 * sc, 0, 8 * sc);
  mGrad.addColorStop(0, e.flash > 0 ? '#fff' : '#999');
  mGrad.addColorStop(0.3, e.flash > 0 ? '#fff' : '#fff');
  mGrad.addColorStop(0.7, e.flash > 0 ? '#fff' : '#ddd');
  mGrad.addColorStop(1, e.flash > 0 ? '#fff' : '#888');
  ctx.fillStyle = mGrad;
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Panel details
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 0.5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(-15 * sc, i * 3 * sc);
    ctx.lineTo(20 * sc, i * 3 * sc);
    ctx.stroke();
  }

  // Command tower
  ctx.beginPath();
  ctx.moveTo(-14 * sc, -3 * sc);
  ctx.lineTo(-14 * sc, -8 * sc);
  ctx.lineTo(-8 * sc, -6 * sc);
  ctx.lineTo(-8 * sc, -3 * sc);
  ctx.closePath();
  ctx.fillStyle = '#aaa';
  ctx.fill();

  // Bridge windows
  ctx.beginPath();
  ctx.ellipse(-18 * sc, 0, 5 * sc, 3 * sc, 0, 0, Math.PI * 2);
  const omGrad = ctx.createRadialGradient(-18 * sc, 0, 0, -18 * sc, 0, 5 * sc);
  omGrad.addColorStop(0, '#fff');
  omGrad.addColorStop(0.4, '#0ff');
  omGrad.addColorStop(0.7, '#f0f');
  omGrad.addColorStop(1, 'rgba(0,255,255,0.1)');
  ctx.fillStyle = omGrad;
  ctx.fill();

  // Rotating defense grid
  ctx.save();
  ctx.rotate(time * 0.01);
  ctx.strokeStyle = 'rgba(0,255,255,0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 14 * sc, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.rotate(-time * 0.015);
  ctx.strokeStyle = 'rgba(255,0,255,0.2)';
  ctx.beginPath();
  ctx.arc(0, 0, 18 * sc, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 / 8) * i;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 18 * sc, Math.sin(a) * 18 * sc, 2 * sc, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? '#0ff' : '#f0f';
    ctx.fill();
  }
  ctx.restore();
}

// ═══════════════════════════════════════════
//  STANDARD RENDERERS
// ═══════════════════════════════════════════

function drawStars(ctx, s) {
  for (const st of s.stars) {
    ctx.fillStyle = `rgba(255,255,255,${st.bright})`;
    ctx.fillRect(st.x, st.y, st.size, st.size);
  }
}

function drawPlayer(ctx, s) {
  // trail
  for (let i = s.pTrail.length - 1; i >= 0; i--) {
    const t = s.pTrail[i];
    const alpha = (1 - i / s.pTrail.length) * 0.3;
    ctx.beginPath();
    ctx.arc(t.x, t.y, s.pw * (1 - i / s.pTrail.length) * 0.6, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0,255,255,${alpha})`;
    ctx.fill();
  }

  const angle = Math.atan2(s.my - s.py, s.mx - s.px);
  ctx.save();
  ctx.translate(s.px, s.py);
  ctx.rotate(angle);

  // Glow aura
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, s.pw * 2.5);
  glow.addColorStop(0, 'rgba(0,255,255,0.12)');
  glow.addColorStop(1, 'rgba(0,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-s.pw * 2.5, -s.pw * 2.5, s.pw * 5, s.pw * 5);

  // Invincibility flash
  if (s.pInvincible > 0 && Math.floor(s.pInvincible / 3) % 2) {
    ctx.globalAlpha = 0.5;
  }

  drawFighterJet(ctx, s.pw, '#004466', '#00ccff');

  ctx.globalAlpha = 1;

  // Shield
  if (s.pShield > 0) {
    ctx.beginPath();
    ctx.arc(0, 0, s.pw * 1.5, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(0,150,255,${s.pShield / s.pMaxShield * 0.4})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.restore();
}

function drawBullets(ctx, s) {
  for (const b of s.bullets) {
    for (let i = b.trail.length - 1; i >= 0; i--) {
      const t = b.trail[i];
      ctx.globalAlpha = (1 - i / b.trail.length) * 0.5;
      ctx.beginPath();
      ctx.arc(t.x, t.y, b.size * (1 - i / b.trail.length), 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
    ctx.fillStyle = b.color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.size * 3, 0, Math.PI * 2);
    ctx.fillStyle = b.color === '#0ff' ? 'rgba(0,255,255,0.15)' : 'rgba(255,255,0,0.15)';
    ctx.fill();
  }
}

function drawEnemyBullets(ctx, s) {
  for (const b of s.enemyBullets) {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
    ctx.fillStyle = b.color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.size * 2.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,0,60,0.2)';
    ctx.fill();
  }
}

function drawEnemies(ctx, s) {
  const time = performance.now() * 0.06;

  for (const e of s.enemies) {
    ctx.save();
    ctx.translate(e.x, e.y);

    if (e.isBoss) {
      // Boss aura
      const auraGrad = ctx.createRadialGradient(0, 0, e.w * 0.3, 0, 0, e.w * 2);
      auraGrad.addColorStop(0, `rgba(${hexToRgb(e.color)},0.1)`);
      auraGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = auraGrad;
      ctx.fillRect(-e.w * 2, -e.w * 2, e.w * 4, e.w * 4);

      // Rotate boss to face player
      const bossAngle = Math.atan2(s.py - e.y, s.px - e.x);
      ctx.rotate(bossAngle);

      const bossScale = e.w / 55;

      switch (e.shape) {
        case 'boss_pentagon':  drawBossViperJet(ctx, e, time, bossScale); break;
        case 'boss_hexagon':   drawBossHydraPlane(ctx, e, time, bossScale); break;
        case 'boss_octagon':   drawBossTitanBomber(ctx, e, time, bossScale); break;
        case 'boss_star':      drawBossReaperShip(ctx, e, time, bossScale); break;
        case 'boss_mega':      drawBossOmegaDestroyer(ctx, e, time, bossScale); break;
      }

      ctx.rotate(-bossAngle); // undo for health bar text

      // Boss health bar
      const bw = e.w * 2.5, bh = 6, by = e.h / 2 + 20;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(-bw / 2 - 2, by - 2, bw + 4, bh + 4);
      ctx.fillStyle = 'rgba(255,0,0,0.3)';
      ctx.fillRect(-bw / 2, by, bw, bh);
      const hpRatio = e.hp / e.maxHp;
      ctx.fillStyle = hpRatio > 0.5 ? e.color : hpRatio > 0.25 ? '#ff6600' : '#ff003c';
      ctx.fillRect(-bw / 2, by, bw * hpRatio, bh);

      // Boss name & phase
      ctx.font = 'bold 11px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(${hexToRgb(e.color)},0.8)`;
      ctx.fillText(e.bossName, 0, e.h / 2 + 36);
      if (e.currentPhase > 1) {
        ctx.font = '9px Rajdhani, sans-serif';
        ctx.fillStyle = '#ff0';
        ctx.fillText(`PHASE ${e.currentPhase}`, 0, e.h / 2 + 46);
      }
    } else {
      // Normal enemy: rotate to face player
      const eAngle = Math.atan2(s.py - e.y, s.px - e.x);
      ctx.rotate(eAngle);

      // Glow
      ctx.beginPath();
      ctx.arc(0, 0, e.w * 1.2, 0, Math.PI * 2);
      ctx.fillStyle = e.flash > 0 ? 'rgba(255,255,255,0.3)' : `rgba(${hexToRgb(e.color)},0.1)`;
      ctx.fill();

      if (e.flash > 0) ctx.globalAlpha = 0.5 + Math.random() * 0.5;

      // Draw aircraft by type
      switch (e.type) {
        case 'basic':   drawEnemyFighter(ctx, e.w, e.flash > 0 ? '#fff' : e.color); break;
        case 'shooter': drawGunship(ctx, e.w, e.flash > 0 ? '#fff' : e.color); break;
        case 'fast':    drawSpeedster(ctx, e.w, e.flash > 0 ? '#fff' : e.color); break;
        case 'tank':    drawBomber(ctx, e.w, e.flash > 0 ? '#fff' : e.color); break;
        case 'sniper':  drawStealthJet(ctx, e.w, e.flash > 0 ? '#fff' : e.color); break;
        case 'swarm':   drawDrone(ctx, e.w, e.flash > 0 ? '#fff' : e.color); break;
        default:        drawEnemyFighter(ctx, e.w, e.flash > 0 ? '#fff' : e.color); break;
      }

      ctx.globalAlpha = 1;
      ctx.rotate(-eAngle); // undo for health bar

      // Health bar for damaged enemies
      if (e.hp < e.maxHp) {
        const barW = e.w * 1.2, barH = 3, barY = -e.h / 2 - 10;
        ctx.fillStyle = 'rgba(255,0,0,0.3)';
        ctx.fillRect(-barW / 2, barY, barW, barH);
        ctx.fillStyle = e.color;
        ctx.fillRect(-barW / 2, barY, barW * (e.hp / e.maxHp), barH);
      }
    }

    ctx.restore();
  }
}

function drawParticles(ctx, s) {
  for (const p of s.particles) {
    const alpha = p.life / (p.maxLife || 40);
    if (p.isFlash) {
      ctx.fillStyle = `rgba(255,255,255,${alpha * 0.5})`;
      ctx.fillRect(0, 0, s.W, s.H);
      continue;
    }
    if (p.isRing) {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.ringSize, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,${alpha})`; ctx.lineWidth = 2; ctx.stroke();
      continue;
    }
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawPowerUps(ctx, s) {
  for (const p of s.powerUps) {
    const pulse = Math.sin(p.pulse) * 0.3 + 1;
    const alpha = p.life < 120 ? (Math.sin(p.life * 0.2) * 0.5 + 0.5) : 1;
    ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 2 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${hexToRgb(p.color)},0.15)`; ctx.fill();
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size * pulse, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText(p.label, p.x, p.y);
    ctx.globalAlpha = 1;
  }
}

function drawCrosshair(ctx, s) {
  ctx.strokeStyle = 'rgba(0,255,255,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(s.mx, s.my, 18, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(s.mx, s.my, 2, 0, Math.PI * 2);
  ctx.fillStyle = '#0ff'; ctx.fill();
  const g = 6, l = 12;
  ctx.beginPath();
  ctx.moveTo(s.mx - g - l, s.my); ctx.lineTo(s.mx - g, s.my);
  ctx.moveTo(s.mx + g, s.my); ctx.lineTo(s.mx + g + l, s.my);
  ctx.moveTo(s.mx, s.my - g - l); ctx.lineTo(s.mx, s.my - g);
  ctx.moveTo(s.mx, s.my + g); ctx.lineTo(s.mx, s.my + g + l);
  ctx.stroke();
}

function drawBackground(ctx, s) {
  const levelColors = [
    [0, 8, 16], [8, 0, 16], [16, 4, 0], [0, 16, 8], [16, 0, 0],
  ];
  const ci = Math.min(s.level - 1, levelColors.length - 1);
  const [cr, cg, cb] = levelColors[ci];
  ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
  ctx.fillRect(-10, -10, s.W + 20, s.H + 20);

  const n1 = ctx.createRadialGradient(s.W * 0.3, s.H * 0.4, 0, s.W * 0.3, s.H * 0.4, s.W * 0.5);
  n1.addColorStop(0, 'rgba(60,0,100,0.1)'); n1.addColorStop(1, 'transparent');
  ctx.fillStyle = n1; ctx.fillRect(0, 0, s.W, s.H);
  const n2 = ctx.createRadialGradient(s.W * 0.7, s.H * 0.6, 0, s.W * 0.7, s.H * 0.6, s.W * 0.4);
  n2.addColorStop(0, 'rgba(0,50,100,0.08)'); n2.addColorStop(1, 'transparent');
  ctx.fillStyle = n2; ctx.fillRect(0, 0, s.W, s.H);
}

// ─── main render ───
export function render(ctx, s) {
  ctx.save();
  ctx.translate(s.shakeX, s.shakeY);
  drawBackground(ctx, s);
  drawStars(ctx, s);
  drawPowerUps(ctx, s);
  drawBullets(ctx, s);
  drawEnemyBullets(ctx, s);
  drawEnemies(ctx, s);
  drawParticles(ctx, s);
  drawPlayer(ctx, s);
  drawCrosshair(ctx, s);
  ctx.restore();
}

export function renderMenuBg(ctx, s) {
  ctx.fillStyle = '#000810';
  ctx.fillRect(0, 0, s.W, s.H);
  for (const st of s.stars) {
    st.y += st.speed;
    if (st.y > s.H) { st.y = 0; st.x = Math.random() * s.W; }
  }
  drawStars(ctx, s);
  const t = Date.now() * 0.001;
  const nb = ctx.createRadialGradient(
    s.W * (0.3 + Math.sin(t * 0.5) * 0.1),
    s.H * (0.4 + Math.cos(t * 0.3) * 0.1),
    0, s.W * 0.3, s.H * 0.4, s.W * 0.5
  );
  nb.addColorStop(0, 'rgba(100,0,200,0.08)');
  nb.addColorStop(1, 'transparent');
  ctx.fillStyle = nb;
  ctx.fillRect(0, 0, s.W, s.H);
}

export function renderIntroBg(ctx, s) {
  drawBackground(ctx, s);
  drawStars(ctx, s);
  drawParticles(ctx, s);
}
