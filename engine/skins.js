/*
 * Antigravity Skins & Live ASCII Wallpaper Engine
 * ASCII Scene Kit, Canvas 2D renderer, and all 12 scenes adapted directly from:
 *   0toshigami/claude-desktop-themes (MIT License, Copyright (c) 2026 0toshigami)
 * Event Horizon 5-pass Schwarzschild WebGL2 shader ported from:
 *   MoebiuS451/claude-desktop-event-horizon (MIT License, Copyright (c) 2026 Olivier BERTHIER Msc)
 * Claudecord Discord theme palettes & UI design adapted from:
 *   NassCT/claudecord (MIT License, Copyright (c) 2026 NassCT)
 */
window.__AGY_LAZY_SKINS__ = function() {
  const root = document.documentElement;
  let CELL = 22;
  let SIDE = 0;
  let styleEl = null;
  let ac = null;
  let activeShell = null;

  const GLYPHS = 'St%;:X';
  const LOOSE = ".:',o";
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
  const hex = c => '#' + c.map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const hsl = ([r, g, b]) => {
    const hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2, d = hi - lo;
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    const h = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return `${Math.round(h * 60)} ${(s * 100).toFixed(1)}% ${(l * 100).toFixed(1)}%`;
  };
  const hash = (a, b, c = 0) => {
    let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const glyph = (set, x, y, t) => set[Math.floor(hash(x, y, Math.floor(t * 1.2 + hash(y, x) * 7)) * set.length)];
  const ell = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
  const drift = (cols, f, t, v, w) => { const span = cols + w * 2; return ((f * span + t * v) % span) - w; };
  const near = (x, y, fg, a = .3, odds = .5) => (hash(x, y, 3) < odds ? { fg, a } : undefined);
  const twinkle = (x, y, t, fg, odds) => {
    const s = hash(x, y, 9);
    if (s < odds) return { ch: s < odds / 3 ? '+' : '.', fg, a: .2 + .5 * (.5 + .5 * Math.sin(t * (1 + s * 200) + s * 1000)) };
  };
  const rising = (x, y, t, v, odds) => hash(x, Math.floor(y + t * v), 11) < odds;
  const sketch = (w, h, parts) => {
    const g = Array.from({ length: h }, () => Array(w).fill('.'));
    for (const [r, c, s] of parts) [...s].forEach((ch, i) => { if (ch !== ' ' && g[r]?.[c + i]) g[r][c + i] = ch; });
    return g.map(r => r.join(''));
  };
  const shape = (w, h, at) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => at(x, y)).join(''));
  const flip = art => art.map(r => [...r].reverse().join(''));
  const frame = (frames, t, rate, phase = 0) => frames[Math.floor(t * rate + phase) % frames.length];
  const shade = (c, k) => hex(mix(rgb(c), k > 0 ? [1, 1, 1] : [0, 0, 0], Math.abs(k)));
  const tint = (bg, fg, alphas) => Object.fromEntries(alphas.map((a, i) => [String(i + 1), { bg, fg, a }]));
  const halos = new WeakMap();
  const haloOf = art => {
    if (!halos.has(art)) {
      const on = (x, y) => (art[y]?.[x] ?? '.') !== '.', out = [];
      for (let y = -1; y <= art.length; y++)
        for (let x = -1; x <= art[0].length; x++)
          if (!on(x, y) && [-1, 0, 1].some(i => [-1, 0, 1].some(j => on(x + i, y + j))) && hash(x + 50, y + 50, 5) < .45) out.push([x, y]);
      halos.set(art, out);
    }
    return halos.get(art);
  };
  const SCENES = {};

  // --- Scene: clawd ---
  {
    const CLAWD = ['.#######.', '.#o###o#.', '#########', '.#######.'];
    const CLAWDS = [[...CLAWD, '.#.#.#.#.'], [...CLAWD, '#.#.#.#..']];

    SCENES.clawd = {
      cell: (x, y, cols, rows, t) => {
        const cx = cols * .8, cy = rows * .3;
        let cover = 0, glow = false;
        for (const [sx, sy] of [[.25, .25], [.75, .25], [.25, .75], [.75, .75]]) {
          const dx = x + sx - cx, dy = y + sy - cy, r = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
          if (r <= 1.2) { cover++; continue; }
          for (let k = 0; k < 11; k++) {
            let da = Math.abs(ang - (k * Math.PI * 2 / 11 + t * .04)) % (Math.PI * 2);
            da = Math.min(da, Math.PI * 2 - da);
            if (da >= Math.PI / 2) continue;
            const len = 6.5 + 5 * hash(k, 1) + Math.sin(t * 1.4 + k) * .7, along = r * Math.cos(da), off = r * Math.sin(da);
            if (along <= len && off <= .35 + .55 * (1 - along / len) ** .7) { cover++; break; }
            if (along <= len + 1.2 && off <= 1.6) glow = true;
          }
        }
        if (cover >= 2) return { bg: '#d97757', fg: '#3b1d12', a: (.55 + .1 * cover) * (1 - .35 * Math.min(1, Math.hypot(x + .5 - cx, y + .5 - cy) / 12)), floor: .6 };
        if (glow) return near(x, y, '#e9a083', .25, .3);
        if (rising(x, y, t, 1.2, .006)) return { ch: '.', fg: '#e9a083', a: .5 };
        const s = hash(x, y, 13);
        if (s < .008) return { ch: '<>()=$/*'[Math.floor(s * 1000) % 8], fg: '#d97757', a: .15 + .3 * (.5 + .5 * Math.sin(t * 1.3 + s * 900)) };
      },
      sprites: (cols, rows, t) => {
        const lo = cols * .2, hi = cols * .9 - 9, p = (t * 2.2 / (hi - lo)) % 2;
        return [
          { art: ['.'], pal: {}, x: cols * .8 - .5, y: rows * .3 - .5, key: 2, glow: { r: 12, color: '#d97757', a: .3 + .05 * Math.sin(t * 1.4) } },
          { art: frame(CLAWDS, t, 5), pal: { '#': { bg: '#d97757', fg: '#3b1d12', a: .95 }, o: { bg: '#2a1a14', fg: '#d97757', a: .95 } },
            x: lo + (hi - lo) * (p < 1 ? p : 2 - p), y: rows - 8, key: 1 },
        ];
      },
    };
  }

  // --- Scene: cloud-drift ---
  {
    const BIRDS = [['v'], ['^']], BIRD_PAL = { v: { ch: 'v', fg: '#3f6280', a: .8 }, '^': { ch: '^', fg: '#3f6280', a: .8 } };
    const FLOCK = [[0, 0], [2, -1], [4, 0], [1.5, 1.5]];

    const skies = new Map();
    const skyArt = seed => {
      if (!skies.has(seed)) {
        const r = j => hash(seed, j, 3), kind = seed % 4;
        const [n, R0, R1, base] = [[3 + Math.floor(r(2) * 2), 2.4, 4.2, 1], [6 + Math.floor(r(2) * 3), 1.1, 1.8, 1],
          [2, 1.6, 2.4, 1], [3, 2.6, 5.2, 2]][kind];
        const domes = [];
        for (let i = 0, cx = 0; i < n; i++) {
          const mid = 1 - Math.abs(i - (n - 1) / 2) / Math.max(1, (n - 1) / 2), R = R0 + (R1 - R0) * (kind === 3 ? mid ** 2 : mid * .6 + r(10 + i) * .4);
          cx = i ? cx + R * .95 : R;
          domes.push([cx, R]);
          cx += R * .45;
        }
        const W = domes[n - 1][0] + domes[n - 1][1], lift = x => Math.max(0, ...domes.map(([cx, R]) => (Math.abs(x - cx) < R ? Math.sqrt(R * R - (x - cx) ** 2) * .75 : 0)));
        const H = Math.ceil(Math.max(...domes.map(d => d[1])) * .75 + base);
        skies.set(seed, shape(Math.ceil(W) + 1, H, (x, y) => {
          const up = H - 1 - y, h = Math.ceil(base + lift(x + .5) - .35);
          const end = x + .5 < domes[0][0] - domes[0][1] * .7 || x + .5 > domes[n - 1][0] + domes[n - 1][1] * .7;
          if (up >= h || (end && up >= base) || (up === h - 1 && h > 2 && hash(seed * 7 + x, 1, 4) < .25)) return '.';
          return String(1 + Math.min(3, Math.floor(4 * up / H)));
        }));
      }
      return skies.get(seed);
    };
    const DAY_TOPS = {
      4: { bg: '#ffffff', fg: '#9db3c6', a: .96 }, 3: { bg: '#f2f6fa', fg: '#93a9bd', a: .93 },
      2: { bg: '#e0e9f1', fg: '#869cb0', a: .9 }, 1: { bg: '#cad7e3', fg: '#7a90a4', a: .86 },
    };
    const WISP = ['~-~~.~~-~~~.-~', '..~~-~.~~~....'], WISP_PAL = { '~': { ch: '~', fg: '#ffffff', a: .55 }, '-': { ch: '-', fg: '#ffffff', a: .45 } };
    const FAR = [[2, .1, .14, .8, .65], [5, .55, .08, .95, .6], [6, .8, .3, .75, .65], [9, .35, .3, .85, .6], [10, .95, .2, 1, .65]];
    const NEAR = [[0, .15, .48, 1.6, 1], [3, .62, .42, 1.9, 1], [4, .88, .72, 1.7, 1], [7, .36, .78, 2.2, 1], [8, .05, .86, 1.5, 1]];
    const CIRRUS = [[.2, .05, 2.6], [.7, .13, 2.2]];
    const skySprite = (cols, rows, t) => ([seed, fx, fy, v, a]) => {
      const art = skyArt(seed), w = art[0].length;
      return { art, pal: DAY_TOPS, a, halo: '#ffffff', x: drift(cols, fx, t, v, w) - w / 2, y: fy * rows - art.length / 2, key: seed };
    };

    SCENES['cloud-drift'] = {
      sprites: (cols, rows, t) => [
        ...CIRRUS.map(([fx, fy, v], i) => ({ art: WISP, pal: WISP_PAL, key: 60 + i, x: drift(cols, fx, t, v, 14) - 7, y: fy * rows })),
        ...FAR.map(skySprite(cols, rows, t)),
        ...[0, 1].flatMap(f => FLOCK.map(([bx, by], j) => ({ art: frame(BIRDS, t, 3, j * .5), pal: BIRD_PAL, key: 20 + f * 4 + j,
          x: drift(cols, hash(f, 21), t, 2.4 + f * .4, 6) + bx, y: rows * (.25 + .25 * f) + Math.sin(t * .7 + f) * 1.5 + by }))),
        ...NEAR.map(skySprite(cols, rows, t)),
      ],
    };
  }

  // --- Scene: fireflies ---
  {
    const FLIES = [['a..', '.Y.', '..c'], ['..b', '.Y.', '...'], ['...', '.Y.', 'b.a']];
    const FLY_PAL = { Y: { bg: '#e9f57a', fg: '#2c3308', a: 1 }, a: { ch: ':', fg: '#e9f57a', a: .55 }, b: { ch: "'", fg: '#e9f57a', a: .55 }, c: { ch: 'o', fg: '#e9f57a', a: .4 } };

    SCENES.fireflies = {
      cell: (x, y, cols, rows, t) => {
        const h = 2 + Math.floor(hash(x, 7) ** 2 * 8);
        if (y < rows - h || (y < rows - 1 && hash(x, y, 8) > .75)) return;
        return { ch: glyph('SXt%S', x, y, t * .5), fg: '#4fb85c', a: .5 + .45 * (y - rows + h) / h };
      },
      sprites: (cols, rows, t) => Array.from({ length: 18 }, (_, i) => {
        const b = Math.max(0, Math.min(1, Math.sin(t * (.6 + .5 * hash(i, 5)) + i * 3) * 1.4 - .2));
        return { art: FLIES[i % 3], pal: FLY_PAL, key: i, a: .12 + .88 * b, glow: { r: 3.4, color: '#cfe86a', a: .18 + .3 * b },
          x: hash(i, 1) * cols + Math.sin(t * .2 * (1 + hash(i, 2)) + i) * 6 - 1,
          y: rows * (.08 + .65 * hash(i, 3)) + Math.cos(t * .17 * (1 + hash(i, 4)) + i * 2) * 3.5 - 1 };
      }),
    };
  }

  // --- Scene: honu-lagoon ---
  {
    const matrix = (x, y, cols, fg) => (x > cols * .82 && y % 2 === 0 && hash(x, y, 90) < .55 ? { ch: '-', fg, a: .14 } : undefined);

    const REEF_COLORS = ["#2b9ee6","#53ddf9","#06aceb","#69ebfa","#e1f6f5","#21bbef","#3074ee","#007cef","#0499eb","#05befa","#1ccaf9","#01b5fa","#0281e1","#7c4d36","#033a9a","#40b9cd","#e5b77f","#01adf9","#0188f4","#946a62","#cbd5ac","#2561a5","#101b29","#b7a976","#35d4f9","#043a78","#01a0f9","#f4e9bf","#0163da","#01a6f8","#0191f8","#874fe2","#0142a9","#6e7cc9","#015ad2","#016ce4","#0198f8","#f3688c","#0488b8","#116c66","#9bf4f7","#0155ca","#014ec1","#f6cc38","#373b95","#5fc04f","#08508b","#0148b7","#ee7e3a","#163b5d","#a8a7e3","#3b9662","#555cba","#f6e5ab","#97df4f","#1f2d89"];
    const REEF_W = 97, REEF_H = 47;
    const REEF_THINGS = {
      turtle: { c: 24, r: 10, art: ['.........................', '.......ppjMMNN.....pKpK..', '.....pMMjnddjdj..pRPmRPN.', '...NMdndjddd4dddNRPkmDDp.', '..jdgdk44ddjmDPSgRDkRRR..', '.jndddddNPDDJJSSRrRRkp...', '..ddpPRRSSDDNSRrnnpC.....', '.DnRRRRgkDDDNrrRkPSSC....', '..KnngDDDDDngggp.DDJRp...', '.....kDkDPk.......NJSR...', '....PDPjDR.........nDPN..', '...RPDnRK...........gDN..', '..P..Rp..............pC..', '.........................'] },
      clownA: { c: 11, r: 20, art: ['........', '..dmMP..', '.M4M44M.', '.ddM4dM.', '........'] },
      clownB: { c: 16, r: 24, art: ['.........', '....pM...', '.LlMM4MC.', '.mM4MM4M.', '.........'] },
      tang: { c: 26, r: 27, art: ['.........', '...pp....', '.y6eeeFP.', '.66666pH.', '.........'] },
      yellow: { c: 48, r: 20, art: ['............', '........HP..', '.......HHHH.', '...DH...Hj..', '..HHHH......', '...HH...lHH.', '........HHH.', '............'] },
      crab: { c: 29, r: 42, art: ['BmgjM.', '.MMMdg', 'M..jM.', 'j.....'] },
      idolA: { c: 61, r: 19, art: ['.......', '....4..', '..mR...', '.4mrmH.', '.4m4m..', '..m4...', '.......'] },
      idolB: { c: 63, r: 25, art: ['........', '...4....', '..m.....', '.4m.mH..', '.rm4N...', '..m44...', '........'] },
      star: { c: 3, r: 35, art: ['............', '.....M......', '............', '..MMMMMMM...', '..MMMMHM....', '....MMMM....', '...MM..MM...', '............', '............'] },
      weedL: { c: 0, r: 10, art: ['........', '........', '.P......', '.JN.....', '..J.....', '...J....', '...J.D..', '..J..J..', '.JD.JJ..', '.JD.P.DN', '..PPD..S', '..JJ..JS', '.JP..DS.', '.PD.DS..', '.P.DJJ.S', '...P.P.S', '....D.JJ', '......J.', '........', '........', '........', '........', '........', '........'] },
      weedM: { c: 16, r: 31, art: ['..........', '..........', '..J.......', '..J..DJ...', '...J..S...', '..JJ.JP...', '..J.JP....', '..P.DD.D..', '...P.P.J..', '....D.PD..', '.....DP...'] },
      weedR: { c: 87, r: 17, art: ['..........', '..........', '..........', '..........', '......J.J.', '....J.PJJ.', '....J..JD.', '.....JJ.J.', '......J.J.', '......P...', '..........', '..........', '..........', '..........'] },
    };
    const REEF_KEYS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const REEF_PAL = Object.fromEntries(REEF_COLORS.map((c, i) => [REEF_KEYS[i], { bg: c, fg: shade(c, -.1), a: .96 }]));
    const placeOf = (th, cols, rows) => [SIDE + th.c * (cols - SIDE) / REEF_W, th.r * rows / REEF_H];
    const nudge = (art, pick, dx, dy) => {
      const g = art.map(r => [...r]), moved = [];
      art.forEach((row, y) => [...row].forEach((k, x) => { if (k !== '.' && pick(x, y, k)) { moved.push([x + dx, y + dy, k]); g[y][x] = '.'; } }));
      for (const [x, y, k] of moved) if (g[y]?.[x] !== undefined) g[y][x] = k;
      return g.map(r => r.join(''));
    };
    const parts = art => {
      const seen = new Set(), out = [];
      art.forEach((row, y) => [...row].forEach((k, x) => {
        if (k === '.' || seen.has(`${x},${y}`)) return;
        const cells = [], todo = [[x, y]];
        seen.add(`${x},${y}`);
        while (todo.length) {
          const [cx, cy] = todo.pop();
          cells.push([cx, cy]);
          for (const [nx, ny] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]])
            if ((art[ny]?.[nx] ?? '.') !== '.' && !seen.has(`${nx},${ny}`)) { seen.add(`${nx},${ny}`); todo.push([nx, ny]); }
        }
        const xs = cells.map(c => c[0]), ys = cells.map(c => c[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
        const own = shape(Math.max(...xs) - x0 + 1, Math.max(...ys) - y0 + 1, (px, py) => (cells.some(([a, b]) => a === px + x0 && b === py + y0) ? art[py + y0][px + x0] : '.'));
        if (cells.length > 2) out.push({ dx: x0, dy: y0, art: own });
      }));
      return out;
    };
    const wag = (art, facesRight) => {
      const w = art[0].length, tail = (x) => (facesRight ? x < w * .36 : x >= w * .64);
      return [art, nudge(art, x => tail(x), 0, -1), art, nudge(art, x => tail(x), 0, 1)];
    };
    const both = frames => [frames, frames.map(flip)];
    const T0 = REEF_THINGS;
    const REEF_FRAMES = {
      clownA: both(wag(T0.clownA.art, true)), clownB: both(wag(T0.clownB.art, true)),
      tang: both(wag(T0.tang.art, false)), idolA: both(wag(T0.idolA.art, false)), idolB: both(wag(T0.idolB.art, false)),
      yellow: parts(T0.yellow.art).map(p => ({ ...p, frames: wag(p.art, false) })),
      turtle: (() => {
        const a = T0.turtle.art, fl = (x, y) => y >= a.length * .64;
        return [a, nudge(a, fl, -1, 0), nudge(a, fl, -1, 1), nudge(a, fl, 0, 1)];
      })(),
      crab: (() => {
        const a = T0.crab.art, h = a.length;
        return [a, nudge(nudge(a, (x, y) => y === h - 1, 1, 0), (x, y) => y === 0, 0, -1), a, nudge(a, (x, y) => y === h - 1, -1, 0)];
      })(),
      star: (() => { const a = T0.star.art; return [a, a, a, nudge(a, (x, y) => y <= 1, 0, -1)]; })(),
    };
    const swaying = (art, t, i) => ({
      w: art[0].length + 4, h: art.length,
      field: (gx, gy) => {
        const off = Math.round(Math.sin(t * 1.2 + gy * .45 + i * 2) * 1.3 * (art.length - gy) / art.length), k = art[gy][gx - 2 - off];
        return k && k !== '.' ? { c: REEF_PAL[k], sx: gx - 2 - off, sy: gy } : undefined;
      },
    });

    SCENES['honu-lagoon'] = {
      size: 18, // (the creatures keep the reference picture's scale)
      cell: (x, y, cols, rows, t) => {
        for (let i = 0; i < 9; i++)
          if (x === Math.floor(hash(i, 31) * cols) + Math.round(Math.sin(t + i))
            && y === Math.round(rows - ((t * 1.8 * (1 + hash(i, 32)) + hash(i, 33) * rows) % (rows + 4)))) return { ch: 'o', fg: '#e8fbff', a: .65 };
        if (rising(x, y, t, .5, .008)) return { ch: '.', fg: '#cdeefa', a: .35 };
        return twinkle(x, y, t, '#e8fbff', .006) ?? matrix(x, y, cols, '#e8fbff');
      },
      sprites: (cols, rows, t) => {
        const T = REEF_THINGS, F = REEF_FRAMES, out = [];
        const add = (art, x, y, key, extra = {}) => out.push({ art, pal: REEF_PAL, key, x, y, ...extra });
        const swim = (name, v, left) => {
          const w = T[name].art[0].length, [x] = placeOf(T[name], cols, rows), f = (x + w / 2 + w) / (cols + w * 2);
          const run = drift(cols, left ? 1 - f : f, t, v, w);
          return (left ? cols - run : run) - w / 2;
        };
        ['weedL', 'weedM', 'weedR'].forEach((n, i) => { const [x, y] = placeOf(T[n], cols, rows); out.push({ ...swaying(T[n].art, t, i), x: x - 2, y, key: 150 + i }); });
        const [sx, sy] = placeOf(T.star, cols, rows);
        add(frame(F.star, t, .6), sx, sy, 7);
        const [, ty] = placeOf(T.turtle, cols, rows);
        add(frame(F.turtle, t, 2.2), swim('turtle', .8, false), ty + Math.sin(t * .6) * .8, 1, { shadow: '#0b3d7a' });
        const [, yy] = placeOf(T.yellow, cols, rows), yx = swim('yellow', 1.3, true);
        F.yellow.forEach((p, i) => add(frame(p.frames, t, 4, i * 1.3), yx + p.dx + Math.sin(t * .9 + i * 2) * .8, yy + p.dy + Math.sin(t * 1.1 + i) * .7, 20 + i));
        const [, gy] = placeOf(T.tang, cols, rows);
        add(frame(F.tang[0], t, 5), swim('tang', 2, true), gy + Math.sin(t * 1.4) * .5, 3);
        ['clownA', 'clownB'].forEach((n, i) => {
          const [x, y] = placeOf(T[n], cols, rows), a = t * .7 + i * 2.2;
          add(frame(F[n][Math.cos(a) < 0 ? 1 : 0], t, 5, i * 2), x + Math.sin(a) * 2.5, y + Math.sin(t * 1.3 + i) * .6, 4 + i);
        });
        ['idolA', 'idolB'].forEach((n, i) => {
          const [x, y] = placeOf(T[n], cols, rows), a = t * .45 + i * 1.7;
          add(frame(F[n][Math.cos(a) > 0 ? 1 : 0], t, 3, i * 2), x + Math.sin(a) * 1.5, y + Math.sin(t * .8 + i) * .8, 8 + i);
        });
        const [cx, cy] = placeOf(T.crab, cols, rows);
        add(frame(F.crab, t, 6), cx + Math.sin(t * .9) * 4, cy, 6);
        return out;
      },
    };
  }

  // --- Scene: jellyfish ---
  {
    const jelly = ph => sketch(13, 22, [
      ...(ph ? [[0, 4, 'BBBBB'], [1, 2, 'BBBBBBBBB'], [2, 1, 'BBpBBBBBpBB'], [3, 0, 'RRRRRRRRRRRRR']]
        : [[0, 3, 'BBBBBBB'], [1, 1, 'BBBBBBBBBBB'], [2, 1, 'BBpBBBBBpBB'], [3, 1, 'RRRRRRRRRRR']]),
      [4, 3, 'kkkkkkk'],
      ...[1, 3, 5, 7, 9, 11].flatMap((c, k) => Array.from({ length: 16 }, (_, i) => {
        const r = hash(k, i, 7);
        return r < .18 ? [] : [[5 + i, c, r < .42 ? 'o' : 'l']];
      }).flat()),
    ]);
    const JELLIES = [jelly(0), jelly(1)];
    const jellyPal = c => ({
      B: { bg: c, fg: shade(c, -.6), a: .72 }, p: { bg: shade(c, .55), fg: c, a: .85 }, R: { bg: shade(c, .15), fg: shade(c, -.6), a: .78 },
      k: { bg: shade(c, -.15), fg: shade(c, -.65), a: .6 }, l: { bg: c, fg: shade(c, -.6), a: .62 }, o: { ch: 'o', fg: shade(c, .3), a: .5 },
    });

    const JELLY = [[.25, '#9a7fe0', .6, .7], [.82, '#ef8f63', .9, .95], [.06, '#ec92c6', .75, .9], [.55, '#7fb4ef', 1.1, .6]]
      .map(([x, c, v, a]) => [x, jellyPal(c), v, a]);

    SCENES.jellyfish = {
      cell: (x, y, cols, rows, t) => {
        const cx = -cols * .15, cy = -rows * .35, R = rows * .75 + cols * .1, d = Math.hypot(x - cx, y - cy);
        if (Math.abs(d - R) < .55 && (((Math.atan2(y - cy, x - cx) * R - t * 3) % 3) + 3) % 3 < 1) return { ch: 'o', fg: '#dbe8ff', a: .55 };
        if (Math.abs(d - R - 1.6) < .55 && hash(x, y, 71) < .4) return { ch: '~', fg: '#9cc8ff', a: .35 };
        if (rising(x, y, t, .6, .01)) return { ch: '.', fg: '#9cc8ff', a: .35 };
      },
      sprites: (cols, rows, t) => JELLY.map(([fx, pal, v, a], i) => {
        const span = rows + 34;
        return { art: frame(JELLIES, t, 1.1, i * .5), pal, a, key: i,
          x: fx * cols + Math.sin(t * .35 + i) * 2.5 - 6.5, y: rows + 4 - ((t * v + i * span / 4) % span) };
      }),
    };
  }

  // --- Scene: koi-pond ---
  {
    const CARP_R = [1.8, 2.8, 3.4, 3.8, 3.9, 3.9, 3.7, 3.4, 3, 2.6, 2.2, 1.8, 1.4, 1.1, .9, .8], CARP_LEN = CARP_R.length + 5;
    const CARP_PAL = (() => {
      const p = {
        w: { bg: '#f3eee5', fg: '#a59f94', a: .95 }, r: { bg: '#de3a2a', fg: '#6e140c', a: .95 }, k: { bg: '#1f1c1b', fg: '#6a6560', a: .95 },
        g: { bg: '#f2b52c', fg: '#7a5208', a: .95 }, l: { bg: '#f8d769', fg: '#8a6110', a: .95 }, e: { bg: '#120c0a', fg: '#5a504a', a: .97 },
        f: { bg: '#e6e2d8', fg: '#9a948a', a: .78 }, F: { bg: '#f5cc4f', fg: '#8a6110', a: .8 },
      };
      for (const k of 'wrkgl') p[k.toUpperCase() + '_'] = { ...p[k], bg: shade(p[k].bg, -.16) };
      return p;
    })();
    const CARP_KINDS = [
      { base: 'w', fin: 'f', spots: [[2, .6, 1.3, 'r'], [5.5, 1.6, 1.9, 'r'], [9.5, -1.3, 1.8, 'r'], [13, .8, 1.2, 'r']] },
      { base: 'w', fin: 'f', spots: [[1, 0, 1.5, 'r'], [3.5, -1.6, 1.9, 'k'], [6, 1.2, 2.2, 'r'], [8, 2, 1.6, 'k'], [10, -1, 2, 'r'], [12, -.6, 1.6, 'k'], [14.5, .4, 1.2, 'k']] },
      { base: 'g', fin: 'F', spots: [] },
    ];
    const CARP_LOOPS = [[.74, .3, .15, .17, 1, 1], [.26, .42, .13, .24, 1, -1], [.56, .66, .2, .12, 1, -1]];
    const carpPath = (cols, rows, i, s) => {
      const [mx, my, rx, ry, k, dir] = CARP_LOOPS[i];
      return [SIDE + (cols - SIDE) * (mx + rx * Math.cos(s * k * dir + i * 2)), rows * (my + ry * Math.sin(s * dir + i * 2))];
    };
    const carp = (cols, rows, t, i) => {
      const z = Math.min(.75, Math.max(.5, (cols - SIDE) / 90));
      let s = t * (.06 + i * .01);
      const spine = [carpPath(cols, rows, i, s)];
      for (let n = 0; spine.length < CARP_LEN && n < 20000; n++) {
        const q = carpPath(cols, rows, i, s -= .002), [lx, ly] = spine[spine.length - 1];
        if (Math.hypot(q[0] - lx, q[1] - ly) >= z) spine.push(q);
      }
      const norm = spine.map((_, k) => {
        const [ax, ay] = spine[Math.max(0, k - 1)], [bx, by] = spine[Math.min(spine.length - 1, k + 1)], d = Math.hypot(ax - bx, ay - by) || 1;
        return [-(ay - by) / d, (ax - bx) / d];
      });
      const xs = spine.map(p => p[0]), ys = spine.map(p => p[1]), ox = Math.min(...xs) - 6, oy = Math.min(...ys) - 6;
      const kind = CARP_KINDS[i], P = CARP_PAL;
      const swish = u => Math.sin(t * 3.2 + i * 2) * 1.3 * Math.max(0, u - 9) / 11;
      const paddle = 4.8 + .7 * Math.sin(t * 2.4 + i);
      return {
        x: ox, y: oy, w: Math.ceil(Math.max(...xs) - ox + 7), h: Math.ceil(Math.max(...ys) - oy + 7), key: i, shadow: '#0b3430',
        field: (gx, gy) => {
          const wx = ox + gx + .5, wy = oy + gy + .5;
          let u = 0, d = Infinity;
          spine.forEach(([px, py], j) => { const e = Math.hypot(wx - px, wy - py); if (e < d) { d = e; u = j; } });
          d /= z;
          const [nx, ny] = norm[u], dx = (wx - spine[u][0]) / z, dy = (wy - spine[u][1]) / z;
          const v = dx * nx + dy * ny - swish(u), av = Math.abs(v), seed = { sx: u + i * 40, sy: Math.round(v * 1.5) };
          if (u < CARP_R.length && av <= CARP_R[u] && d <= CARP_R[u] + 1) {
            if (u >= 1 && u <= 2 && Math.abs(av - 1.8) < .55) return { c: P.e, ...seed };
            const spot = kind.spots.find(([su, sv, sr]) => Math.hypot(u - su, v - sv) < sr);
            let key = spot ? spot[3] : kind.base;
            if (kind.base === 'g' && av < .9 && u > 1) key = 'l';
            return { c: av > CARP_R[u] - .8 ? P[key.toUpperCase() + '_'] : P[key], ...seed };
          }
          if (u >= CARP_R.length) {
            const a = u - CARP_R.length + (u === spine.length - 1 ? Math.max(0, dy * nx - dx * ny) : 0);
            if (av <= .7 + Math.min(a, 4.5) * .5 && a <= 4 + av * .8 && !(a > 4 && av < (a - 4) * 1.4 + .5)) return { c: P[kind.fin], ...seed };
          }
          if (u >= 3 && u <= 8 && ((u - 5.5) / 2.2) ** 2 + ((av - paddle) / 1.6) ** 2 <= 1) return { c: P[kind.fin], ...seed };
          if (u >= 9 && u <= 12 && ((u - 10.5) / 1.3) ** 2 + ((av - 3) / 1.1) ** 2 <= 1) return { c: P[kind.fin], ...seed };
        },
      };
    };
    const LILIES = [[.8, .06, 4.2, 2.4], [.95, .14, 6.5, 2], [.99, .42, 5, 2.8], [.01, .55, 5.5, .2], [.2, .97, 4.8, -1.6], [.04, .95, 6.5, -.9], [.97, .95, 5.5, -2.2]];
    const LOTUS = [[.82, .08, 3.2], [.18, .87, 3.2]];
    const LILY_PAL = {
      pad: { bg: '#5c9a43', fg: '#2c5520', a: .93 }, rim: { bg: '#3f7a31', fg: '#1d3d15', a: .93 }, vein: { bg: '#86c066', fg: '#3a6a2a', a: .93 },
      petal: { bg: '#f28bb8', fg: '#8a2d55', a: .95 }, inner: { bg: '#f9c3da', fg: '#a2466e', a: .95 }, heart: { bg: '#f6d03f', fg: '#7a5a08', a: .97 },
      shadow: { bg: '#0b3430', fg: '#0b3430', ch: '', a: .35 },
    };
    const lilyAt = (x, y, cols, rows, t) => {
      const W = cols - SIDE;
      for (const [fx, fy, r] of LOTUS) {
        const cx = SIDE + fx * W, cy = fy * rows, dx = x + .5 - cx, dy = y + .5 - cy, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
        const p = r * (.55 + .45 * Math.abs(Math.cos(4 * th + fx * 9))) * (1 + .07 * Math.sin(t * .8 + fx * 5));
        if (d < .9) return LILY_PAL.heart;
        if (d < p * .55) return LILY_PAL.inner;
        if (d < p) return LILY_PAL.petal;
      }
      for (const [fx, fy, r, notch] of LILIES) {
        const cx = SIDE + fx * W, cy = fy * rows, dx = x + .5 - cx, dy = y + .5 - cy, d = Math.hypot(dx, dy);
        if (d > r) continue;
        const th = Math.atan2(dy, dx), off = Math.abs(((th - notch) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
        if (off < .3 && d > .4) continue;
        if (d > r - .8) return LILY_PAL.rim;
        const spoke = Math.abs(((((th - notch) * 11 / (Math.PI * 2)) % 1) + 1) % 1 - .5);
        return d < .8 || (d > 1.2 && spoke > .5 - .35 / d) ? LILY_PAL.vein : LILY_PAL.pad;
      }
    };

    SCENES['koi-pond'] = {
      cell: (x, y, cols, rows, t) => {
        const lily = lilyAt(x, y, cols, rows, t);
        if (lily) return lily;
        if (lilyAt(x - 1, y - 1, cols, rows, t)) return LILY_PAL.shadow;
        if (hash(x - Math.floor(t * .3), y + Math.floor(t * .12), 77) < .004) return { bg: '#f4b6cc', fg: '#8a2d55', a: .85 };
        for (let i = 0; i < 5; i++) {
          const rr = (t * 1.6 + i * 3.7) % 10, d = Math.hypot(x - (SIDE + hash(i, 61) * (cols - SIDE)), y - hash(i, 62) * rows);
          if ((Math.abs(d - rr) < .5 || Math.abs(d - rr + 2.2) < .5) && hash(x, y, 63) < .7) return { ch: 'o', fg: '#d6f1e8', a: .4 * (1 - rr / 10) };
        }
        const deep = ell(x, y, SIDE + (cols - SIDE) * .5, rows * .45, (cols - SIDE) * .2, rows * .28);
        if (deep < 1) return { bg: '#0d3a38', fg: '#0d3a38', ch: '', a: .45 * (1 - deep) };
        if (hash(x, y, 71) < .03) return { ch: 'abcdeghkmnopqtu_.*'[Math.floor(hash(x, y, 72) * 18)], fg: '#cfeee6', a: .2 };
        return twinkle(x, y, t, '#e8fbf6', .004);
      },
      sprites: (cols, rows, t) => [0, 1, 2].map(i => carp(cols, rows, t, i)),
    };
  }

  // --- Scene: lantern-night ---
  {
    const LANTERN_NEAR = ['..RRRR..', '.RRRRRR.', 'RRRRRRRR', '.pPPPPp.', '.pPPKPp.', '.pPKKPp.', '.pPPPPp.', '.pPPPPp.', '.WWWWWW.', 'wwwwwwww', '.wwwwww.'];
    const LANTERN_FAR = ['RRRRR', '.pPp.', '.pKp.', '.WWW.', 'wwwww'];
    const flicker = art => art.map((r, y) => (y === 3 || y === art.length - 4 ? r.replace(/P/g, 'p') : r));
    const REFLECT_NEAR = [['..rrrr..', '...rr...', '..r..r..', '...rr...', '....r...'], ['.rrrrr..', '..rr.r..', '...rr...', '..r.....', '...r....'], ['..rrrrr.', '..r.rr..', '...rr...', '.....r..', '....r...']];
    const REFLECT_FAR = [['.rrr.', '..r..', '.r...'], ['rrr..', '.r.r.', '..r..'], ['.rrrr', '..r..', '...r.']];
    const lanternArts = (art, reflects) => [art, flicker(art)].flatMap(a => reflects.map(r => [...a, ...r]));
    const LANTERN_ARTS = [lanternArts(LANTERN_FAR, REFLECT_FAR), lanternArts(LANTERN_NEAR, REFLECT_NEAR)];
    const LANTERN_PAL = {
      R: { bg: '#3a1a14', fg: '#170905', a: .95 }, P: { bg: '#ffd889', fg: '#c46a1c', a: .97 }, p: { bg: '#f4a347', fg: '#7a3a0c', a: .95 },
      K: { bg: '#e07a2a', fg: '#5a2a08', a: .95 }, W: { bg: '#4a2e1c', fg: '#1e120a', a: .95 }, w: { bg: '#2e1c12', fg: '#120a06', a: .92 },
      r: { bg: '#f6b04e', fg: '#7a3a0c', a: .4 },
    };
    const LANTERNS = [[.05, .1, .12], [.4, .05, .1], [.75, .18, .14], [.2, .35, .2], [.6, .42, .18], [.9, .3, .22], [.12, .72, .3], [.5, .85, .26], [.82, .68, .32]];
    const BANK = .3;
    const lantern = (cols, rows, t, i, [fx, depth, v]) => {
      const near = depth > .5, art = frame(LANTERN_ARTS[+near], t, 2.2, i * 1.7);
      const top = rows * BANK + 1 + depth * (rows * (1 - BANK) - 16);
      return { art, pal: LANTERN_PAL, key: 60 + i, a: .7 + .3 * depth, glow: { r: near ? 7 : 4, color: '#ffb347', a: near ? .42 : .28 },
        x: drift(cols, fx, t, v, art[0].length), y: top + Math.sin(t * .8 + i * 2) * .5 };
    };

    SCENES['lantern-night'] = {
      cell: (x, y, cols, rows, t) => {
        const bank = Math.round(rows * BANK), roof = bank - 1 - Math.floor(2.6 * (.5 + .5 * Math.sin(x * .21)) + hash(Math.floor(x / 3), 7) * 2.2);
        if (y < roof) return twinkle(x, y, t, '#fff1cf', .012);
        if (y < bank) {
          if (y < bank - 1 && hash(x, y, 41) < .07) return { bg: '#f2b65a', fg: '#6a3a0c', a: .55 + .3 * Math.sin(t * .7 + x) ** 2 };
          return { bg: '#04070e', fg: '#131c30', a: .97 };
        }
        if (y < bank + 4 && hash(x, bank - 2, 41) < .07 && hash(x, y + Math.floor(t * 2), 43) < .55) return { ch: '|', fg: '#f2b65a', a: .35 * (1 - (y - bank) / 4) };
        if (hash(Math.floor(x / 4 + t * .25 * (1 + (y % 3) * .3)), y, 45) < .07) return { ch: (x + y) % 2 ? '~' : '-', fg: '#8fb0d6', a: .16 };
      },
      sprites: (cols, rows, t) => LANTERNS.map((l, i) => lantern(cols, rows, t, i, l)),
    };
  }

  // --- Scene: moonlit ---
  {
    const clouds = new Map();
    const cloudArt = w => {
      if (!clouds.has(w)) {
        const cx = w / 2, inside = (x, y) => Math.min(ell(x, y, cx, 3, w / 2, 1.6), ell(x, y, cx + w * .1, 1.4, w * .28, 1.2)) <= 1;
        clouds.set(w, shape(w + 1, 6, (x, y) => (inside(x, y) ? String(1 + Math.min(3, Math.floor(4 * x / (w + 1)))) : '.')));
      }
      return clouds.get(w);
    };

    const METEOR = sketch(8, 4, [[0, 0, '11'], [1, 2, '22'], [2, 4, '33'], [3, 6, '4H']]);
    const METEORS = [METEOR, flip(METEOR)];
    const meteorPal = ch => ({
      H: { bg: '#fff6d0', fg: '#3a3524', a: 1 }, 4: { ch, fg: '#fff6d0', a: .85 }, 3: { ch, fg: '#fff6d0', a: .6 },
      2: { ch, fg: '#dbe2f5', a: .4 }, 1: { ch, fg: '#dbe2f5', a: .2 },
    });
    const METEOR_PALS = [meteorPal('\\'), meteorPal('/')];
    const SKYFALL = 12, FALL = 1.5;
    const meteor = (cols, rows, t) => {
      const k = Math.floor(t / SKYFALL), p = (t - k * SKYFALL) / FALL;
      if (p >= 1) return [];
      const left = hash(k, 3) < .5, run = 26 * p;
      const hx = cols * (.25 + .5 * hash(k, 1)) + (left ? -run : run), hy = rows * (.05 + .25 * hash(k, 2)) + run * .5;
      return [{ art: METEORS[+left], pal: METEOR_PALS[+left], key: 40, a: Math.sin(Math.PI * p),
        x: left ? hx : hx - 7, y: hy - 3 }];
    };

    const CLOUDS = [[.08, .14, 26, .6], [.55, .36, 22, .45], [.3, .6, 24, .5], [.85, .8, 18, .7]];
    const NIGHT = tint('#7088d8', '#18214a', [.35, .5, .65, .82]);

    SCENES.moonlit = {
      cell: (x, y, cols, rows, t) => {
        const mx = Math.round(cols * .74), my = Math.round(rows * .22), R = 6.5;
        const d1 = Math.hypot(x - mx, y - my), d2 = Math.hypot(x - mx - 3.4, y - my + 1.8);
        if (d1 <= R && d2 > R * .85) return { bg: '#d9c98f', fg: '#3a3524', a: .9 };
        if (d1 <= R + 1.6 && d2 > R * .85 + .6 && hash(x, y, 5) < .45) return { fg: '#d9c98f', a: .25 + .15 * Math.sin(t * 2 + x) };
        return twinkle(x, y, t, '#dbe2f5', .014);
      },
      sprites: (cols, rows, t) => [...meteor(cols, rows, t), ...CLOUDS.map(([fx, fy, w, v], i) =>
        ({ art: cloudArt(w), pal: NIGHT, halo: '#8ea2e6', x: drift(cols, fx, t, v, w) - w / 2, y: fy * rows - 3, key: i }))],
    };
  }

  // --- Scene: neon-rain ---
  {
    const STREET = 3;
    let city;
    const cityOf = (cols, rows) => {
      if (city?.cols !== cols || city.rows !== rows || city.side !== SIDE) {
        const mid = SIDE + (cols - SIDE) / 2, half = Math.max(1, (cols - SIDE) / 2);
        const row = (seed, lo, hi, pow) => {
          const out = [];
          for (let x = 0, b = 0; x < cols; b++) {
            const w = 4 + Math.floor(hash(b, seed) * 5), e = Math.min(1, Math.abs(x + w / 2 - mid) / half);
            const h = Math.round(rows * (lo + hi * e ** pow * (.6 + .4 * hash(b, seed + 1))));
            for (let i = 0; i < w; i++) out[x + i] = [h, x, x + w - 1, b];
            x += w;
          }
          return out;
        };
        city = { cols, rows, side: SIDE, near: row(1, .08, .52, 2), far: row(5, .16, .48, 1.4) };
      }
      return city;
    };
    const CITY = {
      wall: { bg: '#1b2242', fg: '#2b355a', a: .95 }, roof: { bg: '#2a3358', fg: '#3a4570', a: .95 },
      dark: { bg: '#232b4e', fg: '#323c64', a: .95 }, far: { bg: '#121730', fg: '#1b2140', a: .75 },
      farWin: { bg: '#6a5a3a', fg: '#2a2416', a: .5 },
      win: [{ bg: '#f3c56b', fg: '#6a4a10', a: .85 }, { bg: '#ffe2a0', fg: '#7a5a18', a: .85 }, { bg: '#8fd3ff', fg: '#1d4a6a', a: .75 }],
    };
    const RAIN_V = 11, RAIN_K = .3;
    const rain = (x, y, t) => {
      const q = Math.floor(y - t * RAIN_V), track = Math.floor(x + y * RAIN_K), m = ((q % 3) + 3) % 3;
      if (m < 2 && hash(track, Math.floor(q / 3), 27) < .09) return { ch: '/', fg: '#a9c4f0', a: m ? .6 : .28 };
    };
    const SMEAR = ['#ff5fa2', '#4fe3ff', '#f3c56b'];
    const street = (x, y, t) => {
      if (y === 0) return { ch: '_', fg: '#3a4570', a: .55 };
      if (hash(x, y, 40 + Math.floor(t * 3)) < .025) return { ch: 'o', fg: '#a9c4f0', a: .5 };
      if (hash(x, Math.floor(t * 1.5) + y, 41) < .12) return { ch: y === 1 ? '|' : '~', fg: SMEAR[Math.floor(hash(x, 42) * 3)], a: .28 };
    };
    const neon = (word, c) => {
      const tube = ch => ({ ch, fg: c, a: .9 }), pal = { '+': tube('+'), '-': tube('-'), '|': tube('|') };
      for (const ch of word) {
        pal[ch] = { bg: '#1c0b1a', fg: c, a: .95, ch };
        pal[ch.toLowerCase()] = { bg: '#1c0b1a', fg: shade(c, -.55), a: .9, ch };
      }
      const art = sketch(3, word.length + 2, [[0, 0, '+-+'], ...[...word].map((ch, i) => [i + 1, 0, `|${ch}|`]), [word.length + 1, 0, '+-+']]);
      return { c, pal, arts: [art, ...[...word].map((_, i) => art.map((r, y) => (y === i + 1 ? r.toLowerCase() : r)))] };
    };
    const SIGNS = [neon('RAMEN', '#ff5fa2'), neon('HOTEL', '#4fe3ff')];
    const signs = (cols, rows, t) => {
      const { near } = cityOf(cols, rows), ground = rows - STREET, W = cols - SIDE;
      return SIGNS.flatMap((s, i) => {
        let best;
        for (let x = Math.floor(SIDE + (i ? W * .7 : 0)); x < (i ? cols : SIDE + W * .3); x++) if (!best || near[x][0] > best[0]) best = near[x];
        if (!best || best[0] < s.arts[0].length + 3) return [];
        const k = Math.floor(t * 4), art = hash(k, i, 51) < .1 ? s.arts[1 + Math.floor(hash(k, i, 52) * (s.arts.length - 1))] : s.arts[0];
        const a = (t + i * 4.5) % 9 < .3 ? .3 : 1;
        return [{ art, pal: s.pal, key: 70 + i, a, x: i ? best[1] - 2 : best[2], y: ground - best[0] + 2, glow: { r: 6, color: s.c, a: .35 * a } }];
      });
    };
    const WALK = [
      ['..uUu..', '.uUUUu.', 'uUUUUUu', 'd..|..d', '...h...', '..cCc..', '..cCc..', '..l.l..'],
      ['..uUu..', '.uUUUu.', 'uUUUUUu', '...|...', 'd..h..d', '..cCc..', '..cCc..', '...l...'],
    ];
    const walkPal = c => ({
      U: { bg: c, fg: shade(c, -.6), a: .95 }, u: { bg: shade(c, -.25), fg: shade(c, -.7), a: .95 },
      d: { ch: '.', fg: '#bcd2f5', a: .6 }, '|': { ch: '|', fg: '#8a92b0', a: .9 },
      h: { bg: '#3a3550', fg: '#1a1828', a: .95 }, c: { bg: '#252a42', fg: '#121526', a: .95 },
      C: { bg: '#2f3554', fg: '#151a2e', a: .95 }, l: { bg: '#1c2034', fg: '#0c0e18', a: .95 },
    });
    const WALKERS = [[.97, 1.5, false, walkPal('#ff5fa2')], [.98, 1.1, true, walkPal('#f2c14e')]];
    const STORM = 23;
    const boltArt = k => {
      const out = [];
      for (let y = 0, c = 4; y < 12; y++) {
        const s = Math.floor(hash(k, y, 61) * 3) - 1;
        c = Math.max(0, Math.min(8, c + s));
        out.push('.'.repeat(c) + (s < 0 ? '/' : s > 0 ? '\\' : '|') + '.'.repeat(8 - c));
      }
      return out;
    };
    const BOLT_PAL = Object.fromEntries(['/', '\\', '|'].map(ch => [ch, { ch, fg: '#eef3ff', a: 1 }]));
    const lightning = (cols, rows, t) => {
      const err = root.dataset.themeEvent === 'error', k = err ? -1 : Math.floor(t / STORM), p = err ? 0 : t - k * STORM;
      if (!(p < .1 || (p > .2 && p < .32))) return [];
      const W = cols - SIDE, fx = hash(k, 62) < .5 ? .06 + .14 * hash(k, 63) : .78 + .14 * hash(k, 63);
      return [{ art: boltArt(k), pal: BOLT_PAL, key: 80, x: SIDE + W * fx, y: rows * .03, glow: { r: 16, color: '#a9bcff', a: .45 } }];
    };

    SCENES['neon-rain'] = {
      cell: (x, y, cols, rows, t) => {
        const { near, far } = cityOf(cols, rows), ground = rows - STREET;
        if (y >= ground) return street(x, y - ground, t);
        const [h, x0, x1, b] = near[x] ?? [0], top = ground - h;
        if (y >= top) {
          if (y === top) return CITY.roof;
          if (x > x0 && x < x1 && (x - x0) % 2 === 1 && (ground - y) % 2 === 0 && y > top + 1) {
            const lit = (hash(x, y, 21) < .45) !== (hash(x, y, 22 + Math.floor(t / 7 + hash(x, y, 24) * 7)) < .08);
            const s = hash(x, y, 23);
            return lit ? CITY.win[s < .6 ? 0 : s < .85 ? 1 : 2] : CITY.dark;
          }
          return CITY.wall;
        }
        if (y === top - 1 && x === Math.floor((x0 + x1) / 2) && hash(b, 31) < .35)
          return { ch: '*', fg: '#ff4d5e', a: Math.sin(t * 2.5 + b) > .3 ? .95 : .2 };
        const [fh, fx0, fx1] = far[x] ?? [0];
        if (y >= ground - fh)
          return fx1 - fx0 > 2 && (x - fx0) % 2 === 1 && (ground - y) % 3 === 0 && hash(x, y, 25) < .3 ? CITY.farWin : CITY.far;
        return rain(x, y, t);
      },
      sprites: (cols, rows, t) => [
        ...lightning(cols, rows, t),
        ...signs(cols, rows, t),
        ...WALKERS.map(([f, v, left, pal], i) => {
          const run = drift(cols, f, t, v, 7);
          return { art: frame(WALK, t, 3, i), pal, key: 90 + i, x: (left ? cols - run : run) - 3.5, y: rows - STREET - 8 };
        }),
      ],
    };
  }

  // --- Scene: sakura-dusk ---
  {
    // Two cherry branches reach in from the top corners; petals tumble down; hills and a low sun sit at the bottom.
    const BRANCH = [
      'BBBBBBBBBBBBbbb.........FF..',
      'BBBBBbbbFFf...bbbb....FFcFF.',
      'BBBb..FFcFF......bbbbb.FF...',
      'BBb....FFf...fFF....bb......',
      'Bb..........FFcF.....bFFf...',
      'B.......FF...fFF....FFcFF...',
      'b......FcFF..........fFF....',
      'b.......Ff..................',
    ];
    // The blossoms breathe: pale and full petals trade places, a few frames each
    const bloom = (art, k) => art.map(r => r.replace(/[Ff]/g, (c, i) => ((i + k) % 3 ? c : c === 'F' ? 'f' : 'F')));
    const BRANCHES = [0, 1, 2].map(k => bloom(BRANCH, k));
    const BRANCHES_R = BRANCHES.map(flip);
    const BRANCH_PAL = {
      B: { bg: '#2a1a24', fg: '#120a10', a: .97 }, b: { ch: '=', fg: '#3e2834', a: .9 },
      F: { bg: '#f7a8c4', fg: '#9a3d62', a: .95 }, f: { bg: '#ffd6e4', fg: '#b8607e', a: .9 },
      c: { bg: '#ffe9a8', fg: '#9a5a20', a: .95 },
    };
    const branch = (cols, rows, t, right) => {
      const art = frame(right ? BRANCHES_R : BRANCHES, t, 1.4, right ? 1 : 0);
      return { art, pal: BRANCH_PAL, key: right ? 2 : 1, halo: '#f7a8c4', shadow: true,
        glow: { r: 5, color: '#f7a8c4', a: .16 },
        x: right ? cols - art[0].length : 0, y: Math.sin(t * .5 + (right ? 2 : 0)) * .4 };
    };

    // A petal turns as it falls: flat, edge-on, flat the other way
    const PETALS = [['Pp'], ['P', '.'], ['pP'], ['.', 'P']];
    const PETAL_PAL = { P: { bg: '#f7a8c4', fg: '#9a3d62', a: .9 }, p: { ch: "'", fg: '#ffd6e4', a: .7 } };
    const petal = (cols, rows, t, i) => {
      const v = .8 + 1.2 * hash(i, 1), span = rows + 4, y = ((hash(i, 2) * span + t * v) % span) - 2;
      const side = hash(i, 3) < .5, depth = hash(i, 4);
      const x0 = side ? cols * (.02 + .3 * hash(i, 5)) : cols * (.68 + .3 * hash(i, 5));
      return { art: frame(PETALS, t, 2 + 2 * hash(i, 6), i), pal: PETAL_PAL, key: 10 + i, a: .35 + .6 * depth,
        x: x0 + y * .35 + Math.sin(t * .9 + i) * 3, y };
    };

    SCENES['sakura-dusk'] = {
      cell: (x, y, cols, rows, t) => {
        const hill = rows - 3 - Math.round(2.5 * (.5 + .5 * Math.sin(x * .09 + 1)) + 1.5 * (.5 + .5 * Math.sin(x * .23)));
        const sx = cols * .8, sy = hill + 1, d = Math.hypot((x - sx) * .5, y - sy);
        if (y >= hill) {
          if (hash(x, y, 21) < .05) return { ch: '.', fg: '#f7a8c4', a: .45 };
          return { bg: '#1a1222', fg: '#2c1d34', a: .96 };
        }
        if (d < 4) return { bg: '#ffb48a', fg: '#c0603a', a: .75, floor: .3 };
        if (d < 6 && hash(x, y, 22) < .4) return { fg: '#ffb48a', a: .25 + .15 * Math.sin(t + x) };
        if (y < rows * .45) return twinkle(x, y, t, '#f3dcef', .012);
        if (rising(x, y, -t, .6, .006)) return { ch: '.', fg: '#ffd6e4', a: .25 };
      },
      sprites: (cols, rows, t) => [
        branch(cols, rows, t, false), branch(cols, rows, t, true),
        ...Array.from({ length: Math.round(8 + cols / 8) }, (_, i) => petal(cols, rows, t, i)),
      ],
    };
  }

  // --- Scene: snow-cabin ---
  {
    const CABIN_LIT = ['............CC....', '.......NNNNNCC....', '.....NNNNNNNNNN...', '...NNNNNNNNNNNNNN.',
      '.NNNRRRRRRRRRRRNNN', '..LLLLLLLLLLLLLLL.', '..lYyYlLLLLLLDDDl.', '..LyyyLLLLLLLDDDL.', '..lYyYlLLLLLLDdDl.',
      '..lllllllllllDDDl.', 'NNNNNNNNNNNNNNNNNN'];
    const CABIN_ARTS = [CABIN_LIT, CABIN_LIT.map((r, y) => (y > 5 && y < 9 ? r.replace(/Y/g, 'Z') : r))];
    const CABIN_PAL = {
      N: { bg: '#e8f0fb', fg: '#9fb4d4', a: .95 }, C: { bg: '#3a2a24', fg: '#1a120e', a: .95 }, R: { bg: '#2a1c18', fg: '#120b08', a: .95 },
      L: { bg: '#5a3b26', fg: '#2e1e12', a: .95 }, l: { bg: '#4a2f1e', fg: '#24160c', a: .95 }, D: { bg: '#3a2516', fg: '#1a1008', a: .95 },
      d: { bg: '#e0a458', fg: '#5a3a10', a: .95 }, y: { bg: '#5a3b26', fg: '#2e1e12', a: .95 },
      Y: { bg: '#ffd38a', fg: '#c47a2a', a: 1 }, Z: { bg: '#f6b860', fg: '#a8601c', a: 1 },
    };
    const PINE = ['....N....', '...NGN...', '..GGGGG..', '...GNG...', '..NGGGN..', '.GGGGGGG.', '..GGNGG..', '.NGGGGGGN',
      'GGGGGGGGG', '....T....', '....T....'];
    const sway = (art, k) => art.map((r, y) => (y < 4 ? (k > 0 ? '.' + r.slice(0, -1) : r.slice(1) + '.') : r));
    const PINES = [PINE, sway(PINE, 1), PINE, sway(PINE, -1)];
    const PINE_PAL = {
      G: { bg: '#1f3a35', fg: '#0d1e1b', a: .95 }, N: { bg: '#dbe6f6', fg: '#8ea2c4', a: .92 }, T: { bg: '#3a2516', fg: '#1a1008', a: .95 },
    };
    const TREES = [[.34, 1], [.78, .7], [.86, 1], [.94, .8]];
    const GROUND = .84;
    const groundAt = (x, rows) => Math.round(rows * GROUND + Math.sin(x * .09) * 1.2);
    const cabinAt = (cols, rows) => ({ x: Math.round(cols * .05), y: groundAt(Math.round(cols * .05) + 9, rows) - 10 });
    const peak = (x, cols, rows) => Math.max(0,
      rows * .34 - Math.abs(x - cols * .1) * .9, rows * .26 - Math.abs(x - cols * .24) * 1.1,
      rows * .38 - Math.abs(x - cols * .9) * .85, rows * .22 - Math.abs(x - cols * .74) * 1.2);

    SCENES['snow-cabin'] = {
      cell: (x, y, cols, rows, t) => {
        const ground = groundAt(x, rows), ridge = Math.round(rows * GROUND - peak(x, cols, rows));
        const fall = (v, odds, seed) => hash(x + Math.round(Math.sin(y * .3 + t * .5 + seed) * 1.5), Math.floor(y - t * v), seed) < odds;
        if (y >= ground) {
          if (hash(x, y, 21) < .02) return { ch: '*', fg: '#ffffff', a: .3 + .5 * Math.sin(t * 2 + x * 7) ** 2 };
          return { bg: '#3d4d6e', fg: '#56688c', a: .85 };
        }
        if (y >= ridge) {
          if (y < ridge + 2 + hash(x, 13) * 2 && peak(x, cols, rows) > 6) return { bg: '#b8c7df', fg: '#8195b8', a: .7 };
          return { bg: '#18233d', fg: '#222f4d', a: .9 };
        }
        const { x: cx, y: cy } = cabinAt(cols, rows), dy = cy + 1 - y;
        if (dy > 0 && dy < 12) {
          const mid = cx + 12.5 + Math.sin(t * .8 - dy * .5) * 1.2 + dy * .45;
          if (Math.abs(x - mid) <= 1 + dy * .12 && hash(x, Math.floor(y + t * 1.6), 17) < .55)
            return { ch: dy < 4 ? 'o' : '~', fg: '#c9d3e6', a: .4 * (1 - dy / 12) };
        }
        if (fall(3.2, .012, 31)) return { ch: '*', fg: '#ffffff', a: .7 };
        if (fall(1.6, .02, 33)) return { ch: '.', fg: '#dfe8f6', a: .45 };
        if (y < rows * .45) return twinkle(x, y, t, '#e6edf8', .01);
      },
      sprites: (cols, rows, t) => {
        const c = cabinAt(cols, rows);
        return [
          { art: frame(CABIN_ARTS, t, 1.6), pal: CABIN_PAL, key: 1, x: c.x, y: c.y, shadow: '#0a1020',
            glow: { r: 7, color: '#ffb85c', a: .32 + .06 * Math.sin(t * 3) } },
          ...TREES.map(([fx, s], i) => ({ art: frame(PINES, t, .8, i * 1.3), pal: PINE_PAL, key: 10 + i, a: .6 + .4 * s,
            x: Math.round(cols * fx), y: groundAt(Math.round(cols * fx) + 4, rows) - 11 + Math.round((1 - s) * 3), halo: '#dfe8f6' })),
        ];
      },
    };
  }

  // --- Scene: star-voyage ---
  {
    // Star Voyage: a ringed planet in the top right, a rocket that flies across the top with a puffing trail,
    // a small moon that circles the planet, shooting stars, and twinkling stars and slow dust behind.

    // The rocket points right. Its flame flickers through three frames.
    const HULL = [
      [0, 3, 'W'],
      [1, 3, 'WBBBBb'],
      [2, 3, 'WBBoBBBBNn'],
      [3, 3, 'WBBBBb'],
      [4, 3, 'W'],
    ];
    const FLAMES = [
      [[2, 0, 'fFF']],
      [[1, 1, 'f'], [2, 0, 'FFF'], [3, 1, 'f']],
      [[2, 1, 'fF'], [1, 2, 'f']],
    ];
    const ROCKET = FLAMES.map(f => sketch(13, 5, [...HULL, ...f]));
    const ROCKET_PAL = {
      B: { bg: '#dfe4f5', fg: '#6a7090', a: .95 }, b: { bg: '#aab1cc', fg: '#4a5070', a: .95 },
      W: { bg: '#ff6fb5', fg: '#5a1838', a: .95 }, o: { bg: '#4fe3ff', fg: '#0d3a4a', a: .95 },
      N: { bg: '#ff6fb5', fg: '#5a1838', a: .95 }, n: { ch: '>', fg: '#ff6fb5', a: .8 },
      F: { bg: '#ffb347', fg: '#7a3a00', a: .9 }, f: { ch: '~', fg: '#ff7a3d', a: .8 },
    };
    const SPEED = 4, ROCKET_W = 13;
    const rocketAt = (cols, rows, t) => ({
      x: drift(cols, .3, t, SPEED, ROCKET_W),
      y: rows * .12 + 1.5 * Math.sin(t * .9),
    });

    // A ringed planet, sized by the window's width and lit from the upper left.
    const planetOf = (cols, rows) => {
      const R = Math.max(4, Math.min(9, cols * .065));
      return { cx: cols * .84, cy: rows * .32, R };
    };
    const BANDS = ['#7a4cc2', '#9b5fd6', '#c76fd0', '#8a55c8', '#6a3fae'];
    const planet = (x, y, t, { cx, cy, R }) => {
      const dx = x + .5 - cx, dy = y + .5 - cy, d = Math.hypot(dx, dy);
      const ring = ell(x + .5, y + .5, cx, cy + dx * .12, R * 2.1, R * .5);
      const onRing = ring > .78 && ring < 1.05, front = dy + dx * .12 > 0;
      if (onRing && (front || d > R)) {
        const a = .55 + .25 * Math.sin(dx * .6 - t * 1.5);
        return { bg: '#e6c9ff', fg: '#5a3a80', a: d > R ? a * .8 : a, floor: .45 };
      }
      if (d <= R) {
        const band = BANDS[Math.floor(((dy / R + 1) * 2.5 + .4 * Math.sin(dx * .5 + t * .3))) % BANDS.length] ?? BANDS[0];
        const lit = (-dx - dy) / (R * 1.6);
        return { bg: shade(band, Math.max(-.55, Math.min(.25, lit))), fg: shade(band, -.6), a: .92, floor: .5 };
      }
      if (onRing || d <= R + 1.5) return near(x, y, '#c9a6ff', .22, .35);
    };

    // Shooting stars now and then, across the upper sky.
    const STREAK = sketch(8, 4, [[0, 0, '11'], [1, 2, '22'], [2, 4, '33'], [3, 6, '4H']]);
    const STREAKS = [STREAK, flip(STREAK)];
    const streakPal = ch => ({
      H: { bg: '#fff3fb', fg: '#5a3a50', a: 1 }, 4: { ch, fg: '#ffd1ea', a: .85 }, 3: { ch, fg: '#ffd1ea', a: .6 },
      2: { ch, fg: '#e6ecff', a: .4 }, 1: { ch, fg: '#e6ecff', a: .2 },
    });
    const STREAK_PALS = [streakPal('\\'), streakPal('/')];
    const EVERY = 9, FALL = 1.3;
    const shooting = (cols, rows, t) => {
      const k = Math.floor(t / EVERY), p = (t - k * EVERY) / FALL;
      if (p >= 1) return [];
      const left = hash(k, 3) < .5, run = 24 * p;
      const hx = cols * (.2 + .6 * hash(k, 1)) + (left ? -run : run), hy = rows * (.3 + .3 * hash(k, 2)) + run * .5;
      return [{ art: STREAKS[+left], pal: STREAK_PALS[+left], key: 40, a: Math.sin(Math.PI * p), x: left ? hx : hx - 7, y: hy - 3,
        glow: { r: 5, color: '#ffd1ea', a: .3 * Math.sin(Math.PI * p) } }];
    };

    const MOON = ['.mm.', 'mMMm', '.mm.'];
    const MOON_PAL = { M: { bg: '#d8dcec', fg: '#5a6080', a: .95 }, m: { bg: '#a8aec8', fg: '#4a5070', a: .9 } };

    SCENES['star-voyage'] = {
      cell: (x, y, cols, rows, t) => {
        const p = planet(x, y, t, planetOf(cols, rows));
        if (p) return p;
        // The rocket's trail: puffs left behind where it was a moment ago, fading with distance.
        const r = rocketAt(cols, rows, t), d = r.x - ROCKET_W / 2 - x;
        if (d > 0 && d < 16) {
          const ty = rocketAt(cols, rows, t - d / SPEED).y + 2;
          if (Math.abs(y + .5 - ty - .5) < .7 && hash(x, y, Math.floor(t * 5)) < .55 - d * .025)
            return { ch: d < 5 ? 'o' : '.', fg: d < 5 ? '#ffb347' : '#ffd1ea', a: .6 * (1 - d / 16) };
        }
        // Slow dust that drifts left, and twinkling stars.
        if (hash(Math.floor(x + t * .8), y, 17) < .004) return { ch: '.', fg: '#9aa6d8', a: .35 };
        return twinkle(x, y, t, '#e6ecff', .018);
      },
      sprites: (cols, rows, t) => {
        const { cx, cy, R } = planetOf(cols, rows), r = rocketAt(cols, rows, t), m = t * .35;
        const moonBehind = Math.sin(m) < 0 && Math.abs(Math.cos(m) * R * 2.8) < R + 2;
        return [
          ...shooting(cols, rows, t),
          { art: ['.'], pal: {}, x: cx - .5, y: cy - .5, key: 1, glow: { r: R * 2.2, color: '#9b5fd6', a: .22 } },
          ...(moonBehind ? [] : [{ art: MOON, pal: MOON_PAL, key: 2, shadow: '#05040d', halo: '#c9cde0',
            x: cx + Math.cos(m) * R * 2.8 - 2, y: cy + Math.sin(m) * R * .9 - 1.5 }]),
          { art: frame(ROCKET, t, 8), pal: ROCKET_PAL, key: 3, shadow: '#05040d', x: r.x - ROCKET_W / 2, y: r.y,
            glow: { r: 5, color: '#ffb347', a: .3 + .1 * Math.sin(t * 13) } },
        ];
      },
    };
  }

  // --- Upstream ASCII Canvas 2D Renderer adapted for Antigravity .agy-shell ---
  const DIM = 0.25;
  const calm = () => root.dataset.reduceMotion === 'true' || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);

  const column = (shell) => {
    const sh = shell || activeShell;
    if (!sh) { SIDE = 0; return undefined; }
    const sb = sh.querySelector('[data-testid="sidebar-split"] > div:first-child .bg-sidebar');
    const sbRect = sb ? sb.getBoundingClientRect() : null;
    SIDE = sbRect && sbRect.width > 24 ? Math.round(sbRect.right / CELL) : 0;
    if (!sh.querySelector('[data-testid="agent-response"], [data-testid="user-message"]')) return undefined;
    const comp = sh.querySelector('.surface-composer');
    const r = comp ? comp.getBoundingClientRect() : null;
    return r && r.width > 40 ? [r.left, r.right] : undefined;
  };

  const keep = (col, px) => {
    if (!col) return 1;
    const inside = Math.min(px - col[0], col[1] - px);
    return 1 - (1 - DIM) * Math.max(0, Math.min(1, (inside + CELL) / (3 * CELL)));
  };

  const put = (w, px, py, c, sx, sy) => {
    const { ctx } = w;
    ctx.globalAlpha = Math.max(0, Math.min(1, c.a)) * Math.max(c.floor ?? 0, keep(w.veil ? undefined : w.col, px + CELL / 2));
    if (ctx.globalAlpha < 0.01) return;
    if (c.bg) {
      ctx.fillStyle = c.bg;
      if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(px + 2, py + 2, CELL - 4, CELL - 4, 3);
        ctx.fill();
      } else {
        ctx.fillRect(px + 2, py + 2, CELL - 4, CELL - 4);
      }
    }
    ctx.fillStyle = c.fg;
    ctx.fillText(c.ch ?? glyph(c.bg ? GLYPHS : LOOSE, sx, sy, w.time), px + CELL / 2, py + CELL / 2 + 1);
  };

  const draw = (w) => {
    const { ctx, scene, time: t } = w;
    const W = window.innerWidth;
    const H = window.innerHeight;
    if (W < 40 || H < 40) return;
    const cols = Math.ceil(W / CELL);
    const rows = Math.ceil(H / CELL);
    const now = performance.now();
    if (!(now - w.measured < 950)) { w.col = column(w.shell); w.measured = now; }
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = w.name === 'cloud-drift' ? 'rgba(29, 52, 71, 0.06)' : 'rgba(160, 180, 255, .05)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= cols; x++) { ctx.moveTo(x * CELL + 0.5, 0); ctx.lineTo(x * CELL + 0.5, H); }
    for (let y = 0; y <= rows; y++) { ctx.moveTo(0, y * CELL + 0.5); ctx.lineTo(W, y * CELL + 0.5); }
    ctx.stroke();
    if (scene.cell) {
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const c = scene.cell(x, y, cols, rows, t);
          if (c) put(w, x * CELL, y * CELL, c, x, y);
        }
      }
    }
    for (const s of scene.sprites?.(cols, rows, t) ?? []) {
      const ox = (w.grid ? Math.round(s.x) : s.x) * CELL;
      const oy = (w.grid ? Math.round(s.y) : s.y) * CELL;
      const m = s.a ?? 1;
      const k = s.key * 997;
      const bw = s.art ? s.art[0].length : s.w;
      const bh = s.art ? s.art.length : s.h;
      if (ox > W + CELL * 4 || oy > H + CELL * 4 || ox + (bw + 4) * CELL < 0 || oy + (bh + 4) * CELL < 0) continue;
      if (s.glow) {
        const g = s.glow;
        const cx = ox + (bw / 2) * CELL;
        const cy = oy + (bh / 2) * CELL;
        const r = g.r * CELL;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        grad.addColorStop(0, g.color);
        grad.addColorStop(1, `${g.color}00`);
        ctx.globalAlpha = Math.min(1, g.a * keep(w.veil ? undefined : w.col, cx));
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = grad;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        ctx.globalCompositeOperation = 'source-over';
      }
      const cells = [];
      if (s.art) {
        s.art.forEach((row, gy) => {
          for (let gx = 0; gx < row.length; gx++) {
            if (s.pal[row[gx]]) cells.push([gx, gy, s.pal[row[gx]], gx + k, gy]);
          }
        });
      } else {
        for (let gy = 0; gy < s.h; gy++) {
          for (let gx = 0; gx < s.w; gx++) {
            const f = s.field(gx, gy);
            if (f) cells.push([gx, gy, f.c, (f.sx ?? gx) + k, f.sy ?? gy]);
          }
        }
      }
      if (s.shadow) {
        for (const [gx, gy, c] of cells) {
          if (c.bg) put(w, ox + (gx + 0.8) * CELL, oy + (gy + 0.8) * CELL, { bg: s.shadow, fg: s.shadow, ch: '', a: 0.4 * m }, 0, 0);
        }
      }
      if (s.halo && s.art) {
        for (const [gx, gy] of haloOf(s.art)) {
          put(w, ox + gx * CELL, oy + gy * CELL, { fg: s.halo, a: 0.3 * m }, gx + k, gy);
        }
      }
      for (const [gx, gy, c, sx, sy] of cells) {
        put(w, ox + gx * CELL, oy + gy * CELL, m === 1 ? c : { ...c, a: c.a * m }, sx, sy);
      }
    }
    if (document.body && document.body.getAttribute('data-has-browser-hole') === 'true' && w.shell) {
      const holeEl = w.shell.querySelector('[data-browser-hole]:not([data-browser-hole="false"])');
      if (holeEl) {
        const sr = w.shell.getBoundingClientRect();
        const hr = holeEl.getBoundingClientRect();
        if (hr.width > 1 && hr.height > 1) {
          ctx.clearRect(Math.max(0, hr.left - sr.left - 1), Math.max(0, hr.top - sr.top - 1), hr.width + 2, hr.height + 2);
        }
      }
    }
  };

  let wall;
  const stopWall = () => {
    if (!wall) return;
    if (wall.raf) cancelAnimationFrame(wall.raf);
    window.removeEventListener('resize', wall.size);
    wall.canvas.remove();
    wall = undefined;
  };

  const pumpWall = (now) => {
    const w = wall;
    if (!w) return;
    if (document.hidden) { w.raf = 0; return; }
    w.raf = requestAnimationFrame(pumpWall);
    if (now - w.last < 33) return;
    w.time += (w.last ? Math.min(now - w.last, 250) / 1000 : 0) * (w.speed ?? 1) * (root.dataset.themeState === 'thinking' ? 3 : 1);
    w.last = now;
    draw(w);
  };

  const startWall = (shell, name) => {
    const scene = name && Object.hasOwn(SCENES, name) ? SCENES[name] : undefined;
    if (wall && wall.name === name && wall.scene === scene && wall.shell === shell && wall.canvas.parentElement === shell) {
      if (!wall.raf && !document.hidden && !calm()) {
        wall.last = 0;
        wall.raf = requestAnimationFrame(pumpWall);
      }
      return;
    }
    stopWall();
    if (!scene || !shell) return;
    CELL = Math.min(22, scene.size ?? 22);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.id = 'agy-ascii-canvas';
    canvas.dataset.scene = name;
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;';
    const w = wall = { name, scene, shell, canvas, ctx, time: 0, last: 0, raf: 0, measured: 0, col: undefined };
    w.size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `bold ${Math.round(CELL * 13 / 22)}px Consolas, 'Cascadia Code', monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      w.measured = 0;
      draw(w);
    };
    window.addEventListener('resize', w.size, { passive: true });
    shell.insertBefore(canvas, shell.firstChild);
    w.size();
    if (calm() || document.hidden) return;
    w.raf = requestAnimationFrame(pumpWall);
  };

  let svgEl = null;
  const stopSvgWall = () => {
    if (svgEl) { svgEl.remove(); svgEl = null; }
    const stale = document.getElementById('agy-svg-backdrop');
    if (stale) stale.remove();
  };

  const startSvgWall = (shell, url, sceneId) => {
    if (!shell || !url) {
      stopSvgWall();
      return;
    }
    if (svgEl && svgEl.parentElement === shell && svgEl.dataset.src === url) {
      return;
    }
    stopSvgWall();
    const img = document.createElement('img');
    img.id = 'agy-svg-backdrop';
    img.alt = '';
    img.draggable = false;
    img.dataset.scene = sceneId || '';
    img.dataset.src = url;
    img.src = url;
    img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;pointer-events:none;user-select:none;';
    shell.insertBefore(img, shell.firstChild);
    svgEl = img;
  };

  const SHADER_VS = `#version 300 es
precision highp float;
void main() {
  vec2 pos = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  gl_Position = vec4(pos, 0.0, 1.0);
}`;

  const SHADER_COMMON = `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_light;
out vec4 fragColor;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}
float vnoise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),u.x),mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),u.x),u.y);
}
float fbm(vec2 p){
  float v=0.0,a=0.5;
  mat2 rot=mat2(0.8,-0.6,0.6,0.8);
  for(int i=0;i<5;i++){v+=a*vnoise(p);p=rot*p*2.02+vec2(17.3,9.2);a*=0.5;}
  return v;
}
mat2 rot2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
`;

  const SHADER_SCENES = {
    'event-horizon': SHADER_COMMON + `
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec2 m = (u_mouse - 0.5) * 0.28;
  vec2 c = uv - vec2(0.14 + m.x * 0.18, -0.02 + m.y * 0.14);
  float r = length(c);
  float rs = 0.205;
  vec3 col = vec3(0.012, 0.014, 0.026);
  vec2 lensed = c * (1.0 + (rs * rs * 0.92) / max(r * r, 0.008));
  vec2 sg = floor(lensed * 38.0);
  vec2 sf = fract(lensed * 38.0) - 0.5;
  float sh = h21(sg);
  if (sh > 0.945) {
    float sd = length(sf - (h22(sg) - 0.5) * 0.65);
    float tw = 0.65 + 0.35 * sin(u_time * (1.4 + sh * 4.0) + sh * 60.0);
    float st = smoothstep(0.14, 0.0, sd) * tw * smoothstep(rs * 0.92, rs * 1.45, r);
    col += mix(vec3(0.75, 0.86, 1.0), vec3(1.0, 0.86, 0.68), fract(sh * 23.7)) * st * 0.95;
  }
  vec2 rc = rot2(-0.24 + m.y * 0.25) * c;
  float tilt = 3.65;
  vec2 dp = vec2(rc.x, rc.y * tilt);
  float dr = length(dp);
  float ang = atan(dp.y, dp.x);
  float swirl = fbm(vec2(dr * 7.5 - u_time * 0.28, ang * 2.2 + u_time * 0.42 + 2.2 / max(dr, 0.18)));
  float band = exp(-pow((dr - 0.42) / 0.19, 2.0)) * smoothstep(rs * 1.04, rs * 1.38, dr);
  float doppler = clamp(0.62 - 0.48 * (rc.x / max(dr, 0.15)), 0.25, 1.45);
  vec3 hotCol = mix(vec3(0.88, 0.28, 0.06), vec3(1.0, 0.78, 0.40), clamp(swirl * 1.35, 0.0, 1.0));
  hotCol = mix(hotCol, vec3(1.0, 0.96, 0.86), pow(clamp(band * swirl * doppler, 0.0, 1.0), 2.2));
  float diskBack = band * (0.45 + 0.85 * swirl) * doppler * step(0.0, rc.y);
  float diskFront = band * (0.45 + 0.85 * swirl) * doppler * step(rc.y, 0.0);
  float warpR = length(vec2(rc.x, abs(rc.y) - 0.03));
  float arch = exp(-pow((warpR - rs * 1.38) / 0.075, 2.0)) * smoothstep(-0.08, 0.18, abs(rc.y));
  float archNoise = 0.55 + 0.55 * fbm(vec2(warpR * 10.0 - u_time * 0.25, atan(rc.y, rc.x) * 3.0 + u_time * 0.5));
  float photonRing = exp(-pow((r - rs * 1.045) / 0.011, 2.0)) * 1.55 + exp(-pow((r - rs * 1.12) / 0.045, 2.0)) * 0.35;
  col += hotCol * (diskBack * 0.85 + arch * archNoise * 0.65 * doppler);
  col += vec3(1.0, 0.82, 0.48) * photonRing;
  float shadow = smoothstep(rs * 0.97, rs * 1.04, r);
  col *= shadow;
  col += hotCol * diskFront * 1.15;
  col += vec3(0.85, 0.38, 0.12) * exp(-r * 2.7) * 0.16 * shadow;
  col = 1.0 - exp(-col * 1.15);
  col *= 1.0 - 0.28 * dot(uv, uv);
  fragColor = vec4(col, 1.0);
}`,

    'blue-marble': SHADER_COMMON + `
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec2 m = (u_mouse - 0.5) * 0.35;
  vec2 center = vec2(0.18, -0.06);
  vec2 p = uv - center;
  float R = 0.46;
  float r2 = dot(p, p);
  vec3 col = vec3(0.01, 0.018, 0.038);
  vec2 sg = floor((uv + m * 0.05) * 42.0);
  vec2 sf = fract((uv + m * 0.05) * 42.0) - 0.5;
  float sh = h21(sg);
  if (sh > 0.945) {
    float sd = length(sf - (h22(sg) - 0.5) * 0.65);
    col += vec3(0.76, 0.88, 1.0) * smoothstep(0.13, 0.0, sd) * (0.6 + 0.4 * sin(u_time * 2.0 + sh * 50.0));
  }
  vec3 sun = normalize(vec3(-0.62 + m.x * 0.35, 0.32 - m.y * 0.25, 0.72));
  float outerR = length(p);
  float atmoHalo = exp(-max(outerR - R, 0.0) * 14.0) * smoothstep(R * 0.88, R * 1.02, outerR);
  float haloSun = clamp(dot(normalize(vec3(p, 0.18)), sun) * 0.65 + 0.45, 0.08, 1.0);
  col += vec3(0.18, 0.54, 1.0) * atmoHalo * haloSun * 0.85;
  if (r2 < R * R) {
    float z = sqrt(R * R - r2);
    vec3 n = normalize(vec3(p.x, p.y, z));
    float lon = atan(n.x, n.z) + u_time * 0.055 + m.x * 0.45;
    float lat = asin(clamp(n.y, -1.0, 1.0));
    vec2 sp = vec2(lon * 1.35, lat * 1.65);
    float elev = fbm(sp * 1.55 + vec2(3.1, 1.7)) + 0.32 * fbm(sp * 3.4 - vec2(1.4, 2.2));
    float isLand = smoothstep(0.64, 0.68, elev);
    float polar = smoothstep(0.76, 0.90, abs(n.y) + (elev - 0.65) * 0.18);
    vec3 ocean = mix(vec3(0.02, 0.11, 0.28), vec3(0.05, 0.28, 0.52), smoothstep(0.42, 0.65, elev));
    vec3 land = mix(vec3(0.11, 0.32, 0.17), vec3(0.56, 0.46, 0.29), smoothstep(0.68, 0.92, elev + 0.18 * vnoise(sp * 4.0)));
    vec3 surf = mix(ocean, land, isLand);
    surf = mix(surf, vec3(0.88, 0.93, 0.98), polar);
    vec2 swirlOff = vec2(sin(lat * 4.0 + u_time * 0.08), cos(lon * 3.0)) * 0.18;
    float clouds = smoothstep(0.49, 0.74, fbm(sp * 2.1 + vec2(-u_time * 0.032, 0.4) + swirlOff));
    float ndl = dot(n, sun);
    float day = smoothstep(-0.14, 0.22, ndl);
    vec3 lit = surf * (0.04 + 0.96 * max(ndl, 0.0));
    vec3 halfV = normalize(sun + vec3(0.0, 0.0, 1.0));
    float spec = pow(max(dot(n, halfV), 0.0), 42.0) * (1.0 - isLand) * (1.0 - clouds * 0.85) * day;
    lit += vec3(0.85, 0.93, 1.0) * spec * 0.55;
    lit = mix(lit, vec3(0.92, 0.95, 0.99) * (0.06 + 0.94 * max(ndl, 0.0)), clouds * 0.78);
    float nightMask = smoothstep(0.08, -0.22, ndl) * isLand * (1.0 - polar) * (1.0 - clouds * 0.65);
    float cities = smoothstep(0.76, 0.93, vnoise(sp * 22.0) * vnoise(sp * 7.0 + 4.1));
    lit += vec3(1.0, 0.74, 0.34) * cities * nightMask * 0.95;
    float fresnel = pow(1.0 - clamp(n.z, 0.0, 1.0), 3.1);
    lit += vec3(0.24, 0.62, 1.0) * fresnel * (0.18 + 0.82 * day) * 0.95;
    float twilight = exp(-pow(ndl / 0.11, 2.0));
    lit += vec3(0.95, 0.42, 0.18) * twilight * fresnel * 0.35;
    col = mix(col, lit, smoothstep(R, R - 0.004, outerR));
  }
  col *= 1.0 - 0.22 * dot(uv, uv);
  fragColor = vec4(col, 1.0);
}`,

    'matrix-rain': SHADER_COMMON + `
