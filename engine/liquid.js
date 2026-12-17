window.__AGY_LAZY_LIQUID__ = function(ctx) {
  const MAX_RECTS = 16;
  const VS_SRC = `#version 300 es
precision highp float;
void main() {
  vec2 pos = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  gl_Position = vec4(pos, 0.0, 1.0);
}`;

  const FS_SRC = `#version 300 es
precision highp float;
uniform sampler2D u_bg;
uniform vec2 u_res;
uniform vec2 u_texSize;
uniform vec2 u_bgPos;
uniform vec2 u_mouse;
uniform vec3 u_overlayRgb;
uniform float u_overlayAlpha;
uniform vec4 u_tint;
uniform float u_refractScale;
uniform float u_blurPx;
uniform float u_dpr;
uniform float u_isLight;
uniform int u_rectCount;
uniform vec4 u_rects[16];
uniform vec4 u_params[16];
out vec4 fragColor;

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - (b - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 sdGrad(vec2 lp, vec2 b, float r) {
  float eps = 1.5;
  float dx = sdRoundedBox(lp + vec2(eps, 0.0), b, r) - sdRoundedBox(lp - vec2(eps, 0.0), b, r);
  float dy = sdRoundedBox(lp + vec2(0.0, eps), b, r) - sdRoundedBox(lp - vec2(0.0, eps), b, r);
  vec2 g = vec2(dx, dy);
  float len = length(g);
  return len > 0.0001 ? (g / len) : vec2(0.0, -1.0);
}

vec2 coverUV(vec2 p) {
  float sx = u_res.x / max(u_texSize.x, 1.0);
  float sy = u_res.y / max(u_texSize.y, 1.0);
  float scale = max(sx, sy);
  vec2 disp = u_texSize * scale;
  vec2 off = (u_res - disp) * u_bgPos;
  return clamp((p - off) / disp, vec2(0.002), vec2(0.998));
}

vec3 sampleFrost(vec2 basePx, float blurPx) {
  vec2 uv0 = coverUV(basePx);
  vec3 c0 = texture(u_bg, uv0).rgb;
  if (blurPx <= 0.25) return c0;
  vec3 acc = c0 * 2.0;
  float w = 2.0;
  for (int i = 0; i < 8; i++) {
    float ang = float(i) * 0.785398163;
    vec2 dir = vec2(cos(ang), sin(ang));
    acc += texture(u_bg, coverUV(basePx + dir * blurPx)).rgb;
    acc += texture(u_bg, coverUV(basePx + dir * (blurPx * 0.52))).rgb * 0.65;
    w += 1.65;
  }
  return acc / w;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x / u_dpr, u_res.y - gl_FragCoord.y / u_dpr);
  int hitIdx = -1;
  float hitD = 1e6;
  vec2 hitLp = vec2(0.0);
  vec2 hitHalf = vec2(1.0);
  float hitRad = 0.0;
  for (int i = 0; i < 16; i++) {
    if (i >= u_rectCount) break;
    vec4 rc = u_rects[i];
    vec4 pr = u_params[i];
    float r = min(pr.x, min(rc.z, rc.w));
    vec2 lp = p - rc.xy;
    float d = sdRoundedBox(lp, rc.zw, r);
    if (d <= 1.25) {
      hitIdx = i;
      hitD = d;
      hitLp = lp;
      hitHalf = rc.zw;
      hitRad = r;
    }
  }
  if (hitIdx < 0) discard;

  vec4 pr = u_params[hitIdx];
  float refractMul = pr.y;
  float frostMul = pr.z;
  float hoverE = pr.w;

  float mask = 1.0 - smoothstep(-0.85, 0.85, hitD);
  if (mask <= 0.001) discard;

  vec3 finalCol;
  if (refractMul < 0.30) {
    vec3 flatCol = sampleFrost(p, u_blurPx * frostMul);
    float flatLum = dot(flatCol, vec3(0.299, 0.587, 0.114));
    vec3 flatVib = mix(vec3(flatLum), flatCol, 1.12);
    vec3 flatScrim = mix(flatVib, u_overlayRgb, u_overlayAlpha * 0.68);
    vec3 flatTint = mix(flatScrim, u_tint.rgb, u_tint.a);
    float hairline = smoothstep(1.2, 0.0, abs(hitD + 0.5));
    finalCol = flatTint + vec3(0.85, 0.93, 1.0) * (hairline * 0.10);
  } else {
    float bevel = clamp(min(hitHalf.x, hitHalf.y) * 0.36, 12.0, 28.0);
    float inset = clamp(-hitD / bevel, 0.0, 1.0);
    float edge = 1.0 - inset;
    vec2 n2 = sdGrad(hitLp, hitHalf, hitRad);
    vec3 N3 = normalize(vec3(n2 * (edge * 0.95), sqrt(max(0.02, 1.0 - edge * edge * 0.90))));

    vec3 viewV = vec3(0.0, 0.0, -1.0);
    vec3 rR = refract(viewV, N3, 1.0 / 1.54);
    vec3 rG = refract(viewV, N3, 1.0 / 1.50);
    vec3 rB = refract(viewV, N3, 1.0 / 1.46);
    float thick = (28.0 + u_refractScale * 1.35) * refractMul * (1.0 + 0.15 * hoverE);
    vec2 wrap = -n2 * pow(edge, 1.75) * thick * 0.55;
    float rimClear = smoothstep(0.58, 0.96, edge);
    float blurRad = u_blurPx * frostMul * mix(1.0, 0.22, rimClear);

    vec3 cR = sampleFrost(p + rR.xy * thick + wrap, blurRad);
    vec3 cG = sampleFrost(p + rG.xy * thick + wrap, blurRad);
    vec3 cB = sampleFrost(p + rB.xy * thick + wrap, blurRad);
    vec3 refracted = vec3(cR.r, cG.g, cB.b);

    float lum = dot(refracted, vec3(0.299, 0.587, 0.114));
    vec3 vibrant = mix(vec3(lum), refracted, 1.24);
    vec3 scrimmed = mix(vibrant, u_overlayRgb, u_overlayAlpha * 0.52);
    vec3 tinted = mix(scrimmed, u_tint.rgb, u_tint.a * mix(0.85, 0.15, rimClear));

    vec2 l2 = normalize(vec2(-0.46, -0.89));
    float shadowSide = 0.32 + 0.42 * max(0.0, dot(n2, -l2));
    float tirBand = smoothstep(0.56, 0.92, edge) * (1.0 - smoothstep(0.91, 1.0, edge));
    vec3 volCol = tinted * (1.0 - tirBand * shadowSide * 0.52);

    vec3 L1 = normalize(vec3(-0.42, -0.78, 0.46));
    vec3 H1 = normalize(L1 + vec3(0.0, 0.0, 1.0));
    float domeSpec = pow(max(0.0, dot(N3, H1)), 24.0) * smoothstep(0.20, 0.92, edge) * 0.52;
    float topArc = pow(max(0.0, dot(n2, l2)), 1.35);
    float outerRim = smoothstep(1.65, 0.0, abs(hitD + 0.7)) * (0.18 + 0.82 * topArc) * 0.72;
    float botArc = pow(max(0.0, dot(n2, -l2)), 2.2);
    float causticRim = smoothstep(2.4, 0.0, abs(hitD + 1.3)) * botArc * 0.58;
    float causticInner = smoothstep(0.52, 0.92, edge) * pow(max(0.0, dot(n2, -l2)), 2.8) * 0.24;

    vec2 mVec = p - u_mouse;
    float mDist = length(mVec);
    vec2 mDir = mDist > 1.0 ? (mVec / mDist) : l2;
    float mAtten = 1.0 / (1.0 + mDist * 0.004);
    float ptrSpec = smoothstep(2.0, 0.0, abs(hitD + 0.8)) * pow(max(0.0, dot(n2, mDir)), 2.2) * mAtten * (0.32 + 0.38 * hoverE);

    vec3 specCol = mix(vec3(0.84, 0.94, 1.0), vec3(1.0), 0.65);
    finalCol = volCol + specCol * (domeSpec + outerRim + causticRim + causticInner + ptrSpec);
  }
  fragColor = vec4(clamp(finalCol, 0.0, 1.0) * mask, mask);
}`;

  if (window.__AGY_LIQUID_CTRL__ && typeof window.__AGY_LIQUID_CTRL__.destroy === 'function') {
    try { window.__AGY_LIQUID_CTRL__.destroy(); } catch (e) {}
  }

  function parseBgPos(str) {
    const tokens = String(str || 'center center').trim().toLowerCase().split(/\s+/);
    const mapTok = (tok, axis) => {
      if (!tok || tok === 'center') return 0.5;
      if (tok === 'left' || tok === 'top') return 0.0;
      if (tok === 'right' || tok === 'bottom') return 1.0;
      const pct = tok.match(/^(-?\d+(?:\.\d+)?)%$/);
      if (pct) return Math.max(0, Math.min(1, parseFloat(pct[1]) / 100));
      return axis === 0 ? 0.5 : 0.5;
    };
    const x = mapTok(tokens[0], 0);
    const y = mapTok(tokens[1] || (tokens[0] === 'top' || tokens[0] === 'bottom' ? tokens[0] : 'center'), 1);
    return [x, y];
  }

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh) || 'compile error';
      gl.deleteShader(sh);
      throw new Error(log);
    }
    return sh;
  }

  function buildProceduralPrismCanvas(isLight) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    if (!g) return c;
    g.fillStyle = isLight ? '#e8eef8' : '#080c18';
    g.fillRect(0, 0, 512, 512);
    const blobs = isLight ? [
      [96, 118, 220, 'rgba(56, 189, 248, 0.55)'],
      [420, 130, 230, 'rgba(168, 85, 247, 0.45)'],
      [320, 420, 210, 'rgba(244, 114, 182, 0.38)'],
      [110, 410, 195, 'rgba(45, 212, 191, 0.42)']
    ] : [
      [92, 114, 235, 'rgba(56, 189, 248, 0.62)'],
      [424, 134, 240, 'rgba(168, 85, 247, 0.58)'],
      [318, 425, 225, 'rgba(244, 114, 182, 0.48)'],
      [114, 418, 210, 'rgba(45, 212, 191, 0.46)']
    ];
    for (const [x, y, r, col] of blobs) {
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, col);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 512, 512);
    }
    g.strokeStyle = isLight ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.09)';
    g.lineWidth = 1;
    for (let i = 0; i <= 512; i += 32) {
      g.beginPath();
      g.moveTo(i + 0.5, 0);
      g.lineTo(i + 0.5, 512);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i + 0.5);
      g.lineTo(512, i + 0.5);
      g.stroke();
    }
    return c;
  }

  let canvas = null;
  let gl = null;
  let program = null;
  let vao = null;
  let bgTex = null;
  let uniforms = null;
  let ac = null;
  let ro = null;
  let bodyMo = null;
  let rafId = 0;
  let dirty = true;
  let destroyed = false;
  let currentShell = null;
  let currentState = null;
  let meshCanvas = null;
  let meshIsLight = null;
  let uploadedUrl = '';
  let loadingImgUrl = '';
  let loadedImg = null;
  let texW = 512;
  let texH = 512;
  let texReady = false;
  let lastFrameMs = 0;

  const spring = {
    tx: 400,
    ty: 300,
    x: 400,
    y: 300,
    vx: 0,
    vy: 0,
    inside: false,
    hover: new Float32Array(MAX_RECTS)
  };

  const rectBuf = new Float32Array(MAX_RECTS * 4);
  const paramBuf = new Float32Array(MAX_RECTS * 4);

  function initGl(shell) {
    if (destroyed) return false;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    if (!canvas || canvas.parentElement !== shell) {
      if (canvas) canvas.remove();
      canvas = document.getElementById('agy-liquid-gl-canvas');
      if (canvas && canvas.parentElement !== shell) canvas.remove();
      if (!canvas || !shell.contains(canvas)) {
        canvas = document.createElement('canvas');
        canvas.id = 'agy-liquid-gl-canvas';
        canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;display:block;';
        const liveLayer = document.getElementById('agy-live-bg-layer');
        if (liveLayer && liveLayer.parentElement === shell) {
          shell.insertBefore(canvas, liveLayer.nextSibling);
        } else {
          shell.insertBefore(canvas, shell.firstChild);
        }
      }
      gl = null;
      program = null;
      vao = null;
      bgTex = null;
      texReady = false;
      uploadedUrl = '';
    }
    if (gl && program) return true;
    try {
      gl = canvas.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance'
      });
      if (!gl) {
        canvas.dataset.glStatus = 'no-webgl2';
        return false;
      }
      const vs = compileShader(gl, gl.VERTEX_SHADER, VS_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FS_SRC);
      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || 'link error');
      }
      vao = gl.createVertexArray();
      bgTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, bgTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      uniforms = {
        bg: gl.getUniformLocation(program, 'u_bg'),
        res: gl.getUniformLocation(program, 'u_res'),
        texSize: gl.getUniformLocation(program, 'u_texSize'),
        bgPos: gl.getUniformLocation(program, 'u_bgPos'),
        mouse: gl.getUniformLocation(program, 'u_mouse'),
        overlayRgb: gl.getUniformLocation(program, 'u_overlayRgb'),
        overlayAlpha: gl.getUniformLocation(program, 'u_overlayAlpha'),
        tint: gl.getUniformLocation(program, 'u_tint'),
        refractScale: gl.getUniformLocation(program, 'u_refractScale'),
        blurPx: gl.getUniformLocation(program, 'u_blurPx'),
        dpr: gl.getUniformLocation(program, 'u_dpr'),
        isLight: gl.getUniformLocation(program, 'u_isLight'),
        rectCount: gl.getUniformLocation(program, 'u_rectCount'),
        rects: gl.getUniformLocation(program, 'u_rects'),
        params: gl.getUniformLocation(program, 'u_params')
      };
      canvas.dataset.glStatus = 'ok';
      return true;
    } catch (err) {
      canvas.dataset.glStatus = 'err:' + String((err && err.message) || err);
      gl = null;
      program = null;
      return false;
    }
  }

  function uploadSourceToTex(source, w, h) {
    if (!gl || !bgTex || !source) return false;
    try {
      gl.bindTexture(gl.TEXTURE_2D, bgTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      texW = Math.max(1, w || source.width || 512);
      texH = Math.max(1, h || source.height || 512);
      texReady = true;
      return true;
    } catch (e) {
      return false;
    }
  }

  function ensureMeshUploaded(isLight) {
    if (!meshCanvas || meshIsLight !== isLight) {
      meshCanvas = buildProceduralPrismCanvas(isLight);
      meshIsLight = isLight;
    }
    uploadSourceToTex(meshCanvas, meshCanvas.width, meshCanvas.height);
  }

  function syncBackgroundTexture(opts) {
    if (!gl) return;
    if (opts.isVideoMode) {
      const vid = document.getElementById('agy-live-bg-video');
      if (vid && !vid.dataset.agyLiquidVidHooked) {
        vid.dataset.agyLiquidVidHooked = '1';
        const sig = ac ? ac.signal : undefined;
        vid.addEventListener('playing', () => { dirty = true; scheduleFrame(); }, { passive: true, signal: sig });
        vid.addEventListener('loadeddata', () => { dirty = true; scheduleFrame(); }, { passive: true, signal: sig });
      }
      if (vid && vid.readyState >= 2 && vid.videoWidth > 0) {
        if (uploadSourceToTex(vid, vid.videoWidth, vid.videoHeight)) {
          uploadedUrl = '__video__';
          return;
        }
      }
    }
    if (opts.wpUrl) {
      const domImg = document.getElementById('agy-live-bg-img');
      if (domImg && domImg.complete && domImg.naturalWidth > 0 && domImg.getAttribute('src') === opts.wpUrl) {
        if (uploadedUrl !== opts.wpUrl) {
          if (uploadSourceToTex(domImg, domImg.naturalWidth, domImg.naturalHeight)) {
            uploadedUrl = opts.wpUrl;
          } else {
            ensureMeshUploaded(opts.isLight);
            uploadedUrl = opts.wpUrl;
          }
        }
        return;
      }
      if (uploadedUrl === opts.wpUrl && loadedImg && loadedImg.complete && loadedImg.naturalWidth > 0) {
        return;
      }
      if (loadingImgUrl !== opts.wpUrl) {
        loadingImgUrl = opts.wpUrl;
        const img = new Image();
        if (!/^(?:data|blob|file):/i.test(opts.wpUrl)) {
          img.crossOrigin = 'anonymous';
        }
        img.onload = () => {
          if (destroyed || loadingImgUrl !== opts.wpUrl) return;
          loadedImg = img;
          if (uploadSourceToTex(img, img.naturalWidth, img.naturalHeight)) {
            uploadedUrl = opts.wpUrl;
            scheduleFrame();
          }
        };
        img.onerror = () => {
          if (destroyed) return;
          ensureMeshUploaded(opts.isLight);
          scheduleFrame();
        };
        img.src = opts.wpUrl;
      }
      if (!texReady) ensureMeshUploaded(opts.isLight);
      return;
    }
    if (uploadedUrl !== '__mesh__' + String(opts.isLight)) {
      ensureMeshUploaded(opts.isLight);
      uploadedUrl = '__mesh__' + String(opts.isLight);
    }
  }

  function pushRect(count, rect, shellRect, radius, refractMul, frostMul) {
    if (count >= MAX_RECTS) return count;
    const w = rect.width;
    const h = rect.height;
    if (w < 16 || h < 16) return count;
    if (rect.right <= shellRect.left || rect.left >= shellRect.right || rect.bottom <= shellRect.top || rect.top >= shellRect.bottom) {
      return count;
    }
    const cx = (rect.left - shellRect.left) + w * 0.5;
    const cy = (rect.top - shellRect.top) + h * 0.5;
    const idx = count * 4;
    rectBuf[idx] = cx;
    rectBuf[idx + 1] = cy;
    rectBuf[idx + 2] = w * 0.5;
    rectBuf[idx + 3] = h * 0.5;
    paramBuf[idx] = radius;
    paramBuf[idx + 1] = refractMul;
    paramBuf[idx + 2] = frostMul;
    paramBuf[idx + 3] = spring.hover[count] || 0;
    return count + 1;
  }

  function pushClippedRect(count, rect, shellRect, clipTop, clipBottom, radius, refractMul, frostMul) {
    const top = Math.max(rect.top, clipTop);
    const bottom = Math.min(rect.bottom, clipBottom);
    const h = bottom - top;
    if (h < 16) return count;
    return pushRect(count, { left: rect.left, right: rect.right, top, bottom, width: rect.width, height: h }, shellRect, radius, refractMul, frostMul);
  }

  function collectSurfaces(shell, dt) {
    const shellRect = shell.getBoundingClientRect();
    let count = 0;
    const split = shell.querySelector('[data-testid="sidebar-split"]');
    const sidebarPane = split ? split.firstElementChild : shell.querySelector('aside, .bg-sidebar');
    const sidebarPaneRect = sidebarPane ? sidebarPane.getBoundingClientRect() : null;
    const sidebarVisible = Boolean(sidebarPane && sidebarPaneRect && sidebarPaneRect.width > 24 && getComputedStyle(sidebarPane).visibility !== 'hidden');
    const sidebarEl = sidebarVisible ? ((sidebarPane.querySelector('.bg-sidebar')) || sidebarPane) : null;
    if (sidebarEl) {
      const r = sidebarEl.getBoundingClientRect();
      if (r.width > 24 && r.height > 60) {
        count = pushRect(count, r, shellRect, 22, 0.86, 0.88);
      }
    }
    const titleBar = shell.querySelector('[class*="@container/titlebar"]');
    const titleRect = titleBar ? titleBar.getBoundingClientRect() : null;
    const titleBottom = titleRect && titleRect.height > 0 ? titleRect.bottom : shellRect.top;
    const mainBody = shell.querySelector('[data-main-content-body="true"]');
    const mainRect = mainBody ? mainBody.getBoundingClientRect() : null;
    const clipTop = Math.max(titleBottom + 4, mainRect ? mainRect.top : shellRect.top);
    const clipBottom = mainRect ? mainRect.bottom : shellRect.bottom;

    const hasHole = document.body && document.body.getAttribute('data-has-browser-hole') === 'true';
    const sideBody = shell.querySelector('[data-side-panel-body="true"]');
    if (!hasHole && sideBody && sideBody.children.length > 0 && !sideBody.dataset.agyHasHole) {
      const cs = getComputedStyle(sideBody);
      if (cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0) {
        count = pushRect(count, sideBody.getBoundingClientRect(), shellRect, 22, 0.85, 0.90);
      }
    }
    const aiCards = shell.querySelectorAll('[data-testid="agent-response"]');
    let aiAdded = 0;
    for (let i = 0; i < aiCards.length && aiAdded < 4; i++) {
      const card = aiCards[i];
      if (card.dataset.agyEmpty === '1') continue;
      const r = card.getBoundingClientRect();
      if (r.height < 32) continue;
      const hasTxt = Boolean((card.textContent || '').trim());
      if (!hasTxt && !card.querySelector('img, svg, canvas, video, pre, table, button, iframe')) continue;
      if (r.bottom > clipTop && r.top < clipBottom) {
        count = pushClippedRect(count, r, shellRect, clipTop, clipBottom, 24, 1.05, 0.95);
        aiAdded++;
      }
    }
    const bubbles = shell.querySelectorAll('.agy-user-bubble-frame');
    let bubAdded = 0;
    for (let i = 0; i < bubbles.length && bubAdded < 4; i++) {
      const r = bubbles[i].getBoundingClientRect();
      if (r.bottom > clipTop && r.top < clipBottom && r.height > 18) {
        count = pushClippedRect(count, r, shellRect, clipTop, clipBottom, 22, 1.30, 0.20);
        bubAdded++;
      }
    }
    if (titleRect && titleRect.width > 60 && titleRect.height > 18) {
      count = pushRect(count, titleRect, shellRect, Math.min(14, Math.round(titleRect.height * 0.5)), 0.95, 0.55);
    }
    const composer = shell.querySelector('.surface-composer');
    if (composer) {
      count = pushRect(count, composer.getBoundingClientRect(), shellRect, 22, 1.45, 0.24);
    }
    const overviewPanel = shell.querySelector('.animate-overview-panel');
    if (overviewPanel) {
      const cs = getComputedStyle(overviewPanel);
      if (cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0) {
        const r = overviewPanel.getBoundingClientRect();
        if (r.width > 40 && r.height > 40) {
          count = pushRect(count, r, shellRect, 20, 1.05, 0.90);
        }
      }
    }
    const overlays = document.querySelectorAll('.agy-overlay.surface-glass');
    let ovAdded = 0;
    for (let i = 0; i < overlays.length && ovAdded < 3; i++) {
      const ov = overlays[i];
      if (ov.closest('.settings-modal-container')) continue;
      const cs = getComputedStyle(ov);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) <= 0) continue;
      const r = ov.getBoundingClientRect();
      if (r.width > 40 && r.height > 30) {
        count = pushRect(count, r, shellRect, 16, 1.15, 0.85);
        ovAdded++;
      }
    }

    let hoverMoving = false;
    for (let i = 0; i < count; i++) {
      const off = i * 4;
      const inside = spring.inside &&
        Math.abs(spring.x - rectBuf[off]) <= rectBuf[off + 2] &&
        Math.abs(spring.y - rectBuf[off + 1]) <= rectBuf[off + 3];
      const target = inside ? 1 : 0;
      const cur = spring.hover[i];
      const next = cur + (target - cur) * Math.min(1, dt * 12);
      if (Math.abs(next - target) > 0.004) {
        hoverMoving = true;
        spring.hover[i] = next;
      } else {
        spring.hover[i] = target;
      }
      paramBuf[off + 3] = spring.hover[i];
    }
    return { count, shellRect, hoverMoving };
  }

  function stepSpring(dt) {
    const k = 180;
    const d = 22;
    const ax = (spring.tx - spring.x) * k - spring.vx * d;
    const ay = (spring.ty - spring.y) * k - spring.vy * d;
    spring.vx += ax * dt;
    spring.vy += ay * dt;
    spring.x += spring.vx * dt;
    spring.y += spring.vy * dt;
    const speed = Math.abs(spring.vx) + Math.abs(spring.vy) + Math.abs(spring.tx - spring.x) + Math.abs(spring.ty - spring.y);
    return speed > 0.25;
  }

  function renderFrame(now) {
    rafId = 0;
    if (destroyed || document.hidden || !currentShell || !currentState) return;
    if (!initGl(currentShell)) {
      delete currentShell.dataset.agyLiquidGl;
      return;
    }

    const dt = lastFrameMs ? Math.min(0.05, Math.max(0.004, (now - lastFrameMs) / 1000)) : 0.016;
    lastFrameMs = now;

    const springMoving = stepSpring(dt);
    const { count, shellRect, hoverMoving } = collectSurfaces(currentShell, dt);
    const w = Math.max(1, Math.round(shellRect.width));
    const h = Math.max(1, Math.round(shellRect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const cw = Math.max(1, Math.round(w * dpr));
    const ch = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    syncBackgroundTexture(currentState);
    if (!texReady) return;

    currentShell.dataset.agyLiquidGl = '1';
    gl.viewport(0, 0, cw, ch);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (count === 0) return;

    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, bgTex);
    gl.uniform1i(uniforms.bg, 0);
    gl.uniform2f(uniforms.res, w, h);
    gl.uniform2f(uniforms.texSize, texW, texH);
    gl.uniform2f(uniforms.bgPos, currentState.bgPos[0], currentState.bgPos[1]);
    gl.uniform2f(uniforms.mouse, spring.x, spring.y);
    gl.uniform3f(uniforms.overlayRgb, currentState.overlayRgb[0], currentState.overlayRgb[1], currentState.overlayRgb[2]);
    gl.uniform1f(uniforms.overlayAlpha, currentState.overlayAlpha);
    gl.uniform4f(uniforms.tint, currentState.tint[0], currentState.tint[1], currentState.tint[2], currentState.tint[3]);
    gl.uniform1f(uniforms.refractScale, currentState.refractScale);
    gl.uniform1f(uniforms.blurPx, currentState.blurPx);
    gl.uniform1f(uniforms.dpr, dpr);
    gl.uniform1f(uniforms.isLight, currentState.isLight ? 1.0 : 0.0);
    gl.uniform1i(uniforms.rectCount, count);
    gl.uniform4fv(uniforms.rects, rectBuf);
    gl.uniform4fv(uniforms.params, paramBuf);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    dirty = false;

    const vid = currentState.isVideoMode ? document.getElementById('agy-live-bg-video') : null;
    const videoPlaying = Boolean(vid && !vid.paused && vid.readyState >= 2);
    if (videoPlaying || springMoving || hoverMoving || dirty) {
      scheduleFrame();
    }
  }

  function scheduleFrame() {
    if (destroyed || rafId || document.hidden) return;
    rafId = requestAnimationFrame(renderFrame);
  }

  function bindShellEvents(shell) {
    if (ac) {
      try { ac.abort(); } catch (e) {}
    }
    if (ro) {
      try { ro.disconnect(); } catch (e) {}
      ro = null;
    }
    if (bodyMo) {
      try { bodyMo.disconnect(); } catch (e) {}
      bodyMo = null;
    }
    ac = new AbortController();
    const sig = ac.signal;
    const pulseDirty = () => {
      dirty = true;
      scheduleFrame();
      setTimeout(() => { dirty = true; scheduleFrame(); }, 60);
    };
    document.addEventListener('pointermove', (e) => {
      const r = shell.getBoundingClientRect();
      spring.tx = e.clientX - r.left;
      spring.ty = e.clientY - r.top;
      spring.inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      scheduleFrame();
    }, { passive: true, signal: sig });
    document.addEventListener('pointerdown', pulseDirty, { passive: true, signal: sig });
    document.addEventListener('keydown', pulseDirty, { passive: true, signal: sig });
    shell.addEventListener('pointerleave', () => {
      spring.inside = false;
      scheduleFrame();
    }, { passive: true, signal: sig });
    shell.addEventListener('scroll', () => {
      dirty = true;
      scheduleFrame();
    }, { passive: true, capture: true, signal: sig });
    window.addEventListener('resize', () => {
      dirty = true;
      scheduleFrame();
    }, { passive: true, signal: sig });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        dirty = true;
        scheduleFrame();
      }
    }, { signal: sig });
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        dirty = true;
        scheduleFrame();
      });
      ro.observe(shell);
    }
    if (typeof MutationObserver !== 'undefined' && document.body) {
      bodyMo = new MutationObserver(() => {
        dirty = true;
        scheduleFrame();
      });
      bodyMo.observe(document.body, { childList: true });
    }
  }

  const ctrl = {
    sync(opts) {
      if (destroyed || !opts || !opts.shell) return;
      const shellChanged = currentShell !== opts.shell;
      currentShell = opts.shell;
      const rgbParts = String(opts.overlayRgb || '8, 12, 24').split(',').map((v) => Math.max(0, Math.min(255, parseFloat(v.trim()) || 0)) / 255);
      const isLight = Boolean(opts.isLight);
      const refractPct = Math.max(0, Math.min(100, Number.isFinite(Number(opts.liquidRefraction)) ? Number(opts.liquidRefraction) : 68));
      const blurVal = Math.max(0, Math.min(16, Number.isFinite(Number(opts.blurPx)) ? Number(opts.blurPx) : 6));
      currentState = {
        wpUrl: opts.wpUrl || '',
        wpVideoUrl: opts.wpVideoUrl || '',
        isVideoMode: Boolean(opts.isVideoMode),
        bgPos: parseBgPos(opts.bgPosition),
        overlayRgb: rgbParts.length >= 3 ? rgbParts : [0.03, 0.05, 0.09],
        overlayAlpha: Math.max(0, Math.min(0.92, Number(opts.overlayAlpha) || 0)),
        tint: isLight ? [0.96, 0.98, 1.0, 0.14] : [0.03, 0.05, 0.09, 0.24],
        refractScale: (refractPct / 100) * 34,
        blurPx: blurVal * 1.45,
        isLight
      };
      if (shellChanged) {
        bindShellEvents(currentShell);
        const r = currentShell.getBoundingClientRect();
        spring.x = spring.tx = r.width * 0.5;
        spring.y = spring.ty = r.height * 0.5;
      }
      if (!initGl(currentShell)) {
        delete currentShell.dataset.agyLiquidGl;
        return;
      }
      dirty = true;
      scheduleFrame();
    },
    notifyDirty() {
      if (destroyed || !currentShell || !currentState) return;
      dirty = true;
      scheduleFrame();
    },
    destroy() {
      destroyed = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (ac) {
        try { ac.abort(); } catch (e) {}
        ac = null;
      }
      if (ro) {
        try { ro.disconnect(); } catch (e) {}
        ro = null;
      }
      if (bodyMo) {
        try { bodyMo.disconnect(); } catch (e) {}
        bodyMo = null;
      }
      if (currentShell) {
        delete currentShell.dataset.agyLiquidGl;
      }
      if (gl) {
        try {
          if (bgTex) gl.deleteTexture(bgTex);
          if (vao) gl.deleteVertexArray(vao);
          if (program) gl.deleteProgram(program);
        } catch (e) {}
      }
      if (canvas) {
        canvas.remove();
        canvas = null;
      }
      gl = null;
      program = null;
      vao = null;
      bgTex = null;
      loadedImg = null;
      meshCanvas = null;
      if (window.__AGY_LIQUID_CTRL__ === ctrl) {
        window.__AGY_LIQUID_CTRL__ = null;
      }
    }
  };

  window.__AGY_LIQUID_CTRL__ = ctrl;
  return ctrl;
};
