import { useRef, useCallback, useEffect, useState } from 'react';
import { createState, initStars, startGame, tick } from './engine';
import { render, renderMenuBg, renderIntroBg } from './renderer';

export default function Game() {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const rafRef = useRef(null);

  const joystickRef = useRef({
    active: false,
    identifier: null,
    startX: 0,
    startY: 0,
    x: 0,
    y: 0,
  });
  const jsContainerRef = useRef(null);
  const jsKnobRef = useRef(null);

  const [phase, setPhase] = useState('menu');
  const [mobileMode, setMobileMode] = useState(false);
  const [hud, setHud] = useState({
    score: 0, level: 1, wave: 1, wavesInLevel: 4,
    combo: 1, enemies: 0,
    healthPct: 100, shieldPct: 100, bombs: 3,
    isBossWave: false, bossName: '',
    bossHpPct: 100, bossPhase: 1,
  });
  const [banner, setBanner] = useState({ show: false, text: '', sub: '' });
  const [notif, setNotif] = useState({ show: false, text: '' });
  const [stats, setStats] = useState({
    score: 0, level: 1, wave: 1, kills: 0, accuracy: 0, maxCombo: 1, time: 0,
  });

  // ─── init ───
  useEffect(() => {
    const c = canvasRef.current;
    const resize = () => {
      c.width = window.innerWidth;
      c.height = window.innerHeight;
      if (stateRef.current) {
        stateRef.current.W = c.width;
        stateRef.current.H = c.height;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const s = createState(c.width, c.height);
    s.isMobile = false; // dynamically detect on touchstart
    initStars(s);
    stateRef.current = s;

    const onKD = (e) => {
      if (e.key) {
        s.keys[e.key.toLowerCase()] = true;
        if (e.key === ' ') e.preventDefault();
      }
    };
    const onKU = (e) => {
      if (e.key) {
        s.keys[e.key.toLowerCase()] = false;
      }
    };
    const onMM = (e) => { s.mx = e.clientX; s.my = e.clientY; };
    const onMD = () => { s.mDown = true; };
    const onMU = () => { s.mDown = false; };

    // Mobile touch controls listeners
    const onTS = (e) => {
      // Switch dynamically to mobile mode if a touch starts
      if (!s.isMobile) {
        s.isMobile = true;
        setMobileMode(true);
      }
      if (s.phase !== 'playing') return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.clientX < window.innerWidth / 2 && !joystickRef.current.active) {
          joystickRef.current = {
            active: true,
            identifier: touch.identifier,
            startX: touch.clientX,
            startY: touch.clientY,
            x: 0, y: 0,
          };
          if (jsContainerRef.current) {
            jsContainerRef.current.style.display = 'block';
            jsContainerRef.current.style.left = `${touch.clientX - 50}px`;
            jsContainerRef.current.style.top = `${touch.clientY - 50}px`;
          }
          if (jsKnobRef.current) jsKnobRef.current.style.transform = 'translate(0px, 0px)';
          e.preventDefault();
        }
      }
    };

    const onTM = (e) => {
      if (s.phase !== 'playing') return;
      if (joystickRef.current.active) {
        let moveTouch = null;
        for (let i = 0; i < e.touches.length; i++) {
          if (e.touches[i].identifier === joystickRef.current.identifier) {
            moveTouch = e.touches[i];
            break;
          }
        }
        if (moveTouch) {
          const dx = moveTouch.clientX - joystickRef.current.startX;
          const dy = moveTouch.clientY - joystickRef.current.startY;
          const dist = Math.hypot(dx, dy);
          const maxDist = 50;
          let forceX = dx, forceY = dy;
          if (dist > maxDist) {
            forceX = (dx / dist) * maxDist;
            forceY = (dy / dist) * maxDist;
          }
          s.joyX = forceX / maxDist;
          s.joyY = forceY / maxDist;
          if (jsKnobRef.current) jsKnobRef.current.style.transform = `translate(${forceX}px, ${forceY}px)`;
          e.preventDefault();
        }
      }
    };

    const onTE = (e) => {
      if (joystickRef.current.active) {
        let ended = false;
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === joystickRef.current.identifier) { ended = true; break; }
        }
        if (ended) {
          joystickRef.current.active = false;
          joystickRef.current.identifier = null;
          s.joyX = 0; s.joyY = 0;
          if (jsContainerRef.current) jsContainerRef.current.style.display = 'none';
          e.preventDefault();
        }
      }
    };

    window.addEventListener('keydown', onKD);
    window.addEventListener('keyup', onKU);
    window.addEventListener('mousemove', onMM);
    window.addEventListener('mousedown', onMD);
    window.addEventListener('mouseup', onMU);

    window.addEventListener('touchstart', onTS, { passive: false });
    window.addEventListener('touchmove', onTM, { passive: false });
    window.addEventListener('touchend', onTE, { passive: false });
    window.addEventListener('touchcancel', onTE, { passive: false });

    const ctx = c.getContext('2d');
    const menuLoop = () => {
      if (stateRef.current.phase !== 'menu') return;
      renderMenuBg(ctx, stateRef.current);
      rafRef.current = requestAnimationFrame(menuLoop);
    };
    menuLoop();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKD);
      window.removeEventListener('keyup', onKU);
      window.removeEventListener('mousemove', onMM);
      window.removeEventListener('mousedown', onMD);
      window.removeEventListener('mouseup', onMU);
      window.removeEventListener('touchstart', onTS);
      window.removeEventListener('touchmove', onTM);
      window.removeEventListener('touchend', onTE);
      window.removeEventListener('touchcancel', onTE);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // ─── game loop ───
  const gameLoop = useCallback(() => {
    const s = stateRef.current;
    const c = canvasRef.current;
    if (!s || !c) return;
    const ctx = c.getContext('2d');

    const activePhases = ['playing', 'levelIntro', 'bossIntro'];
    if (!activePhases.includes(s.phase)) return;

    tick(s);

    // Render based on phase
    if (s.phase === 'levelIntro' || s.phase === 'bossIntro') {
      renderIntroBg(ctx, s);
    } else {
      render(ctx, s);
    }

    // Sync React state
    if (Math.random() < 0.35) {
      const bossEnemy = s.bossRef;
      setHud({
        score: s.score,
        level: s.level,
        wave: s.wave,
        wavesInLevel: s.wavesInLevel,
        combo: s.combo,
        enemies: s.enemies.length,
        healthPct: (s.pHealth / s.pMaxHealth) * 100,
        shieldPct: (s.pShield / s.pMaxShield) * 100,
        bombs: s.bombs,
        isBossWave: s.isBossWave && s.bossAlive,
        bossName: s.bossName,
        bossHpPct: bossEnemy ? (bossEnemy.hp / bossEnemy.maxHp) * 100 : 0,
        bossPhase: bossEnemy ? bossEnemy.currentPhase : 1,
      });
    }

    // Sync phase
    setPhase(s.phase);

    if (s.showBanner) setBanner({ show: true, text: s.bannerText, sub: s.bannerSub });
    else setBanner(prev => prev.show ? { show: false, text: '', sub: '' } : prev);

    if (s.showNotif) setNotif({ show: true, text: s.notifText });
    else setNotif(prev => prev.show ? { show: false, text: '' } : prev);

    // Game over stats
    if (s.phase === 'over') {
      const elapsed = Math.floor((Date.now() - s.startTime) / 1000);
      const acc = s.shotsFired > 0 ? Math.round(s.shotsHit / s.shotsFired * 100) : 0;
      setStats({ score: s.score, level: s.level, wave: s.wave, kills: s.kills, accuracy: acc, maxCombo: s.maxCombo, time: elapsed });
      return;
    }

    rafRef.current = requestAnimationFrame(gameLoop);
  }, []);

  const handleStart = useCallback(() => {
    const s = stateRef.current;
    cancelAnimationFrame(rafRef.current);
    startGame(s);
    setPhase('levelIntro');
    rafRef.current = requestAnimationFrame(gameLoop);
  }, [gameLoop]);

  const handleRestart = useCallback(() => {
    const s = stateRef.current;
    cancelAnimationFrame(rafRef.current);
    startGame(s);
    setPhase('levelIntro');
    rafRef.current = requestAnimationFrame(gameLoop);
  }, [gameLoop]);

  const isActive = phase === 'playing' || phase === 'levelIntro' || phase === 'bossIntro';

  return (
    <>
      <canvas ref={canvasRef} id="gameCanvas" />
      <div className="scanlines" />
      <div className="vignette" />

      {/* ─── HUD ─── */}
      {isActive && (
        <div className="hud">
          <div className="hud-left">
            <div className="hud-label">SCORE</div>
            <div className="hud-value">{hud.score.toLocaleString()}</div>
            <div style={{ marginTop: 4 }}>
              <div className="hud-label">HEALTH</div>
              <div className="bar-outer health-bar-outer">
                <div className="health-bar-inner" style={{ width: `${hud.healthPct}%` }} />
              </div>
            </div>
            <div>
              <div className="hud-label">SHIELD</div>
              <div className="bar-outer shield-bar-outer">
                <div className="shield-bar-inner" style={{ width: `${hud.shieldPct}%` }} />
              </div>
            </div>
            <div>
              <div className="hud-label">BOMBS</div>
              <div className="hud-value bombs-display">{'💣'.repeat(hud.bombs)}</div>
            </div>
          </div>
          <div className="hud-center">
            <div className="hud-label">DARAJA</div>
            <div className="hud-value level-value">{hud.level}</div>
            <div className="hud-label" style={{ marginTop: 4 }}>TO'LQIN</div>
            <div className="hud-value" style={{ fontSize: 16 }}>
              {hud.isBossWave ? 'BOSS' : `${hud.wave}/${hud.wavesInLevel}`}
            </div>
          </div>
          <div className="hud-right">
            <div className="hud-label">COMBO</div>
            <div className="hud-value combo">x{hud.combo}</div>
            <div className="hud-label" style={{ marginTop: 8 }}>ENEMIES</div>
            <div className="hud-value" style={{ fontSize: 18 }}>{hud.enemies}</div>
          </div>
        </div>
      )}

      {/* ─── Boss Health Bar (big, centered) ─── */}
      {hud.isBossWave && phase === 'playing' && (
        <div className="boss-hud">
          <div className="boss-hud-name">{hud.bossName}</div>
          <div className="boss-hud-bar-outer">
            <div
              className="boss-hud-bar-inner"
              style={{ width: `${hud.bossHpPct}%` }}
            />
          </div>
          {hud.bossPhase > 1 && (
            <div className="boss-hud-phase">PHASE {hud.bossPhase}</div>
          )}
        </div>
      )}

      {/* ─── Wave / Level Banner ─── */}
      <div className={`wave-banner ${banner.show ? 'show' : ''}`}>
        <div className="wave-sub">{banner.sub}</div>
        <div className="wave-num">{banner.text}</div>
      </div>

      {/* ─── Power-up Notification ─── */}
      <div className={`powerup-notif ${notif.show ? 'show' : ''}`}>
        {notif.text}
      </div>

      {/* ─── Level Intro Overlay ─── */}
      {phase === 'levelIntro' && (
        <div className="level-intro-overlay">
          <div className="level-intro-sub">YANGI DARAJA</div>
          <div className="level-intro-num">DARAJA {hud.level}</div>
          <div className="level-intro-info">{hud.wavesInLevel} ta to'lqin + BOSS</div>
        </div>
      )}

      {/* ─── Boss Intro Overlay ─── */}
      {phase === 'bossIntro' && (
        <div className="boss-intro-overlay">
          <div className="boss-intro-warning">⚠️ DIQQAT ⚠️</div>
          <div className="boss-intro-name">{hud.bossName}</div>
          <div className="boss-intro-sub">BOSS KELMOQDA!</div>
        </div>
      )}

      {/* ─── Start Screen ─── */}
      <div className={`screen-overlay ${phase !== 'menu' ? 'hidden' : ''}`}>
        <div className="game-title">COSMIC<br />DESTROYER</div>
        <div className="subtitle">⚡ Super O'yin ⚡</div>
        <button className="start-btn" onClick={handleStart}>🚀 BOSHLASH</button>
        <div className="controls-info">
          {mobileMode ? (
            <>
              <p>Ekran chap tomonida — <span className="key">JOYSTICK</span></p>
              <p>O'ng tomonda — <span className="key">BOMBA 💣</span> tugmasi</p>
              <p>Nishonga olish — <span className="key">AVTOMATIK ⚡</span></p>
            </>
          ) : (
            <>
              <p><span className="key">WASD</span> yoki <span className="key">↑↓←→</span> — Harakatlanish</p>
              <p><span className="key">MOUSE</span> — Nishonga olish</p>
              <p><span className="key">CLICK</span> yoki <span className="key">SPACE</span> — O'q uzish</p>
              <p><span className="key">E</span> — Mega Bomba 💣</p>
            </>
          )}
          <div style={{ marginTop: 20 }}>
            <button 
              className="toggle-mobile-btn" 
              onClick={() => {
                const next = !mobileMode;
                setMobileMode(next);
                if (stateRef.current) stateRef.current.isMobile = next;
              }}
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.3)',
                color: '#fff',
                padding: '8px 16px',
                borderRadius: '50px',
                cursor: 'pointer',
                fontFamily: 'Rajdhani, sans-serif',
                fontSize: '12px',
                letterSpacing: '1px',
              }}
            >
              {mobileMode ? "🖥️ KOMPYUTER REJIMIGA O'TISH" : "📱 TELEFON REJIMIGA O'TISH"}
            </button>
          </div>
        </div>
      </div>

      {/* ─── Game Over Screen ─── */}
      <div className={`screen-overlay ${phase !== 'over' ? 'hidden' : ''}`}>
        <div className="game-over-title">GAME OVER</div>
        <div className="final-score">{stats.score.toLocaleString()}</div>
        <div className="final-wave">Daraja {stats.level} — Wave {stats.wave}</div>
        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-val">{stats.kills}</div>
            <div className="stat-label">O'ldirilgan</div>
          </div>
          <div className="stat-item">
            <div className="stat-val">{stats.accuracy}%</div>
            <div className="stat-label">Aniqlik</div>
          </div>
          <div className="stat-item">
            <div className="stat-val">x{stats.maxCombo}</div>
            <div className="stat-label">Max Combo</div>
          </div>
          <div className="stat-item">
            <div className="stat-val">{stats.time}s</div>
            <div className="stat-label">Vaqt</div>
          </div>
          <div className="stat-item">
            <div className="stat-val">{stats.level}</div>
            <div className="stat-label">Daraja</div>
          </div>
          <div className="stat-item">
            <div className="stat-val">{stats.wave}</div>
            <div className="stat-label">To'lqin</div>
          </div>
        </div>
        <button className="start-btn" onClick={handleRestart}>🔄 QAYTA BOSHLASH</button>
      </div>

      {/* ─── Mobile Controls ─── */}
      {mobileMode && isActive && (
        <>
          {/* Virtual Joystick Base */}
          <div ref={jsContainerRef} className="joystick-container" style={{ display: 'none' }}>
            <div className="joystick-base">
              <div ref={jsKnobRef} className="joystick-knob" />
            </div>
          </div>

          {/* Virtual Bomb Button */}
          <button 
            className="mobile-bomb-btn"
            onTouchStart={(e) => { e.preventDefault(); if (stateRef.current) stateRef.current.keys['e'] = true; }}
            onMouseDown={(e) => { e.preventDefault(); if (stateRef.current) stateRef.current.keys['e'] = true; }}
          >
            💣
          </button>
        </>
      )}
    </>
  );
}