float glyphMask(vec2 p, float seed) {
  vec2 g = floor(p * vec2(5.0, 7.0));
  if (g.x < 0.0 || g.x > 4.0 || g.y < 0.0 || g.y > 6.0) return 0.0;
  vec2 f = fract(p * vec2(5.0, 7.0));
  float px = step(0.14, f.x) * step(f.x, 0.86) * step(0.14, f.y) * step(f.y, 0.86);
  float sym = h21(vec2(abs(g.x - 2.0) + seed * 17.0, g.y + seed * 31.0));
  float spine = step(abs(g.x - 2.0), 0.5) * step(0.35, h21(vec2(seed, g.y)));
  return px * clamp(step(0.48, sym) + spine, 0.0, 1.0);
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec3 col = vec3(0.008, 0.024, 0.015);
  for (int layer = 0; layer < 2; layer++) {
    float scale = (layer == 0) ? 58.0 : 34.0;
    float depth = (layer == 0) ? 0.48 : 1.0;
    vec2 grid = vec2(scale * (u_res.x / max(u_res.y, 1.0)), scale);
    vec2 cell = floor(uv * grid);
    vec2 loc = fract(uv * grid);
    float colRand = h21(vec2(cell.x, float(layer) * 19.7 + 3.1));
    float speed = (0.35 + colRand * 0.72) * (layer == 0 ? 0.65 : 1.0);
    float dropPos = fract(colRand * 7.3 - u_time * speed * 0.22);
    float dist = fract(uv.y - dropPos);
    float trail = pow(clamp(1.0 - dist * 1.45, 0.0, 1.0), 2.8);
    float head = smoothstep(0.032, 0.0, dist);
    float tick = floor(u_time * (3.0 + colRand * 5.0) + h21(cell) * 12.0);
    float g = glyphMask(loc, h21(cell + tick * 0.13));
    vec3 gCol = mix(vec3(0.06, 0.72, 0.34), vec3(0.75, 1.0, 0.84), head);
    col += gCol * g * (trail * 0.78 + head * 1.15) * depth;
    col += vec3(0.04, 0.42, 0.20) * head * 0.18 * depth;
  }
  float mDist = length((uv - u_mouse) * vec2(u_res.x / max(u_res.y, 1.0), 1.0));
  col += vec3(0.06, 0.34, 0.18) * exp(-mDist * 4.5) * 0.35;
  col *= 0.92 + 0.08 * sin(gl_FragCoord.y * 1.6);
  fragColor = vec4(col, 1.0);
}`,

    'fourfiveone': SHADER_COMMON + `
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = vec2((uv.x - 0.5) * (u_res.x / max(u_res.y, 1.0)), uv.y);
  float wind = (u_mouse.x - 0.5) * 0.35;
  vec2 q = vec2(p.x * 2.1 - wind * uv.y, uv.y * 2.8 - u_time * 0.78);
  float n1 = fbm(q);
  float n2 = fbm(q * 2.15 + vec2(n1 * 1.4, -u_time * 0.55));
  float flameHeight = 0.62 + 0.26 * n1 + 0.18 * n2 - 0.12 * abs(p.x);
  float heat = clamp((flameHeight - uv.y * 1.28) * 2.15, 0.0, 1.0);
  float core = pow(heat, 2.6);
  vec3 bg = mix(vec3(0.07, 0.025, 0.02), vec3(0.025, 0.014, 0.018), smoothstep(0.0, 0.95, uv.y));
  vec3 fire = mix(vec3(0.55, 0.07, 0.02), vec3(0.98, 0.38, 0.05), smoothstep(0.08, 0.52, heat));
  fire = mix(fire, vec3(1.0, 0.82, 0.32), smoothstep(0.50, 0.86, heat));
  fire = mix(fire, vec3(1.0, 0.97, 0.84), core * 0.75);
  vec3 col = mix(bg, fire, smoothstep(0.02, 0.28, heat));
  for (int i = 0; i < 12; i++) {
    float fi = float(i);
    float sx = fract(h21(vec2(fi, 4.1)) + sin(u_time * 0.45 + fi * 2.1) * 0.08 + wind * 0.2);
    float sy = fract(h21(vec2(fi, 9.7)) + u_time * (0.14 + 0.10 * h21(vec2(fi, 1.3))));
    float sd = length((uv - vec2(sx, sy)) * vec2(u_res.x / max(u_res.y, 1.0), 1.0));
    float ember = smoothstep(0.012, 0.001, sd) * (1.0 - sy * 0.75);
    col += vec3(1.0, 0.72, 0.24) * ember * 1.1;
  }
  col += vec3(0.55, 0.14, 0.03) * exp(-uv.y * 3.0) * 0.24;
  fragColor = vec4(col, 1.0);
}`,

    'moebius': SHADER_COMMON + `
