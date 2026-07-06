/* ─── Game engine: state + logic with LEVEL & BOSS system ─── */

import * as audio from './audio';

// ─── helpers ───
export function hexToRgb(hex) {
  if (!hex || hex.startsWith('rgb')) return '255,100,100';
  hex = hex.replace('#', '');
  if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  return `${parseInt(hex.slice(0, 2), 16)},${parseInt(hex.slice(2, 4), 16)},${parseInt(hex.slice(4, 6), 16)}`;
}

// ─── enemy type definitions ───
const ENEMY_DEFS = {
  basic:   { w: 24, h: 24, hp: 20, speed: 2,   score: 100,  color: '#ff003c', fireRate: 0,   shape: 'diamond'  },
  shooter: { w: 28, h: 28, hp: 35, speed: 1.5,  score: 200,  color: '#ff6b00', fireRate: 120, shape: 'hexagon'  },
  fast:    { w: 18, h: 18, hp: 15, speed: 4.5,  score: 150,  color: '#ff0',    fireRate: 0,   shape: 'triangle' },
  tank:    { w: 36, h: 36, hp: 80, speed: 1,    score: 300,  color: '#f0f',    fireRate: 90,  shape: 'octagon'  },
  sniper:  { w: 22, h: 22, hp: 25, speed: 1.2,  score: 250,  color: '#00ff88', fireRate: 80,  shape: 'diamond'  },
  swarm:   { w: 14, h: 14, hp: 10, speed: 5.5,  score: 80,   color: '#ff4488', fireRate: 0,   shape: 'triangle' },
};

// ─── BOSS definitions per level ───
const BOSS_DEFS = [
  // Level 1 Boss: Shadow Viper
  {
    name: 'SHADOW VIPER',
    w: 55, h: 55, hp: 400, speed: 1.2, score: 3000,
    color: '#ff003c', shape: 'boss_pentagon',
    fireRate: 60, pattern: 'spiral',
    phases: 1,
  },
  // Level 2 Boss: Neon Hydra
  {
    name: 'NEON HYDRA',
    w: 65, h: 65, hp: 700, speed: 1.0, score: 5000,
    color: '#00ffaa', shape: 'boss_hexagon',
    fireRate: 45, pattern: 'burst',
    phases: 2,
  },
  // Level 3 Boss: Void Titan
  {
    name: 'VOID TITAN',
    w: 75, h: 75, hp: 1200, speed: 0.8, score: 8000,
    color: '#f0f', shape: 'boss_octagon',
    fireRate: 35, pattern: 'ring',
    phases: 2,
  },
  // Level 4 Boss: Cosmic Reaper
  {
    name: 'COSMIC REAPER',
    w: 80, h: 80, hp: 1800, speed: 1.0, score: 12000,
    color: '#ff6600', shape: 'boss_star',
    fireRate: 28, pattern: 'cross',
    phases: 3,
  },
  // Level 5 Boss: Omega Destroyer
  {
    name: 'OMEGA DESTROYER',
    w: 90, h: 90, hp: 2500, speed: 0.9, score: 20000,
    color: '#fff', shape: 'boss_mega',
    fireRate: 22, pattern: 'chaos',
    phases: 3,
  },
];

// ─── level config ───
function getLevelConfig(level) {
  const wavesPerLevel = 3 + Math.min(level, 5); // 4, 5, 6, 7, 8 waves
  const bossIndex = Math.min(level - 1, BOSS_DEFS.length - 1);
  const boss = BOSS_DEFS[bossIndex];
  // Scale boss HP for levels beyond 5
  const hpScale = level > BOSS_DEFS.length ? 1 + (level - BOSS_DEFS.length) * 0.5 : 1;
  return { wavesPerLevel, boss, hpScale };
}

