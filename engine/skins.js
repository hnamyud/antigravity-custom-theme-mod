window.__AGY_LAZY_SKINS__ = function() {
  let canvas = null;
  let ctx2d = null;
  let styleEl = null;
  let ac = null;
  let rafId = 0;
  let lastDrawMs = 0;
  let activeScene = '';
  let activeShell = null;
  let chatCol = null;
  let sideCells = 0;
  let lastColMeasure = 0;
  let koiState = null;
  let starState = null;
  let cityCache = null;

  const CELL = 15;
  const DIM = 0.24;
  const FPS_MS = 40;

  function hash(a, b = 0, c = 0) {
    let n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647);
    n = (n ^ (n >>> 13)) >>> 0;
    n = Math.imul(n, 1274126177) >>> 0;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function measureColumn(shell) {
    if (!shell) return;
    const sb = shell.querySelector('[data-testid="sidebar-split"] > div:first-child .bg-sidebar');
    if (sb) {
      const sr = sb.getBoundingClientRect();
      sideCells = sr.width > 24 ? Math.round(sr.right / CELL) : 0;
    } else {
      sideCells = 0;
    }
    const hasMsg = shell.querySelector('[data-testid="agent-response"], [data-testid="user-message"]');
    if (!hasMsg) {
      chatCol = null;
      return;
    }
    const comp = shell.querySelector('.surface-composer');
    if (comp) {
      const cr = comp.getBoundingClientRect();
      chatCol = cr.width > 40 ? [cr.left, cr.right] : null;
    } else {
      chatCol = null;
    }
  }

  function colAlpha(px) {
    if (!chatCol) return 1;
    const inside = Math.min(px - chatCol[0], chatCol[1] - px);
    return 1 - (1 - DIM) * Math.max(0, Math.min(1, (inside + CELL) / (3 * CELL)));
  }

  function putCell(c, px, py) {
    const a = Math.max(0, Math.min(1, c.a ?? 1)) * Math.max(c.floor ?? 0, colAlpha(px + CELL * 0.5));
    if (a < 0.015) return;
    ctx2d.globalAlpha = a;
    if (c.bg) {
      ctx2d.fillStyle = c.bg;
      ctx2d.fillRect(px + 1.5, py + 1.5, CELL - 3, CELL - 3);
    }
    if (c.ch) {
      ctx2d.fillStyle = c.fg || '#cbd5e1';
      ctx2d.fillText(c.ch, px + CELL * 0.5, py + CELL * 0.54);
    }
  }

  function getCity(cols, rows) {
    if (cityCache && cityCache.cols === cols && cityCache.rows === rows && cityCache.side === sideCells) {
      return cityCache;
    }
    const mid = sideCells + (cols - sideCells) * 0.5;
    const half = Math.max(1, (cols - sideCells) * 0.5);
    const makeRow = (seed, lo, hi, pow) => {
      const out = [];
      for (let x = 0, b = 0; x < cols; b++) {
        const w = 4 + Math.floor(hash(b, seed) * 5);
        const e = Math.min(1, Math.abs(x + w * 0.5 - mid) / half);
        const h = Math.round(rows * (lo + hi * Math.pow(e, pow) * (0.6 + 0.4 * hash(b, seed + 1))));
        for (let i = 0; i < w && x + i < cols; i++) out[x + i] = [h, x, x + w - 1, b];
        x += w;
      }
      return out;
    };
    cityCache = { cols, rows, side: sideCells, near: makeRow(1, 0.08, 0.52, 2), far: makeRow(5, 0.16, 0.48, 1.4) };
    return cityCache;
  }

  function drawNeonRain(cols, rows, t) {
    const city = getCity(cols, rows);
    const STREET = 3;
    const SMEAR = ['#ff5fa2', '#4fe3ff', '#f3c56b'];
    const WINS = [{ bg: '#f3c56b', fg: '#6a4a10', a: 0.85 }, { bg: '#ffe2a0', fg: '#7a5a18', a: 0.85 }, { bg: '#8fd3ff', fg: '#1d4a6a', a: 0.78 }];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const rowFromBottom = rows - 1 - y;
        let cell = null;
        if (rowFromBottom < STREET) {
          if (rowFromBottom === STREET - 1) cell = { ch: '_', fg: '#3a4570', a: 0.55 };
          else if (hash(x, y, 40 + Math.floor(t * 3)) < 0.03) cell = { ch: 'o', fg: '#a9c4f0', a: 0.52 };
          else if (hash(x, Math.floor(t * 1.6) + y, 41) < 0.13) {
            cell = { ch: rowFromBottom === 1 ? '|' : '~', fg: SMEAR[Math.floor(hash(x, 42) * 3)], a: 0.34 };
          }
        } else {
          const by = rowFromBottom - STREET;
          const nb = city.near[x];
          const fb = city.far[x];
          if (nb && by < nb[0]) {
            if (by === nb[0] - 1) cell = { bg: '#2a3358', fg: '#3a4570', ch: '-', a: 0.92 };
            else if (x > nb[1] && x < nb[2] && by % 2 === 1 && hash(x, by, nb[3] + 9) < 0.36) {
              const blink = hash(x, by, 77 + Math.floor(t * 0.25)) < 0.1 ? 0.3 : 1;
              const wc = WINS[Math.floor(hash(nb[3], by, 13) * 3)];
              cell = { bg: wc.bg, fg: wc.fg, ch: '#', a: wc.a * blink };
            } else {
              cell = { bg: '#1b2242', fg: '#2b355a', ch: ':', a: 0.88 };
            }
          } else if (fb && by < fb[0]) {
            if (by % 2 === 1 && hash(x, by, fb[3] + 31) < 0.22) {
              cell = { bg: '#6a5a3a', fg: '#2a2416', ch: '.', a: 0.5 };
            } else {
              cell = { bg: '#121730', fg: '#1b2140', ch: '.', a: 0.72 };
            }
          } else {
            const q = Math.floor(y - t * 11);
            const track = Math.floor(x + y * 0.3);
            const m = ((q % 3) + 3) % 3;
            if (m < 2 && hash(track, Math.floor(q / 3), 27) < 0.095) {
              cell = { ch: '/', fg: '#a9c4f0', a: m ? 0.62 : 0.28 };
            } else if (hash(x, y, 3) < 0.015) {
              cell = { ch: '.', fg: '#64748b', a: 0.35 + 0.2 * Math.sin(t * 2 + x) };
            }
          }
        }
        if (cell) putCell(cell, x * CELL, y * CELL);
      }
    }
  }

  function ensureKoiState(cols, rows) {
    if (koiState && koiState.cols === cols && koiState.rows === rows) return koiState;
    const kois = [
      { x: cols * 0.22, y: rows * 0.32, ang: 0.35, spd: 2.2, head: '#fb923c', body: '#fed7aa', len: 5 },
      { x: cols * 0.78, y: rows * 0.66, ang: -2.4, spd: 1.9, head: '#f8fafc', body: '#f87171', len: 5 },
      { x: cols * 0.16, y: rows * 0.78, ang: -0.55, spd: 2.5, head: '#facc15', body: '#fef08a', len: 4 },
      { x: cols * 0.82, y: rows * 0.22, ang: 2.6, spd: 1.7, head: '#38bdf8', body: '#bae6fd', len: 4 }
    ];
    const pads = [];
    for (let i = 0; i < 9; i++) {
      pads.push({ x: Math.floor(hash(i, 91) * (cols - 4)) + 2, y: Math.floor(hash(i, 92) * (rows - 4)) + 2, r: i % 2 === 0 ? 2 : 1 });
    }
    koiState = { cols, rows, kois, pads, lastT: 0 };
    return koiState;
  }

  function drawKoiPond(cols, rows, t) {
    const ks = ensureKoiState(cols, rows);
    const dt = ks.lastT ? Math.min(0.1, t - ks.lastT) : 0.04;
    ks.lastT = t;
    const midX = sideCells + (cols - sideCells) * 0.5;
    for (let i = 0; i < ks.kois.length; i++) {
      const k = ks.kois[i];
      k.ang += Math.sin(t * 0.7 + i * 2.1) * 0.38 * dt;
      if (k.x < sideCells + 4) k.ang += 0.8 * dt;
      if (k.x > cols - 4) k.ang += 0.8 * dt;
      if (k.y < 3) k.ang += 0.8 * dt;
      if (k.y > rows - 3) k.ang += 0.8 * dt;
      k.x += Math.cos(k.ang) * k.spd * dt;
      k.y += Math.sin(k.ang) * k.spd * dt;
      if (k.x < -4) k.x = cols + 3;
      if (k.x > cols + 4) k.x = -3;
      if (k.y < -4) k.y = rows + 3;
      if (k.y > rows + 4) k.y = -3;
    }
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const wave = Math.sin(x * 0.35 + t * 1.4) + Math.cos(y * 0.45 - t * 1.1);
        const rx = Math.hypot(x - midX * 0.65, (y - rows * 0.45) * 1.6);
        const rip = Math.sin(rx * 0.9 - t * 3.2);
        if (rip > 0.84 && rx < 16) {
          putCell({ ch: '~', fg: '#5eead4', a: 0.38 }, x * CELL, y * CELL);
        } else if (wave > 1.35) {
          putCell({ ch: '~', fg: '#2dd4bf', a: 0.24 }, x * CELL, y * CELL);
        } else if (hash(x, y, 7) < 0.04) {
          putCell({ ch: '.', fg: '#14b8a6', a: 0.2 }, x * CELL, y * CELL);
        }
      }
    }
    ks.pads.forEach(p => {
      for (let dy = -p.r; dy <= p.r; dy++) {
        for (let dx = -p.r; dx <= p.r; dx++) {
          if (dx * dx + dy * dy <= p.r * p.r + 0.5 && !(dx === p.r && dy === 0)) {
            putCell({ bg: '#064e3b', fg: '#34d399', ch: dx === 0 && dy === 0 ? 'o' : '*', a: 0.55 }, (p.x + dx) * CELL, (p.y + dy) * CELL);
          }
        }
      }
    });
    ks.kois.forEach((k, idx) => {
      for (let s = 0; s < k.len; s++) {
        const sway = Math.sin(t * 5 - s * 0.9 + idx) * 0.45;
        const px = Math.round(k.x - Math.cos(k.ang + sway) * s);
        const py = Math.round(k.y - Math.sin(k.ang + sway) * s);
        if (px >= 0 && px < cols && py >= 0 && py < rows) {
          putCell({ bg: s === 0 ? k.head : k.body, fg: '#042f2e', ch: s === 0 ? 'O' : (s === k.len - 1 ? '<' : 'o'), a: 0.9 - s * 0.12, floor: 0.25 }, px * CELL, py * CELL);
        }
      }
    });
  }

  function drawSakuraDusk(cols, rows, t) {
    const moonX = Math.max(sideCells + 4, Math.floor(cols * 0.8));
    const moonY = Math.max(3, Math.floor(rows * 0.18));
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const dm = Math.hypot(x - moonX, (y - moonY) * 1.4);
        if (dm < 2.4 && Math.hypot(x - (moonX + 1.1), (y - moonY) * 1.4) > 1.7) {
          putCell({ bg: '#fdf2f8', fg: '#fbcfe8', ch: '(', a: 0.82 }, x * CELL, y * CELL);
          continue;
        }
        if (y < rows * 0.55 && hash(x, y, 19) < 0.018) {
          putCell({ ch: '+', fg: '#e9d5ff', a: 0.35 + 0.35 * Math.sin(t * 2 + x * 0.7) }, x * CELL, y * CELL);
          continue;
        }
        const hillY = rows - 2 - Math.round(Math.sin(x * 0.16) * 2.5 + Math.cos(x * 0.07) * 2);
        if (y >= hillY) {
          putCell({ bg: '#2e1042', fg: '#7e22ce', ch: y === hillY ? '^' : '#', a: 0.72 }, x * CELL, y * CELL);
          continue;
        }
        const track = Math.floor(x - t * 2.4 - Math.sin(y * 0.2 + t) * 1.2);
        const fall = Math.floor(y - t * 3.1);
        const h = hash(track, fall, 55);
        if (h < 0.028) {
          const glyphs = ['*', 'o', ',', '.'];
          const ch = glyphs[Math.floor(h * 140) % glyphs.length];
          const fg = h < 0.012 ? '#f472b6' : (h < 0.02 ? '#fbcfe8' : '#c084fc');
          putCell({ ch, fg, a: 0.78 }, x * CELL, y * CELL);
        }
      }
    }
  }

  function ensureStarState(count) {
    if (starState && starState.length === count) return starState;
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: (hash(i, 1) - 0.5) * 2,
        y: (hash(i, 2) - 0.5) * 2,
        z: 0.08 + hash(i, 3) * 0.92,
        hue: i % 5 === 0 ? '#a78bfa' : (i % 3 === 0 ? '#bae6fd' : '#f8fafc')
      });
    }
    starState = arr;
    return arr;
  }

  function drawStarVoyage(cols, rows, t) {
    const stars = ensureStarState(160);
    const cx = (sideCells + (cols - sideCells) * 0.5);
    const cy = rows * 0.5;
    for (let y = 0; y < rows; y += 2) {
      for (let x = 0; x < cols; x += 3) {
        if (hash(x, y, 88) < 0.02) {
          putCell({ ch: '.', fg: '#312e81', a: 0.28 + 0.15 * Math.sin(t + x) }, x * CELL, y * CELL);
        }
      }
    }
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.z -= 0.011;
      if (s.z <= 0.04) {
        s.z = 1;
        s.x = (hash(i, Math.floor(t * 10), 4) - 0.5) * 2;
        s.y = (hash(i, Math.floor(t * 10), 5) - 0.5) * 2;
      }
      const gx = Math.round(cx + (s.x / s.z) * (cols - sideCells) * 0.35);
      const gy = Math.round(cy + (s.y / s.z) * rows * 0.38);
      if (gx >= 0 && gx < cols && gy >= 0 && gy < rows) {
        const ch = s.z < 0.24 ? '+' : (s.z < 0.52 ? '*' : '.');
        const a = Math.min(0.95, (1 - s.z) * 1.15);
        putCell({ ch, fg: s.hue, a }, gx * CELL, gy * CELL);
      }
    }
  }

  function renderAscii(now) {
    rafId = 0;
    if (!canvas || !ctx2d || !activeShell || document.hidden || !activeScene) return;
    if (now - lastDrawMs < FPS_MS) {
      rafId = requestAnimationFrame(renderAscii);
      return;
    }
    lastDrawMs = now;
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (w < 40 || h < 40) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx2d.clearRect(0, 0, w, h);
    if (now - lastColMeasure > 950) {
      measureColumn(activeShell);
      lastColMeasure = now;
    }
    const cols = Math.ceil(w / CELL);
    const rows = Math.ceil(h / CELL);
    ctx2d.strokeStyle = 'rgba(148, 197, 255, 0.045)';
    ctx2d.lineWidth = 1;
    ctx2d.beginPath();
    for (let x = 0; x <= cols; x++) { ctx2d.moveTo(x * CELL + 0.5, 0); ctx2d.lineTo(x * CELL + 0.5, h); }
    for (let y = 0; y <= rows; y++) { ctx2d.moveTo(0, y * CELL + 0.5); ctx2d.lineTo(w, y * CELL + 0.5); }
    ctx2d.stroke();

    ctx2d.font = 'bold 12px Consolas, "Cascadia Mono", monospace';
    ctx2d.textAlign = 'center';
    ctx2d.textBaseline = 'middle';
    const t = now * 0.001;
    if (activeScene === 'neon-rain') drawNeonRain(cols, rows, t);
    else if (activeScene === 'koi-pond') drawKoiPond(cols, rows, t);
    else if (activeScene === 'sakura-dusk') drawSakuraDusk(cols, rows, t);
    else if (activeScene === 'star-voyage') drawStarVoyage(cols, rows, t);

    rafId = requestAnimationFrame(renderAscii);
  }

  function ensureAsciiCanvas(shell, scene) {
    activeScene = scene || '';
    if (!activeScene || !shell) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      if (canvas) { canvas.remove(); canvas = null; ctx2d = null; }
      return;
    }
    if (!canvas || canvas.parentElement !== shell) {
      if (canvas) canvas.remove();
      canvas = document.createElement('canvas');
      canvas.id = 'agy-ascii-canvas';
      canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;';
      shell.insertBefore(canvas, shell.firstChild);
      ctx2d = canvas.getContext('2d');
      measureColumn(shell);
    }
    canvas.dataset.scene = activeScene;
    if (!rafId && !document.hidden) {
      rafId = requestAnimationFrame(renderAscii);
    }
  }

  const SKIN_PALETTES = {
    'terminal': { sidebarBg: 'rgba(6,14,9,.84)', hover: 'rgba(57,232,122,.14)', aiBg: 'rgba(7,16,10,.84)', aiBd: 'rgba(57,232,122,.24)', hdrBg: 'rgba(6,14,9,.84)', btnBg: 'rgba(10,24,14,.80)', compBg: 'rgba(6,14,9,.90)', pillBg: 'rgba(8,22,13,.84)', pillTxt: '#86efac', modalBg: 'rgba(5,12,8,.96)' },
    'sakura': { sidebarBg: 'rgba(255,244,247,.84)', hover: 'rgba(244,166,189,.24)', aiBg: 'rgba(255,250,252,.84)', aiBd: 'rgba(224,86,127,.20)', hdrBg: 'rgba(255,244,247,.84)', btnBg: 'rgba(255,238,243,.88)', compBg: 'rgba(255,250,252,.92)', pillBg: 'rgba(255,235,241,.92)', pillTxt: '#4b1f33', modalBg: 'linear-gradient(160deg,rgba(46,18,34,.95),rgba(30,11,22,.97))' },
    'old-paper': { sidebarBg: 'rgba(241,232,216,.88)', hover: 'rgba(156,102,68,.14)', aiBg: 'rgba(248,243,232,.88)', aiBd: 'rgba(127,85,57,.20)', hdrBg: 'rgba(241,232,216,.88)', btnBg: 'rgba(235,223,202,.90)', compBg: 'rgba(250,246,237,.94)', pillBg: 'rgba(237,226,207,.92)', pillTxt: '#2e2318', modalBg: 'linear-gradient(160deg,rgba(36,26,18,.96),rgba(24,17,12,.98))' },
    'ascii-neon-rain': { sidebarBg: 'rgba(9,13,30,.72)', hover: 'rgba(79,227,255,.14)', aiBg: 'rgba(9,14,32,.74)', aiBd: 'rgba(79,227,255,.20)', hdrBg: 'rgba(9,13,30,.72)', btnBg: 'rgba(15,23,52,.72)', compBg: 'rgba(10,15,34,.86)', pillBg: 'rgba(12,20,46,.78)', pillTxt: '#e0f2fe', modalBg: 'rgba(8,12,28,.96)' },
    'ascii-koi-pond': { sidebarBg: 'rgba(5,22,27,.72)', hover: 'rgba(45,212,191,.14)', aiBg: 'rgba(5,24,30,.74)', aiBd: 'rgba(45,212,191,.20)', hdrBg: 'rgba(5,22,27,.72)', btnBg: 'rgba(8,34,40,.72)', compBg: 'rgba(6,26,32,.86)', pillBg: 'rgba(7,32,38,.78)', pillTxt: '#ccfbf1', modalBg: 'rgba(5,20,25,.96)' },
    'ascii-sakura-dusk': { sidebarBg: 'rgba(18,11,30,.72)', hover: 'rgba(244,114,182,.14)', aiBg: 'rgba(20,12,34,.74)', aiBd: 'rgba(244,114,182,.20)', hdrBg: 'rgba(18,11,30,.72)', btnBg: 'rgba(32,18,48,.72)', compBg: 'rgba(22,13,36,.86)', pillBg: 'rgba(28,16,44,.78)', pillTxt: '#fce7f3', modalBg: 'rgba(16,10,26,.96)' },
    'ascii-star-voyage': { sidebarBg: 'rgba(6,10,24,.72)', hover: 'rgba(125,211,252,.14)', aiBg: 'rgba(7,12,28,.74)', aiBd: 'rgba(125,211,252,.20)', hdrBg: 'rgba(6,10,24,.72)', btnBg: 'rgba(12,20,46,.72)', compBg: 'rgba(8,13,30,.86)', pillBg: 'rgba(10,18,40,.78)', pillTxt: '#e0f2fe', modalBg: 'rgba(6,9,20,.96)' }
  };

  function buildSkinCss(skin, skinKey, opts) {
    const isLight = Boolean(opts.isLight);
    const th = opts.theme || {};
    const p = SKIN_PALETTES[skinKey] || SKIN_PALETTES['ascii-neon-rain'];
    const ink = th.uiTextColor || (isLight ? '#2e2318' : '#f8fafc');
    const muted = th.uiMutedColor || (isLight ? '#6b5642' : '#94a3b8');
    const border = th.borderColor || 'rgba(255,255,255,.16)';
    const primary = th.primary || '#38bdf8';
    const isTerm = skin === 'terminal';
    const isSakura = skin === 'sakura';
    const isPaper = skin === 'old-paper';
    const isAscii = skin === 'ascii';

    const radSb = isTerm ? '4px' : isSakura ? '20px' : isPaper ? '10px' : '18px';
    const radTop = isTerm ? '4px' : isSakura ? '14px' : isPaper ? '10px' : '14px';
    const radCard = isTerm ? '4px' : isSakura ? '20px' : isPaper ? '10px' : '18px';
    const radComp = isTerm ? '6px' : isSakura ? '22px' : isPaper ? '12px' : '22px';
    const radPill = isTerm ? '4px' : '9999px';
    const cardSh = isLight ? '0 10px 28px rgba(80,40,40,.08)' : isTerm ? '0 0 22px rgba(57,232,122,.10),0 10px 28px rgba(0,0,0,.55)' : '0 14px 36px rgba(0,0,0,.44)';
    const modalDialogBg = p.modalBg;

    let overlayCss = '';
    if (isTerm) {
      overlayCss = `
      .agy-shell[data-agy-skin]::after{content:"";position:absolute;inset:0;z-index:4;pointer-events:none;background:repeating-linear-gradient(to bottom,transparent 0 2px,rgba(0,0,0,.20) 2px 3px),radial-gradient(ellipse at center,transparent 64%,rgba(0,0,0,.48) 100%);}
      .agy-shell[data-agy-skin] :is([data-testid="agent-response"],.agy-user-bubble){text-shadow:0 0 6px rgba(57,232,122,.28);}
      .agy-shell[data-agy-skin] .agy-user-bubble [data-quotable="true"]::before{content:"> ";color:${primary};font-weight:700;}
      .agy-shell[data-agy-skin] :is([contenteditable="true"],[role="textbox"]){caret-color:${primary}!important;}
      `;
    } else if (isSakura) {
      const petalSvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='360'%3E%3Cg fill='%23f4a6bd' opacity='0.52'%3E%3Cellipse cx='44' cy='60' rx='6.5' ry='3.5' transform='rotate(28 44 60)'/%3E%3Cellipse cx='200' cy='34' rx='5.5' ry='3' transform='rotate(-22 200 34)'/%3E%3Cellipse cx='305' cy='140' rx='7' ry='4' transform='rotate(58 305 140)'/%3E%3Cellipse cx='115' cy='215' rx='6' ry='3.2' transform='rotate(12 115 215)'/%3E%3Cellipse cx='262' cy='296' rx='6.5' ry='3.8' transform='rotate(-40 262 296)'/%3E%3C/g%3E%3Cg fill='%23e0567f' opacity='0.34'%3E%3Cellipse cx='160' cy='125' rx='5' ry='2.8' transform='rotate(42 160 125)'/%3E%3Cellipse cx='325' cy='255' rx='5' ry='2.8' transform='rotate(-28 325 255)'/%3E%3C/g%3E%3C/svg%3E";
      overlayCss = `
      @keyframes agySakuraFall{from{transform:translate3d(0,-360px,0)}to{transform:translate3d(0,0,0)}}
      .agy-shell[data-agy-skin]::after{content:"";position:absolute;left:0;right:0;top:-360px;height:calc(100% + 360px);z-index:4;pointer-events:none;background:url("${petalSvg}") repeat;animation:agySakuraFall 24s linear infinite;}
      @media(prefers-reduced-motion:reduce){.agy-shell[data-agy-skin]::after{animation:none!important;top:0;height:100%;}}
      `;
    } else if (isPaper) {
      const grainSvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cg fill='%237f5539' opacity='0.055'%3E%3Ccircle cx='18' cy='24' r='1'/%3E%3Ccircle cx='88' cy='62' r='1.2'/%3E%3Ccircle cx='152' cy='38' r='1'/%3E%3Ccircle cx='44' cy='138' r='1.1'/%3E%3Ccircle cx='178' cy='168' r='1'/%3E%3Ccircle cx='116' cy='198' r='1.2'/%3E%3C/g%3E%3C/svg%3E";
      overlayCss = `
      .agy-shell[data-agy-skin]::after{content:"";position:absolute;inset:0;z-index:4;pointer-events:none;background:url("${grainSvg}") repeat,radial-gradient(ellipse at center,transparent 62%,rgba(127,85,57,.14) 100%);}
      `;
    }

    const lightFixCss = isLight ? `
      .agy-shell[data-agy-skin] :is(.text-foreground,.text-primary-foreground,[class*="text-zinc"],[class*="text-slate"],[class*="text-neutral"]){color:${ink}!important;}
      .agy-shell[data-agy-skin] :is(.text-muted-foreground,.text-secondary-foreground){color:${muted}!important;}
      .agy-shell[data-agy-skin] .bg-sidebar :is(a,span,button,svg){color:${ink}!important;text-shadow:none!important;}
      .agy-shell[data-agy-skin] .bg-sidebar :is(.text-muted-foreground,.text-secondary-foreground){color:${muted}!important;}
      .agy-shell[data-agy-skin] [class*="@container/titlebar"] :is(button,span,svg,a,div){color:${ink}!important;text-shadow:none!important;}
      .agy-shell[data-agy-skin] [data-testid="agent-response"] :is(p,li,span,h1,h2,h3,h4,strong,td,th,div){color:${ink}!important;}
      .agy-shell[data-agy-skin] [data-testid="agent-response"] a{color:${primary}!important;}
      .agy-shell[data-agy-skin] [data-testid="agent-response"] pre{background:${isSakura ? 'rgba(255,232,240,.85)' : 'rgba(232,219,197,.85)'}!important;border:1px solid ${border}!important;}
      .agy-shell[data-agy-skin] [data-testid="agent-response"] code{background:${isSakura ? 'rgba(224,86,127,.10)' : 'rgba(127,85,57,.10)'}!important;color:${ink}!important;}
      .agy-shell[data-agy-skin] .surface-composer :is([contenteditable="true"],[role="textbox"],button,span,svg){color:${ink}!important;}
      .agy-shell[data-agy-skin] .surface-composer [contenteditable="true"]::before{color:${muted}!important;}
      .agy-shell[data-agy-skin] :is([data-side-panel-body="true"],.animate-overview-panel) :is(span,a,button,svg,p,h1,h2,h3,h4,div),.agy-overlay.surface-glass:not(.settings-modal-container) :is(div,span,p,a,button,svg){color:${ink}!important;}
      .agy-shell[data-agy-skin] :is([data-side-panel-body="true"],.animate-overview-panel) :is(.text-muted-foreground,.text-secondary-foreground),.agy-overlay.surface-glass:not(.settings-modal-container) :is(.text-muted-foreground,.text-secondary-foreground){color:${muted}!important;}
    ` : `
      .agy-shell[data-agy-skin] [class*="@container/titlebar"] :is(button,span,svg){color:${ink}!important;}
    `;

    return `
      .agy-shell[data-agy-skin]{position:relative!important;}
      .agy-shell[data-agy-skin]>::before{opacity:0!important;}
      #agy-ascii-canvas{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;z-index:0!important;pointer-events:none!important;}
      ${overlayCss}
      .agy-shell[data-agy-skin] [data-testid="sidebar-split"]>div:first-child{padding:0!important;background:transparent!important;border-right:none!important;}
      .agy-shell[data-agy-skin] [data-testid="sidebar-split"]>div:first-child>div{padding:4px 4px 8px 6px!important;box-sizing:border-box!important;}
      .agy-shell[data-agy-skin] [data-testid="sidebar-split"]>div:first-child .bg-sidebar{background:${p.sidebarBg}!important;border:1px solid ${border}!important;border-radius:${radSb}!important;box-shadow:${cardSh}!important;overflow:hidden!important;}
      .agy-shell[data-agy-skin] [data-testid="sidebar-split"]>div:first-child .bg-sidebar .bg-sidebar{background:transparent!important;border:none!important;box-shadow:none!important;border-radius:0!important;}
      .agy-shell[data-agy-skin] :is([data-testid="new-conversation-button"],#agy-custom-theme-sidebar-btn){border-radius:${isTerm ? '4px' : '12px'}!important;background:${isLight ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.06)'}!important;border:1px solid ${border}!important;box-shadow:0 2px 10px rgba(0,0,0,.14)!important;color:${ink}!important;}
      .agy-shell[data-agy-skin] #agy-custom-theme-sidebar-btn svg{color:${primary}!important;}
      .agy-shell[data-agy-skin] .bg-sidebar :is(.bg-accent,.bg-secondary,[aria-current="page"],[data-active="true"]){border-radius:${isTerm ? '4px' : '10px'}!important;background:${p.hover}!important;}
      .agy-shell[data-agy-skin] [data-main-content-header]{background:transparent!important;border-bottom:none!important;overflow:visible!important;padding-top:0!important;}
      .agy-shell[data-agy-skin] [class*="@container/titlebar"]{margin:5px 2px 1px 6px!important;width:calc(100% - 8px)!important;height:40px!important;min-height:40px!important;border-radius:${radTop}!important;overflow:hidden!important;background:${p.hdrBg}!important;border:1px solid ${border}!important;box-shadow:${cardSh}!important;}
      .agy-shell[data-agy-skin] [class*="@container/titlebar"]>div:first-child{background:transparent!important;box-shadow:none!important;}
      .agy-shell[data-agy-skin] :is([data-testid="agent-response"],.animate-overview-panel){background:${p.aiBg}!important;border:1px solid ${p.aiBd}!important;border-radius:${radCard}!important;box-shadow:${cardSh}!important;}
      body:not([data-has-browser-hole="true"]) .agy-shell[data-agy-skin] [data-side-panel-body="true"]:not([data-has-browser-hole="true"]):not([data-agy-has-hole="1"]){background:${p.aiBg}!important;border:1px solid ${p.aiBd}!important;border-radius:${radCard}!important;box-shadow:${cardSh}!important;}
      body:not([data-has-browser-hole="true"]) .agy-shell[data-agy-skin] [data-side-panel-body="true"]:not([data-has-browser-hole="true"]):not([data-agy-has-hole="1"]) :is(.bg-background,.bg-card,.bg-popover,.bg-secondary,.bg-muted){background:transparent!important;}
      .agy-shell[data-agy-skin] [data-testid="agent-response"]:empty,.agy-shell[data-agy-skin] [data-testid="agent-response"][data-agy-empty="1"]{background:transparent!important;border:none!important;box-shadow:none!important;padding:0!important;min-height:0!important;}
      .agy-shell[data-agy-skin] .agy-user-bubble-frame{border-radius:${radCard}!important;padding:1px!important;background:${th.frameBg}!important;box-shadow:${cardSh}!important;}
      .agy-shell[data-agy-skin] .agy-user-bubble{border-radius:${isTerm ? '3px' : '18px'}!important;background:${th.bg}!important;color:${th.textColor || ink}!important;border:1px solid ${border}!important;}
      .agy-shell[data-agy-skin] .agy-user-bubble *{color:${th.textColor || ink}!important;}
      .agy-shell[data-agy-skin] .surface-composer{background:${p.compBg}!important;border:1px solid ${border}!important;border-radius:${radComp}!important;padding:0!important;box-shadow:${cardSh}!important;}
      .agy-shell[data-agy-skin] .surface-composer-card{background:transparent!important;border:none!important;box-shadow:none!important;border-radius:${radComp}!important;padding:6px!important;}
      .agy-shell[data-agy-skin] .surface-composer-card :is([contenteditable="true"],[role="textbox"]){padding:8px 12px!important;}
      .agy-shell[data-agy-skin] .surface-composer>:not(.surface-composer-card):not(:empty){background:transparent!important;padding:8px 10px 6px!important;border-bottom:1px solid ${border}!important;}
      .agy-shell[data-agy-skin] .surface-composer :is([data-testid="project-selector-trigger"],[data-testid="branch-pill-trigger"],[aria-label="Select Environment"]),.agy-shell[data-agy-skin] .surface-composer>:not(.surface-composer-card) :is(button,[role="button"]){background:${p.pillBg}!important;color:${p.pillTxt}!important;border:1px solid ${border}!important;border-radius:${radPill}!important;box-shadow:none!important;}
      .agy-shell[data-agy-skin] .surface-composer :is([data-testid="project-selector-trigger"],[data-testid="branch-pill-trigger"],[aria-label="Select Environment"]) *{color:${p.pillTxt}!important;}
      #agy-custom-theme-settings-btn{background:${isLight ? primary : p.btnBg}!important;border:1px solid ${border}!important;color:#ffffff!important;border-radius:${radPill}!important;}
      #agy-custom-theme-modal-dialog{background:${modalDialogBg}!important;border:1px solid ${border}!important;border-radius:${isTerm ? '8px' : '22px'}!important;}
      #agy-custom-theme-modal-header{background:rgba(255,255,255,.04)!important;border-bottom-color:${border}!important;}
      #agy-custom-theme-badge{background:${isAscii ? 'rgba(79,227,255,.14)' : 'rgba(255,255,255,.12)'}!important;color:${isTerm ? '#86efac' : '#f8fafc'}!important;border-color:${border}!important;}
      .agy-overlay.surface-glass:not(.settings-modal-container){background:${isLight ? p.aiBg : p.hdrBg}!important;border:1px solid ${border}!important;border-radius:${isTerm ? '6px' : '16px'}!important;box-shadow:${cardSh}!important;color:${ink}!important;}
      .agy-overlay.surface-glass :is(.bg-card,.bg-background,.bg-popover,.bg-secondary):not(.agy-overlay){background:transparent!important;}
      .agy-overlay.surface-glass .border-border{border-color:${border}!important;}
      .agy-overlay.surface-glass :is([role="menuitem"],[role="option"],button,a):is(:hover,[data-highlighted]){background:${p.hover}!important;border-radius:${isTerm ? '4px' : '10px'}!important;}
      ${lightFixCss}
    `;
  }

  function bindEvents(shell) {
    if (ac) return;
    ac = new AbortController();
    const sig = ac.signal;
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && activeScene && !rafId) {
        rafId = requestAnimationFrame(renderAscii);
      }
    }, { signal: sig });
    window.addEventListener('resize', () => {
      cityCache = null;
      lastColMeasure = 0;
      if (activeScene && !rafId && !document.hidden) {
        rafId = requestAnimationFrame(renderAscii);
      }
    }, { passive: true, signal: sig });
    if (shell) activeShell = shell;
  }

  function destroy() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    if (ac) { try { ac.abort(); } catch (e) {} ac = null; }
    if (canvas) { canvas.remove(); canvas = null; ctx2d = null; }
    if (styleEl) { styleEl.remove(); styleEl = null; }
    if (activeShell) {
      delete activeShell.dataset.agySkin;
    }
    activeShell = null;
    activeScene = '';
    chatCol = null;
    cityCache = null;
  }

  function sync(opts) {
    const shell = opts && opts.shell;
    if (!shell || !opts.skin) {
      destroy();
      return;
    }
    activeShell = shell;
    bindEvents(shell);
    const skinKey = opts.skin === 'ascii' ? `ascii-${opts.asciiScene || 'neon-rain'}` : opts.skin;
    shell.dataset.agySkin = skinKey;
    if (!styleEl || !document.head.contains(styleEl)) {
      styleEl = document.getElementById('agy-theme-skin-style');
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'agy-theme-skin-style';
        document.head.appendChild(styleEl);
      }
    }
    styleEl.textContent = buildSkinCss(opts.skin, skinKey, opts);
    ensureAsciiCanvas(shell, opts.skin === 'ascii' ? (opts.asciiScene || 'neon-rain') : '');
  }

  const ctrl = { sync, destroy };
  window.__AGY_SKIN_CTRL__ = ctrl;
  return ctrl;
};