float sdMoebius(vec3 p) {
  float R = 1.18;
  float ang = atan(p.z, p.x);
  vec2 q = vec2(length(p.xz) - R, p.y);
  q = rot2(ang * 0.5 + u_time * 0.22) * q;
  vec2 d = abs(q) - vec2(0.32, 0.042);
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.015;
}
vec3 calcNorm(vec3 p) {
  vec2 e = vec2(0.0025, -0.0025);
  return normalize(e.xyy * sdMoebius(p + e.xyy) + e.yyx * sdMoebius(p + e.yyx) + e.yxy * sdMoebius(p + e.yxy) + e.xxx * sdMoebius(p + e.xxx));
}
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec2 m = (u_mouse - 0.5) * 1.1;
  vec3 col = mix(vec3(0.03, 0.028, 0.075), vec3(0.07, 0.04, 0.14), clamp(1.0 - length(uv), 0.0, 1.0));
  vec3 ro = vec3(0.0, 0.35, 3.15);
  vec3 rd = normalize(vec3(uv - vec2(0.10, 0.0), -1.45));
  mat2 ry = rot2(u_time * 0.26 + m.x * 0.8);
  mat2 rx = rot2(0.42 + m.y * 0.55);
  ro.yz = rx * ro.yz; rd.yz = rx * rd.yz;
  ro.xz = ry * ro.xz; rd.xz = ry * rd.xz;
  float t = 0.0;
  bool hit = false;
  for (int i = 0; i < 48; i++) {
    vec3 p = ro + rd * t;
    float d = sdMoebius(p);
    if (d < 0.002) { hit = true; break; }
    if (t > 6.5) break;
    t += d * 0.82;
  }
  if (hit) {
    vec3 p = ro + rd * t;
    vec3 n = calcNorm(p);
    vec3 v = -rd;
    float fres = pow(1.0 - max(dot(n, v), 0.0), 2.6);
    float ang = atan(p.z, p.x);
    float grid = smoothstep(0.90, 0.98, abs(sin(ang * 12.0))) + smoothstep(0.92, 0.98, abs(sin((length(p.xz) - 1.18) * 26.0)));
    vec3 irid = 0.52 + 0.48 * cos(6.2831 * (fres * 0.7 + ang * 0.16 + u_time * 0.08 + vec3(0.0, 0.33, 0.67)));
    float diff1 = max(dot(n, normalize(vec3(0.7, 0.8, 0.5))), 0.0);
    float diff2 = max(dot(n, normalize(vec3(-0.8, -0.4, 0.6))), 0.0);
    vec3 surf = vec3(0.08, 0.11, 0.22) + irid * (0.28 + 0.72 * fres) + vec3(0.35, 0.82, 1.0) * diff1 * 0.45 + vec3(0.92, 0.38, 0.78) * diff2 * 0.35;
    surf += vec3(0.70, 0.92, 1.0) * clamp(grid, 0.0, 1.0) * 0.32;
    col = mix(col, surf, exp(-t * 0.14));
  } else {
    col += vec3(0.28, 0.45, 0.92) * exp(-length(uv - vec2(0.10, 0.0)) * 3.4) * 0.22;
  }
  fragColor = vec4(col, 1.0);
}`,

    'aurora-curtains': SHADER_COMMON + `
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = vec2((uv.x - 0.5) * (u_res.x / max(u_res.y, 1.0)), uv.y);
  vec3 col = mix(vec3(0.015, 0.025, 0.06), vec3(0.04, 0.065, 0.14), clamp(1.0 - uv.y * 0.8, 0.0, 1.0));
  vec2 sg = floor(uv * vec2(78.0, 48.0));
  vec2 sf = fract(uv * vec2(78.0, 48.0)) - 0.5;
  float sh = h21(sg);
  if (sh > 0.955 && uv.y > 0.24) {
    float tw = 0.55 + 0.45 * sin(u_time * 2.2 + sh * 40.0);
    col += vec3(0.82, 0.90, 1.0) * smoothstep(0.14, 0.0, length(sf)) * tw;
  }
  float mx = (u_mouse.x - 0.5) * 0.35;
  vec3 aur = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float phase = u_time * (0.12 + fi * 0.03) + fi * 1.7;
    float wave = 0.42 + 0.12 * sin(p.x * (2.1 + fi * 0.5) + phase + mx) + 0.07 * sin(p.x * 5.2 - phase * 1.3);
    float dy = uv.y - wave;
    float curtain = exp(-max(dy, 0.0) * 4.2) * smoothstep(-0.06, 0.05, dy);
    float rays = 0.45 + 0.55 * vnoise(vec2(p.x * (9.0 + fi * 4.0) + phase * 1.4, uv.y * 1.5 - u_time * 0.18));
    vec3 cLow = mix(vec3(0.08, 0.92, 0.58), vec3(0.15, 0.78, 0.95), fi * 0.25);
    vec3 cTop = vec3(0.58, 0.24, 0.92);
    vec3 ribbon = mix(cLow, cTop, smoothstep(0.02, 0.36, dy));
    aur += ribbon * curtain * rays * (0.48 - fi * 0.07);
  }
  col += aur;
  float ridge = 0.16 + 0.06 * sin(p.x * 3.2 + 0.8) + 0.035 * sin(p.x * 7.8 - 1.2) + 0.025 * vnoise(vec2(p.x * 10.0, 2.0));
  float lake = smoothstep(0.105, 0.095, uv.y);
  if (uv.y < ridge && uv.y > 0.10) {
    col = mix(vec3(0.015, 0.025, 0.045), col * 0.18, 0.25);
  } else if (uv.y <= 0.10) {
    float rip = 0.5 + 0.5 * sin(uv.x * 90.0 + u_time * 1.8 + vnoise(uv * 25.0) * 6.0);
    col = mix(vec3(0.012, 0.022, 0.042), aur * 0.45 * (0.7 + 0.3 * rip), lake);
  }
  fragColor = vec4(col, 1.0);
}`,

    'holo-damascus': SHADER_COMMON + `
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec2 m = (u_mouse - 0.5) * 0.45;
  vec2 p = uv * 2.4 + vec2(u_time * 0.035, -u_time * 0.022);
  vec2 w1 = vec2(fbm(p + m * 0.3), fbm(p + vec2(5.2, 1.3) - m * 0.2));
  float f = fbm(p + 1.65 * w1 + vec2(u_time * 0.02, u_time * 0.015));
  float rings = abs(fract(f * 13.5) - 0.5);
  float line = smoothstep(0.095, 0.018, rings);
  float sheenPhase = f * 3.8 + dot(uv - m, vec2(0.85, 0.55)) * 1.4 + u_time * 0.12;
  vec3 prism = 0.55 + 0.45 * cos(6.2831 * (sheenPhase + vec3(0.0, 0.33, 0.67)));
  vec3 darkBase = mix(vec3(0.032, 0.036, 0.052), vec3(0.06, 0.068, 0.095), f);
  vec3 darkCol = darkBase + prism * line * 0.72 + prism * pow(f, 2.2) * 0.10;
  vec3 lightBase = mix(vec3(0.955, 0.952, 0.945), vec3(0.91, 0.92, 0.95), f * 0.6);
  vec3 pastel = mix(vec3(0.75, 0.78, 0.86), prism, 0.58);
  vec3 lightCol = mix(lightBase, pastel * 0.88, line * 0.52);
  vec3 col = mix(darkCol, lightCol, u_light);
  fragColor = vec4(col, 1.0);
}`,

    'cosmos': SHADER_COMMON + `
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec2 m = (u_mouse - 0.5) * 0.18;
  vec2 p = uv + m;
  vec3 col = vec3(0.014, 0.012, 0.034);
  vec2 q = p * 1.7 + vec2(u_time * 0.018, -u_time * 0.012);
  float n1 = fbm(q);
  float n2 = fbm(q * 1.9 + vec2(n1 * 1.8, 2.4) - u_time * 0.015);
  float neb = smoothstep(0.28, 0.86, n2);
  vec3 c1 = vec3(0.18, 0.28, 0.78);
  vec3 c2 = vec3(0.62, 0.20, 0.68);
  vec3 c3 = vec3(0.12, 0.68, 0.76);
  vec3 nebCol = mix(c1, c2, n1);
  nebCol = mix(nebCol, c3, smoothstep(0.55, 0.9, n2) * 0.65);
  col += nebCol * neb * 0.62;
  for (int layer = 0; layer < 3; layer++) {
    float fl = float(layer);
    float sc = 24.0 + fl * 20.0;
    vec2 sp = (uv + m * (0.4 + fl * 0.35) + vec2(u_time * 0.004 * (fl + 1.0), 0.0)) * sc;
    vec2 g = floor(sp), f = fract(sp) - 0.5;
    float h = h21(g + fl * 37.0);
    if (h > 0.935) {
      float d = length(f - (h22(g + fl * 13.0) - 0.5) * 0.6);
      float tw = 0.6 + 0.4 * sin(u_time * (1.8 + h * 4.0) + h * 80.0);
      vec3 scCol = mix(vec3(0.75, 0.88, 1.0), vec3(1.0, 0.84, 0.72), fract(h * 19.3));
      col += scCol * smoothstep(0.15, 0.0, d) * tw * (1.0 - fl * 0.22);
    }
  }
  col *= 1.0 - 0.26 * dot(uv, uv);
  fragColor = vec4(col, 1.0);
}`,

    'dark-fleet': SHADER_COMMON + `
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec2 m = (u_mouse - 0.5) * 0.16;
  vec2 c = uv - vec2(0.16, -0.02) + m * 0.25;
  float r = length(c);
  float ang = atan(c.y, c.x);
  vec3 col = mix(vec3(0.018, 0.024, 0.040), vec3(0.036, 0.052, 0.082), exp(-r * 1.8));
  float neb = fbm(uv * 2.4 + vec2(u_time * 0.02, 1.2));
  col += vec3(0.06, 0.20, 0.34) * smoothstep(0.45, 0.85, neb) * 0.45;
  float rings = smoothstep(0.006, 0.001, abs(fract(r * 4.5) - 0.5) / 4.5) * smoothstep(0.95, 0.12, r);
  float crossHair = (smoothstep(0.003, 0.0005, abs(c.x)) + smoothstep(0.003, 0.0005, abs(c.y))) * smoothstep(0.85, 0.08, r);
  float sweepAng = mod(ang + u_time * 0.55, 6.2831853);
  float sweep = exp(-sweepAng * 3.8) * smoothstep(0.88, 0.06, r);
  col += vec3(0.16, 0.68, 0.88) * (rings * 0.24 + crossHair * 0.14 + sweep * 0.32);
  for (int i = 0; i < 14; i++) {
    float fi = float(i);
    float lane = (h21(vec2(fi, 2.3)) - 0.5) * 1.1;
    float spd = 0.10 + 0.16 * h21(vec2(fi, 7.1));
    float sx = fract(h21(vec2(fi, 5.5)) + u_time * spd) * 2.4 - 1.2;
    vec2 d = vec2(uv.x - sx, uv.y - lane);
    float trail = exp(-abs(d.y) * 140.0) * smoothstep(-0.18, 0.0, d.x) * smoothstep(0.02, -0.005, d.x);
    float head = exp(-length(d * vec2(1.0, 2.6)) * 55.0);
    vec3 eCol = (mod(fi, 3.0) < 0.5) ? vec3(0.98, 0.62, 0.22) : vec3(0.32, 0.86, 1.0);
    col += eCol * (trail * 0.35 + head * 0.75);
  }
  col *= 1.0 - 0.28 * dot(uv, uv);
  fragColor = vec4(col, 1.0);
}`
  };

  const EH_SHOTS = new Float32Array([
    24, 84, 0.25, 0.4, -7, 0, 0.04, 0, 1, 0, 0, 0,
    26, 60, 0.3, 0.42, -12, 0, 0, 40, 1, 0, 0, 0,
    26, 9, 0.6, 0.56, 0, 0, 0, 0, 1.05, 0, 0, 0,
    6.2, 75, 0.12, 0.8, -4, 0, -0.14, 35, 0.75, 0, 0, 0,
    30, 78, 0.08, 0.38, -5, 0, 0.02, 200, 1, 1, 18, 0
  ]);

  const EH_COMMON = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 size;
uniform float time;
uniform float play, fill, flags, doppler, disk, exposure, scale, glow;
uniform vec4 SHOTS[15];
uniform sampler2D orbitT, exitT, streamsT, bloomT;
vec4 orbitAt(float xb, float yq){
  vec2 f = vec2(clamp(xb, 0.0, 1.0) * 511.0, clamp(yq, 0.0, 1.0) * 127.0);
  ivec2 i = ivec2(floor(f)); vec2 t = f - floor(f);
  vec4 a = texelFetch(orbitT, i, 0), b = texelFetch(orbitT, min(i + ivec2(1, 0), ivec2(511, 127)), 0);
  vec4 c = texelFetch(orbitT, min(i + ivec2(0, 1), ivec2(511, 127)), 0), d = texelFetch(orbitT, min(i + ivec2(1, 1), ivec2(511, 127)), 0);
  return mix(mix(a, b, t.x), mix(c, d, t.x), t.y);
}
vec4 exitAt(float xb){
  float f = clamp(xb, 0.0, 1.0) * 511.0; int i = int(floor(f));
  return mix(texelFetch(exitT, ivec2(i, 0), 0), texelFetch(exitT, ivec2(min(i + 1, 511), 0), 0), f - floor(f));
}
uniform vec4 ptr;
uniform vec4 press[4];
uniform vec4 composer;
out vec4 outColor;
const float PI = 3.14159265;
const float BC = 2.598076;
const float ISCO = 3.0;
const float ROUT = 13.0;
const float PHIMAX = 9.6;
const float S0 = -5.4;
const float SR = 14.5;
float flag(float k){ return mod(floor(flags / k), 2.0); }
float muted(){ return disk > 3.5 ? 1.0 : 0.0; }
float pal(){ return disk > 3.5 ? disk - 4.0 : disk; }
uint hsh(uint x){ x ^= x >> 16u; x *= 73244475u; x ^= x >> 16u; x *= 73244475u; x ^= x >> 16u; return x; }
float h3(float x, float y, float z){
  uint a = (uint(int(x)) * 73856093u) ^ (uint(int(y)) * 19349663u) ^ (uint(int(z)) * 83492791u);
  return float(hsh(a)) / 4294967296.0;
}
float vnoise(float x, float y, float per){
  float ix = floor(x), iy = floor(y), fx = x - ix, fy = y - iy;
  float ux = fx * fx * (3.0 - 2.0 * fx), uy = fy * fy * (3.0 - 2.0 * fy);
  float x0 = mod(ix, per), x1 = mod(ix + 1.0, per);
  float a = h3(x0, iy, per), b = h3(x1, iy, per), c = h3(x0, iy + 1.0, per), d = h3(x1, iy + 1.0, per);
  return mix(mix(a, b, ux), mix(c, d, ux), uy);
}
float plasma(float r, float ang, float seed, float lod){
  float lr = log(r), ax = ang / (2.0 * PI), f = 0.0, amp = 0.5;
  for (int i = 0; i < 5; i++) {
    float o = float(i), per = 12.0 * pow(2.0, o), fr = 14.0 * pow(2.3, o);
    float n = vnoise(ax * per, lr * fr + seed + o * 3.7, per);
    f += amp * mix(n, 0.5, smoothstep(0.3, 0.75, lod * fr)); amp *= 0.5;
  }
  float rn = vnoise(ax * 56.0, lr * 70.0 + seed * 3.0, 56.0);
  float rr = 1.0 - abs(2.0 * rn - 1.0);
  float rid = mix(rr * rr, 0.45, smoothstep(0.3, 0.75, lod * 70.0));
  return clamp(f * 1.3 - 0.22 + 0.55 * rid * f, 0.0, 1.0);
}
float flux(float r){ return (289.0 / max(r * r * r, 1.0)) * max(1.0 - 0.92 * sqrt(ISCO / max(r, 0.5)), 0.0); }
vec3 blackbody(float t){
  float tk = max(t, 800.0);
  float br = 1.0 / (0.0846 * (exp(14388.0 / (0.61 * tk)) - 1.0));
  float bg = 1.0 / (0.0503 * (exp(14388.0 / (0.55 * tk)) - 1.0));
  float bb = 1.0 / (0.0217 * (exp(14388.0 / (0.465 * tk)) - 1.0));
  float m = max(max(br, bg), max(bb, 1e-7));
  return vec3(br, bg, bb) / m;
}
vec3 tint(float t){
  float d = pal();
  vec3 acc = blackbody(4700.0 * t) * vec3(1.0, 0.86, 0.72);
  vec3 qua = mix(mix(vec3(0.5, 0.2, 1.0), vec3(0.2, 0.55, 1.0), smoothstep(0.45, 0.85, t)), vec3(0.88, 0.94, 1.0), smoothstep(0.85, 1.3, t));
  vec3 haw = mix(mix(vec3(0.3, 0.24, 0.22), vec3(0.85, 0.16, 0.05), smoothstep(0.4, 0.8, t)), vec3(1.0, 0.42, 0.12), smoothstep(0.8, 1.3, t));
  vec3 sil = vec3(0.86, 0.89, 0.93) * (0.7 + 0.3 * smoothstep(0.4, 1.2, t));
  return acc * max(1.0 - abs(d), 0.0) + qua * max(1.0 - abs(d - 1.0), 0.0) + haw * max(1.0 - abs(d - 2.0), 0.0) + sil * max(1.0 - abs(d - 3.0), 0.0);
}
float power(){ float d = pal(); return max(1.0 - abs(d), 0.0) + 1.2 * max(1.0 - abs(d - 1.0), 0.0) + 0.28 * max(1.0 - abs(d - 2.0), 0.0) + max(1.0 - abs(d - 3.0), 0.0); }
vec3 seq(){
  float shot = mod(floor(play + 0.5), 6.0), paceIdx = floor((play + 0.5) / 6.0);
  float pace = paceIdx < 0.5 ? 0.6 : paceIdx < 1.5 ? 1.0 : 1.6;
  float hold = shot >= 0.5 ? 1.0 : 0.0;
  float dur = (48.0 / pace) * (hold > 0.5 ? 3.0 : 1.0);
  float idx = hold > 0.5 ? clamp(shot - 1.0, 0.0, 4.0) : mod(floor(time / dur), 5.0);
  return vec3(idx, mod(time, dur) / dur, dur);
}
struct Cam { vec3 ro; float D; vec3 fwd, rc, uc; float th, ax, ay; vec4 fx; };
vec4 shotRow(int k){ for (int i = 0; i < 15; i++) { if (i == k) return SHOTS[i]; } return vec4(0); }
Cam camera(float idx, float ph, float dur){
  int i = int(idx + 0.5);
  vec4 cam = shotRow(i * 3), aim = shotRow(i * 3 + 1), fx = shotRow(i * 3 + 2);
  float s = abs(idx - 3.0) < 0.5 ? 1.0 : clamp(scale, 0.2, 1.2);
  float D = cam.x / s, inc = cam.y * 0.0174533, yaw = aim.w * 0.0174533 + cam.z * (ph - 0.5);
  vec3 back = vec3(sin(inc) * sin(yaw), cos(inc), sin(inc) * cos(yaw));
  vec3 fwd = -back, rgt = normalize(vec3(-fwd.z, 0.0, fwd.x)), up = cross(rgt, fwd);
  float rl = aim.x * 0.0174533;
  Cam c; c.ro = back * D; c.D = D; c.fwd = fwd;
  c.rc = rgt * cos(rl) + up * sin(rl); c.uc = up * cos(rl) - rgt * sin(rl);
  float aspect = size.x / max(size.y, 1.0);
  float colL = composer.z - composer.x > 0.05 ? composer.x : 0.3;
  float colR = composer.z - composer.x > 0.05 ? composer.z : 0.7;
  float colW = (colR - colL) * 2.0 * aspect;
  float rq = (ROUT * 1.15) / (max(D, 1.0) * cam.w);
  float small = 1.0 - smoothstep(1.3, 1.7, (2.0 * rq) / max(colW, 0.01));
  float side = h3(floor(time / dur), 5.0, 7.0) > 0.5 ? colL : colR;
  float shift = ((side - 0.5) * 2.0 * aspect - aim.y) * small;
  c.th = cam.w; c.ax = aim.y + shift; c.ay = aim.z; c.fx = fx; return c;
}
vec2 qOf(vec2 at, Cam c){ return (at - size * 0.5) / max(size.y * 0.5, 1.0) - vec2(c.ax, c.ay); }
vec3 rayOf(vec2 q, Cam c){ return normalize(c.fwd + (c.rc * q.x + c.uc * q.y) * c.th); }
float xOfB(float b){ float z = (b - BC) / 0.025; float a = log(abs(z) + sqrt(z * z + 1.0)); return clamp((sign(z) * a - S0) / SR, 0.0, 1.0); }
float bOfX(float x){ float s = x * SR + S0; return BC + 0.0125 * (exp(s) - exp(-s)); }
vec2 rk4(float u, float w, float h){
  float k1w = 1.5 * u * u - u;
  float u2 = u + 0.5 * h * w, w2 = w + 0.5 * h * k1w, k2w = 1.5 * u2 * u2 - u2;
  float u3 = u + 0.5 * h * w2, w3 = w + 0.5 * h * k2w, k3w = 1.5 * u3 * u3 - u3;
  float u4 = u + h * w3, w4 = w + h * k3w, k4w = 1.5 * u4 * u4 - u4;
  return vec2(u + (h / 6.0) * (w + 2.0 * w2 + 2.0 * w3 + w4), w + (h / 6.0) * (k1w + 2.0 * k2w + 2.0 * k3w + k4w));
}
struct Pl { vec3 e1, e2; float b, node; };
Pl plane(vec3 ro, float D, vec3 rd){
  Pl p; p.e1 = ro / D; vec3 perp = rd - p.e1 * dot(rd, p.e1); float lp = length(perp);
  p.e2 = perp / max(lp, 1e-5); p.b = D * lp; p.node = mod(atan(-p.e1.y, p.e2.y), PI); return p;
}
struct Cr { vec3 pos, dir; float r, ok; };
Cr crossing(Pl P, float xb, float end, float k){
  float phk = P.node + k * PI;
  vec4 o = orbitAt(xb, phk / PHIMAX);
  float u = o.x; Cr c;
  c.ok = (phk < end && u > 0.0005 && u < 1.0) ? 1.0 : 0.0;
  c.r = 1.0 / max(u, 0.0005);
  vec3 er = P.e1 * cos(phk) + P.e2 * sin(phk), ep = P.e2 * cos(phk) - P.e1 * sin(phk);
  c.pos = er * c.r; c.dir = normalize(er * (-o.y / max(u * u, 1e-6)) + ep * c.r); return c;
}
float exitEnd(float xb){ return exitAt(xb).x; }
vec2 streamAt(float r, float ang){
  float core = 0.0, sheath = 0.0;
  for (int j = 0; j < 4; j++) {
    vec4 st = texelFetch(streamsT, ivec2(j, 0), 0);
    float age = time - st.z;
    float life = (st.w > 0.5 ? 1.0 : 0.0) * smoothstep(0.0, 0.4, age) * (1.0 - smoothstep(6.0, 7.5, age)) * flag(2.0);
    float rA = max(st.x, 1.5), head = mix(rA, 1.0, smoothstep(0.0, 6.0, age));
    float span = smoothstep(head - 0.3, head + 0.25, r) * (1.0 - smoothstep(rA - 0.3, rA + 1.4, r));
    float tail = exp(-max(r - head, 0.0) / max(0.4 * (rA - head) + 0.3, 0.3));
    float target = st.y + 2.4 * log(rA / max(r, 1.0)) + sqrt(0.5 / (rA * rA * rA)) * age * 9.6;
    float da = mod(ang - target + PI, 2.0 * PI) - PI;
    float xw = (da * r) / (0.14 + 0.045 * r);
    float k = exp(-xw * xw), wide = exp(-xw * xw * 0.08), amt = span * (0.3 + 0.7 * tail) * life;
    core += (k + wide * 0.18) * amt;
    sheath += max(exp(-xw * xw * 0.25) - k, 0.0) * amt;
  }
  return vec2(core, sheath);
}
vec4 emit(Cr k, float lod, float dens, float wP){
  float r = k.r, ang = atan(k.pos.z, k.pos.x);
  vec3 vel = normalize(vec3(-k.pos.z, 0.0, k.pos.x));
  float beta = clamp(sqrt(0.5 / max(r - 1.0, 0.05)), 0.0, 0.8), gam = 1.0 / sqrt(1.0 - beta * beta);
  float dop = 1.0 / (gam * (1.0 - beta * dot(vel, -k.dir)));
  float gg = sqrt(max(1.0 - 1.0 / r, 0.0));
  float g = gg * mix(1.0, dop, doppler) * (1.0 - 0.3 * wP);
  float env = smoothstep(ISCO * 0.92, ISCO * 1.25, r) * smoothstep(ROUT, ROUT * 0.55, r);
  float fl = flux(r) * env;
  float thin = 1.0 - smoothstep(0.25, 0.9, lod);
  float alpha = clamp((0.35 + 0.65 * smoothstep(0.1, 0.6, dens)) * env * 1.1, 0.0, 0.97) * thin * k.ok;
  float tr = pow(flux(max(r, ISCO * 1.02)), 0.25);
  vec3 e = tint(tr * g) * (pow(fl, 1.5) * pow(g, 4.0) * (0.3 + 1.6 * dens * dens) * 2.6 * power());
  vec2 sv = streamAt(r, ang) * (k.ok * gg * gg);
  float si = sv.x;
  vec3 es = mix(tint(1.4 * g), vec3(0.7, 0.86, 1.0), 0.75) * (pow(g, 3.0) * 5.0 * si);
  float dark = 1.0 - 0.85 * min(sv.y, 1.0);
  return vec4(e * (alpha * dark) + es, clamp(alpha + 0.35 * min(si, 1.0) * (1.0 - alpha), 0.0, 0.98));
}
float density(Cr k, float lod, float t1, float t2, float wf){
  float ang = atan(k.pos.z, k.pos.x), om = sqrt(0.5 / max(k.r * k.r * k.r, 0.001)) * 6.0;
  return mix(plasma(k.r, ang - om * t2 + 2.1, 5.3, lod), plasma(k.r, ang - om * t1, 0.0, lod), smoothstep(0.0, 1.0, wf));
}
float starLayer(vec3 d, float sc, float dens, float foot){
  vec3 sp = d * sc, ce = floor(sp);
  float hh = h3(ce.x + 17.0, ce.y, ce.z);
  vec3 pj = normalize(ce + 0.2 + vec3(h3(ce.x, ce.y, ce.z + 5.0), h3(ce.x + 9.0, ce.y, ce.z), h3(ce.x, ce.y + 3.0, ce.z)) * 0.6) * sc;
  vec3 off = abs(pj - ce - 0.5);
  float inside = (off.x < 0.45 && off.y < 0.45 && off.z < 0.45 && hh < dens) ? 1.0 : 0.0;
  float s0 = 0.035, wd = clamp(foot * sc * 0.75, s0, 0.12), dd = length(sp - pj);
  float mag = pow(h3(ce.x + 3.0, ce.y + 7.0, ce.z), 6.0) * 1.6 + 0.05;
  return inside * mag * exp(-(dd * dd) / (wd * wd)) * ((s0 * s0) / (wd * wd));
}
`;

  const EH_ORBIT = EH_COMMON + `
void main(){
  vec2 cell = floor(gl_FragCoord.xy);
  vec3 s = seq(); Cam c = camera(s.x, s.y, s.z);
  float b = bOfX(cell.x / 511.0), phiT = (cell.y / 127.0) * PHIMAX, u0 = 1.0 / c.D;
  float u = u0, w = sqrt(max(1.0 / (b * b) - u0 * u0 * (1.0 - u0), 0.0)), h = phiT / 48.0;
  for (int i = 0; i < 48; i++) {
    vec2 n = rk4(u, w, h); u = n.x; w = n.y;
    if (u > 1.02) { u = 2.0; w = 0.0; break; }
    if (u < 0.0) { u = -0.01; w = 0.0; break; }
  }
  outColor = vec4(u, w, 0.0, 1.0);
}`;

  const EH_EXIT = EH_COMMON + `
void main(){
  vec2 cell = floor(gl_FragCoord.xy);
  vec3 s = seq(); Cam c = camera(s.x, s.y, s.z);
  float b = bOfX(cell.x / 511.0), u0 = 1.0 / c.D;
  float u = u0, w = sqrt(max(1.0 / (b * b) - u0 * u0 * (1.0 - u0), 0.0)), h = 0.1;
  float phi = 0.0, end = 12.8, fell = 1.0; bool done = false;
  for (int j = 0; j < 2; j++) {
    for (int i = 0; i < 64; i++) {
      vec2 n = rk4(u, w, h);
      if (n.x >= 1.0) { end = phi + (h * (1.0 - u)) / max(n.x - u, 1e-4); fell = 1.0; done = true; break; }
      if (n.x <= 0.0) { end = phi + (h * u) / max(u - n.x, 1e-4); fell = 0.0; done = true; break; }
      u = n.x; w = n.y; phi += h;
    }
    if (done) break;
  }
  outColor = vec4(end, fell, 0.0, 1.0);
}`;

  const EH_STREAMS = EH_COMMON + `
void main(){
  int slot = int(gl_FragCoord.x);
  vec4 pr = press[0];
  for (int i = 0; i < 4; i++) { if (i == slot) pr = press[i]; }
  vec3 s = seq(); Cam c = camera(s.x, s.y, s.z);
  vec4 next = vec4(0);
  if (pr.w > 0.5 && flag(2.0) > 0.5) {
    vec3 rd = rayOf(qOf(pr.xy, c), c);
    Pl P = plane(c.ro, c.D, rd); float xb = xOfB(P.b), end = exitEnd(xb);
    Cr k0 = crossing(P, xb, end, 0.0), k1 = crossing(P, xb, end, 1.0);
    bool use0 = k0.ok > 0.5 && k0.r > ISCO && k0.r < ROUT, use1 = k1.ok > 0.5 && k1.r > ISCO && k1.r < ROUT;
    float tp = -c.ro.y / (abs(rd.y) > 1e-4 ? rd.y : 1e-4);
    vec3 lp = c.ro + rd * max(tp, 0.0);
    vec3 pos = use0 ? k0.pos : use1 ? k1.pos : lp;
    float r0 = clamp(length(pos.xz), ISCO + 0.5, ROUT - 1.5);
    next = vec4(r0, atan(pos.z, pos.x), time - pr.z, 1.0);
  }
  outColor = next;
}`;

  const EH_BLOOM = EH_COMMON + `
uniform vec2 bsize;
void main(){
  vec3 s = seq(); Cam c = camera(s.x, s.y, s.z);
  vec2 uv = gl_FragCoord.xy / bsize;
  vec3 rd = rayOf(qOf(uv * size, c), c);
  Pl P = plane(c.ro, c.D, rd); float xb = xOfB(P.b), end = exitEnd(xb);
  vec4 a = emit(crossing(P, xb, end, 0.0), 0.0, 0.5, 0.0);
  vec4 b = emit(crossing(P, xb, end, 1.0), 0.0, 0.5, 0.0);
  outColor = vec4(a.rgb + b.rgb * (1.0 - a.a), 1.0);
}`;

  const EH_HOLE = EH_COMMON + `
void main(){
  vec2 point = gl_FragCoord.xy, uv = point / size;
  vec3 s = seq(); float idx = s.x, ph = s.y;
  float fade = smoothstep(0.0, 0.05, ph) * smoothstep(1.0, 0.95, ph);
  Cam c = camera(idx, ph, s.z); vec4 fx = c.fx;
  float pOn = flag(2.0);
  vec2 q0 = qOf(point, c);
  float wP = 0.0; vec2 warp = vec2(0);
  if (ptr.w > 0.5) {
    float live = (1.0 - clamp(ptr.z, 0.0, 1.0)) * pOn;
    vec2 d = q0 - qOf(ptr.xy, c);
    float w = live * exp(-dot(d, d) / 0.035);
    wP = max(wP, w); warp += d * (0.06 * w);
  }
  vec3 rd = rayOf(q0 + warp, c);
  Pl P = plane(c.ro, c.D, rd);
  float b = P.b, fb = max(fwidth(b), 1e-4), xb = xOfB(b);
  vec4 ex = exitAt(xb);
  Cr k0 = crossing(P, xb, ex.x, 0.0), k1 = crossing(P, xb, ex.x, 1.0), k2 = crossing(P, xb, ex.x, 2.0);
  float lod0 = min(fwidth(log(max(k0.r, 1.0))), 1.0), lod1 = min(fwidth(log(max(k1.r, 1.0))), 1.0), lod2 = min(fwidth(log(max(k2.r, 1.0))), 1.0);
  float tl = time * 1.6, wf = 1.0 - abs(1.0 - mod(tl, 18.0) / 9.0);
  float t1 = mod(tl, 18.0) * (1.0 - 0.6 * wP), t2 = mod(tl + 9.0, 18.0) * (1.0 - 0.6 * wP);
  vec4 a0 = emit(k0, lod0, density(k0, lod0, t1, t2, wf), wP);
  vec4 a1 = emit(k1, lod1, density(k1, lod1, t1, t2, wf), wP);
  vec4 a2 = emit(k2, lod2, 0.5, wP);
  float T0 = 1.0 - a0.a, T1 = T0 * (1.0 - a1.a), T = T1 * (1.0 - a2.a);
  vec3 col = a0.rgb + a1.rgb * T0 + a2.rgb * T1;
  float gl = glow;
  float zl = clamp(log2(scale), -2.5, 0.0);
  float lvW = 3.5 + zl, lvF = max(1.5 + zl, 0.5);
  vec2 bt = vec2(11.3) * exp2(zl) / vec2(textureSize(bloomT, 0));
  vec3 wide = textureLod(bloomT, uv + bt, lvW).rgb + textureLod(bloomT, uv - bt, lvW).rgb + textureLod(bloomT, uv + vec2(bt.x, -bt.y), lvW).rgb + textureLod(bloomT, uv + vec2(-bt.x, bt.y), lvW).rgb;
  float open = smoothstep(BC - fb, BC + fb, b);
  col += (textureLod(bloomT, uv, lvF).rgb * 0.12 + wide * 0.035) * (gl * (0.3 + 0.7 * open));
  float ring = exp(-max(b - BC, 0.0) / max(0.02, fb * 1.2)) * smoothstep(BC - fb, BC + fb, b);
  col += tint(1.2) * (ring * 1.4 * T * gl * power());
  vec3 dOut = normalize(P.e1 * cos(ex.x) + P.e2 * sin(ex.x));
  float foot = max(length(fwidth(dOut)), 1e-5);
  float pixA = c.th / max(size.y * 0.5, 1.0);
  float mu = pixA / max(min(length(dFdx(dOut)), length(dFdy(dOut))), 1e-7);
  float soft = clamp(2.5 / mu, 0.15, 1.0);
  float stars = starLayer(dOut, 70.0, 0.11, foot) + starLayer(dOut, 23.0, 0.035, foot) * 1.6;
  float tw = h3(floor(dOut.x * 70.0), floor(dOut.y * 70.0), floor(dOut.z * 70.0) + 5.0);
  vec3 sky = mix(vec3(1.0, 0.82, 0.62), vec3(0.75, 0.85, 1.0), tw) * (stars * soft * flag(1.0));
  vec3 sd = normalize(c.ro * (-60.0 / c.D) + c.rc * ((ph - 0.5) * 2.0 * fx.z) + c.uc * 3.5);
  float ds = length(dOut - sd), rho = 0.026;
  float limb = sqrt(max(1.0 - (ds * ds) / (rho * rho), 0.0));
  float comp = (smoothstep(rho, rho * 0.85, ds) * (0.55 + 0.45 * limb) * 4.0 + (0.00045 / (ds * ds + 0.0004)) * gl) * fx.y;
  sky += vec3(1.0, 0.9, 0.76) * comp;
  col += sky * (T * open);
  float mu0 = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(col, mix(vec3(mu0), col, 0.45) * 0.7, muted());
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  vec3 ember = mix(vec3(0.9, 0.16, 0.06) * lum, vec3(1.0, 0.55, 0.38) * lum, smoothstep(0.3, 1.4, lum));
  float coldGlow = exp(-max(b - BC, 0.0) / 1.6) * smoothstep(BC - 0.05, BC + 0.05, b) * 0.09;
  col = mix(col, ember * 0.85 + vec3(0.6, 0.05, 0.02) * coldGlow, flag(8.0));
  float fl = fill, lip = b - BC;
  float halo = exp(-max(lip, 0.0) / 0.3) * smoothstep(-0.03, 0.03, lip);
  vec3 gt = mix(mix(vec3(0.3, 0.95, 0.55), vec3(1.0, 0.68, 0.22), smoothstep(0.55, 0.65, fl)), vec3(1.0, 0.22, 0.16), smoothstep(0.97, 1.03, fl));
  float pulse = fl > 1.0 ? 0.7 + 0.3 * sin(time * 2.4) : 1.0;
  float gA = halo * T * 0.26 * pulse * flag(4.0), light = flag(16.0);
  float pres = floor((flags + 0.5) / 128.0);
  float negOn = pres > 4.5 ? 1.0 : (pres < 0.5 ? light : 0.0);
  float level = pres < 1.5 ? 1.0 : pres < 2.5 ? 0.7 : pres < 3.5 ? 0.5 : 0.3;
  float onPaper = max(light, negOn);
  col += gt * (gA * (1.0 - onPaper));
  vec3 ec = col * (exposure * fx.x);
  vec3 tm = clamp((ec * (ec * 2.51 + 0.03)) / (ec * (ec * 2.43 + 0.59) + 0.14), 0.0, 1.0);
  vec3 o = pow(tm, vec3(0.4545)) * fade;
  float ml = dot(o, vec3(0.2126, 0.7152, 0.0722));
  vec3 softC = mix(o, mix(vec3(ml), o, 0.75), clamp((1.0 - level) * 2.0, 0.0, 1.0));
  vec3 paper = vec3(0.98, 0.98, 0.976);
  float objA = level * clamp(max((1.0 - open) * fade, ml * 1.5), 0.0, 1.0);
  vec3 veiled = mix(softC * level, mix(paper, softC, objA), light);
  vec3 negRaw = mix(veiled, vec3(1) - o, negOn);
  float nl = dot(negRaw, vec3(0.2126, 0.7152, 0.0722));
  vec3 redInk = mix(vec3(0.42, 0.04, 0.03), vec3(1.0, 0.96, 0.94), nl);
  vec3 neg0 = mix(negRaw, redInk, flag(8.0) * negOn);
  float ink = clamp(gA * 4.0 * onPaper, 0.0, 0.9);
  vec3 neg = mix(neg0, gt * 0.5, ink);
  float dith = (h3(floor(point.x) + 0.5, floor(point.y) + 0.5, floor(time * 60.0)) - 0.5) / 255.0;
  outColor = vec4(neg + dith, 1.0);
}`;

  const createEventHorizonRenderer = (gl, initW, initH) => {
    const extF32 = gl.getExtension('EXT_color_buffer_float');
    const extF16 = gl.getExtension('EXT_color_buffer_half_float');
    if (!extF32 && !extF16) return null;
    const lin32 = Boolean(gl.getExtension('OES_texture_float_linear'));
    const f32Fmt = (extF32 && lin32) ? gl.RGBA32F : (extF32 ? gl.RGBA32F : gl.RGBA16F);
    const streamsFmt = extF32 ? gl.RGBA32F : gl.RGBA16F;

    const makeProg = (fsSrc) => {
      const pr = compileShaderProg(gl, fsSrc);
      if (!pr) return null;
      const u = (n) => gl.getUniformLocation(pr, n);
      return {
        pr,
        uSize: u('size'), uTime: u('time'), uPlay: u('play'), uFill: u('fill'),
        uFlags: u('flags'), uDoppler: u('doppler'), uDisk: u('disk'),
        uExposure: u('exposure'), uScale: u('scale'), uGlow: u('glow'),
        uShots: u('SHOTS'), uPtr: u('ptr'), uPress: u('press'),
        uComposer: u('composer'), uBsize: u('bsize'),
        uOrbit: u('orbitT'), uExit: u('exitT'), uStreams: u('streamsT'), uBloom: u('bloomT')
      };
    };

    const makeTarget = (tw, th, fmt, filter, mips) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      const levels = mips ? (Math.floor(Math.log2(Math.max(tw, th))) + 1) : 1;
      gl.texStorage2D(gl.TEXTURE_2D, levels, fmt, tw, th);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      return { t, fb, w: tw, h: th, mips, ok };
    };

    const killTarget = (tgt) => {
      if (!tgt) return;
      if (tgt.fb) gl.deleteFramebuffer(tgt.fb);
      if (tgt.t) gl.deleteTexture(tgt.t);
    };

    const progs = {
      orbit: makeProg(EH_ORBIT),
      exit: makeProg(EH_EXIT),
      streams: makeProg(EH_STREAMS),
      bloom: makeProg(EH_BLOOM),
      hole: makeProg(EH_HOLE)
    };
    const orbit = makeTarget(512, 128, f32Fmt, gl.NEAREST, false);
    const exit = makeTarget(512, 1, f32Fmt, gl.NEAREST, false);
    const streams = makeTarget(4, 1, streamsFmt, gl.NEAREST, false);
    let bw = Math.max(1, Math.round(initW / 4));
    let bh = Math.max(1, Math.round(initH / 4));
    let bloom = makeTarget(bw, bh, gl.RGBA16F, gl.LINEAR, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const dispose = () => {
      Object.values(progs).forEach((p) => { if (p && p.pr) gl.deleteProgram(p.pr); });
      killTarget(orbit);
      killTarget(exit);
      killTarget(streams);
      killTarget(bloom);
    };

    if (!progs.orbit || !progs.exit || !progs.streams || !progs.bloom || !progs.hole ||
        !orbit.ok || !exit.ok || !streams.ok || !bloom.ok) {
      dispose();
      return null;
    }

    let lastShotIdx = -1;
    const pressVec = new Float32Array(16);

    const runPass = (p, tgt, t, curW, curH, flagsVal, ptrX, ptrY, ptrPresent) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, tgt ? tgt.fb : null);
      gl.viewport(0, 0, tgt ? tgt.w : curW, tgt ? tgt.h : curH);
      gl.useProgram(p.pr);
      if (p.uSize) gl.uniform2f(p.uSize, curW, curH);
      if (p.uTime) gl.uniform1f(p.uTime, t);
      if (p.uPlay) gl.uniform1f(p.uPlay, 6.0);
      if (p.uFill) gl.uniform1f(p.uFill, 0.4);
      if (p.uFlags) gl.uniform1f(p.uFlags, flagsVal);
      if (p.uDoppler) gl.uniform1f(p.uDoppler, 0.35);
      if (p.uDisk) gl.uniform1f(p.uDisk, 0.0);
      if (p.uExposure) gl.uniform1f(p.uExposure, 1.0);
      if (p.uScale) gl.uniform1f(p.uScale, 1.0);
      if (p.uGlow) gl.uniform1f(p.uGlow, 1.0);
      if (p.uShots) gl.uniform4fv(p.uShots, EH_SHOTS);
      if (p.uPtr) gl.uniform4f(p.uPtr, ptrX, curH - ptrY, 0.0, ptrPresent);
      if (p.uPress) gl.uniform4fv(p.uPress, pressVec);
      if (p.uComposer) gl.uniform4f(p.uComposer, 0.0, 0.0, 0.0, 0.0);
      if (p.uBsize) gl.uniform2f(p.uBsize, bw, bh);
      const ins = [orbit, exit, streams, bloom];
      const uLocs = [p.uOrbit, p.uExit, p.uStreams, p.uBloom];
      for (let i = 0; i < 4; i++) {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, ins[i] === tgt ? null : ins[i].t);
        if (uLocs[i] !== null) gl.uniform1i(uLocs[i], i);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (tgt && tgt.mips) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tgt.t);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
    };

    return {
      resize: (nw, nh) => {
        const nbw = Math.max(1, Math.round(nw / 4));
        const nbh = Math.max(1, Math.round(nh / 4));
        if (nbw === bw && nbh === bh) return;
        bw = nbw;
        bh = nbh;
        killTarget(bloom);
        bloom = makeTarget(bw, bh, gl.RGBA16F, gl.LINEAR, true);
        lastShotIdx = -1;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      },
      render: (t, curW, curH, ptrX, ptrY, ptrPresent, presses, isLight) => {
        const flagsVal = 3.0 + (isLight ? 16.0 : 0.0);
        pressVec.fill(0);
        let slot = 0;
        for (let i = 0; i < presses.length && slot < 4; i++) {
          const pr = presses[i];
          const age = t - pr[2];
          if (age >= 0 && age < 12.0) {
            pressVec[slot * 4] = pr[0];
            pressVec[slot * 4 + 1] = curH - pr[1];
            pressVec[slot * 4 + 2] = age;
            pressVec[slot * 4 + 3] = 1.0;
            slot++;
          }
        }
        const shotIdx = Math.floor(t / 48.0) % 5;
        if (shotIdx !== lastShotIdx) {
          runPass(progs.orbit, orbit, t, curW, curH, flagsVal, ptrX, ptrY, ptrPresent);
          runPass(progs.exit, exit, t, curW, curH, flagsVal, ptrX, ptrY, ptrPresent);
          lastShotIdx = shotIdx;
        }
        runPass(progs.streams, streams, t, curW, curH, flagsVal, ptrX, ptrY, ptrPresent);
        if (bloom.ok) {
          runPass(progs.bloom, bloom, t, curW, curH, flagsVal, ptrX, ptrY, ptrPresent);
        }
        runPass(progs.hole, null, t, curW, curH, flagsVal, ptrX, ptrY, ptrPresent);
      },
      dispose
    };
  };

  let shWall = null;
  const stopShaderWall = () => {
    if (shWall) {
      if (shWall.raf) cancelAnimationFrame(shWall.raf);
      window.removeEventListener('resize', shWall.onResize);
      window.removeEventListener('pointermove', shWall.onMove);
      window.removeEventListener('pointerdown', shWall.onDown);
      document.documentElement.removeEventListener('pointerleave', shWall.onLeave);
      try {
        if (shWall.eh) { shWall.eh.dispose(); shWall.eh = null; }
        if (shWall.gl && shWall.prog) shWall.gl.deleteProgram(shWall.prog);
        const ext = shWall.gl && shWall.gl.getExtension('WEBGL_lose_context');
        if (ext) ext.loseContext();
      } catch (e) {}
      shWall.canvas.remove();
      shWall = null;
    }
    const stale = document.getElementById('agy-shader-canvas');
    if (stale) stale.remove();
  };

  const compileShaderProg = (gl, fsSrc) => {
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, SHADER_VS);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return null;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }
    return prog;
  };

  const drawShaderFrame = (sw) => {
    const gl = sw.gl;
    if (!gl) return;
    if (sw.eh) {
      sw.eh.render(sw.time, sw.canvas.width, sw.canvas.height, sw.px, sw.py, sw.pPresent, sw.presses, sw.isLight);
      return;
    }
    if (!sw.prog) return;
    sw.mx += (sw.tmx - sw.mx) * 0.08;
    sw.my += (sw.tmy - sw.my) * 0.08;
    gl.viewport(0, 0, sw.canvas.width, sw.canvas.height);
    gl.useProgram(sw.prog);
    gl.uniform2f(sw.uRes, sw.canvas.width, sw.canvas.height);
    gl.uniform1f(sw.uTime, sw.time);
    gl.uniform2f(sw.uMouse, sw.mx, 1.0 - sw.my);
    gl.uniform1f(sw.uLight, sw.isLight ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const pumpShader = (now) => {
    const sw = shWall;
    if (!sw) return;
    if (document.hidden || calm()) { sw.raf = 0; return; }
    sw.raf = requestAnimationFrame(pumpShader);
    const hasHole = document.body && document.body.getAttribute('data-has-browser-hole') === 'true';
    const minDelta = hasHole ? 34 : 22;
    if (now - sw.last < minDelta) return;
    sw.time += sw.last ? Math.min(now - sw.last, 120) / 1000 : 0;
    sw.last = now;
    drawShaderFrame(sw);
  };

  const bindSingleProg = (sw, fsSrc, sceneId) => {
    const nextProg = compileShaderProg(sw.gl, fsSrc);
    if (!nextProg) return false;
    if (sw.prog) sw.gl.deleteProgram(sw.prog);
    sw.prog = nextProg;
    sw.sceneId = sceneId;
    sw.canvas.dataset.scene = sceneId;
    sw.uRes = sw.gl.getUniformLocation(nextProg, 'u_res');
    sw.uTime = sw.gl.getUniformLocation(nextProg, 'u_time');
    sw.uMouse = sw.gl.getUniformLocation(nextProg, 'u_mouse');
    sw.uLight = sw.gl.getUniformLocation(nextProg, 'u_light');
    return true;
  };

  const startShaderWall = (shell, sceneId, isLight) => {
    const fsSrc = sceneId && Object.hasOwn(SHADER_SCENES, sceneId) ? SHADER_SCENES[sceneId] : '';
    if (!shell || !fsSrc) {
      stopShaderWall();
      return;
    }
    if (shWall && shWall.shell === shell && shWall.canvas.parentElement === shell && shWall.gl) {
      shWall.isLight = Boolean(isLight);
      if (shWall.sceneId !== sceneId) {
        if (shWall.eh) { shWall.eh.dispose(); shWall.eh = null; }
        if (sceneId === 'event-horizon') {
          if (shWall.prog) { shWall.gl.deleteProgram(shWall.prog); shWall.prog = null; }
          shWall.eh = createEventHorizonRenderer(shWall.gl, shWall.canvas.width, shWall.canvas.height);
          shWall.sceneId = sceneId;
          shWall.canvas.dataset.scene = sceneId;
          shWall.time = 12.0;
          shWall.presses.length = 0;
          if (!shWall.eh) bindSingleProg(shWall, fsSrc, sceneId);
        } else {
          shWall.time = 0;
          bindSingleProg(shWall, fsSrc, sceneId);
        }
      }
      drawShaderFrame(shWall);
      if (!shWall.raf && !document.hidden && !calm()) {
        shWall.last = 0;
        shWall.raf = requestAnimationFrame(pumpShader);
      }
      return;
    }
    stopShaderWall();
    const canvas = document.createElement('canvas');
    canvas.id = 'agy-shader-canvas';
    canvas.dataset.scene = sceneId;
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;';
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
    if (!gl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.0);
    canvas.width = Math.max(1, Math.round(window.innerWidth * dpr));
    canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
    let eh = null;
    let prog = null;
    if (sceneId === 'event-horizon') {
      eh = createEventHorizonRenderer(gl, canvas.width, canvas.height);
    }
    if (!eh) {
      prog = compileShaderProg(gl, fsSrc);
      if (!prog) return;
    }
    const sw = shWall = {
      shell, canvas, gl, prog, eh, sceneId, isLight: Boolean(isLight),
      uRes: prog ? gl.getUniformLocation(prog, 'u_res') : null,
      uTime: prog ? gl.getUniformLocation(prog, 'u_time') : null,
      uMouse: prog ? gl.getUniformLocation(prog, 'u_mouse') : null,
      uLight: prog ? gl.getUniformLocation(prog, 'u_light') : null,
      time: sceneId === 'event-horizon' ? 12.0 : 0, last: 0, raf: 0,
      mx: 0.5, my: 0.5, tmx: 0.5, tmy: 0.5,
      px: -1e4, py: -1e4, pPresent: 0, presses: []
    };
    sw.onResize = () => {
      const rDpr = Math.min(window.devicePixelRatio || 1, 1.0);
      const w = Math.max(1, Math.round(window.innerWidth * rDpr));
      const h = Math.max(1, Math.round(window.innerHeight * rDpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      if (sw.eh) sw.eh.resize(w, h);
      drawShaderFrame(sw);
    };
    sw.onMove = (e) => {
      const rDpr = Math.min(window.devicePixelRatio || 1, 1.0);
      sw.tmx = Math.max(0, Math.min(1, e.clientX / Math.max(window.innerWidth, 1)));
      sw.tmy = Math.max(0, Math.min(1, e.clientY / Math.max(window.innerHeight, 1)));
      sw.px = e.clientX * rDpr;
      sw.py = e.clientY * rDpr;
      sw.pPresent = 1;
    };
    sw.onLeave = () => { sw.pPresent = 0; };
    sw.onDown = (e) => {
      if (!sw.eh) return;
      const rDpr = Math.min(window.devicePixelRatio || 1, 1.0);
      sw.presses.push([e.clientX * rDpr, e.clientY * rDpr, sw.time]);
      if (sw.presses.length > 4) sw.presses.shift();
    };
    window.addEventListener('resize', sw.onResize, { passive: true });
    window.addEventListener('pointermove', sw.onMove, { passive: true });
    window.addEventListener('pointerdown', sw.onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', sw.onLeave, { passive: true });
    shell.insertBefore(canvas, shell.firstChild);
    sw.onResize();
    if (!calm() && !document.hidden) {
      sw.raf = requestAnimationFrame(pumpShader);
    }
  };

  const PIXEL_SCENES = {
    'pixel-office': (ctx, W, H, t, sideW) => {
      const px = Math.max(3, Math.floor(Math.min(W, H) / 145));
      const x0 = Math.max(0, sideW);
      const areaW = Math.max(120, W - x0);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#181c28');
      g.addColorStop(0.28, '#232838');
      g.addColorStop(1, '#151822');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      const wallH = Math.round(H * 0.20);
      ctx.fillStyle = '#1d2230';
      ctx.fillRect(x0, 0, areaW, wallH);
      ctx.fillStyle = '#2d3548';
      ctx.fillRect(x0, wallH - px, areaW, px * 2);

      const winX = x0 + Math.round(areaW * 0.36);
      const winW = Math.round(areaW * 0.24);
      ctx.fillStyle = '#0c162b';
      ctx.fillRect(winX, px * 4, winW, wallH - px * 8);
      ctx.fillStyle = 'rgba(147, 197, 253, 0.20)';
      ctx.fillRect(winX + px, px * 5, winW - px * 2, wallH - px * 10);
      ctx.fillStyle = '#2d3548';
      ctx.fillRect(winX + Math.round(winW / 2), px * 4, px, wallH - px * 8);

      const boardX = x0 + Math.round(areaW * 0.72);
      const boardW = Math.min(px * 22, Math.round(areaW * 0.16));
      ctx.fillStyle = '#121722';
      ctx.fillRect(boardX, px * 4, boardW, px * 10);
      ctx.fillStyle = '#334155';
      ctx.fillRect(boardX, px * 4, boardW, px);
      const pulseW = Math.round((boardW - px * 4) * (0.35 + 0.25 * Math.sin(t * 0.6)));
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(boardX + px * 2, px * 7, pulseW, px * 3);

      const tile = px * 8;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
      for (let yy = wallH + px * 2; yy < H; yy += tile) {
        for (let xx = x0 + (((yy / tile) | 0) % 2 ? tile / 2 : 0); xx < W; xx += tile) {
          ctx.fillRect(xx, yy, tile - px, px);
        }
      }

      const drawDesk = (dx, dy, colIdx) => {
        const dw = px * 18;
        const dh = px * 9;
        ctx.fillStyle = '#5c3d28';
        ctx.fillRect(dx, dy, dw, dh);
        ctx.fillStyle = '#7c5236';
        ctx.fillRect(dx, dy, dw, px * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(dx + px * 5, dy - px * 4, px * 8, px * 5);
        const scrCols = ['#38bdf8', '#fb923c', '#34d399', '#a78bfa'];
        ctx.fillStyle = scrCols[colIdx % scrCols.length];
        ctx.fillRect(dx + px * 6, dy - px * 3, px * 6, px * 3);
        const lineW = px * (2 + ((Math.floor(t * 3 + colIdx) % 4)));
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(dx + px * 6, dy - px * 2, lineW, px);
        ctx.fillStyle = '#334155';
        ctx.fillRect(dx + px * 6, dy + px * 3, px * 6, px * 2);
      };

      const deskPositions = [
        [x0 + areaW * 0.14, H * 0.34],
        [x0 + areaW * 0.44, H * 0.34],
        [x0 + areaW * 0.14, H * 0.60],
        [x0 + areaW * 0.44, H * 0.60]
      ];
      deskPositions.forEach(([dx, dy], i) => drawDesk(Math.round(dx), Math.round(dy), i));

      const rackX = Math.round(x0 + areaW * 0.78);
      const rackY = Math.round(H * 0.30);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(rackX, rackY, px * 10, px * 18);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(rackX + px, rackY + px * 2, px * 8, px * 14);
      for (let i = 0; i < 6; i++) {
        const blink = Math.sin(t * 4.5 + i * 1.9) > 0.1;
        ctx.fillStyle = i % 3 === 0 ? (blink ? '#f59e0b' : '#451a03') : (blink ? '#22c55e' : '#052e16');
        ctx.fillRect(rackX + px * 2, rackY + px * (3 + i * 2), px * 2, px);
        ctx.fillStyle = '#475569';
        ctx.fillRect(rackX + px * 5, rackY + px * (3 + i * 2), px * 3, px);
      }

      const fridgeX = Math.round(x0 + areaW * 0.78);
      const fridgeY = Math.round(H * 0.64);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(fridgeX, fridgeY, px * 10, px * 15);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(fridgeX, fridgeY + px * 6, px * 10, px);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(fridgeX + px * 2, fridgeY + px * 2, px * 2, px * 2);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(fridgeX + px * 5, fridgeY + px * 3, px * 2, px * 2);

      const agents = [
        { shirt: '#d97757', hair: '#f8fafc', spd: 0.28, pts: [[0.18, 0.44], [0.76, 0.40], [0.48, 0.44], [0.76, 0.74]] },
        { shirt: '#38bdf8', hair: '#eab308', spd: 0.22, pts: [[0.48, 0.44], [0.74, 0.44], [0.22, 0.70], [0.48, 0.44]] },
        { shirt: '#a78bfa', hair: '#f472b6', spd: 0.25, pts: [[0.18, 0.70], [0.48, 0.70], [0.74, 0.76], [0.18, 0.70]] },
        { shirt: '#34d399', hair: '#1e293b', spd: 0.20, pts: [[0.48, 0.70], [0.74, 0.44], [0.68, 0.74], [0.48, 0.70]] }
      ];
      const boost = root.dataset.themeState === 'thinking' ? 1.8 : 1.0;
      agents.forEach((ag, idx) => {
        const segCount = ag.pts.length - 1;
        const cyc = (t * ag.spd * boost + idx * 1.4) % (segCount * 2.2);
        const leg = Math.min(segCount - 1, Math.floor(cyc / 2.2));
        const sub = Math.min(1, Math.max(0, (cyc - leg * 2.2) / 1.4));
        const pA = ag.pts[leg];
        const pB = ag.pts[leg + 1];
        const ax = Math.round(x0 + (pA[0] + (pB[0] - pA[0]) * sub) * areaW);
        const ay = Math.round((pA[1] + (pB[1] - pA[1]) * sub) * H);
        const bob = sub < 0.99 ? Math.abs(Math.sin(t * 10 * boost + idx)) * px : 0;
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fillRect(ax - px * 2, ay + px * 4, px * 5, px * 2);
        ctx.fillStyle = ag.shirt;
        ctx.fillRect(ax - px * 2, ay - px - bob, px * 5, px * 4);
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(ax - px, ay - px * 4 - bob, px * 3, px * 3);
        ctx.fillStyle = ag.hair;
        ctx.fillRect(ax - px, ay - px * 5 - bob, px * 3, px * 1.5);
        if (sub >= 0.99) {
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.fillRect(ax + px * 2, ay - px * 8, px * 4, px * 3);
          ctx.fillStyle = '#334155';
          ctx.fillRect(ax + px * 3, ay - px * 7, px * 2, px);
        }
      });
    },

    'pixel-cats': (ctx, W, H, t, sideW) => {
      const px = Math.max(3, Math.floor(Math.min(W, H) / 145));
      const x0 = Math.max(0, sideW);
      const areaW = Math.max(120, W - x0);
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0f1229');
      sky.addColorStop(0.55, '#191d3b');
      sky.addColorStop(1, '#241e38');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      const wx = Math.round(x0 + areaW * 0.56);
      const wy = Math.round(H * 0.14);
      const ww = Math.round(areaW * 0.30);
      const wh = Math.round(H * 0.44);
      ctx.fillStyle = '#070b1a';
      ctx.fillRect(wx, wy, ww, wh);

      for (let i = 0; i < 28; i++) {
        const sx = wx + Math.round(((i * 73 + 19) % 97) / 100 * (ww - px * 4)) + px * 2;
        const sy = wy + Math.round(((i * 41 + 11) % 89) / 100 * (wh - px * 4)) + px * 2;
        const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7));
        ctx.fillStyle = `rgba(254, 249, 195, ${a.toFixed(2)})`;
        ctx.fillRect(sx, sy, px, px);
      }

      const mx = wx + Math.round(ww * 0.72);
      const my = wy + Math.round(wh * 0.24);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(mx, my, px * 6, px * 6);
      ctx.fillStyle = '#070b1a';
      ctx.fillRect(mx + px * 2, my - px, px * 5, px * 5);

      ctx.fillStyle = '#3b2838';
      ctx.fillRect(wx - px * 2, wy - px * 2, ww + px * 4, px * 2);
      ctx.fillRect(wx - px * 2, wy + wh, ww + px * 4, px * 3);
      ctx.fillRect(wx - px * 2, wy, px * 2, wh);
      ctx.fillRect(wx + ww, wy, px * 2, wh);
      ctx.fillRect(wx + Math.round(ww / 2), wy, px * 2, wh);

      const floorY = Math.round(H * 0.76);
      ctx.fillStyle = '#2d2033';
      ctx.fillRect(x0, floorY, areaW, H - floorY);
      ctx.fillStyle = '#472d47';
      ctx.fillRect(x0 + Math.round(areaW * 0.14), floorY + px * 3, Math.round(areaW * 0.28), px * 8);

      const cat1X = Math.round(x0 + areaW * 0.24);
      const cat1Y = floorY + px * 2;
      const breath = Math.sin(t * 1.8) > 0 ? 0 : px;
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(cat1X, cat1Y + breath, px * 8, px * 4 - breath);
      ctx.fillRect(cat1X + px * 6, cat1Y - px * 2, px * 3, px * 3);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(cat1X + px * 2, cat1Y + breath, px, px * 2);
      ctx.fillRect(cat1X + px * 4, cat1Y + breath, px, px * 2);
      const zStep = (t * 0.9) % 3;
      ctx.fillStyle = 'rgba(253, 230, 138, 0.75)';
      ctx.font = `bold ${px * 3}px monospace`;
      ctx.fillText('z', cat1X + px * 10, cat1Y - px * (3 + zStep * 2));

      const cat2X = wx + Math.round(ww * 0.25);
      const cat2Y = wy + wh - px * 6;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cat2X, cat2Y, px * 5, px * 6);
      ctx.fillRect(cat2X, cat2Y - px * 3, px * 5, px * 4);
      ctx.fillRect(cat2X, cat2Y - px * 5, px * 2, px * 2);
      ctx.fillRect(cat2X + px * 3, cat2Y - px * 5, px * 2, px * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cat2X + px, cat2Y + px * 2, px * 3, px * 4);
      const blink2 = Math.sin(t * 1.1) > 0.94;
      if (!blink2) {
        ctx.fillStyle = '#fde047';
        ctx.fillRect(cat2X + px, cat2Y - px * 2, px, px);
        ctx.fillRect(cat2X + px * 3, cat2Y - px * 2, px, px);
      }
      const tailSway = Math.round(Math.sin(t * 3.0) * px * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cat2X - px * 3, cat2Y + px * 4 + tailSway, px * 3, px * 1.5);

      const walkFrac = ((t * 0.06) % 1);
      const cat3X = Math.round(x0 + areaW * (0.12 + 0.72 * walkFrac));
      const cat3Y = floorY - px * 4;
      const step3 = Math.floor(t * 6) % 2;
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(cat3X, cat3Y, px * 6, px * 4);
      ctx.fillRect(cat3X + px * 4, cat3Y - px * 3, px * 4, px * 3);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(cat3X + px, cat3Y, px * 2, px * 2);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(cat3X + px * 4, cat3Y + px, px * 2, px * 2);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(cat3X + (step3 ? px : 0), cat3Y + px * 4, px, px * 2);
      ctx.fillRect(cat3X + px * 4 + (step3 ? 0 : px), cat3Y + px * 4, px, px * 2);
    },

    'cat-parade': (ctx, W, H, t, sideW) => {
      const px = Math.max(3, Math.floor(Math.min(W, H) / 145));
      const x0 = Math.max(0, sideW);
      const areaW = Math.max(120, W - x0);
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#130f26');
      g.addColorStop(0.6, '#23183d');
      g.addColorStop(1, '#362145');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      for (let i = 0; i < 40; i++) {
        const sx = x0 + Math.round(((i * 97 + 13) % 100) / 100 * areaW);
        const sy = Math.round(((i * 53 + 7) % 60) / 100 * H);
        const tw = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2 + i));
        ctx.fillStyle = `rgba(255, 237, 213, ${tw.toFixed(2)})`;
        ctx.fillRect(sx, sy, px, px);
      }

      const lanCount = 7;
      for (let i = 0; i < lanCount; i++) {
        const lx = x0 + Math.round((i + 0.5) * (areaW / lanCount));
        const ly = Math.round(px * 5 + Math.sin(i * 0.9 + t * 1.4) * px * 1.5);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
        ctx.fillRect(lx - px * 4, ly - px * 2, px * 8, px * 8);
        ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#f472b6';
        ctx.fillRect(lx - px * 2, ly, px * 4, px * 4);
      }

      const roadY = Math.round(H * 0.80);
      ctx.fillStyle = '#1b1429';
      ctx.fillRect(x0, roadY, areaW, H - roadY);
      ctx.fillStyle = '#4c3566';
      ctx.fillRect(x0, roadY, areaW, px * 2);

      const parade = [
        { body: '#f59e0b', ear: '#d97706', spd: 0.055, off: 0.0, dir: 1 },
        { body: '#f8fafc', ear: '#f472b6', spd: 0.062, off: 0.18, dir: 1 },
        { body: '#94a3b8', ear: '#475569', spd: 0.048, off: 0.36, dir: 1 },
        { body: '#fde68a', ear: '#b45309', spd: 0.058, off: 0.55, dir: 1 },
        { body: '#1e293b', ear: '#f472b6', spd: 0.065, off: 0.74, dir: 1 },
        { body: '#fb7185', ear: '#be123c', spd: 0.052, off: 0.90, dir: 1 }
      ];
      parade.forEach((cat, idx) => {
        const prog = (cat.off + t * cat.spd) % 1.15 - 0.08;
        const cx = Math.round(x0 + prog * areaW);
        const hop = Math.abs(Math.sin(t * 5.2 + idx * 1.3)) * px * 2;
        const cy = Math.round(roadY - px * 6 - hop);
        const step = Math.floor(t * 8 + idx) % 2;
        ctx.fillStyle = cat.body;
        ctx.fillRect(cx, cy, px * 7, px * 4);
        ctx.fillRect(cx + px * 5, cy - px * 3, px * 4, px * 4);
        ctx.fillStyle = cat.ear;
        ctx.fillRect(cx + px * 5, cy - px * 5, px * 1.5, px * 2);
        ctx.fillRect(cx + px * 7.5, cy - px * 5, px * 1.5, px * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx + px * 7, cy - px * 2, px, px);
        ctx.fillStyle = cat.body;
        ctx.fillRect(cx - px * 3, cy - px * (1 + step), px * 3, px * 1.5);
        ctx.fillRect(cx + (step ? px : 0), cy + px * 4, px, px * 2);
        ctx.fillRect(cx + px * 5 + (step ? 0 : px), cy + px * 4, px, px * 2);
      });
    },

    'bat-cave': (ctx, W, H, t, sideW) => {
      const x0 = Math.max(0, sideW);
      const areaW = Math.max(160, W - x0);
      ctx.fillStyle = '#0a0b0e';
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)';
      ctx.lineWidth = 1;
      const stepG = 36;
      for (let gx = x0; gx < W; gx += stepG) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += stepG) {
        ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }

      const cx = x0 + areaW * 0.56;
      const cy = H * 0.46;
      const sc = Math.min(areaW, H) * 0.24;
      const ang = t * 0.42;
      const cs = Math.cos(ang);
      const batShape = [
        [0, -0.34], [0.10, -0.52], [0.16, -0.26], [0.42, -0.44], [0.96, -0.22],
        [0.74, 0.08], [0.54, 0.02], [0.40, 0.20], [0.22, 0.14], [0.0, 0.36],
        [-0.22, 0.14], [-0.40, 0.20], [-0.54, 0.02], [-0.74, 0.08],
        [-0.96, -0.22], [-0.42, -0.44], [-0.16, -0.26], [-0.10, -0.52]
      ];
      ctx.save();
      ctx.beginPath();
      batShape.forEach(([bx, by], idx) => {
        const pxX = cx + bx * sc * cs;
        const pxY = cy + by * sc;
        if (idx === 0) ctx.moveTo(pxX, pxY);
        else ctx.lineTo(pxX, pxY);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgba(30, 34, 46, 0.72)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(245, 197, 24, 0.45)';
      ctx.stroke();
      ctx.restore();

      const now = new Date();
      const pad2 = (n) => String(n).padStart(2, '0');
      const clockStr = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
      ctx.font = 'bold 13px Consolas, monospace';
      ctx.fillStyle = 'rgba(245, 197, 24, 0.78)';
      ctx.textAlign = 'right';
      ctx.fillText(`SYS // ${clockStr}`, W - 22, 68);

      const radX = x0 + 54;
      const radY = H - 56;
      const radR = 28;
      ctx.strokeStyle = 'rgba(245, 197, 24, 0.26)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(radX, radY, radR, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(radX, radY, radR * 0.55, 0, Math.PI * 2); ctx.stroke();
      const swAng = t * 1.8;
      ctx.strokeStyle = 'rgba(245, 197, 24, 0.72)';
      ctx.beginPath(); ctx.moveTo(radX, radY); ctx.lineTo(radX + Math.cos(swAng) * radR, radY + Math.sin(swAng) * radR); ctx.stroke();

      const waveW = 140;
      const waveX = W - waveW - 22;
      const waveY = H - 36;
      ctx.strokeStyle = 'rgba(245, 197, 24, 0.45)';
      ctx.beginPath();
      for (let i = 0; i <= 28; i++) {
        const wx = waveX + (i / 28) * waveW;
        const wy = waveY + Math.sin(t * 4.0 + i * 0.45) * 6 * Math.sin((i / 28) * Math.PI);
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    },

    'snowfall': (ctx, W, H, t, sideW) => {
      const x0 = Math.max(0, sideW);
      const areaW = Math.max(160, W - x0);
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#091224');
      sky.addColorStop(0.55, '#122442');
      sky.addColorStop(1, '#1c3354');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      const moonX = x0 + areaW * 0.78;
      const moonY = H * 0.20;
      const mg = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, 90);
      mg.addColorStop(0, 'rgba(224,242,254,0.45)');
      mg.addColorStop(1, 'transparent');
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(moonX, moonY, 90, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.arc(moonX, moonY, 20, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#0d1a30';
      ctx.beginPath();
      ctx.moveTo(x0, H);
      ctx.lineTo(x0, H * 0.80);
      for (let xx = x0; xx <= W + 40; xx += 40) {
        const yy = H * 0.78 - Math.sin(xx * 0.008) * 26 - Math.cos(xx * 0.02) * 10;
        ctx.lineTo(xx, yy);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#07101f';
      for (let i = 0; i < 14; i++) {
        const tx = x0 + ((i + 0.4) / 14) * areaW;
        const th = 42 + ((i * 29) % 44);
        const tw = 16 + ((i * 11) % 12);
        const ty = H * 0.86;
        ctx.beginPath();
        ctx.moveTo(tx, ty - th);
        ctx.lineTo(tx - tw, ty + 14);
        ctx.lineTo(tx + tw, ty + 14);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillRect(x0, H * 0.87, areaW, H * 0.14);

      for (let i = 0; i < 75; i++) {
        const depth = 0.35 + ((i * 37) % 65) / 100;
        const spd = 22 + depth * 36;
        const fx = x0 + (((i * 97 + 13) % 100) / 100) * areaW + Math.sin(t * (0.7 + depth) + i) * (14 * depth);
        const fy = ((i * 53 + t * spd) % (H + 20)) - 10;
        const r = 1.2 + depth * 2.4;
        ctx.fillStyle = `rgba(224,242,254,${(0.25 + depth * 0.55).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(fx, fy, r, 0, Math.PI * 2); ctx.fill();
      }
    },

    'rainy-window': (ctx, W, H, t, sideW) => {
      const x0 = Math.max(0, sideW);
      const areaW = Math.max(160, W - x0);
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0a111c');
      bg.addColorStop(0.5, '#101d30');
      bg.addColorStop(1, '#141a29');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const bokehCols = ['rgba(251,191,36,0.22)', 'rgba(96,165,250,0.20)', 'rgba(244,114,182,0.18)', 'rgba(56,189,248,0.18)'];
      for (let i = 0; i < 14; i++) {
        const bx = x0 + (((i * 71 + 17) % 95) / 100) * areaW + Math.sin(t * 0.3 + i) * 6;
        const by = H * (0.35 + (((i * 43 + 9) % 55) / 100));
        const br = 20 + ((i * 19) % 34);
        const pulse = 0.7 + 0.3 * Math.sin(t * 1.4 + i * 2.1);
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.fillStyle = bokehCols[i % bokehCols.length];
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      ctx.strokeStyle = 'rgba(147,197,253,0.22)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 55; i++) {
        const rx = x0 + (((i * 89 + 7) % 100) / 100) * areaW;
        const ry = ((i * 67 + t * (280 + (i % 5) * 45)) % (H + 60)) - 40;
        const len = 18 + (i % 4) * 8;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + len);
        ctx.stroke();
      }

      for (let i = 0; i < 16; i++) {
        const dx = x0 + (((i * 61 + 23) % 94) / 100) * areaW + Math.sin(t * 1.8 + i * 3.1) * 2.5;
        const dy = ((i * 97 + t * (16 + (i % 3) * 8)) % (H + 30)) - 15;
        const r = 2.2 + (i % 3) * 1.0;
        ctx.fillStyle = 'rgba(219,234,254,0.34)';
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath(); ctx.arc(dx - r * 0.3, dy - r * 0.3, r * 0.35, 0, Math.PI * 2); ctx.fill();
      }
    },

    'paper-sunset': (ctx, W, H, t, sideW) => {
      const x0 = Math.max(0, sideW);
      const areaW = Math.max(160, W - x0);
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#2a1433');
      sky.addColorStop(0.42, '#6b2749');
      sky.addColorStop(0.75, '#d96b52');
      sky.addColorStop(1, '#f4b078');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      const sunX = x0 + areaW * 0.72;
      const sunY = H * 0.44;
      const rings = [145, 108, 76];
      rings.forEach((rr, idx) => {
        ctx.fillStyle = `rgba(254,215,170,${(0.10 + idx * 0.10).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(sunX, sunY, rr + Math.sin(t * 0.8 + idx) * 2, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(sunX, sunY, 48, 0, Math.PI * 2); ctx.fill();

      const layers = [
        { y: 0.56, amp: 32, freq: 0.0045, col: '#9d3e53', hi: 'rgba(254,202,202,0.22)', spd: 0.12 },
        { y: 0.67, amp: 28, freq: 0.0060, col: '#6d2849', hi: 'rgba(253,164,175,0.20)', spd: 0.18 },
        { y: 0.77, amp: 24, freq: 0.0075, col: '#451a3a', hi: 'rgba(244,114,182,0.16)', spd: 0.24 },
        { y: 0.87, amp: 18, freq: 0.0090, col: '#240f26', hi: 'rgba(192,132,252,0.14)', spd: 0.30 }
      ];
      layers.forEach((ly, idx) => {
        ctx.beginPath();
        ctx.moveTo(x0, H);
        for (let xx = x0; xx <= W + 24; xx += 24) {
          const yy = H * ly.y - Math.sin(xx * ly.freq + idx * 1.9 + t * ly.spd * 0.06) * ly.amp - Math.cos(xx * ly.freq * 2.1 + idx) * (ly.amp * 0.45);
          ctx.lineTo(xx, yy);
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fillStyle = ly.col;
        ctx.fill();
        ctx.strokeStyle = ly.hi;
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      ctx.strokeStyle = 'rgba(42,20,51,0.72)';
      ctx.lineWidth = 2;
      for (let b = 0; b < 5; b++) {
        const bx = x0 + ((b * 0.17 + t * 0.022) % 1.1) * areaW;
        const by = H * (0.28 + (b % 3) * 0.06) + Math.sin(t * 2 + b) * 4;
        const flap = Math.sin(t * 6 + b * 1.4) * 4;
        ctx.beginPath();
        ctx.moveTo(bx - 8, by + flap);
        ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
        ctx.quadraticCurveTo(bx + 3, by - 4, bx + 8, by + flap);
        ctx.stroke();
      }
    },

    'garden': (ctx, W, H, t, sideW) => {
      const x0 = Math.max(0, sideW);
      const areaW = Math.max(160, W - x0);
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#f4f9f2');
      sky.addColorStop(0.55, '#e6f2e2');
      sky.addColorStop(1, '#d3e7ce');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      const sunX = x0 + areaW * 0.86;
      const sunY = H * 0.14;
      const sg = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, Math.max(areaW, H) * 0.55);
      sg.addColorStop(0, 'rgba(254,243,199,0.75)');
      sg.addColorStop(0.4, 'rgba(254,249,195,0.22)');
      sg.addColorStop(1, 'transparent');
      ctx.fillStyle = sg;
      ctx.fillRect(x0, 0, areaW, H);

      const fronds = [
        { x: 0.06, h: 0.28, col: 'rgba(74,124,89,0.42)', ph: 0.2 },
        { x: 0.16, h: 0.22, col: 'rgba(104,163,115,0.36)', ph: 1.4 },
        { x: 0.82, h: 0.34, col: 'rgba(62,110,77,0.46)', ph: 2.3 },
        { x: 0.92, h: 0.42, col: 'rgba(47,94,63,0.48)', ph: 3.1 }
      ];
      fronds.forEach((fr) => {
        const bx = x0 + fr.x * areaW;
        const sway = Math.sin(t * 1.1 + fr.ph) * 18;
        ctx.fillStyle = fr.col;
        ctx.beginPath();
        ctx.moveTo(bx - 16, H);
        ctx.quadraticCurveTo(bx - 22 + sway * 0.5, H * (1 - fr.h * 0.6), bx + sway, H * (1 - fr.h));
        ctx.quadraticCurveTo(bx + 26 + sway * 0.5, H * (1 - fr.h * 0.5), bx + 18, H);
        ctx.closePath();
        ctx.fill();
      });

      for (let i = 0; i < 28; i++) {
        const mx = x0 + (((i * 83 + 17) % 96) / 100) * areaW + Math.sin(t * 0.7 + i) * 14;
        const my = H - ((i * 61 + t * (10 + (i % 4) * 3)) % (H * 0.92));
        ctx.fillStyle = 'rgba(217,119,6,0.28)';
        ctx.beginPath(); ctx.arc(mx, my, 1.5 + (i % 3) * 0.7, 0, Math.PI * 2); ctx.fill();
      }

      const bCols = ['#f472b6', '#fbbf24', '#60a5fa'];
      for (let i = 0; i < 3; i++) {
        const fx = x0 + areaW * (0.24 + ((i * 0.27 + t * 0.018) % 0.62));
        const fy = H * (0.35 + i * 0.16) + Math.sin(t * 2.1 + i * 2) * 16;
        const wing = 4 + Math.abs(Math.sin(t * 7.5 + i)) * 7;
        ctx.fillStyle = bCols[i];
        ctx.beginPath();
        ctx.ellipse(fx - wing * 0.5, fy, wing * 0.65, 4, -0.3, 0, Math.PI * 2);
        ctx.ellipse(fx + wing * 0.5, fy, wing * 0.65, 4, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    },

    'starry-acropolis': (ctx, W, H, t, sideW) => {
      const x0 = Math.max(0, sideW);
      const areaW = Math.max(160, W - x0);
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#050a18');
      sky.addColorStop(0.6, '#0b1736');
      sky.addColorStop(1, '#16254a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      for (let i = 0; i < 65; i++) {
        const sx = x0 + (((i * 97 + 11) % 98) / 100) * areaW;
        const sy = (((i * 47 + 19) % 72) / 100) * H;
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (1.4 + (i % 5) * 0.4) + i));
        ctx.fillStyle = `rgba(224,242,254,${tw.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(sx, sy, (i % 7 === 0) ? 1.8 : 1.0, 0, Math.PI * 2); ctx.fill();
      }

      const mx = x0 + areaW * 0.22;
      const my = H * 0.20;
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(mx, my, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#070f24';
      ctx.beginPath(); ctx.arc(mx + 6, my - 4, 15, 0, Math.PI * 2); ctx.fill();

      const baseLine = H * 0.78;
      ctx.fillStyle = '#091020';
      ctx.beginPath();
      ctx.moveTo(x0, H);
      ctx.lineTo(x0, baseLine + 24);
      ctx.quadraticCurveTo(x0 + areaW * 0.45, baseLine + 20, x0 + areaW * 0.62, baseLine - 18);
      ctx.lineTo(x0 + areaW * 0.88, baseLine - 18);
      ctx.quadraticCurveTo(W - 10, baseLine + 10, W, baseLine + 20);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      const tx = x0 + areaW * 0.65;
      const tw = Math.min(180, areaW * 0.21);
      const ty = baseLine - 18;
      const glow = ctx.createRadialGradient(tx + tw * 0.5, ty - 24, 10, tx + tw * 0.5, ty - 24, tw * 0.9);
      glow.addColorStop(0, 'rgba(253,230,138,0.20)');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(tx + tw * 0.5, ty - 24, tw * 0.9, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#141e38';
      ctx.strokeStyle = 'rgba(253,230,138,0.34)';
      ctx.lineWidth = 1;
      ctx.fillRect(tx - 6, ty - 8, tw + 12, 8);
      const cols = 8;
      const colW = 6;
      const span = tw / (cols - 1);
      for (let i = 0; i < cols; i++) {
        ctx.fillRect(tx + i * span - colW * 0.5, ty - 42, colW, 34);
      }
      ctx.fillRect(tx - 4, ty - 48, tw + 8, 6);
      ctx.beginPath();
      ctx.moveTo(tx - 10, ty - 48);
      ctx.lineTo(tx + tw * 0.5, ty - 68);
      ctx.lineTo(tx + tw + 10, ty - 48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    },

    'neon-tokyo': (ctx, W, H, t, sideW) => {
      const x0 = Math.max(0, sideW);
      const areaW = Math.max(160, W - x0);
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#070614');
      sky.addColorStop(0.55, '#120f2b');
      sky.addColorStop(1, '#1d1236');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      const bCount = 12;
      const bSpan = areaW / bCount;
      for (let i = 0; i < bCount; i++) {
        const bx = x0 + i * bSpan;
        const bh = H * (0.28 + ((i * 37 + 13) % 42) / 100);
        const by = H * 0.85 - bh;
        ctx.fillStyle = i % 2 === 0 ? '#0d0e1f' : '#121329';
        ctx.fillRect(bx + 2, by, bSpan - 4, bh + H * 0.15);

        const signCol = (i % 3 === 0) ? '#ff4d94' : (i % 3 === 1 ? '#22d3ee' : '#a855f7');
        if (i % 2 === 0) {
          const fl = 0.65 + 0.35 * Math.sin(t * 3.0 + i * 2.3);
          ctx.fillStyle = signCol;
          ctx.globalAlpha = fl * 0.72;
          ctx.fillRect(bx + 6, by + 16, 7, Math.min(46, bh * 0.45));
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = 'rgba(224,242,254,0.22)';
        for (let wy = by + 14; wy < H * 0.82; wy += 14) {
          if (((wy + i * 7) % 21) < 10) ctx.fillRect(bx + 18, wy, Math.max(4, bSpan - 26), 3);
        }
      }

      const roadY = H * 0.85;
      ctx.fillStyle = '#070712';
      ctx.fillRect(x0, roadY, areaW, H - roadY);
      for (let i = 0; i < bCount; i += 2) {
        const rx = x0 + i * bSpan + 6;
        const col = (i % 3 === 0) ? 'rgba(255,77,148,0.24)' : 'rgba(34,211,238,0.22)';
        ctx.fillStyle = col;
        ctx.fillRect(rx, roadY + 4, bSpan * 0.5, H - roadY - 4);
      }

      ctx.strokeStyle = 'rgba(103,232,249,0.22)';
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 48; i++) {
        const rx = x0 + (((i * 83 + 11) % 100) / 100) * areaW;
        const ry = ((i * 59 + t * 340) % (H + 50)) - 30;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 18); ctx.stroke();
      }
    },

    'marina-bay': (ctx, W, H, t, sideW) => {
      const x0 = Math.max(0, sideW);
      const areaW = Math.max(160, W - x0);
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.66);
      sky.addColorStop(0, '#091228');
      sky.addColorStop(0.6, '#172a54');
      sky.addColorStop(1, '#3b4a78');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      const wl = H * 0.65;
      const mbsX = x0 + areaW * 0.56;
      const twW = Math.min(22, areaW * 0.028);
      const twH = Math.min(130, H * 0.22);
      ctx.fillStyle = '#0c152b';
      for (let i = 0; i < 3; i++) {
        const tx = mbsX + i * (twW + 14);
        ctx.fillRect(tx, wl - twH, twW, twH);
        ctx.fillStyle = 'rgba(251,191,36,0.42)';
        for (let yy = wl - twH + 10; yy < wl - 8; yy += 12) {
          ctx.fillRect(tx + 4, yy, twW - 8, 2);
        }
        ctx.fillStyle = '#0c152b';
      }
      ctx.fillStyle = '#0f1b36';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(mbsX - 24, wl - twH - 14, twW * 3 + 76, 14, 6) : ctx.fillRect(mbsX - 24, wl - twH - 14, twW * 3 + 76, 14);
      ctx.fill();
      ctx.fillStyle = 'rgba(251,191,36,0.72)';
      ctx.fillRect(mbsX - 18, wl - twH - 5, twW * 3 + 64, 2);

      const artX = mbsX - 58;
      ctx.fillStyle = '#162344';
      ctx.beginPath();
      ctx.arc(artX, wl, 24, Math.PI, 0);
      ctx.fill();

      const water = ctx.createLinearGradient(0, wl, 0, H);
      water.addColorStop(0, '#102247');
      water.addColorStop(1, '#060c1a');
      ctx.fillStyle = water;
      ctx.fillRect(x0, wl, areaW, H - wl);

      for (let i = 0; i < 36; i++) {
        const ry = wl + 8 + ((i * 19) % Math.max(20, Math.round(H - wl - 16)));
        const rx = mbsX - 40 + Math.sin(t * 1.4 + i) * 14 + ((i * 31) % 130);
        const rw = 12 + (i % 4) * 8;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(56,189,248,0.28)' : 'rgba(251,191,36,0.28)';
        ctx.fillRect(rx, ry, rw, 2);
      }
    },

    'wired-dusk': (ctx, W, H, t, sideW) => {
      const x0 = Math.max(0, sideW);
      const areaW = Math.max(160, W - x0);
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#140c24');
      sky.addColorStop(0.45, '#3b1847');
      sky.addColorStop(0.75, '#9d3862');
      sky.addColorStop(0.92, '#f97316');
      sky.addColorStop(1, '#1a1026');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#120a1c';
      ctx.beginPath();
      ctx.moveTo(x0, H);
      ctx.lineTo(x0, H * 0.80);
      ctx.quadraticCurveTo(x0 + areaW * 0.35, H * 0.74, x0 + areaW * 0.68, H * 0.81);
      ctx.lineTo(W, H * 0.77);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      const p1x = x0 + areaW * 0.14;
      const p2x = x0 + areaW * 0.88;
      ctx.strokeStyle = '#0c0712';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(p1x, H); ctx.lineTo(p1x, H * 0.24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p2x, H); ctx.lineTo(p2x, H * 0.28); ctx.stroke();
      ctx.lineWidth = 3;
      [0.28, 0.36].forEach((f) => {
        ctx.beginPath(); ctx.moveTo(p1x - 22, H * f); ctx.lineTo(p1x + 22, H * f); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p2x - 20, H * (f + 0.03)); ctx.lineTo(p2x + 20, H * (f + 0.03)); ctx.stroke();
      });

      const sway = Math.sin(t * 0.9) * 8;
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(12,7,18,0.85)';
      [0.28, 0.32, 0.36].forEach((f, idx) => {
        ctx.beginPath();
        ctx.moveTo(p1x, H * f);
        ctx.quadraticCurveTo(x0 + areaW * 0.5, H * (f + 0.16) + sway * (1 + idx * 0.2), p2x, H * (f + 0.03));
        ctx.stroke();
      });

      const blink = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 2.5));
      ctx.fillStyle = `rgba(244,63,94,${blink.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(p1x, H * 0.24, 3, 0, Math.PI * 2); ctx.fill();
    },

    'hive-night': (ctx, W, H, t, sideW) => {
      const x0 = Math.max(0, sideW);
      ctx.fillStyle = '#090806';
      ctx.fillRect(0, 0, W, H);

      const r = 28;
      const dx = r * 1.5;
      const dy = r * Math.sqrt(3);
      ctx.lineWidth = 1.2;
      for (let col = 0, gx = x0; gx < W + r; col++, gx += dx) {
        const yOff = (col % 2) ? dy * 0.5 : 0;
        for (let row = 0, gy = yOff; gy < H + r; row++, gy += dy) {
          const wave = 0.5 + 0.5 * Math.sin(t * 1.1 + col * 0.55 + row * 0.42);
          const hot = wave > 0.72 ? (wave - 0.72) * 3.5 : 0;
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI / 3) * k;
            const hx = gx + (r - 2) * Math.cos(ang);
            const hy = gy + (r - 2) * Math.sin(ang);
            if (k === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.fillStyle = `rgba(245,158,11,${(0.02 + hot * 0.14).toFixed(3)})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(251,191,36,${(0.06 + hot * 0.26).toFixed(3)})`;
          ctx.stroke();
        }
      }
    },

    'sparks-of-civilization': (ctx, W, H, t, sideW) => {
      const x0 = Math.max(0, sideW);
      const areaW = Math.max(160, W - x0);
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#07080f');
      sky.addColorStop(0.65, '#14111c');
      sky.addColorStop(1, '#241714');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      for (let i = 0; i < 45; i++) {
        const sx = x0 + (((i * 89 + 17) % 97) / 100) * areaW;
        const sy = (((i * 43 + 11) % 62) / 100) * H;
        ctx.fillStyle = `rgba(226,232,240,${(0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.8 + i))).toFixed(2)})`;
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }

      ctx.fillStyle = '#0e0b0d';
      ctx.beginPath();
      ctx.moveTo(x0, H);
      for (let xx = x0; xx <= W + 24; xx += 24) {
        const yy = H * 0.78 - Math.sin(xx * 0.006) * 28 - Math.cos(xx * 0.015) * 12;
        ctx.lineTo(xx, yy);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      for (let i = 0; i < 16; i++) {
        const vx = x0 + areaW * (0.12 + ((i * 53) % 78) / 100);
        const vy = H * 0.82 + ((i * 19) % 30);
        ctx.fillStyle = 'rgba(251,191,36,0.72)';
        ctx.fillRect(vx, vy, 4, 3);
      }

      for (let i = 0; i < 36; i++) {
        const prog = ((i * 0.09 + t * (0.08 + (i % 4) * 0.025)) % 1);
        const sx = x0 + (((i * 73 + 29) % 94) / 100) * areaW + Math.sin(t * 2.4 + i) * 16;
        const sy = H * 0.88 - prog * (H * 0.72);
        const alpha = (1 - prog) * (0.5 + 0.5 * Math.sin(t * 6 + i));
        ctx.fillStyle = `rgba(251,146,60,${alpha.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(sx, sy, 1.4 + (1 - prog) * 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }
  };

  let pixWall = null;
  const stopPixelWall = () => {
    if (pixWall) {
      if (pixWall.raf) cancelAnimationFrame(pixWall.raf);
      window.removeEventListener('resize', pixWall.onResize);
      pixWall.canvas.remove();
      pixWall = null;
    }
    const stale = document.getElementById('agy-pixel-canvas');
    if (stale) stale.remove();
  };

  const drawPixelFrame = (pw) => {
    const fn = pw && pw.sceneId && PIXEL_SCENES[pw.sceneId];
    if (!fn) return;
    const w = pw.cssW || window.innerWidth;
    const h = pw.cssH || window.innerHeight;
    const sb = pw.shell.querySelector('[data-testid="sidebar-split"]>div:first-child');
    const sideW = sb ? Math.round(sb.getBoundingClientRect().width) : 0;
    const isCrisp = pw.sceneId === 'pixel-office' || pw.sceneId === 'pixel-cats' || pw.sceneId === 'cat-parade';
    pw.ctx.imageSmoothingEnabled = !isCrisp;
    pw.canvas.style.imageRendering = isCrisp ? 'pixelated' : 'auto';
    fn(pw.ctx, w, h, pw.time, sideW);
    if (document.body && document.body.getAttribute('data-has-browser-hole') === 'true') {
      const holeEl = pw.shell.querySelector('[data-browser-hole]:not([data-browser-hole="false"])');
      if (holeEl) {
        const sr = pw.shell.getBoundingClientRect();
        const hr = holeEl.getBoundingClientRect();
        if (hr.width > 1 && hr.height > 1) {
          pw.ctx.clearRect(Math.max(0, hr.left - sr.left - 1), Math.max(0, hr.top - sr.top - 1), hr.width + 2, hr.height + 2);
        }
      }
    }
  };

  const pumpPixel = (now) => {
    const pw = pixWall;
    if (!pw) return;
    if (document.hidden || calm()) { pw.raf = 0; return; }
    pw.raf = requestAnimationFrame(pumpPixel);
    const hasHole = document.body && document.body.getAttribute('data-has-browser-hole') === 'true';
    const minDelta = hasHole ? 66 : 42;
    if (now - pw.last < minDelta) return;
    pw.time += pw.last ? Math.min(now - pw.last, 160) / 1000 : 0;
    pw.last = now;
    drawPixelFrame(pw);
  };

  const startPixelWall = (shell, sceneId) => {
    if (!shell || !sceneId || !Object.hasOwn(PIXEL_SCENES, sceneId)) {
      stopPixelWall();
      return;
    }
    if (pixWall && pixWall.shell === shell && pixWall.canvas.parentElement === shell && pixWall.sceneId === sceneId) {
      drawPixelFrame(pixWall);
      if (!pixWall.raf && !document.hidden && !calm()) {
        pixWall.last = 0;
        pixWall.raf = requestAnimationFrame(pumpPixel);
      }
      return;
    }
    stopPixelWall();
    const canvas = document.createElement('canvas');
    canvas.id = 'agy-pixel-canvas';
    canvas.dataset.scene = sceneId;
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;image-rendering:pixelated;';
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pw = pixWall = { shell, canvas, ctx, sceneId, time: 0, last: 0, raf: 0, cssW: 0, cssH: 0 };
    pw.onResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      pw.cssW = Math.max(1, window.innerWidth);
      pw.cssH = Math.max(1, window.innerHeight);
      canvas.width = Math.round(pw.cssW * dpr);
      canvas.height = Math.round(pw.cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawPixelFrame(pw);
    };
    window.addEventListener('resize', pw.onResize, { passive: true });
    shell.insertBefore(canvas, shell.firstChild);
    pw.onResize();
    if (!calm() && !document.hidden) {
      pw.raf = requestAnimationFrame(pumpPixel);
    }
  };

  function bands(a, sky) {
    const w = (k) => `rgba(255,255,255,${+(a * k).toFixed(3)})`;
    return `linear-gradient(90deg,${w(0)} 16%,${w(1)} 25%,${w(0)} 35%,${w(0)} 66%,${w(0.7)} 77%,${w(0)} 88%),${sky}`;
  }

  const SKIN_PALETTES = {
    'terminal': { halo: '#0a110c', sidebarBg: 'rgba(6,14,9,.84)', hover: 'rgba(57,232,122,.14)', aiBg: 'rgba(7,16,10,.84)', aiBd: 'rgba(57,232,122,.24)', hdrBg: 'rgba(6,14,9,.84)', btnBg: 'rgba(10,24,14,.80)', compBg: 'rgba(6,14,9,.90)', pillBg: 'rgba(8,22,13,.84)', pillTxt: '#86efac', modalBg: 'rgba(5,12,8,.96)' },
    'sakura': { halo: '#fff4f6', sidebarBg: 'rgba(255,244,247,.84)', hover: 'rgba(244,166,189,.24)', aiBg: 'rgba(255,250,252,.84)', aiBd: 'rgba(224,86,127,.20)', hdrBg: 'rgba(255,244,247,.84)', btnBg: 'rgba(255,238,243,.88)', compBg: 'rgba(255,250,252,.92)', pillBg: 'rgba(255,235,241,.92)', pillTxt: '#4b1f33', modalBg: 'linear-gradient(160deg,rgba(46,18,34,.95),rgba(30,11,22,.97))' },
    'old-paper': { halo: '#f2e9d6', sidebarBg: 'rgba(241,232,216,.88)', hover: 'rgba(156,102,68,.14)', aiBg: 'rgba(248,243,232,.88)', aiBd: 'rgba(127,85,57,.20)', hdrBg: 'rgba(241,232,216,.88)', btnBg: 'rgba(235,223,202,.90)', compBg: 'rgba(250,246,237,.94)', pillBg: 'rgba(237,226,207,.92)', pillTxt: '#2e2318', modalBg: 'linear-gradient(160deg,rgba(36,26,18,.96),rgba(24,17,12,.98))' },
    'night-sea': { halo: '#0f1a2c', sidebarBg: 'rgba(12,22,40,.82)', hover: 'rgba(90,174,255,.16)', aiBg: 'rgba(15,26,44,.82)', aiBd: 'rgba(90,174,255,.24)', hdrBg: 'rgba(12,22,40,.82)', btnBg: 'rgba(20,36,64,.82)', compBg: 'rgba(13,24,42,.88)', pillBg: 'rgba(18,32,56,.86)', pillTxt: '#dbeafe', modalBg: 'rgba(10,18,32,.96)' },
    'sunset-cloud': { halo: '#2b2030', sidebarBg: 'rgba(38,28,44,.82)', hover: 'rgba(255,138,107,.16)', aiBg: 'rgba(43,32,48,.82)', aiBd: 'rgba(255,138,107,.24)', hdrBg: 'rgba(38,28,44,.82)', btnBg: 'rgba(56,38,58,.82)', compBg: 'rgba(40,30,46,.88)', pillBg: 'rgba(54,36,54,.86)', pillTxt: '#ffedd5', modalBg: 'rgba(32,22,36,.96)' },
    'ascii-neon-rain': { halo: '#0c1020', skyBg: 'linear-gradient(#05070f,#0b1024 40%,#1e1838 75%,#34203f)', sidebarBg: 'rgba(12,16,32,.60)', hover: 'rgba(255,95,162,.16)', aiBg: 'rgba(12,16,32,.64)', aiBd: 'rgba(255,95,162,.24)', hdrBg: 'rgba(12,16,32,.60)', btnBg: 'rgba(15,23,52,.72)', compBg: 'rgba(12,16,32,.72)', pillBg: 'rgba(14,20,42,.78)', pillTxt: '#f0f9ff', modalBg: 'rgba(8,12,28,.96)' },
    'ascii-koi-pond': { halo: '#11332d', skyBg: bands(0.12, 'linear-gradient(175deg,#4aa08c,#2f8070 50%,#1f6156)'), sidebarBg: 'rgba(14,44,38,.58)', hover: 'rgba(239,138,74,.18)', aiBg: 'rgba(17,51,45,.62)', aiBd: 'rgba(239,138,74,.26)', hdrBg: 'rgba(14,44,38,.58)', btnBg: 'rgba(16,54,46,.72)', compBg: 'rgba(17,51,45,.70)', pillBg: 'rgba(14,46,40,.78)', pillTxt: '#e4f2ea', modalBg: 'rgba(10,32,28,.96)' },
    'ascii-sakura-dusk': { halo: '#231a2e', skyBg: 'linear-gradient(#17112b,#2a1c44 40%,#523058 72%,#8c4a5e)', sidebarBg: 'rgba(35,26,46,.60)', hover: 'rgba(242,155,184,.16)', aiBg: 'rgba(35,26,46,.64)', aiBd: 'rgba(242,155,184,.26)', hdrBg: 'rgba(35,26,46,.60)', btnBg: 'rgba(46,32,60,.72)', compBg: 'rgba(35,26,46,.72)', pillBg: 'rgba(42,28,56,.78)', pillTxt: '#f6e9f0', modalBg: 'rgba(22,15,30,.96)' },
    'ascii-star-voyage': { halo: '#0d0a1f', skyBg: 'radial-gradient(110% 90% at 85% 20%,#2a1a52,#120d2e 50%,#08061a)', sidebarBg: 'rgba(16,12,40,.60)', hover: 'rgba(255,111,181,.16)', aiBg: 'rgba(16,12,40,.64)', aiBd: 'rgba(255,111,181,.24)', hdrBg: 'rgba(16,12,40,.60)', btnBg: 'rgba(22,16,54,.72)', compBg: 'rgba(16,12,40,.72)', pillBg: 'rgba(20,16,48,.78)', pillTxt: '#e6ecff', modalBg: 'rgba(10,8,24,.96)' },
    'ascii-moonlit': { halo: '#0d1530', skyBg: 'radial-gradient(120% 90% at 75% 10%,#1a2a5e,#0d1530 60%,#090f24)', sidebarBg: 'rgba(22,32,70,.60)', hover: 'rgba(217,201,143,.16)', aiBg: 'rgba(22,32,70,.64)', aiBd: 'rgba(217,201,143,.26)', hdrBg: 'rgba(22,32,70,.60)', btnBg: 'rgba(26,38,82,.74)', compBg: 'rgba(22,32,70,.72)', pillBg: 'rgba(24,36,78,.80)', pillTxt: '#fef3c7', modalBg: 'rgba(10,16,38,.96)' },
    'ascii-clawd': { halo: '#1f1714', skyBg: bands(0.04, 'radial-gradient(90% 80% at 70% 30%,#3a2219,#1f1714 55%,#150f0d)'), sidebarBg: 'rgba(46,30,24,.64)', hover: 'rgba(217,119,87,.18)', aiBg: 'rgba(46,30,24,.68)', aiBd: 'rgba(217,119,87,.26)', hdrBg: 'rgba(46,30,24,.64)', btnBg: 'rgba(56,36,28,.78)', compBg: 'rgba(46,30,24,.74)', pillBg: 'rgba(52,33,26,.84)', pillTxt: '#ffedd5', modalBg: 'rgba(24,17,14,.96)' },
    'ascii-cloud-drift': { halo: '#d8ecfa', skyBg: bands(0.22, 'linear-gradient(#4fa3e8,#86c3f0 55%,#b6dbf6)'), sidebarBg: 'rgba(255,255,255,.72)', hover: 'rgba(47,120,189,.14)', aiBg: 'rgba(255,255,255,.78)', aiBd: 'rgba(47,120,189,.24)', hdrBg: 'rgba(255,255,255,.72)', btnBg: 'rgba(232,244,252,.90)', compBg: 'rgba(255,255,255,.82)', pillBg: 'rgba(226,240,252,.92)', pillTxt: '#1d3447', modalBg: 'linear-gradient(160deg,rgba(15,35,58,.95),rgba(10,24,42,.97))' },
    'ascii-honu-lagoon': { halo: '#0f3a44', skyBg: bands(0.14, 'linear-gradient(#35a6f0,#1d7ad8 45%,#1650b2)'), sidebarBg: 'rgba(15,58,68,.58)', hover: 'rgba(95,208,184,.18)', aiBg: 'rgba(15,58,68,.62)', aiBd: 'rgba(95,208,184,.26)', hdrBg: 'rgba(15,58,68,.58)', btnBg: 'rgba(18,68,80,.74)', compBg: 'rgba(15,58,68,.70)', pillBg: 'rgba(16,62,74,.80)', pillTxt: '#ccfbf1', modalBg: 'rgba(10,38,48,.96)' },
    'ascii-jellyfish': { halo: '#0a1830', skyBg: bands(0.07, 'linear-gradient(#174784,#0c2b58 50%,#071a3a)'), sidebarBg: 'rgba(12,28,58,.60)', hover: 'rgba(165,140,240,.18)', aiBg: 'rgba(12,28,58,.64)', aiBd: 'rgba(165,140,240,.26)', hdrBg: 'rgba(12,28,58,.60)', btnBg: 'rgba(18,40,78,.74)', compBg: 'rgba(12,28,58,.72)', pillBg: 'rgba(16,36,72,.80)', pillTxt: '#ede9fe', modalBg: 'rgba(8,20,42,.96)' },
    'ascii-lantern-night': { halo: '#0b1424', skyBg: 'linear-gradient(#070c1c,#24305e 29%,#0e1a30 30%,#08111f 60%,#050a14)', sidebarBg: 'rgba(11,20,36,.60)', hover: 'rgba(242,165,65,.18)', aiBg: 'rgba(11,20,36,.64)', aiBd: 'rgba(242,165,65,.26)', hdrBg: 'rgba(11,20,36,.60)', btnBg: 'rgba(20,32,54,.74)', compBg: 'rgba(11,20,36,.72)', pillBg: 'rgba(18,30,50,.80)', pillTxt: '#fef3c7', modalBg: 'rgba(8,14,28,.96)' },
    'ascii-fireflies': { halo: '#0b130e', skyBg: bands(0.03, 'radial-gradient(120% 80% at 50% 110%,#1b3522,#0c1710 60%,#070c09)'), sidebarBg: 'rgba(14,26,18,.64)', hover: 'rgba(216,232,106,.16)', aiBg: 'rgba(14,26,18,.68)', aiBd: 'rgba(216,232,106,.24)', hdrBg: 'rgba(14,26,18,.64)', btnBg: 'rgba(22,38,26,.78)', compBg: 'rgba(14,26,18,.74)', pillBg: 'rgba(20,36,24,.84)', pillTxt: '#ecfccb', modalBg: 'rgba(9,16,12,.96)' },
    'ascii-snow-cabin': { halo: '#0e1628', skyBg: 'linear-gradient(#060b18,#101c38 55%,#1c2a4a)', sidebarBg: 'rgba(14,22,40,.60)', hover: 'rgba(255,184,92,.18)', aiBg: 'rgba(14,22,40,.64)', aiBd: 'rgba(255,184,92,.26)', hdrBg: 'rgba(14,22,40,.60)', btnBg: 'rgba(24,36,62,.74)', compBg: 'rgba(14,22,40,.72)', pillBg: 'rgba(22,34,58,.80)', pillTxt: '#fef3c7', modalBg: 'rgba(10,16,30,.96)' }
  };

  function buildSkinCss(skin, skinKey, opts) {
    const isLight = Boolean(opts.isLight);
    const th = opts.theme || {};
    const isSvg = skin === 'svg';
    const isShader = skin === 'shader';
    const isDiscord = skin === 'claudecord';
    const isPixel = skin === 'pixel';
    const isBat = isPixel && opts.pixelScene === 'bat-cave';
    const p = (isSvg || isShader || isDiscord || isPixel)
      ? {
          halo: th.haloColor || (isLight ? '#ffffff' : '#0b1020'),
          skyBg: '',
          sidebarBg: th.sidebarBg || (isLight ? 'rgba(255,255,255,.74)' : 'rgba(12,18,32,.64)'),
          hover: th.sidebarHoverBg || (isLight ? 'rgba(15,23,42,.08)' : 'rgba(255,255,255,.12)'),
          aiBg: th.aiCardBg || (isLight ? 'rgba(255,255,255,.80)' : 'rgba(12,18,32,.68)'),
          aiBd: th.aiCardBorder || th.borderColor || (isLight ? 'rgba(15,23,42,.14)' : 'rgba(255,255,255,.16)'),
          hdrBg: th.headerBg || (isLight ? 'rgba(255,255,255,.74)' : 'rgba(12,18,32,.64)'),
          btnBg: th.btnBg || (isLight ? 'rgba(241,245,249,.90)' : 'rgba(20,28,46,.76)'),
          compBg: th.inputGlassBg || (isLight ? 'rgba(255,255,255,.86)' : 'rgba(12,18,32,.76)'),
          pillBg: th.pillBg || (isLight ? 'rgba(241,245,249,.92)' : 'rgba(18,26,44,.82)'),
          pillTxt: th.pillTextColor || (isLight ? '#1e293b' : '#f8fafc'),
          modalBg: th.modalBg || (isLight ? 'linear-gradient(160deg,rgba(24,28,38,.95),rgba(14,18,26,.97))' : 'rgba(10,14,24,.96)')
        }
      : (SKIN_PALETTES[skinKey] || SKIN_PALETTES['ascii-neon-rain']);
    const ink = th.uiTextColor || (isLight ? '#2e2318' : '#f8fafc');
    const muted = th.uiMutedColor || (isLight ? '#6b5642' : '#94a3b8');
    const border = th.borderColor || 'rgba(255,255,255,.16)';
    const primary = th.primary || '#38bdf8';
    const isTerm = skin === 'terminal';
    const isSakura = skin === 'sakura';
    const isPaper = skin === 'old-paper';
    const isNightSea = skin === 'night-sea';
    const isSunset = skin === 'sunset-cloud';
    const isAscii = skin === 'ascii';

    const radSb = isTerm ? '4px' : isDiscord ? '8px' : isBat ? '6px' : isSakura ? '20px' : isPaper ? '10px' : '18px';
    const radTop = isTerm ? '4px' : isDiscord ? '8px' : isBat ? '6px' : isSakura ? '14px' : isPaper ? '10px' : '14px';
    const radCard = isTerm ? '4px' : isDiscord ? '10px' : isBat ? '6px' : isSakura ? '20px' : isPaper ? '10px' : '18px';
    const radComp = isTerm ? '6px' : isDiscord ? '10px' : isBat ? '8px' : isSakura ? '22px' : isPaper ? '12px' : '22px';
    const radPill = (isTerm || isBat) ? '4px' : isDiscord ? '8px' : '9999px';
    const cardSh = isDiscord
      ? (isLight ? '0 2px 10px rgba(0,0,0,.06)' : '0 4px 16px rgba(0,0,0,.28)')
      : (isLight ? '0 10px 28px rgba(80,40,40,.08)' : isTerm ? '0 0 22px rgba(57,232,122,.10),0 10px 28px rgba(0,0,0,.55)' : '0 14px 36px rgba(0,0,0,.44)');
    const modalDialogBg = p.modalBg;

    let overlayCss = '';
    const nh = 'body:not([data-has-browser-hole="true"])';
    if (isTerm) {
      overlayCss = `
      ${nh} .agy-shell[data-agy-skin]::after{content:"";position:absolute;inset:0;z-index:4;pointer-events:none;background:repeating-linear-gradient(to bottom,transparent 0 2px,rgba(0,0,0,.20) 2px 3px),radial-gradient(ellipse at center,transparent 64%,rgba(0,0,0,.48) 100%);}
      .agy-shell[data-agy-skin] :is([data-testid="agent-response"],.agy-user-bubble){text-shadow:0 0 6px rgba(57,232,122,.28);}
      .agy-shell[data-agy-skin] .agy-user-bubble [data-quotable="true"]::before{content:"> ";color:${primary};font-weight:700;}
      .agy-shell[data-agy-skin] :is([contenteditable="true"],[role="textbox"]){caret-color:${primary}!important;}
      `;
    } else if (isSakura) {
      const petalSvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='360'%3E%3Cg fill='%23f4a6bd' opacity='0.52'%3E%3Cellipse cx='44' cy='60' rx='6.5' ry='3.5' transform='rotate(28 44 60)'/%3E%3Cellipse cx='200' cy='34' rx='5.5' ry='3' transform='rotate(-22 200 34)'/%3E%3Cellipse cx='305' cy='140' rx='7' ry='4' transform='rotate(58 305 140)'/%3E%3Cellipse cx='115' cy='215' rx='6' ry='3.2' transform='rotate(12 115 215)'/%3E%3Cellipse cx='262' cy='296' rx='6.5' ry='3.8' transform='rotate(-40 262 296)'/%3E%3C/g%3E%3Cg fill='%23e0567f' opacity='0.34'%3E%3Cellipse cx='160' cy='125' rx='5' ry='2.8' transform='rotate(42 160 125)'/%3E%3Cellipse cx='325' cy='255' rx='5' ry='2.8' transform='rotate(-28 325 255)'/%3E%3C/g%3E%3C/svg%3E";
      overlayCss = `
      @keyframes agySakuraFall{from{transform:translate3d(0,-360px,0)}to{transform:translate3d(0,0,0)}}
      ${nh} .agy-shell[data-agy-skin]::after{content:"";position:absolute;left:0;right:0;top:-360px;height:calc(100% + 360px);z-index:4;pointer-events:none;background:url("${petalSvg}") repeat;animation:agySakuraFall 24s linear infinite;}
      @media(prefers-reduced-motion:reduce){${nh} .agy-shell[data-agy-skin]::after{animation:none!important;top:0;height:100%;}}
      `;
    } else if (isPaper) {
      const grainSvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cg fill='%237f5539' opacity='0.055'%3E%3Ccircle cx='18' cy='24' r='1'/%3E%3Ccircle cx='88' cy='62' r='1.2'/%3E%3Ccircle cx='152' cy='38' r='1'/%3E%3Ccircle cx='44' cy='138' r='1.1'/%3E%3Ccircle cx='178' cy='168' r='1'/%3E%3Ccircle cx='116' cy='198' r='1.2'/%3E%3C/g%3E%3C/svg%3E";
      overlayCss = `
      ${nh} .agy-shell[data-agy-skin]::after{content:"";position:absolute;inset:0;z-index:4;pointer-events:none;background:url("${grainSvg}") repeat,radial-gradient(ellipse at center,transparent 62%,rgba(127,85,57,.14) 100%);}
      `;
    } else if (isNightSea) {
      const waveSvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='46'%3E%3Cpath d='M0 22 Q50 6 100 22 T200 22 T300 22 T400 22 V46 H0 Z' fill='%235aaeff'/%3E%3C/svg%3E";
      overlayCss = `
      @keyframes agySeaTwinkle{from{opacity:.28}to{opacity:.56}}
      @keyframes agySeaRoll{from{transform:translateX(0)}to{transform:translateX(-400px)}}
      ${nh} .agy-shell[data-agy-skin="night-sea"]::before{opacity:.42!important;background-color:transparent!important;background-image:radial-gradient(1.5px 1.5px at 30px 40px,#dce6fa,transparent),radial-gradient(1px 1px at 120px 150px,#dce6fa,transparent),radial-gradient(1.5px 1.5px at 210px 80px,#9cc8ff,transparent),radial-gradient(2px 2px at 80px 260px,#ffffff,transparent),radial-gradient(1px 1px at 260px 220px,#9cc8ff,transparent)!important;background-size:300px 300px!important;animation:agySeaTwinkle 4s ease-in-out infinite alternate!important;}
      ${nh} .agy-shell[data-agy-skin="night-sea"]::after{content:"";position:absolute;left:0;right:-400px;bottom:0;height:46px;z-index:4;pointer-events:none;opacity:.34;background:url("${waveSvg}") repeat-x bottom/400px 100%;animation:agySeaRoll 14s linear infinite;}
      @media(prefers-reduced-motion:reduce){${nh} .agy-shell[data-agy-skin="night-sea"]::before,${nh} .agy-shell[data-agy-skin="night-sea"]::after{animation:none!important;}}
      `;
    } else if (isSunset) {
      overlayCss = `
      @keyframes agySunsetDrift{from{transform:translateX(0)}to{transform:translateX(600px)}}
      ${nh} .agy-shell[data-agy-skin="sunset-cloud"]::before{opacity:.82!important;mix-blend-mode:screen;background-color:transparent!important;background-image:radial-gradient(120% 55% at 50% 115%,rgba(255,138,107,.28),transparent 65%)!important;}
      ${nh} .agy-shell[data-agy-skin="sunset-cloud"]::after{content:"";position:absolute;top:0;bottom:0;left:-600px;right:0;z-index:4;pointer-events:none;opacity:.11;mix-blend-mode:screen;background:radial-gradient(90px 34px at 120px 90px,#f7e8e2,transparent),radial-gradient(130px 40px at 420px 260px,#f7e8e2,transparent),radial-gradient(70px 26px at 300px 470px,#f7e8e2,transparent);background-size:600px 560px;animation:agySunsetDrift 90s linear infinite;}
      .agy-shell[data-agy-skin="sunset-cloud"] .surface-composer{box-shadow:0 8px 28px rgba(255,138,107,.22),0 10px 30px rgba(0,0,0,.44)!important;}
      @media(prefers-reduced-motion:reduce){${nh} .agy-shell[data-agy-skin="sunset-cloud"]::after{animation:none!important;}}
      `;
    } else if (isSvg || isShader || isPixel) {
      overlayCss = `
      ${th.svgTintOverlay ? `${nh} .agy-shell[data-agy-skin="${skinKey}"]::after{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:${th.svgTintOverlay};}` : ''}
      body[data-has-browser-hole="true"] .agy-shell[data-agy-skin="${skinKey}"]::after{display:none!important;}
      ${isBat ? `.agy-shell[data-agy-skin="${skinKey}"] :is([contenteditable="true"],[role="textbox"]){caret-color:#f5c518!important;}` : ''}
      `;
    } else if (isDiscord) {
      overlayCss = `
      .agy-shell[data-agy-skin="${skinKey}"] .agy-user-bubble-frame{padding:0!important;background:transparent!important;box-shadow:none!important;}
      .agy-shell[data-agy-skin="${skinKey}"] .agy-user-bubble{border:2px solid #5865f2!important;border-radius:10px!important;box-shadow:none!important;}
      .agy-shell[data-agy-skin="${skinKey}"] [data-testid="agent-response"] pre,.agy-shell[data-agy-skin="${skinKey}"] [data-testid="agent-response"] table{border-left:4px solid #5865f2!important;border-radius:6px!important;}
      `;
    }

    const skyRule = p.skyBg
      ? `${nh} .agy-shell[data-agy-skin="${skinKey}"]{background-image:${p.skyBg}!important;background-size:cover!important;}body[data-has-browser-hole="true"] .agy-shell[data-agy-skin="${skinKey}"][data-agy-hole-active="1"]{background:transparent!important;background-image:none!important;}body[data-has-browser-hole="true"] .agy-shell[data-agy-skin="${skinKey}"][data-agy-hole-active="1"]::after{background-image:${p.skyBg}!important;background-size:cover!important;}`
      : `body[data-has-browser-hole="true"] .agy-shell[data-agy-skin="${skinKey}"][data-agy-hole-active="1"]{background:transparent!important;background-image:none!important;}`;
    const halo = p.halo || (isLight ? '#ffffff' : '#0b1020');
    const haloShadow = `0 0 3px ${halo},0 0 6px ${halo},0 0 10px ${halo}`;
    const aiTextShadow = isTerm ? `0 0 6px rgba(57,232,122,.28),${haloShadow}` : haloShadow;
    const preBg = isLight
      ? (isSakura ? 'rgba(255,232,240,.88)' : (isPaper ? 'rgba(232,219,197,.88)' : 'rgba(235,245,255,.88)'))
      : p.aiBg;
    const codeBg = isLight
      ? (isSakura ? 'rgba(224,86,127,.12)' : (isPaper ? 'rgba(127,85,57,.12)' : 'rgba(47,120,189,.14)'))
      : 'rgba(255,255,255,.09)';

    const lightFixCss = isLight ? `
      .agy-shell[data-agy-skin] :is(.text-foreground,.text-primary-foreground,[class*="text-zinc"],[class*="text-slate"],[class*="text-neutral"]){color:${ink}!important;}
      .agy-shell[data-agy-skin] :is(.text-muted-foreground,.text-secondary-foreground){color:${muted}!important;}
      .agy-shell[data-agy-skin] .bg-sidebar :is(a,span,button,svg){color:${ink}!important;text-shadow:none!important;}
      .agy-shell[data-agy-skin] .bg-sidebar :is(.text-muted-foreground,.text-secondary-foreground){color:${muted}!important;}
      .agy-shell[data-agy-skin] [class*="@container/titlebar"] :is(button,span,svg,a,div){color:${ink}!important;text-shadow:none!important;}
      .agy-shell[data-agy-skin] [data-testid="agent-response"] :is(p,li,span,h1,h2,h3,h4,strong,td,th,div){color:${ink}!important;}
      .agy-shell[data-agy-skin] [data-testid="agent-response"] a{color:${primary}!important;}
      .agy-shell[data-agy-skin] [data-testid="agent-response"] pre{background:${preBg}!important;border:1px solid ${border}!important;}
      .agy-shell[data-agy-skin] [data-testid="agent-response"] code{background:${codeBg}!important;color:${ink}!important;}
      .agy-shell[data-agy-skin] .surface-composer :is([contenteditable="true"],[role="textbox"],button,span,svg){color:${ink}!important;}
      .agy-shell[data-agy-skin] .surface-composer [contenteditable="true"]::before{color:${muted}!important;}
      .agy-shell[data-agy-skin] :is([data-side-panel-body="true"],.animate-overview-panel) :is(span,a,button,svg,p,h1,h2,h3,h4,div),.agy-overlay.surface-glass:not(.settings-modal-container) :is(div,span,p,a,button,svg){color:${ink}!important;}
      .agy-shell[data-agy-skin] :is([data-side-panel-body="true"],.animate-overview-panel) :is(.text-muted-foreground,.text-secondary-foreground),.agy-overlay.surface-glass:not(.settings-modal-container) :is(.text-muted-foreground,.text-secondary-foreground){color:${muted}!important;}
    ` : `
      .agy-shell[data-agy-skin] [class*="@container/titlebar"] :is(button,span,svg){color:${ink}!important;}
    `;

    return `
      .agy-shell[data-agy-skin]{position:relative!important;overflow:hidden!important;}
      ${skyRule}
      .agy-shell[data-agy-skin]>::before{opacity:0!important;}
      #agy-ascii-canvas,#agy-svg-backdrop,#agy-shader-canvas,#agy-pixel-canvas{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;z-index:0!important;pointer-events:none!important;}
      #agy-svg-backdrop{object-fit:cover!important;user-select:none!important;}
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
      .agy-shell[data-agy-skin] .animate-overview-panel{background:${p.aiBg}!important;border:1px solid ${p.aiBd}!important;border-radius:${radCard}!important;box-shadow:${cardSh}!important;}
      .agy-shell[data-agy-skin] [data-testid="agent-response"]{background:transparent!important;background-image:none!important;border:none!important;box-shadow:none!important;border-radius:0!important;padding:6px 4px!important;}
      .agy-shell[data-agy-skin] [data-testid="agent-response"] :is(p,li,span,h1,h2,h3,h4,strong,em,a,td,th,div){text-shadow:${aiTextShadow};}
      .agy-shell[data-agy-skin] [data-testid="agent-response"] pre{background:${preBg}!important;border:1px solid ${p.aiBd}!important;border-radius:10px!important;text-shadow:none!important;}
      .agy-shell[data-agy-skin] [data-testid="agent-response"] :is(pre,pre *,code,button,button *){text-shadow:none!important;}
      .agy-shell[data-agy-skin] [data-testid="agent-response"] :not(pre)>code{background:${codeBg}!important;border-radius:5px!important;padding:1px 5px!important;}
      .agy-shell[data-agy-skin] [data-testid="agent-response"] table{background:${p.aiBg}!important;border:1px solid ${p.aiBd}!important;border-radius:10px!important;}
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
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && wall && !wall.raf && !calm()) {
        wall.last = 0;
        wall.raf = requestAnimationFrame(pumpWall);
      }
      if (!document.hidden && shWall && !shWall.raf && !calm()) {
        shWall.last = 0;
        shWall.raf = requestAnimationFrame(pumpShader);
      }
      if (!document.hidden && pixWall && !pixWall.raf && !calm()) {
        pixWall.last = 0;
        pixWall.raf = requestAnimationFrame(pumpPixel);
      }
    }, { signal: ac.signal });
    if (shell) activeShell = shell;
  }

  function destroy() {
    stopWall();
    stopSvgWall();
    stopShaderWall();
    stopPixelWall();
    if (ac) { try { ac.abort(); } catch (e) {} ac = null; }
    if (styleEl) { styleEl.remove(); styleEl = null; }
    if (activeShell) {
      delete activeShell.dataset.agySkin;
    }
    activeShell = null;
  }

  function sync(opts) {
    const shell = opts && opts.shell;
    if (!shell || !opts.skin) {
      destroy();
      return;
    }
    activeShell = shell;
    bindEvents(shell);
    const svgId = opts.svgScene ? String(opts.svgScene).replace(/^.*\//, '').replace(/\.svg$/i, '') : 'scene';
    const shId = opts.shaderScene || 'event-horizon';
    const pixId = opts.pixelScene || 'pixel-office';
    const skinKey = opts.skin === 'ascii'
      ? `ascii-${opts.asciiScene || 'neon-rain'}`
      : (opts.skin === 'svg'
        ? `svg-${svgId}`
        : (opts.skin === 'shader'
          ? `shader-${shId}`
          : (opts.skin === 'pixel'
            ? `pixel-${pixId}`
            : (opts.skin === 'claudecord'
              ? `claudecord-${(opts.theme && opts.theme.discordVariant) || 'ash'}`
              : opts.skin))));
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
    if (opts.skin === 'svg') {
      stopWall();
      stopShaderWall();
      stopPixelWall();
      startSvgWall(shell, opts.svgSceneUrl || '', svgId);
    } else if (opts.skin === 'shader') {
      stopWall();
      stopSvgWall();
      stopPixelWall();
      startShaderWall(shell, shId, Boolean(opts.isLight));
    } else if (opts.skin === 'pixel') {
      stopWall();
      stopSvgWall();
      stopShaderWall();
      startPixelWall(shell, pixId);
    } else if (opts.skin === 'claudecord') {
      stopWall();
      stopSvgWall();
      stopShaderWall();
      stopPixelWall();
    } else {
      stopSvgWall();
      stopShaderWall();
      stopPixelWall();
      startWall(shell, opts.skin === 'ascii' ? (opts.asciiScene || 'neon-rain') : '');
    }
  }

  const ctrl = { sync, destroy };
  window.__AGY_SKIN_CTRL__ = ctrl;
  return ctrl;
};