// ─── create initial state ───
export function createState(W, H) {
  return {
    phase: 'menu', // menu | playing | levelIntro | bossIntro | over
    W, H,

    // player
    px: W / 2, py: H / 2,
    pw: 20, ph: 20,
    pSpeed: 5,
    pHealth: 100, pMaxHealth: 100,
    pShield: 50,  pMaxShield: 50,
    pFireRate: 8, pFireTimer: 0,
    pWeapon: 1,
    pInvincible: 0,
    pTrail: [],

    // level system
    level: 1,
    wave: 1,
    wavesInLevel: 4,
    isBossWave: false,
    bossAlive: false,
    bossRef: null, // reference to current boss enemy
    levelComplete: false,
    levelTransitionTimer: 0,
    bossIntroTimer: 0,
    bossName: '',

    // game
    score: 0,
    combo: 1, maxCombo: 1, comboTimer: 0,
    kills: 0,
    shotsFired: 0, shotsHit: 0,
    startTime: 0,
    bombs: 3,
    waveTotal: 0, waveSpawned: 0, waveKilled: 0,
    waveDelay: 0,
    shake: 0, shakeX: 0, shakeY: 0,

    // wave banner
    showBanner: false,
    bannerText: '',
    bannerSub: '',
    bannerTimer: 0,

    // power-up notification
    showNotif: false,
    notifText: '',
    notifTimer: 0,

    // arrays
    bullets: [],
    enemyBullets: [],
    enemies: [],
    particles: [],
    powerUps: [],
    stars: [],

    // input
    keys: {},
    mx: W / 2, my: H / 2,
    mDown: false,
    joyX: 0,
    joyY: 0,
    isMobile: false,
  };
}

// ─── init stars ───
export function initStars(s) {
  s.stars = [];
  for (let i = 0; i < 200; i++) {
    s.stars.push({
      x: Math.random() * s.W,
      y: Math.random() * s.H,
      size: Math.random() * 2 + 0.5,
      speed: Math.random() * 2 + 0.5,
      bright: Math.random() * 0.5 + 0.5,
    });
  }
}

// ─── start game ───
export function startGame(s) {
  audio.initAudio();
  s.phase = 'playing';
  s.px = s.W / 2; s.py = s.H / 2;
  s.pSpeed = 5; s.pHealth = 100; s.pMaxHealth = 100;
  s.pShield = 50; s.pMaxShield = 50;
  s.pFireRate = 8; s.pFireTimer = 0;
  s.pWeapon = 1; s.pInvincible = 60; s.pTrail = [];
  s.score = 0; s.level = 1; s.wave = 1;
  s.combo = 1; s.maxCombo = 1; s.comboTimer = 0;
  s.kills = 0; s.shotsFired = 0; s.shotsHit = 0;
  s.startTime = Date.now();
  s.bombs = 3;
  s.waveTotal = 0; s.waveSpawned = 0; s.waveKilled = 0;
  s.waveDelay = 0;
  s.shake = 0; s.shakeX = 0; s.shakeY = 0;
  s.isBossWave = false; s.bossAlive = false; s.bossRef = null;
  s.levelComplete = false; s.levelTransitionTimer = 0;
  s.bossIntroTimer = 0; s.bossName = '';
  s.bullets = []; s.enemyBullets = []; s.enemies = [];
  s.particles = []; s.powerUps = [];

  const cfg = getLevelConfig(1);
  s.wavesInLevel = cfg.wavesPerLevel;

  initStars(s);
  showLevelIntro(s);
}

// ─── show level intro ───
function showLevelIntro(s) {
  s.phase = 'levelIntro';
  s.levelTransitionTimer = 150; // ~2.5 seconds
  s.bannerText = `DARAJA ${s.level}`;
  s.bannerSub = `${s.wavesInLevel} ta to'lqin + BOSS`;
  s.showBanner = true;
  s.bannerTimer = 150;
}

// ─── start next wave within level ───
function startWave(s) {
  const cfg = getLevelConfig(s.level);
  const isLast = s.wave > cfg.wavesPerLevel;

  if (isLast) {
    // Boss wave!
    startBossWave(s);
    return;
  }

  // Normal wave
  s.isBossWave = false;
  const baseEnemies = 4 + s.wave * 2 + (s.level - 1) * 3;
  s.waveTotal = baseEnemies;
  s.waveSpawned = 0;
  s.waveKilled = 0;
  s.bannerText = `TO'LQIN ${s.wave}/${cfg.wavesPerLevel}`;
  s.bannerSub = `DARAJA ${s.level}`;
  s.showBanner = true;
  s.bannerTimer = 90;
}

// ─── start boss wave ───
function startBossWave(s) {
  s.isBossWave = true;
  s.bossAlive = false; // will be true once boss spawns
  s.waveTotal = 1; // just the boss (+ minions spawn during fight)
  s.waveSpawned = 0;
  s.waveKilled = 0;

  const cfg = getLevelConfig(s.level);
  s.bossName = cfg.boss.name;

  // Boss intro screen
  s.phase = 'bossIntro';
  s.bossIntroTimer = 120; // 2 seconds
  s.bannerText = `⚠️ ${cfg.boss.name}`;
  s.bannerSub = 'BOSS KELMOQDA!';
  s.showBanner = true;
  s.bannerTimer = 120;
}

// ─── spawn boss ───
function spawnBoss(s) {
  const cfg = getLevelConfig(s.level);
  const b = cfg.boss;
  const hp = Math.floor(b.hp * cfg.hpScale);

  const boss = {
    x: s.W / 2, y: -80,
    w: b.w, h: b.h,
    hp, maxHp: hp,
    speed: b.speed,
    score: b.score * s.level,
    color: b.color,
    fireRate: b.fireRate,
    fireTimer: 60,
    shape: b.shape,
    type: 'boss',
    movePattern: 'boss',
    zigTimer: 0, zigDir: 1, flash: 0,
    isBoss: true,
    bossName: b.name,
    pattern: b.pattern,
    phases: b.phases,
    currentPhase: 1,
    phaseTimer: 0,
    enteringY: s.H * 0.2,
    entering: true,
    spinAngle: 0,
    minionTimer: 0,
  };

  s.enemies.push(boss);
  s.bossRef = boss;
  s.bossAlive = true;
  s.waveSpawned = 1;
}

// ─── enemy spawning ───
function spawnEnemy(s, type) {
  const d = ENEMY_DEFS[type];
  if (!d) return;
  const side = Math.floor(Math.random() * 4);
  let x, y;
  if (side === 0) { x = Math.random() * s.W; y = -50; }
  else if (side === 1) { x = s.W + 50; y = Math.random() * s.H; }
  else if (side === 2) { x = Math.random() * s.W; y = s.H + 50; }
  else { x = -50; y = Math.random() * s.H; }
  const hpMult = 1 + (s.level - 1) * 0.3 + (s.wave - 1) * 0.05;
  const hp = Math.floor(d.hp * hpMult);
  s.enemies.push({
    x, y, w: d.w, h: d.h,
    hp, maxHp: hp,
    speed: d.speed + (s.level - 1) * 0.15 + (s.wave - 1) * 0.05,
    score: d.score, color: d.color,
    fireRate: d.fireRate,
    fireTimer: Math.random() * (d.fireRate || 100),
    shape: d.shape, type,
    movePattern: Math.random() < 0.3 ? 'zigzag' : 'chase',
    zigTimer: 0, zigDir: 1, flash: 0,
    isBoss: false,
  });
}

function pickEnemyType(level, wave) {
  const r = Math.random();
  if (level <= 1 && wave <= 2) return r < 0.7 ? 'basic' : 'fast';
  if (level <= 2) return r < 0.35 ? 'basic' : r < 0.55 ? 'shooter' : r < 0.8 ? 'fast' : 'tank';
  if (level <= 4) return r < 0.2 ? 'basic' : r < 0.4 ? 'shooter' : r < 0.6 ? 'fast' : r < 0.8 ? 'tank' : r < 0.9 ? 'sniper' : 'swarm';
  return r < 0.15 ? 'basic' : r < 0.3 ? 'shooter' : r < 0.45 ? 'fast' : r < 0.6 ? 'tank' : r < 0.75 ? 'sniper' : 'swarm';
}

// ─── entity factories ───
function addBullet(s, x, y, angle, speed = 12, color = '#0ff', dmg = 10, size = 3) {
  s.bullets.push({
    x, y,
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    color, dmg, size, life: 100, trail: [],
  });
  s.shotsFired++;
}

function addEnemyBullet(s, x, y, angle, speed = 4, color = '#ff003c', size = 4) {
  s.enemyBullets.push({
    x, y,
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    color, size, life: 250,
  });
}

function addParticles(s, x, y, color, count = 10, spd = 3, life = 40) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = Math.random() * spd + 1;
    s.particles.push({
      x, y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      color, size: Math.random() * 4 + 1,
      life: Math.random() * life + life / 2,
      maxLife: life, decay: 0.96,
    });
  }
}

function addExplosion(s, x, y, scale = 1) {
  for (const c of ['#ff003c', '#ff6b6b', '#ff0', '#ffa500', '#fff']) {
    addParticles(s, x, y, c, Math.floor(8 * scale), 5 * scale, 50);
  }
  s.particles.push({
    x, y, vx: 0, vy: 0, color: '#fff',
    size: 5, life: 20, maxLife: 20,
    isRing: true, ringSize: 5, ringGrowth: 8 * scale, decay: 1,
  });
}

function addPowerUp(s, x, y) {
  const types = ['health', 'shield', 'weapon', 'bomb', 'speed'];
  const wts = [30, 25, 20, 10, 15];
  let total = wts.reduce((a, b) => a + b), r = Math.random() * total, type = types[0];
  for (let i = 0; i < wts.length; i++) { r -= wts[i]; if (r <= 0) { type = types[i]; break; } }
  const colors = { health: '#ff003c', shield: '#0096ff', weapon: '#ff0', bomb: '#f0f', speed: '#0f0' };
  const labels = { health: '❤️', shield: '🛡️', weapon: '⚡', bomb: '💣', speed: '🏃' };
  s.powerUps.push({ x, y, type, color: colors[type], label: labels[type], size: 15, life: 600, pulse: 0, vy: 0.5 });
}

function applyPowerUp(s, type) {
  let text = '';
  if (type === 'health')  { s.pHealth = Math.min(s.pMaxHealth, s.pHealth + 30); text = '❤️ HEALTH +30'; }
  if (type === 'shield')  { s.pShield = s.pMaxShield; text = '🛡️ SHIELD MAX'; }
  if (type === 'weapon')  { s.pWeapon = Math.min(5, s.pWeapon + 1); text = '⚡ WEAPON LVL ' + s.pWeapon; }
  if (type === 'bomb')    { s.bombs++; text = '💣 BOMB +1'; }
  if (type === 'speed')   { s.pSpeed = Math.min(8, s.pSpeed + 0.5); text = '🏃 SPEED UP'; }
  s.notifText = text; s.showNotif = true; s.notifTimer = 90;
  addParticles(s, s.px, s.py, '#0f0', 20, 4, 30);
}

function damagePlayer(s, amount) {
  if (s.pInvincible > 0) return;
  if (s.pShield > 0) {
    const absorbed = Math.min(s.pShield, amount * 0.6);
    s.pShield -= absorbed;
    amount -= absorbed;
  }
  s.pHealth -= amount;
  s.pInvincible = 30;
  s.shake = 10;
  s.combo = 1;
  audio.hit();
  addParticles(s, s.px, s.py, '#ff003c', 15, 3, 25);
  if (s.pHealth <= 0) {
    s.phase = 'over';
    audio.bigExplosion();
  }
}

// ─── Boss attack patterns ───
function bossAttack(s, e) {
  const ang = Math.atan2(s.py - e.y, s.px - e.x);
  const phase = e.currentPhase;

  switch (e.pattern) {
    case 'spiral':
      e.spinAngle += 0.3;
      for (let i = 0; i < 3 + phase; i++) {
        const a = e.spinAngle + (Math.PI * 2 / (3 + phase)) * i;
        addEnemyBullet(s, e.x, e.y, a, 3.5 + phase * 0.5, e.color, 5);
      }
      break;

    case 'burst':
      // aimed burst + radial
      for (let i = -2; i <= 2; i++) {
        addEnemyBullet(s, e.x, e.y, ang + i * 0.15, 5, '#ff003c', 4);
      }
      if (phase >= 2) {
        for (let i = 0; i < 6; i++) {
          addEnemyBullet(s, e.x, e.y, (Math.PI * 2 / 6) * i, 3, e.color, 3);
        }
      }
      break;

    case 'ring':
      // expanding ring of bullets
      const count = 10 + phase * 4;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 / count) * i + e.spinAngle;
        addEnemyBullet(s, e.x, e.y, a, 2.5 + phase * 0.5, e.color, 5);
      }
      e.spinAngle += 0.15;
      break;

    case 'cross':
      // cross pattern + aimed shots
      e.spinAngle += 0.08;
      for (let i = 0; i < 4; i++) {
        const a = e.spinAngle + (Math.PI / 2) * i;
        addEnemyBullet(s, e.x, e.y, a, 4, '#ff6600', 5);
        addEnemyBullet(s, e.x, e.y, a, 3, '#ff0', 3);
      }
      if (phase >= 2) {
        addEnemyBullet(s, e.x, e.y, ang, 5.5, '#fff', 6);
      }
      if (phase >= 3) {
        for (let i = 0; i < 8; i++) {
          addEnemyBullet(s, e.x, e.y, (Math.PI * 2 / 8) * i + e.spinAngle * 2, 2.5, '#f0f', 4);
        }
      }
      break;

    case 'chaos':
      // everything at once
      e.spinAngle += 0.12;
      const n = 6 + phase * 3;
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 / n) * i + e.spinAngle;
        addEnemyBullet(s, e.x, e.y, a, 2 + Math.random() * 3, e.color, 4 + phase);
      }
      // aimed triple
      for (let i = -1; i <= 1; i++) {
        addEnemyBullet(s, e.x, e.y, ang + i * 0.2, 5, '#ff003c', 5);
      }
      break;
  }
}

// ─── main tick ───
export function tick(s) {
  // Handle intro timers
  if (s.phase === 'levelIntro') {
    s.levelTransitionTimer--;
    if (s.bannerTimer > 0) s.bannerTimer--;
    if (s.bannerTimer <= 0) s.showBanner = false;
    // update stars
    for (const st of s.stars) { st.y += st.speed; if (st.y > s.H) { st.y = 0; st.x = Math.random() * s.W; } }
    if (s.levelTransitionTimer <= 0) {
      s.phase = 'playing';
      startWave(s);
    }
    return;
  }

  if (s.phase === 'bossIntro') {
    s.bossIntroTimer--;
    if (s.bannerTimer > 0) s.bannerTimer--;
    if (s.bannerTimer <= 0) s.showBanner = false;
    for (const st of s.stars) { st.y += st.speed; if (st.y > s.H) { st.y = 0; st.x = Math.random() * s.W; } }
    if (s.bossIntroTimer <= 0) {
      s.phase = 'playing';
      spawnBoss(s);
    }
    return;
  }

  if (s.phase !== 'playing') return;

  // timers
  if (s.bannerTimer > 0) { s.bannerTimer--; if (s.bannerTimer <= 0) s.showBanner = false; }
  if (s.notifTimer > 0)  { s.notifTimer--;  if (s.notifTimer <= 0) s.showNotif = false; }

  // ─── player movement ───
  let dx = 0, dy = 0;
  if (s.isMobile && (s.joyX !== 0 || s.joyY !== 0)) {
    dx = s.joyX;
    dy = s.joyY;
  } else {
    if (s.keys['w'] || s.keys['arrowup'])    dy -= 1;
    if (s.keys['s'] || s.keys['arrowdown'])  dy += 1;
    if (s.keys['a'] || s.keys['arrowleft'])  dx -= 1;
    if (s.keys['d'] || s.keys['arrowright']) dx += 1;
    if (dx || dy) { const l = Math.hypot(dx, dy); dx /= l; dy /= l; }
  }
  s.px = Math.max(s.pw, Math.min(s.W - s.pw, s.px + dx * s.pSpeed));
  s.py = Math.max(s.ph, Math.min(s.H - s.ph, s.py + dy * s.pSpeed));
  s.pTrail.unshift({ x: s.px, y: s.py });
  if (s.pTrail.length > 15) s.pTrail.pop();

  // ─── player shooting ───
  if (s.pFireTimer > 0) s.pFireTimer--;

  // Auto-aiming for mobile
  if (s.isMobile) {
    s.mDown = s.enemies.length > 0;
    if (s.mDown) {
      let closest = null;
      let minDist = Infinity;
      for (const e of s.enemies) {
        const dist = Math.hypot(e.x - s.px, e.y - s.py);
        if (dist < minDist) {
          minDist = dist;
          closest = e;
        }
      }
      if (closest) {
        s.mx = closest.x;
        s.my = closest.y;
      }
    } else {
      s.mx = s.px;
      s.my = s.py - 100;
    }
  }

  if ((s.mDown || s.keys[' ']) && s.pFireTimer <= 0) {
    const a = Math.atan2(s.my - s.py, s.mx - s.px);
    audio.shoot();
    if (s.pWeapon === 1) { addBullet(s, s.px, s.py, a); }
    else if (s.pWeapon === 2) { addBullet(s, s.px, s.py, a - 0.1); addBullet(s, s.px, s.py, a + 0.1); }
    else {
      addBullet(s, s.px, s.py, a); addBullet(s, s.px, s.py, a - 0.15); addBullet(s, s.px, s.py, a + 0.15);
      if (s.pWeapon >= 4) { addBullet(s, s.px, s.py, a - 0.3, 10, '#ff0', 8, 2); addBullet(s, s.px, s.py, a + 0.3, 10, '#ff0', 8, 2); }
    }
    s.pFireTimer = s.pFireRate;
  }

  // ─── bomb ───
  if (s.keys['e'] && s.bombs > 0) {
    s.keys['e'] = false;
    s.bombs--;
    audio.bomb();
    s.shake = 20;
    for (const e of s.enemies) {
      if (e.isBoss) {
        // Bombs deal 15% of boss max HP
        e.hp -= Math.floor(e.maxHp * 0.15);
        e.flash = 10;
        addExplosion(s, e.x, e.y, 2);
      } else {
        addExplosion(s, e.x, e.y, 2);
        s.score += e.score; s.kills++; s.waveKilled++;
        if (Math.random() < 0.3) addPowerUp(s, e.x, e.y);
      }
    }
    // Remove non-boss enemies
    s.enemies = s.enemies.filter(e => e.isBoss);
    s.enemyBullets.length = 0;
    s.particles.push({ x: s.W/2, y: s.H/2, vx:0, vy:0, color:'#fff', size:1, life:15, maxLife:15, isFlash:true, decay:1 });
  }

  if (s.pInvincible > 0) s.pInvincible--;
  if (s.pShield < s.pMaxShield) s.pShield += 0.02;
  if (s.comboTimer > 0) s.comboTimer--;
  else if (s.combo > 1) s.combo = Math.max(1, s.combo - 1);

  // ─── bullets ───
  for (let i = s.bullets.length - 1; i >= 0; i--) {
    const b = s.bullets[i];
    b.x += b.vx; b.y += b.vy; b.life--;
    b.trail.unshift({ x: b.x, y: b.y });
    if (b.trail.length > 6) b.trail.pop();
    if (b.life <= 0 || b.x < -50 || b.x > s.W + 50 || b.y < -50 || b.y > s.H + 50)
      s.bullets.splice(i, 1);
  }

  // ─── enemy bullets ───
  for (let i = s.enemyBullets.length - 1; i >= 0; i--) {
    const b = s.enemyBullets[i];
    b.x += b.vx; b.y += b.vy; b.life--;
    if (b.life <= 0 || b.x < -50 || b.x > s.W + 50 || b.y < -50 || b.y > s.H + 50) {
      s.enemyBullets.splice(i, 1); continue;
    }
    if (Math.hypot(b.x - s.px, b.y - s.py) < s.pw) {
      s.enemyBullets.splice(i, 1);
      damagePlayer(s, 15);
    }
  }

  // ─── enemies ───
  for (let i = s.enemies.length - 1; i >= 0; i--) {
    const e = s.enemies[i];

    // ── Boss movement ──
    if (e.isBoss) {
      if (e.entering) {
        // Fly in from top
        e.y += 1.5;
        if (e.y >= e.enteringY) {
          e.entering = false;
        }
      } else {
        // Boss movement: orbit around center area
        e.phaseTimer++;
        const orbitSpeed = 0.01 + e.currentPhase * 0.005;
        const cx = s.W / 2;
        const cy = s.H * 0.25;
        const rx = s.W * 0.3;
        const ry = s.H * 0.1;
        e.x = cx + Math.cos(e.phaseTimer * orbitSpeed) * rx;
        e.y = cy + Math.sin(e.phaseTimer * orbitSpeed * 1.5) * ry;

        // Boss phase transitions
        const hpRatio = e.hp / e.maxHp;
        if (e.phases >= 2 && hpRatio < 0.5 && e.currentPhase < 2) {
          e.currentPhase = 2;
          e.fireRate = Math.max(15, e.fireRate - 10);
          s.shake = 15;
          addExplosion(s, e.x, e.y, 2);
          s.notifText = '⚠️ BOSS PHASE 2!'; s.showNotif = true; s.notifTimer = 90;
        }
        if (e.phases >= 3 && hpRatio < 0.25 && e.currentPhase < 3) {
          e.currentPhase = 3;
          e.fireRate = Math.max(10, e.fireRate - 10);
          s.shake = 20;
          addExplosion(s, e.x, e.y, 3);
          s.notifText = '🔥 BOSS PHASE 3!'; s.showNotif = true; s.notifTimer = 90;
        }

        // Boss shooting
        e.fireTimer--;
        if (e.fireTimer <= 0) {
          e.fireTimer = e.fireRate;
          bossAttack(s, e);
        }

        // Boss spawns minions
        e.minionTimer++;
        const minionInterval = 180 - e.currentPhase * 30;
        if (e.minionTimer >= minionInterval) {
          e.minionTimer = 0;
          const mType = pickEnemyType(s.level, s.wave);
          spawnEnemy(s, mType);
        }
      }
    }
    // ── Normal enemy movement ──
    else {
      const ang = Math.atan2(s.py - e.y, s.px - e.x);
      if (e.movePattern === 'zigzag') {
        e.zigTimer++;
        if (e.zigTimer > 60) { e.zigDir *= -1; e.zigTimer = 0; }
        const perp = ang + Math.PI / 2;
        e.x += Math.cos(ang) * e.speed + Math.cos(perp) * e.speed * e.zigDir;
        e.y += Math.sin(ang) * e.speed + Math.sin(perp) * e.speed * e.zigDir;
      } else {
        e.x += Math.cos(ang) * e.speed;
        e.y += Math.sin(ang) * e.speed;
      }
      // shooting
      if (e.fireRate > 0) {
        e.fireTimer--;
        if (e.fireTimer <= 0) {
          e.fireTimer = e.fireRate;
          addEnemyBullet(s, e.x, e.y, ang);
        }
      }
    }

    if (e.flash > 0) e.flash--;

    // player collision
    if (Math.hypot(e.x - s.px, e.y - s.py) < (s.pw + e.w) / 2) {
      damagePlayer(s, e.isBoss ? 30 : 20);
      if (!e.isBoss) e.hp -= 30;
      s.shake = 8;
    }

    // bullet collision
    for (let j = s.bullets.length - 1; j >= 0; j--) {
      const b = s.bullets[j];
      if (Math.hypot(b.x - e.x, b.y - e.y) < e.w) {
        e.hp -= b.dmg; e.flash = 5; s.shotsHit++;
        s.bullets.splice(j, 1);
        addParticles(s, b.x, b.y, e.color, 4, 2, 15);
        audio.hit();
      }
    }

    // death
    if (e.hp <= 0) {
      if (e.isBoss) {
        // BOSS DEFEATED!
        addExplosion(s, e.x, e.y, 5);
        // Multiple explosions cascade
        for (let k = 0; k < 8; k++) {
          setTimeout(() => {
            addExplosion(s, e.x + (Math.random() - 0.5) * 100, e.y + (Math.random() - 0.5) * 100, 2);
          }, k * 100);
        }
        audio.bigExplosion();
        s.shake = 25;
        s.score += e.score * s.combo;
        s.kills++;
        s.bossAlive = false;
        s.bossRef = null;

        // Drop tons of power-ups
        for (let p = 0; p < 5; p++) {
          addPowerUp(s, e.x + (Math.random() - 0.5) * 80, e.y + (Math.random() - 0.5) * 80);
        }

        // Heal player reward
        s.pHealth = Math.min(s.pMaxHealth, s.pHealth + 50);
        s.pShield = s.pMaxShield;
        s.bombs = Math.min(s.bombs + 2, 5);

        s.notifText = `🏆 ${e.bossName} YO'Q QILINDI!`;
        s.showNotif = true; s.notifTimer = 150;

        // Level complete!
        s.levelComplete = true;
        s.waveDelay = 0;
      } else {
        addExplosion(s, e.x, e.y, 1);
        audio.explosion();
        s.combo++; s.comboTimer = 120;
        if (s.combo > s.maxCombo) s.maxCombo = s.combo;
        s.score += e.score * s.combo;
        s.kills++; s.waveKilled++;
        if (Math.random() < 0.15) addPowerUp(s, e.x, e.y);
      }
      s.enemies.splice(i, 1);
    }
  }

  // ─── particles ───
  for (let i = s.particles.length - 1; i >= 0; i--) {
    const p = s.particles[i];
    p.x += p.vx; p.y += p.vy; p.life--;
    p.vx *= p.decay; p.vy *= p.decay;
    if (p.isRing) p.ringSize += p.ringGrowth;
    if (p.life <= 0) s.particles.splice(i, 1);
  }

  // ─── power-ups ───
  for (let i = s.powerUps.length - 1; i >= 0; i--) {
    const p = s.powerUps[i];
    p.life--; p.pulse += 0.1; p.y += p.vy;
    if (p.life <= 0) { s.powerUps.splice(i, 1); continue; }
    if (Math.hypot(p.x - s.px, p.y - s.py) < 35) {
      applyPowerUp(s, p.type);
      s.powerUps.splice(i, 1);
      audio.powerUp();
    }
  }

  // ─── stars ───
  for (const st of s.stars) {
    st.y += st.speed;
    if (st.y > s.H) { st.y = 0; st.x = Math.random() * s.W; }
  }

  // ─── wave / level progression ───
  if (s.levelComplete) {
    // Wait a bit then advance level
    s.waveDelay++;
    if (s.waveDelay > 120) {
      s.levelComplete = false;
      s.waveDelay = 0;
      s.level++;
      s.wave = 1;
      s.isBossWave = false;

      // Clear remaining enemies and bullets
      s.enemies = [];
      s.enemyBullets = [];

      const cfg = getLevelConfig(s.level);
      s.wavesInLevel = cfg.wavesPerLevel;
      showLevelIntro(s);
    }
  } else if (!s.isBossWave) {
    // Normal wave spawning
    if (s.waveSpawned < s.waveTotal) {
      if (Math.random() < 0.02 + s.wave * 0.005 + s.level * 0.003) {
        const type = pickEnemyType(s.level, s.wave);
        spawnEnemy(s, type);
        s.waveSpawned++;
      }
    } else if (s.waveKilled >= s.waveTotal && s.enemies.length === 0) {
      s.waveDelay++;
      if (s.waveDelay > 60) {
        s.wave++;
        s.waveDelay = 0;
        startWave(s);
      }
    }
  }
  // Boss wave: boss is already spawned, just wait for it to die

  // ─── screen shake ───
  if (s.shake > 0) {
    s.shakeX = (Math.random() - 0.5) * s.shake;
    s.shakeY = (Math.random() - 0.5) * s.shake;
    s.shake *= 0.9;
    if (s.shake < 0.5) s.shake = 0;
  } else { s.shakeX = 0; s.shakeY = 0; }
}
