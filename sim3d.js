import { SIM_AIRFRAMES } from "./airframe-meshes.js";

const DEG = Math.PI / 180;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

let cadLoadPromise = null;
let cadManifest = null;
let cadBuffer = null;
const cadThumbCache = new Map();

export function ensureCadAssets() {
  if (cadLoadPromise) return cadLoadPromise;
  cadLoadPromise = Promise.all([
    fetch("px4-cad-manifest.json").then((r) => r.json()),
    fetch("px4-cad-meshes.bin").then((r) => r.arrayBuffer()),
  ]).then(([manifest, buf]) => {
    cadManifest = manifest;
    cadBuffer = buf;
    return { manifest, buf };
  });
  return cadLoadPromise;
}

const G = (n, e, h) => [e, h, -n];

function mat4Identity() {
  return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}

function mat4Mul(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
    out[c * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function mat4Perspective(fovDeg, aspect, near, far) {
  const f = 1.0 / Math.tan((fovDeg * DEG) * 0.5);
  const nf = 1.0 / (near - far);
  return new Float32Array([
    f / Math.max(0.1, aspect), 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, (2 * far * near) * nf, 0,
  ]);
}

function vec3Sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function vec3Cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function vec3Dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function vec3Norm(a) {
  const L = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / L, a[1] / L, a[2] / L];
}

function mat4LookAt(eye, center, up = [0, 1, 0]) {
  const z = vec3Norm(vec3Sub(eye, center));
  let x = vec3Cross(up, z);
  if (Math.hypot(x[0], x[1], x[2]) < 1e-5) x = vec3Cross([0, 0, 1], z);
  x = vec3Norm(x);
  const y = vec3Cross(z, x);
  return new Float32Array([
    x[0], y[0], z[0], 0,
    x[1], y[1], z[1], 0,
    x[2], y[2], z[2], 0,
    -vec3Dot(x, eye), -vec3Dot(y, eye), -vec3Dot(z, eye), 1,
  ]);
}

function projectTo2D(vp, ptGl, w, h) {
  const x = ptGl[0], y = ptGl[1], z = ptGl[2];
  const cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
  if (cw <= 0.05) return null;
  const cx = (vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / cw;
  const cy = (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / cw;
  return [((cx + 1) * 0.5) * w, ((1 - cy) * 0.5) * h, cw];
}

function unprojectScreenToGroundNE(eyeNEH, tgtNEH, fovDeg, w, h, sx, sy, planeH = 0) {
  const eyeGl = G(eyeNEH[0], eyeNEH[1], eyeNEH[2]);
  const tgtGl = G(tgtNEH[0], tgtNEH[1], tgtNEH[2]);
  const fwd = vec3Norm(vec3Sub(tgtGl, eyeGl));
  let right = vec3Cross(fwd, [0, 1, 0]);
  if (Math.hypot(right[0], right[1], right[2]) < 1e-5) right = vec3Cross(fwd, [0, 0, -1]);
  right = vec3Norm(right);
  const up = vec3Cross(right, fwd);
  const tanHalf = Math.tan((fovDeg * DEG) * 0.5);
  const aspect = Math.max(0.2, w / Math.max(1, h));
  const ndcX = (sx / Math.max(1, w)) * 2 - 1;
  const ndcY = 1 - (sy / Math.max(1, h)) * 2;
  const dirGl = vec3Norm([
    fwd[0] + right[0] * ndcX * aspect * tanHalf + up[0] * ndcY * tanHalf,
    fwd[1] + right[1] * ndcX * aspect * tanHalf + up[1] * ndcY * tanHalf,
    fwd[2] + right[2] * ndcX * aspect * tanHalf + up[2] * ndcY * tanHalf,
  ]);
  if (Math.abs(dirGl[1]) < 1e-4) return null;
  const tHit = (planeH - eyeGl[1]) / dirGl[1];
  if (tHit <= 0.2 || tHit > 4000) return null;
  const hitE = eyeGl[0] + dirGl[0] * tHit;
  const hitZ = eyeGl[2] + dirGl[2] * tHit;
  return [-hitZ, hitE];
}

function bindFullscreenToggle(shellGetter, stateObj, zh, onAfterToggle) {
  const syncBtn = () => {
    const shell = shellGetter();
    if (!shell) return;
    const isNativeFs = document.fullscreenElement === shell;
    const active = Boolean(stateObj.isFullscreen || isNativeFs);
    shell.classList.toggle("ht-3d-fullscreen", active);
    const btn = shell.querySelector("[data-ht-fs-btn]");
    if (btn) {
      btn.classList.toggle("on", active);
      btn.textContent = active ? (zh ? "⤡ 退出全屏 (Esc)" : "⤡ Exit Fullscreen") : (zh ? "⤢ 全屏操作" : "⤢ Fullscreen");
    }
    if (onAfterToggle) onAfterToggle(active);
  };

  const toggle = () => {
    const shell = shellGetter();
    if (!shell) return;
    const next = !stateObj.isFullscreen && document.fullscreenElement !== shell;
    stateObj.isFullscreen = next;
    if (next) {
      if (shell.requestFullscreen) {
        shell.requestFullscreen().catch(() => {});
      }
    } else if (document.fullscreenElement === shell && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    syncBtn();
  };

  const onFsChange = () => {
    const shell = shellGetter();
    if (!shell) return;
    if (!document.fullscreenElement && stateObj.isFullscreen) {
      stateObj.isFullscreen = false;
    }
    syncBtn();
  };
  const onEsc = (e) => {
    if (e.key === "Escape" && stateObj.isFullscreen && !document.fullscreenElement) {
      e.stopPropagation();
      stateObj.isFullscreen = false;
      syncBtn();
    }
  };
  const onExitBtnClick = (e) => {
    const exitBtn = e.target.closest?.("[data-ht-fs-exit]");
    if (!exitBtn) return;
    const shell = shellGetter();
    if (shell && shell.contains(exitBtn)) {
      e.preventDefault();
      e.stopPropagation();
      if (stateObj.isFullscreen || document.fullscreenElement === shell) {
        toggle();
      }
    }
  };
  document.addEventListener("fullscreenchange", onFsChange);
  document.addEventListener("click", onExitBtnClick);
  window.addEventListener("keydown", onEsc);
  return {
    toggle,
    syncBtn,
    cleanup() {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("click", onExitBtnClick);
      window.removeEventListener("keydown", onEsc);
    },
  };
}

export function appendRibbonTrail3D(wb, pts, maxT, col, halfW = 0.28, opts = {}) {
  if (!pts || pts.length < 2) return;
  const hasTime = opts.hasTime !== false;
  const dashed = Boolean(opts.dashed);
  const alpha = opts.alpha ?? 0.92;
  const dropCurtain = opts.dropCurtain !== false;
  const dst = alpha < 0.96 ? wb.glass : wb.tris;
  const spineCol = [col[0] * 0.72, col[1] * 0.72, col[2] * 0.72];
  const vertFin = halfW * 0.68;

  let accumDist = 0;
  let nextDropAt = 3.5;
  let nextArrowAt = 7.0;

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i], p1 = pts[i + 1];
    const t0 = hasTime ? p0[0] : i;
    const t1 = hasTime ? p1[0] : i + 1;
    if (maxT != null && t0 > maxT) break;

    const n0 = hasTime ? p0[1] : p0[0];
    const e0 = hasTime ? p0[2] : p0[1];
    const h0 = Math.max(0.08, (hasTime ? p0[3] : p0[2]) ?? 2.2);
    let n1 = hasTime ? p1[1] : p1[0];
    let e1 = hasTime ? p1[2] : p1[1];
    let h1 = Math.max(0.08, (hasTime ? p1[3] : p1[2]) ?? 2.2);

    if (maxT != null && t1 > maxT && t1 > t0) {
      const u = clamp((maxT - t0) / (t1 - t0), 0, 1);
      n1 = n0 + (n1 - n0) * u;
      e1 = e0 + (e1 - e0) * u;
      h1 = h0 + (h1 - h0) * u;
    }

    const dn = n1 - n0, de = e1 - e0, dh = h1 - h0;
    const seg2d = Math.hypot(dn, de);
    const seg3d = Math.hypot(seg2d, dh);
    if (seg3d < 0.02) continue;

    const prevDist = accumDist;
    accumDist += seg3d;

    if (dashed && (Math.floor(accumDist / 2.2) & 1) === 1) {
      wb.line(G(n0, e0, h0), G(n1, e1, h1), col, alpha * 0.65);
      continue;
    }

    const rn = seg2d > 0.01 ? (-de / seg2d) * halfW : 0;
    const re = seg2d > 0.01 ? (dn / seg2d) * halfW : halfW;

    wb.quad(
      G(n0 - rn, e0 - re, h0),
      G(n0 + rn, e0 + re, h0),
      G(n1 + rn, e1 + re, h1),
      G(n1 - rn, e1 - re, h1),
      col,
      alpha,
      dst
    );
    wb.quad(
      G(n0, e0, Math.max(0.04, h0 - vertFin)),
      G(n0, e0, h0 + vertFin * 0.5),
      G(n1, e1, h1 + vertFin * 0.5),
      G(n1, e1, Math.max(0.04, h1 - vertFin)),
      spineCol,
      alpha * 0.86,
      dst
    );
    wb.line(G(n0, e0, h0 + 0.02), G(n1, e1, h1 + 0.02), spineCol, 0.98);

    if (dropCurtain && accumDist >= nextDropAt) {
      nextDropAt = accumDist + 5.5;
      wb.line(G(n1, e1, 0.04), G(n1, e1, h1), col, 0.34);
    }
    if (seg2d > 0.08 && accumDist >= nextArrowAt && prevDist < nextArrowAt) {
      nextArrowAt = accumDist + 11.0;
      const fn = dn / seg2d, fe = de / seg2d;
      const aw = halfW * 2.1, al = halfW * 2.5;
      wb.tri(
        G(n1 + fn * al * 0.4, e1 + fe * al * 0.4, h1 + 0.04),
        G(n1 - fn * al - (rn / halfW) * aw, e1 - fe * al - (re / halfW) * aw, h1 + 0.04),
        G(n1 - fn * al + (rn / halfW) * aw, e1 - fe * al + (re / halfW) * aw, h1 + 0.04),
        spineCol,
        Math.min(1, alpha + 0.08),
        dst
      );
    }
  }
}

function appendOrientedPrism(wb, atFn, f0, f1, r0, r1, u0, u1, col, alpha = 1) {
  const dst = alpha < 0.98 ? wb.glass : wb.tris;
  const top = [Math.min(1, col[0] * 1.12), Math.min(1, col[1] * 1.12), Math.min(1, col[2] * 1.12)];
  const sideA = [col[0] * 0.90, col[1] * 0.91, col[2] * 0.93];
  const sideB = [col[0] * 0.75, col[1] * 0.77, col[2] * 0.81];
  wb.quad(atFn(f0, r0, u1), atFn(f0, r1, u1), atFn(f1, r1, u1), atFn(f1, r0, u1), top, alpha, dst);
  wb.quad(atFn(f1, r0, u0), atFn(f1, r1, u0), atFn(f1, r1, u1), atFn(f1, r0, u1), sideA, alpha, dst);
  wb.quad(atFn(f0, r0, u0), atFn(f0, r1, u0), atFn(f0, r1, u1), atFn(f0, r0, u1), sideB, alpha, dst);
  wb.quad(atFn(f0, r1, u0), atFn(f1, r1, u0), atFn(f1, r1, u1), atFn(f0, r1, u1), sideA, alpha, dst);
  wb.quad(atFn(f0, r0, u0), atFn(f1, r0, u0), atFn(f1, r0, u1), atFn(f0, r0, u1), sideB, alpha, dst);
}

export function appendMaritimeBarge3D(wb, north, east, headingDeg = 0, padRadius = 2.6, simT = 0, deckHeight = null) {
  const hRad = headingDeg * DEG;
  const rollRad = deckHeight == null ? Math.sin(simT * 1.15) * 2.2 * DEG : 0;
  const fn = Math.cos(hRad), fe = Math.sin(hRad);
  const rn = -fe, re = fn;
  const cr = Math.cos(rollRad), sr = Math.sin(rollRad);
  const at = (f, r, u) => {
    const rRot = r * cr - u * sr;
    const uRot = r * sr + u * cr;
    return G(north + fn * f + rn * rRot, east + fe * f + re * rRot, uRot + (deckHeight == null ? 0 : deckHeight - 0.07));
  };

  const L = Math.max(9.2, padRadius * 3.2);
  const W = Math.max(5.4, padRadius * 1.95);
  const hullBot = -0.64;
  const deckH = 0.03;

  wb.quad(at(-L * 0.95, -W * 0.72, 0.01), at(-L * 0.95, W * 0.72, 0.01), at(-L * 0.45, W * 0.46, 0.01), at(-L * 0.45, -W * 0.46, 0.01), [0.58, 0.78, 0.90], 0.34, wb.glass);
  wb.line(at(-L * 0.48, -W * 0.38, 0.02), at(-L * 1.08, -W * 0.82, 0.02), [0.35, 0.62, 0.78], 0.65);
  wb.line(at(-L * 0.48, W * 0.38, 0.02), at(-L * 1.08, W * 0.82, 0.02), [0.35, 0.62, 0.78], 0.65);

  appendOrientedPrism(wb, at, -L * 0.48, L * 0.40, -W * 0.48, W * 0.48, hullBot, deckH, [0.22, 0.29, 0.38], 1);
  const bowTipU = deckH + 0.04;
  wb.tri(at(L * 0.40, -W * 0.48, deckH), at(L * 0.40, W * 0.48, deckH), at(L * 0.64, 0, bowTipU), [0.27, 0.35, 0.45], 1);
  wb.quad(at(L * 0.40, -W * 0.48, hullBot), at(L * 0.40, -W * 0.48, deckH), at(L * 0.64, 0, bowTipU), at(L * 0.56, 0, hullBot + 0.08), [0.19, 0.25, 0.34], 1);
  wb.quad(at(L * 0.40, W * 0.48, hullBot), at(L * 0.56, 0, hullBot + 0.08), at(L * 0.64, 0, bowTipU), at(L * 0.40, W * 0.48, deckH), [0.23, 0.30, 0.40], 1);

  appendOrientedPrism(wb, at, -L * 0.40, L * 0.30, -W * 0.43, W * 0.43, deckH, deckH + 0.03, [0.35, 0.40, 0.46], 1);
  const hOff = -L * 0.04;
  const hS = Math.min(1.35, W * 0.24);
  wb.quad(at(hOff - hS, -hS * 0.78, deckH + 0.04), at(hOff - hS, -hS * 0.48, deckH + 0.04), at(hOff + hS, -hS * 0.48, deckH + 0.04), at(hOff + hS, -hS * 0.78, deckH + 0.04), [0.95, 0.82, 0.24], 1);
  wb.quad(at(hOff - hS, hS * 0.48, deckH + 0.04), at(hOff - hS, hS * 0.78, deckH + 0.04), at(hOff + hS, hS * 0.78, deckH + 0.04), at(hOff + hS, hS * 0.48, deckH + 0.04), [0.95, 0.82, 0.24], 1);
  wb.quad(at(hOff - hS * 0.16, -hS * 0.48, deckH + 0.04), at(hOff - hS * 0.16, hS * 0.48, deckH + 0.04), at(hOff + hS * 0.16, hS * 0.48, deckH + 0.04), at(hOff + hS * 0.16, -hS * 0.48, deckH + 0.04), [0.95, 0.82, 0.24], 1);
  wb.ring(north, east, deckH + 0.05 + (deckHeight == null ? 0 : deckHeight - 0.07), Math.min(padRadius, W * 0.41), [0.15, 0.72, 0.48], 0.95, 32);

  const bridgeF0 = Math.max(L * 0.32, padRadius + 0.35);
  const bridgeF1 = Math.max(bridgeF0 + 1.1, L * 0.46);
  appendOrientedPrism(wb, at, bridgeF0, bridgeF1, -W * 0.40, -W * 0.06, deckH + 0.03, deckH + 1.45, [0.90, 0.93, 0.96], 1);
  appendOrientedPrism(wb, at, bridgeF0 + 0.2, bridgeF1 + 0.05, -W * 0.37, -W * 0.09, deckH + 0.95, deckH + 1.28, [0.20, 0.32, 0.44], 1);
  wb.line(at((bridgeF0 + bridgeF1) * 0.5, -W * 0.23, deckH + 1.45), at((bridgeF0 + bridgeF1) * 0.5, -W * 0.23, deckH + 2.25), [0.30, 0.36, 0.44], 0.9);
}

export function appendConvoyTruck3D(wb, north, east, headingDeg = 0, padRadius = 2.4) {
  const hRad = headingDeg * DEG;
  const fn = Math.cos(hRad), fe = Math.sin(hRad);
  const rn = -fe, re = fn;
  const at = (f, r, u) => G(north + fn * f + rn * r, east + fe * f + re * r, u);

  const L = Math.max(7.6, padRadius * 2.8);
  const W = Math.max(3.6, padRadius * 1.48);
  const wheelBot = -0.58;
  const bedH = 0.03;

  for (const fx of [-L * 0.34, -L * 0.06, L * 0.36]) {
    appendOrientedPrism(wb, at, fx - 0.42, fx + 0.42, -W * 0.48, -W * 0.34, wheelBot, -0.04, [0.16, 0.18, 0.22], 1);
    appendOrientedPrism(wb, at, fx - 0.42, fx + 0.42, W * 0.34, W * 0.48, wheelBot, -0.04, [0.16, 0.18, 0.22], 1);
  }
  appendOrientedPrism(wb, at, -L * 0.48, L * 0.24, -W * 0.45, W * 0.45, -0.36, bedH, [0.28, 0.33, 0.40], 1);
  const hOff = -L * 0.10, hS = Math.min(1.1, W * 0.26);
  wb.quad(at(hOff - hS, -hS * 0.76, bedH + 0.02), at(hOff - hS, -hS * 0.46, bedH + 0.02), at(hOff + hS, -hS * 0.46, bedH + 0.02), at(hOff + hS, -hS * 0.76, bedH + 0.02), [0.96, 0.82, 0.22], 1);
  wb.quad(at(hOff - hS, hS * 0.46, bedH + 0.02), at(hOff - hS, hS * 0.76, bedH + 0.02), at(hOff + hS, hS * 0.76, bedH + 0.02), at(hOff + hS, hS * 0.46, bedH + 0.02), [0.96, 0.82, 0.22], 1);
  wb.quad(at(hOff - hS * 0.16, -hS * 0.46, bedH + 0.02), at(hOff - hS * 0.16, hS * 0.46, bedH + 0.02), at(hOff + hS * 0.16, hS * 0.46, bedH + 0.02), at(hOff + hS * 0.16, -hS * 0.46, bedH + 0.02), [0.96, 0.82, 0.22], 1);
  wb.ring(north, east, bedH + 0.03, Math.min(padRadius, W * 0.44), [0.15, 0.72, 0.48], 0.95, 28);

  const cabF0 = Math.max(L * 0.26, padRadius + 0.28);
  const cabF1 = Math.max(cabF0 + 1.5, L * 0.52);
  appendOrientedPrism(wb, at, cabF0, cabF1, -W * 0.42, W * 0.42, -0.36, 1.32, [0.84, 0.52, 0.14], 1);
  appendOrientedPrism(wb, at, cabF1 - 0.65, cabF1 + 0.03, -W * 0.37, W * 0.37, 0.55, 1.12, [0.18, 0.26, 0.36], 1);
}

export function classifyTaskSemanticScene(sceneSlugOrTaskId = "", suiteId = "", hasMovingGoal = false) {
  const s = `${sceneSlugOrTaskId} ${suiteId}`.toLowerCase();
  const isForest = /canopy|forest|glade|tree|orchard/.test(s);
  const isConvoy = hasMovingGoal && /convoy|truck|vehicle|rover/.test(s);
  const isMaritime = (hasMovingGoal && !isConvoy) || /barge|deck|pontoon|carrier|ship|island/.test(s) || suiteId.toUpperCase() === "S3";
  return { isForest, isConvoy, isMaritime };
}

export function appendForestObstacle3D(wb, b, cutaway = true) {
  const n0 = b.north[0], n1 = b.north[1], e0 = b.east[0], e1 = b.east[1];
  const lenN = n1 - n0, lenE = e1 - e0;
  const low = Math.max(0, b.bottom || 0), top = b.top || 10;
  const atWorld = (n, e, h) => G(n, e, h);

  if (low >= 2.5) {
    const a = cutaway ? 0.22 : 0.76;
    appendOrientedPrism(wb, atWorld, n0, n1, e0, e1, low, top, [0.24, 0.52, 0.33], a);
    for (const [p0, p1] of [
      [G(n0, e0, low), G(n0, e1, low)], [G(n0, e1, low), G(n1, e1, low)], [G(n1, e1, low), G(n1, e0, low)], [G(n1, e0, low), G(n0, e0, low)],
      [G(n0, e0, top), G(n0, e1, top)], [G(n0, e1, top), G(n1, e1, top)], [G(n1, e1, top), G(n1, e0, top)], [G(n1, e0, top), G(n0, e0, top)],
    ]) wb.line(p0, p1, [0.18, 0.42, 0.26], 0.55);
    return true;
  }
  if (lenN <= 5.8 && lenE <= 5.8 && low < 0.6 && top >= 6.5) {
    const crownBase = Math.min(top * 0.42, 7.8);
    appendOrientedPrism(wb, atWorld, n0, n1, e0, e1, low, crownBase, [0.35, 0.44, 0.32], 1);
    appendOrientedPrism(wb, atWorld, n0, n1, e0, e1, crownBase, top, [0.23, 0.50, 0.31], cutaway ? 0.86 : 1);
    for (const [p0, p1] of [
      [G(n0, e0, low + 0.03), G(n0, e1, low + 0.03)],
      [G(n0, e1, low + 0.03), G(n1, e1, low + 0.03)],
      [G(n1, e1, low + 0.03), G(n1, e0, low + 0.03)],
      [G(n1, e0, low + 0.03), G(n0, e0, low + 0.03)],
      [G(n0, e0, top), G(n0, e1, top)],
      [G(n0, e1, top), G(n1, e1, top)],
      [G(n1, e1, top), G(n1, e0, top)],
      [G(n1, e0, top), G(n0, e0, top)],
      [G(n0, e0, low), G(n0, e0, top)],
      [G(n0, e1, low), G(n0, e1, top)],
      [G(n1, e1, low), G(n1, e1, top)],
      [G(n1, e0, low), G(n1, e0, top)],
    ]) wb.line(p0, p1, [0.16, 0.34, 0.22], 0.72);
    return true;
  }
  return false;
}

const HUMAN_FLIGHTS_STORAGE_KEY = "ht_yw_human_flights_v1";
const humanFlightsMemory = new Map();
function loadSavedHumanFlight(taskId) {
  if (humanFlightsMemory.has(taskId)) return humanFlightsMemory.get(taskId);
  try {
    const raw = sessionStorage.getItem(HUMAN_FLIGHTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed[taskId]) {
        humanFlightsMemory.set(taskId, parsed[taskId]);
        return parsed[taskId];
      }
    }
  } catch (_) {}
  return null;
}
function saveHumanFlightRecord(taskId, rec) {
  if (!taskId || !rec || !rec.trail || rec.trail.length < 3) return;
  humanFlightsMemory.set(taskId, rec);
  try {
    const raw = sessionStorage.getItem(HUMAN_FLIGHTS_STORAGE_KEY);
    const all = raw ? JSON.parse(raw) : {};
    all[taskId] = rec;
    sessionStorage.setItem(HUMAN_FLIGHTS_STORAGE_KEY, JSON.stringify(all));
  } catch (_) {}
}

function mat4FluPose(pos = [0, 0, 0], rpyRad = [0, 0, 0], scale = 1.0) {
  const [r, p, y] = rpyRad;
  const cr = Math.cos(r), sr = Math.sin(r);
  const cp = Math.cos(p), sp = Math.sin(p);
  const cy = Math.cos(y), sy = Math.sin(y);
  const s = scale;
  return new Float32Array([
    (cy * cp) * s, (sy * cp) * s, (-sp) * s, 0,
    (cy * sp * sr - sy * cr) * s, (sy * sp * sr + cy * cr) * s, (cp * sr) * s, 0,
    (cy * sp * cr + sy * sr) * s, (sy * sp * cr - cy * sr) * s, (cp * cr) * s, 0,
    pos[0], pos[1], pos[2], 1,
  ]);
}

const FLU_TO_GL_BASIS = new Float32Array([
  0, 0, -1, 0,
  -1, 0, 0, 0,
  0, 1, 0, 0,
  0, 0, 0, 1,
]);

function mat4AircraftWorld(north, east, height, headingDeg, pitchDeg, rollDeg, worldScale = 1.0) {
  const transGl = new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    east, height, -north, 1,
  ]);
  const bodyRot = mat4FluPose([0, 0, 0], [rollDeg * DEG, -pitchDeg * DEG, -headingDeg * DEG], worldScale);
  return mat4Mul(transGl, mat4Mul(FLU_TO_GL_BASIS, bodyRot));
}

export function computeGimbalWorldBasisNEH(headingDeg, pitchDeg, rollDeg, gimbalYawDeg = 0, gimbalPitchDeg = 0, offsetFlu = [0.15, 0, -0.06]) {
  const bodyRot = mat4FluPose([0, 0, 0], [rollDeg * DEG, -pitchDeg * DEG, -headingDeg * DEG], 1.0);
  const gYawM = mat4FluPose([0, 0, 0], [0, 0, -gimbalYawDeg * DEG], 1.0);
  const gPitM = mat4FluPose([0, 0, 0], [0, -gimbalPitchDeg * DEG, 0], 1.0);
  const camM = mat4Mul(bodyRot, mat4Mul(gYawM, gPitM));

  const ox = offsetFlu[0] || 0, oy = offsetFlu[1] || 0, oz = offsetFlu[2] || 0;
  const offNwuX = bodyRot[0] * ox + bodyRot[4] * oy + bodyRot[8] * oz;
  const offNwuY = bodyRot[1] * ox + bodyRot[5] * oy + bodyRot[9] * oz;
  const offNwuZ = bodyRot[2] * ox + bodyRot[6] * oy + bodyRot[10] * oz;

  return {
    offsetNEH: [offNwuX, -offNwuY, offNwuZ],
    ahead: vec3Norm([camM[0], -camM[1], camM[2]]),
    right: vec3Norm([-camM[4], camM[5], -camM[6]]),
    up: vec3Norm([camM[8], -camM[9], camM[10]]),
  };
}

export const PHYSICAL_AIRFRAME_SPAN_M = {
  micro_quad: 0.20,
  racing_quad: 0.32,
  quadrotor: 0.72,
  slung_quad: 0.72,
  hexarotor: 0.92,
  octorotor: 1.70,
  fixed_wing: 1.49,
  standard_vtol: 2.10,
  tiltrotor: 2.10,
  tailsitter: 1.84,
  omnicopter: 0.60,
};

export function computeTruePhysicalCadScale(afId) {
  const targetSpan = PHYSICAL_AIRFRAME_SPAN_M[afId] || 0.72;
  if (!cadManifest || !cadManifest.airframes) return 1.0;
  const spec = cadManifest.airframes[afId] || cadManifest.airframes.quadrotor;
  if (!spec || !cadManifest.parts || !cadManifest.parts[spec.body]) return 1.0;
  const bp = cadManifest.parts[spec.body];
  let minX = bp.min[0], maxX = bp.max[0];
  let minY = bp.min[1], maxY = bp.max[1];
  for (const r of spec.rotors || []) {
    const rp = cadManifest.parts[r.part];
    if (!rp || !Array.isArray(r.pos)) continue;
    const rs = Number(r.scale || 1.0);
    minX = Math.min(minX, r.pos[0] + rp.min[0] * rs);
    maxX = Math.max(maxX, r.pos[0] + rp.max[0] * rs);
    minY = Math.min(minY, r.pos[1] + rp.min[1] * rs);
    maxY = Math.max(maxY, r.pos[1] + rp.max[1] * rs);
  }
  const natSpan = Math.max(0.12, maxX - minX, maxY - minY);
  return targetSpan / natSpan;
}

export function getCadManifest() {
  return cadManifest;
}

export function createCadWebGLContext(canvas, {worldMaterial = "", aircraftMaterial = ""} = {}) {
  const gl = canvas.getContext("webgl", { antialias: true, alpha: false, preserveDrawingBuffer: true });
  if (!gl) return null;

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      if (worldMaterial || aircraftMaterial) throw new Error(gl.getShaderInfoLog(sh));
      console.error(gl.getShaderInfoLog(sh));
    }
    return sh;
  };

  const makeProg = (vs, fs) => {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    return p;
  };

  const cadProg = makeProg(
    `attribute vec3 aPos;
     attribute vec3 aNrm;
     attribute vec4 aCol;
     uniform mat4 uVP;
     uniform mat4 uModel;
     varying vec3 vNrm;
     varying vec3 vWorldPos;
     varying vec4 vCol;
     void main() {
       vec4 wp = uModel * vec4(aPos, 1.0);
       vWorldPos = wp.xyz;
       vNrm = normalize(mat3(uModel) * aNrm);
       vCol = aCol;
       gl_Position = uVP * wp;
     }`,
    `precision mediump float;
     varying vec3 vNrm;
     varying vec3 vWorldPos;
     varying vec4 vCol;
     uniform vec3 uEye;
     uniform vec3 uTint;
     uniform float uTintMix;
     uniform float uFogDist;
     uniform vec3 uFogCol;
     void main() {
       vec3 N = normalize(vNrm);
       vec3 L1 = normalize(vec3(0.42, 0.84, 0.34));
       vec3 L2 = normalize(vec3(-0.55, 0.45, -0.68));
       float sun = max(dot(N, L1), 0.0);
       float fill = max(dot(N, L2), 0.0) * 0.28;
       vec3 hemi = mix(vec3(0.62, 0.65, 0.70), vec3(0.98, 0.99, 1.0), N.y * 0.5 + 0.5);
       vec3 base = mix(vCol.rgb, uTint, uTintMix);
       vec3 V = normalize(uEye - vWorldPos);
       vec3 H = normalize(L1 + V);
       float spec = pow(max(dot(N, H), 0.0), 28.0) * 0.24;
       vec3 lit = base * (hemi * 0.62 + sun * 0.56 + fill) + vec3(spec);
       ${aircraftMaterial}
       if (uFogDist > 1.0) {
         float d = length(uEye - vWorldPos);
         float f = clamp((d - uFogDist * 0.62) / (uFogDist * 0.38), 0.0, 1.0);
         lit = mix(lit, uFogCol, f);
       }
       gl_FragColor = vec4(lit, vCol.a);
     }`
  );

  const worldProg = makeProg(
    `attribute vec3 aPos;
     attribute vec4 aCol;
     uniform mat4 uVP;
     varying vec4 vCol;
     varying vec3 vPos;
     void main() {
       vCol = aCol;
       vPos = aPos;
       gl_Position = uVP * vec4(aPos, 1.0);
     }`,
    `precision highp float;
     varying vec4 vCol;
     varying vec3 vPos;
     uniform vec3 uEye;
     uniform float uFogDist;
     uniform vec3 uFogCol;
     void main() {
       vec3 col = vCol.rgb;
       ${worldMaterial}
       float a = vCol.a;
       if (uFogDist > 1.0) {
         float d = length(uEye - vPos);
         if (d > uFogDist * 1.05) discard;
         float f = clamp((d - uFogDist * 0.58) / (uFogDist * 0.42), 0.0, 1.0);
         col = mix(col, uFogCol, f);
       }
       gl_FragColor = vec4(col, a);
     }`
  );

  let cadVbo = null;
  const dynVbo = gl.createBuffer();
  const staticVbos = new Map();

  const cadLoc = {
    aPos: gl.getAttribLocation(cadProg, "aPos"),
    aNrm: gl.getAttribLocation(cadProg, "aNrm"),
    aCol: gl.getAttribLocation(cadProg, "aCol"),
    uVP: gl.getUniformLocation(cadProg, "uVP"),
    uModel: gl.getUniformLocation(cadProg, "uModel"),
    uEye: gl.getUniformLocation(cadProg, "uEye"),
    uTint: gl.getUniformLocation(cadProg, "uTint"),
    uTintMix: gl.getUniformLocation(cadProg, "uTintMix"),
    uFogDist: gl.getUniformLocation(cadProg, "uFogDist"),
    uFogCol: gl.getUniformLocation(cadProg, "uFogCol"),
  };

  const wLoc = {
    aPos: gl.getAttribLocation(worldProg, "aPos"),
    aCol: gl.getAttribLocation(worldProg, "aCol"),
    uVP: gl.getUniformLocation(worldProg, "uVP"),
    uEye: gl.getUniformLocation(worldProg, "uEye"),
    uFogDist: gl.getUniformLocation(worldProg, "uFogDist"),
    uFogCol: gl.getUniformLocation(worldProg, "uFogCol"),
  };

  function uploadCadIfReady() {
    if (cadVbo || !cadBuffer) return Boolean(cadVbo);
    cadVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, cadVbo);
    gl.bufferData(gl.ARRAY_BUFFER, cadBuffer, gl.STATIC_DRAW);
    return true;
  }

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const cw = Math.max(2, Math.round((rect.width || canvas.width || 600) * dpr));
    const ch = Math.max(2, Math.round((rect.height || canvas.height || 360) * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    gl.viewport(0, 0, cw, ch);
    return [rect.width || cw / dpr, rect.height || ch / dpr, dpr];
  }

  function beginFrame(skyRgb = [0.85, 0.91, 0.97]) {
    const dims = resize();
    gl.clearColor(skyRgb[0], skyRgb[1], skyRgb[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    return dims;
  }

  function drawWorldArrays(vp, eyeGl, arr, isLines, cacheKey = null, alphaBlend = false, fogDist = 0, fogCol = [0.85, 0.91, 0.97]) {
    if (!arr || !arr.length) return;
    gl.useProgram(worldProg);
    gl.uniformMatrix4fv(wLoc.uVP, false, vp);
    gl.uniform3fv(wLoc.uEye, eyeGl);
    gl.uniform1f(wLoc.uFogDist, fogDist);
    gl.uniform3fv(wLoc.uFogCol, fogCol);

    if (alphaBlend) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
    } else {
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }

    let count = 0;
    if (cacheKey) {
      let entry = staticVbos.get(cacheKey);
      if (!entry) {
        const b = gl.createBuffer();
        const f32 = arr instanceof Float32Array ? arr : new Float32Array(arr);
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, f32, gl.STATIC_DRAW);
        entry = { buf: b, count: f32.length / 7 };
        staticVbos.set(cacheKey, entry);
      } else {
        gl.bindBuffer(gl.ARRAY_BUFFER, entry.buf);
      }
      count = entry.count;
    } else {
      const f32 = arr instanceof Float32Array ? arr : new Float32Array(arr);
      gl.bindBuffer(gl.ARRAY_BUFFER, dynVbo);
      gl.bufferData(gl.ARRAY_BUFFER, f32, gl.DYNAMIC_DRAW);
      count = f32.length / 7;
    }

    gl.disableVertexAttribArray(cadLoc.aNrm);
    gl.enableVertexAttribArray(wLoc.aPos);
    gl.vertexAttribPointer(wLoc.aPos, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(wLoc.aCol);
    gl.vertexAttribPointer(wLoc.aCol, 4, gl.FLOAT, false, 28, 12);
    gl.drawArrays(isLines ? gl.LINES : gl.TRIANGLES, 0, count);

    if (alphaBlend) {
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }
  }

  function drawCadPart(partName, modelMat, vp, eyeGl, opts = {}) {
    if (!uploadCadIfReady() || !cadManifest) return;
    const part = cadManifest.parts[partName];
    if (!part) return;
    gl.useProgram(cadProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, cadVbo);
    gl.uniformMatrix4fv(cadLoc.uVP, false, vp);
    gl.uniformMatrix4fv(cadLoc.uModel, false, modelMat);
    gl.uniform3fv(cadLoc.uEye, eyeGl);
    gl.uniform3fv(cadLoc.uTint, opts.tint || [0.14, 0.45, 0.56]);
    gl.uniform1f(cadLoc.uTintMix, opts.tintMix || 0.0);
    gl.uniform1f(cadLoc.uFogDist, opts.fogDist || 0.0);
    gl.uniform3fv(cadLoc.uFogCol, opts.fogCol || [0.85, 0.91, 0.97]);

    const stride = cadManifest.strideBytes || 20;
    const base = part.byteOffset;
    gl.enableVertexAttribArray(cadLoc.aPos);
    gl.vertexAttribPointer(cadLoc.aPos, 3, gl.FLOAT, false, stride, base);
    gl.enableVertexAttribArray(cadLoc.aNrm);
    gl.vertexAttribPointer(cadLoc.aNrm, 3, gl.BYTE, true, stride, base + 12);
    gl.enableVertexAttribArray(cadLoc.aCol);
    gl.vertexAttribPointer(cadLoc.aCol, 4, gl.UNSIGNED_BYTE, true, stride, base + 16);
    gl.drawArrays(gl.TRIANGLES, 0, part.vertexCount);
  }

  function drawCadAircraft(afId, pose, vp, eyeGl, opts = {}) {
    if (!uploadCadIfReady() || !cadManifest) return;
    const spec = cadManifest.airframes[afId] || cadManifest.airframes.quadrotor;
    const scale = pose.scale || 1.0;

    let effPitch = pose.pitch || 0;
    if (spec.tailsitterNativeUp && pose.cruiseMode) {
      effPitch -= 86;
    }
    const baseWorld = mat4AircraftWorld(
      pose.north || 0,
      pose.east || 0,
      pose.height || 0,
      pose.heading || 0,
      effPitch,
      pose.roll || 0,
      scale
    );

    const drawSub = (partName, localFluMat) => {
      const m = localFluMat ? mat4Mul(baseWorld, localFluMat) : baseWorld;
      drawCadPart(partName, m, vp, eyeGl, opts);
    };

    drawSub(spec.body, null);

    for (const ex of spec.extraStatic || []) {
      drawSub(ex.part, mat4FluPose(ex.pos, ex.rpy || [0, 0, 0], ex.scale || 1));
    }

    const tiltRad = ((pose.tiltDeg || 0) * DEG);
    for (const tp of spec.tiltPods || []) {

      drawSub(tp.part, mat4FluPose(tp.pos, [0, tiltRad, 0], 1.0));
    }

    const samples = opts.rotorSamples || 1;
    if (samples > 1) {
      gl.enable(gl.BLEND);
      gl.blendColor(0,0,0,.55/samples);
      gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);
      gl.depthMask(false);
    }
    for (let sample=0;sample<samples;sample++) {
      const phase = (pose.rotorPhase || 0) + Math.PI*sample/samples;
      for (let i = 0; i < (spec.rotors || []).length; i++) {
        const r = spec.rotors[i];
        const spinAng = phase * (r.spin || 1) + i * 0.7;
        if (r.tilts) {
          const pivotM = mat4FluPose(r.pos, [0, tiltRad, 0], 1.0);
          const spinM = mat4FluPose(r.rotorOffset || [0, 0, 0.04], [0, 0, spinAng], r.scale || 1.0);
          drawSub(r.part, mat4Mul(pivotM, spinM));
        } else if (r.pusher) {
          const mountM = mat4FluPose(r.pos, r.rpy || [0, 1.5708, 0], r.scale || 1.0);
          const spinM = mat4FluPose([0, 0, 0], [0, 0, spinAng], 1.0);
          drawSub(r.part, mat4Mul(mountM, spinM));
        } else {
          const mountM = mat4FluPose(r.pos, r.rpy || [0, 0, 0], r.scale || 1.0);
          const spinM = mat4FluPose([0, 0, 0], [0, 0, spinAng], 1.0);
          drawSub(r.part, mat4Mul(mountM, spinM));
        }
      }
    }
    if (samples > 1) {
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }

    const ailRad = clamp((pose.aileronDeg ?? (pose.roll || 0) * 0.7), -28, 28) * DEG;
    const elevRad = clamp((pose.elevatorDeg ?? -(pose.pitch || 0) * 0.7), -28, 28) * DEG;
    const rudRad = clamp((pose.rudderDeg ?? 0), -28, 28) * DEG;
    for (const sf of spec.surfaces || []) {
      const pMeta = cadManifest.parts[sf.part];
      if (!pMeta || !pMeta.pivot) continue;
      let rpy = [0, 0, 0];
      if (sf.kind === "aileron_l") rpy = [0, ailRad, 0];
      else if (sf.kind === "aileron_r") rpy = [0, -ailRad, 0];
      else if (sf.kind === "elevator") rpy = [0, elevRad, 0];
      else if (sf.kind === "rudder") rpy = [0, 0, rudRad];
      drawSub(sf.part, mat4FluPose(pMeta.pivot, rpy, 1.0));
    }

    if (spec.gimbal) {
      const g = spec.gimbal;
      drawSub(g.mount, mat4FluPose(g.mountOffset, [0, 0, 0], 1.0));
      const gyRad = -(pose.gimbalYaw || 0) * DEG;
      const gpRad = -(pose.gimbalPitch || 0) * DEG;
      const yawM = mat4FluPose(g.yawPivot, [0, 0, gyRad], 1.0);
      drawSub(g.yawArm, yawM);
      const camRel = [g.camPivot[0] - g.yawPivot[0], g.camPivot[1] - g.yawPivot[1], g.camPivot[2] - g.yawPivot[2]];
      const camM = mat4Mul(yawM, mat4FluPose(camRel, [0, gpRad, 0], 1.0));
      drawSub(g.camera, camM);
    }

    if (spec.payload && opts.drawPayload !== false) {
      if (pose.payloadNEH) {
        drawCadPart(spec.payload.part, mat4AircraftWorld(...pose.payloadNEH, 0, 0, 0, scale), vp, eyeGl, opts);
        return;
      }
      const cLen = spec.payload.cableLen * (opts.compactCable ? 0.55 : 1.0);
      const sw = pose.swingRad || 0;
      const podPos = [-Math.sin(sw) * cLen, 0, -Math.cos(sw) * cLen];
      drawSub(spec.payload.part, mat4FluPose(podPos, [0, sw, 0], 1.0));
    }
  }

  return { gl, beginFrame, drawWorldArrays, drawCadAircraft, uploadCadIfReady };
}

export { G, mat4Mul, mat4LookAt, mat4Perspective, makeWorldBuilder };

function makeWorldBuilder() {
  const tris = [];
  const lines = [];
  const glass = [];
  const pushV = (arr, p, c, a = 1) => arr.push(p[0], p[1], p[2], c[0], c[1], c[2], a);

  return {
    tris,
    lines,
    glass,
    tri(a, b, c, col, alpha = 1, dst = tris) {
      pushV(dst, a, col, alpha);
      pushV(dst, b, col, alpha);
      pushV(dst, c, col, alpha);
    },
    quad(a, b, c, d, col, alpha = 1, dst = tris) {
      this.tri(a, b, c, col, alpha, dst);
      this.tri(a, c, d, col, alpha, dst);
    },
    line(a, b, col, alpha = 1) {
      pushV(lines, a, col, alpha);
      pushV(lines, b, col, alpha);
    },
    ring(n, e, h, r, col, alpha = 1, steps = 36) {
      for (let i = 0; i < steps; i++) {
        const a0 = (i / steps) * Math.PI * 2;
        const a1 = ((i + 1) / steps) * Math.PI * 2;
        this.line(
          G(n + Math.cos(a0) * r, e + Math.sin(a0) * r, h),
          G(n + Math.cos(a1) * r, e + Math.sin(a1) * r, h),
          col,
          alpha
        );
      }
    },
    disk(n, e, h, r, col, alpha = 1, steps = 28, dst = tris) {
      const c = G(n, e, h);
      for (let i = 0; i < steps; i++) {
        const a0 = (i / steps) * Math.PI * 2;
        const a1 = ((i + 1) / steps) * Math.PI * 2;
        this.tri(
          c,
          G(n + Math.cos(a0) * r, e + Math.sin(a0) * r, h),
          G(n + Math.cos(a1) * r, e + Math.sin(a1) * r, h),
          col,
          alpha,
          dst
        );
      }
    },
    boxNEH(n0, n1, e0, e1, z0, z1, col, alpha = 1, edgeCol = [0.22, 0.26, 0.32], edgeAlpha = 0.55) {
      const dst = alpha < 0.99 ? glass : tris;
      const top = [Math.min(1, col[0] * 1.12), Math.min(1, col[1] * 1.12), Math.min(1, col[2] * 1.12)];
      const northC = [col[0] * 0.96, col[1] * 0.96, col[2] * 0.96];
      const southC = [col[0] * 0.76, col[1] * 0.77, col[2] * 0.80];
      const eastC = [col[0] * 1.02, col[1] * 1.02, col[2] * 1.02];
      const westC = [col[0] * 0.84, col[1] * 0.85, col[2] * 0.88];

      this.quad(G(n0, e0, z1), G(n0, e1, z1), G(n1, e1, z1), G(n1, e0, z1), top, alpha, dst);
      this.quad(G(n1, e0, z0), G(n1, e1, z0), G(n1, e1, z1), G(n1, e0, z1), northC, alpha, dst);
      this.quad(G(n0, e0, z0), G(n0, e1, z0), G(n0, e1, z1), G(n0, e0, z1), southC, alpha, dst);
      this.quad(G(n0, e1, z0), G(n1, e1, z0), G(n1, e1, z1), G(n0, e1, z1), eastC, alpha, dst);
      this.quad(G(n0, e0, z0), G(n1, e0, z0), G(n1, e0, z1), G(n0, e0, z1), westC, alpha, dst);

      if (edgeAlpha > 0) {
        const c00 = G(n0, e0, z1), c01 = G(n0, e1, z1), c11 = G(n1, e1, z1), c10 = G(n1, e0, z1);
        const b00 = G(n0, e0, z0), b01 = G(n0, e1, z0), b11 = G(n1, e1, z0), b10 = G(n1, e0, z0);
        this.line(c00, c01, edgeCol, edgeAlpha);
        this.line(c01, c11, edgeCol, edgeAlpha);
        this.line(c11, c10, edgeCol, edgeAlpha);
        this.line(c10, c00, edgeCol, edgeAlpha);
        this.line(b00, c00, edgeCol, edgeAlpha * 0.65);
        this.line(b01, c01, edgeCol, edgeAlpha * 0.65);
        this.line(b11, c11, edgeCol, edgeAlpha * 0.65);
        this.line(b10, c10, edgeCol, edgeAlpha * 0.65);
      }
    },
  };
}

function drawCompassRose2D(ctx, cx, cy, camYawDeg, zh = true) {
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.strokeStyle = "rgba(36,37,46,0.22)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.translate(cx, cy);

  ctx.rotate(-camYawDeg * DEG);

  ctx.font = "700 9.5px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const dirs = [
    [0, zh ? "北N" : "N", "#c93b2b"],
    [90, "E", "#186a82"],
    [180, "S", "#5b6170"],
    [270, "W", "#5b6170"],
  ];
  for (const [deg, lbl, col] of dirs) {
    const r = deg * DEG;
    const tx = Math.sin(r) * 16;
    const ty = -Math.cos(r) * 16;
    ctx.fillStyle = col;
    ctx.fillText(lbl, tx, ty);
  }

  ctx.fillStyle = "#c93b2b";
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.lineTo(3.6, 1);
  ctx.lineTo(0, -1.5);
  ctx.lineTo(-3.6, 1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function mat4TransformPt(m, p) {
  return [
    m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
    m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
    m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
  ];
}

function collectAircraftWorldCornersGl(afId, pose = {}, opts = {}) {
  if (!cadManifest) return [];
  const spec = cadManifest.airframes[afId] || cadManifest.airframes.quadrotor;
  if (!spec) return [];
  const scale = pose.scale || 1.0;
  let effPitch = pose.pitch || 0;
  if (spec.tailsitterNativeUp && pose.cruiseMode) effPitch -= 86;
  const baseWorld = mat4AircraftWorld(
    pose.north || 0,
    pose.east || 0,
    pose.height || 0,
    pose.heading || 0,
    effPitch,
    pose.roll || 0,
    scale
  );
  const pts = [];
  const addPart = (partName, localFluMat) => {
    const pm = cadManifest.parts[partName];
    if (!pm || !pm.min || !pm.max) return;
    const m = localFluMat ? mat4Mul(baseWorld, localFluMat) : baseWorld;
    for (const x of [pm.min[0], pm.max[0]]) {
      for (const y of [pm.min[1], pm.max[1]]) {
        for (const z of [pm.min[2], pm.max[2]]) {
          pts.push(mat4TransformPt(m, [x, y, z]));
        }
      }
    }
  };

  addPart(spec.body, null);
  for (const ex of spec.extraStatic || []) {
    addPart(ex.part, mat4FluPose(ex.pos, ex.rpy || [0, 0, 0], ex.scale || 1));
  }
  const tiltRad = (pose.tiltDeg || 0) * DEG;
  for (const tp of spec.tiltPods || []) {
    addPart(tp.part, mat4FluPose(tp.pos, [0, tiltRad, 0], 1.0));
  }
  for (const r of spec.rotors || []) {

    for (const spinAng of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
      if (r.tilts) {
        const pivotM = mat4FluPose(r.pos, [0, tiltRad, 0], 1.0);
        const spinM = mat4FluPose(r.rotorOffset || [0, 0, 0.04], [0, 0, spinAng], r.scale || 1.0);
        addPart(r.part, mat4Mul(pivotM, spinM));
      } else if (r.pusher) {
        const mountM = mat4FluPose(r.pos, r.rpy || [0, 1.5708, 0], r.scale || 1.0);
        const spinM = mat4FluPose([0, 0, 0], [0, 0, spinAng], 1.0);
        addPart(r.part, mat4Mul(mountM, spinM));
      } else {
        const mountM = mat4FluPose(r.pos, r.rpy || [0, 0, 0], r.scale || 1.0);
        const spinM = mat4FluPose([0, 0, 0], [0, 0, spinAng], 1.0);
        addPart(r.part, mat4Mul(mountM, spinM));
      }
    }
  }
  if (spec.gimbal) {
    const g = spec.gimbal;
    addPart(g.mount, mat4FluPose(g.mountOffset, [0, 0, 0], 1.0));
    const gyRad = -(pose.gimbalYaw || 0) * DEG;
    const gpRad = -(pose.gimbalPitch || 0) * DEG;
    const yawM = mat4FluPose(g.yawPivot, [0, 0, gyRad], 1.0);
    addPart(g.yawArm, yawM);
    const camRel = [g.camPivot[0] - g.yawPivot[0], g.camPivot[1] - g.yawPivot[1], g.camPivot[2] - g.yawPivot[2]];
    addPart(g.camera, mat4Mul(yawM, mat4FluPose(camRel, [0, gpRad, 0], 1.0)));
  }
  if (spec.payload && opts.drawPayload !== false) {
    const cLen = spec.payload.cableLen * (opts.compactCable ? 0.55 : 1.0);
    const sw = pose.swingRad || 0;
    const podPos = [-Math.sin(sw) * cLen, 0, -Math.cos(sw) * cLen];
    addPart(spec.payload.part, mat4FluPose(podPos, [0, sw, 0], 1.0));
  }
  return pts;
}

let thumbOffscreenCanvas = null;
let thumbCtx = null;

function renderCadThumbnailDataUrl(afId) {
  if (cadThumbCache.has(afId)) return cadThumbCache.get(afId);
  if (!cadManifest || !cadBuffer) return null;
  const W = 600, H = 314;
  if (!thumbOffscreenCanvas) {
    thumbOffscreenCanvas = document.createElement("canvas");
    thumbOffscreenCanvas.width = W;
    thumbOffscreenCanvas.height = H;
    thumbCtx = createCadWebGLContext(thumbOffscreenCanvas);
  }
  if (!thumbCtx) return null;
  const gl = thumbCtx.gl;
  gl.viewport(0, 0, W, H);
  gl.clearColor(0.929, 0.949, 0.969, 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);

  const spec = cadManifest.airframes[afId] || cadManifest.airframes.quadrotor;
  const basePose = {
    north: 0,
    east: 0,
    height: 0,
    heading: 0,
    pitch: afId === "fixed_wing" ? 4 : -3,
    roll: -4,
    tiltDeg: afId === "tiltrotor" ? 42 : 0,
    rotorPhase: 0.65,
    gimbalYaw: 14,
    gimbalPitch: -12,
    swingRad: afId === "slung_quad" ? 0.18 : 0,
  };
  const compactOpts = { compactCable: true };

  const pts0 = collectAircraftWorldCornersGl(afId, basePose, compactOpts);
  let minY0 = 0;
  for (const p of pts0) if (p[1] < minY0) minY0 = p[1];
  const zLift = Math.max(0.16, -minY0 + (afId === "slung_quad" ? 0.12 : 0.14));
  const pose = { ...basePose, height: zLift };
  const pts = collectAircraftWorldCornersGl(afId, pose, compactOpts);

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const p of pts) {
    if (p[0] < minX) minX = p[0];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
    if (p[2] < minZ) minZ = p[2];
    if (p[2] > maxZ) maxZ = p[2];
  }
  if (!Number.isFinite(minX)) {
    minX = -0.3; maxX = 0.3; minY = 0.05; maxY = 0.35; minZ = -0.3; maxZ = 0.3;
  }

  const tgtGl = [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5];
  const fullSpan = Math.max(0.2, maxX - minX, maxY - minY, maxZ - minZ);

  const fovDeg = 34;
  const aspect = W / H;
  const f = 1.0 / Math.tan((fovDeg * DEG) * 0.5);
  const camYaw = 138 * DEG;
  const camPitch = 27 * DEG;

  const dirToEyeGl = vec3Norm(G(
    -Math.cos(camPitch) * Math.cos(camYaw),
    -Math.cos(camPitch) * Math.sin(camYaw),
    Math.sin(camPitch)
  ));
  const camFwd = [-dirToEyeGl[0], -dirToEyeGl[1], -dirToEyeGl[2]];
  const camRight = vec3Norm(vec3Cross(camFwd, [0, 1, 0]));
  const camUp = vec3Cross(camRight, camFwd);

  const safeNdcX = 0.72;
  const safeNdcY = 0.64;
  let dist = Math.max(0.38, fullSpan * 1.35);
  for (const p of pts) {
    const rel = vec3Sub(p, tgtGl);
    const dx = Math.abs(vec3Dot(rel, camRight));
    const dy = Math.abs(vec3Dot(rel, camUp));
    const dz = vec3Dot(rel, camFwd);
    const reqX = (dx * (f / aspect)) / safeNdcX - dz;
    const reqY = (dy * f) / safeNdcY - dz;
    if (reqX > dist) dist = reqX;
    if (reqY > dist) dist = reqY;
  }
  dist *= 1.06;

  const wb = makeWorldBuilder();
  const ext = Math.max(6, dist * 5.5);
  const step = fullSpan > 1.3 ? 0.5 : (fullSpan < 0.35 ? 0.15 : 0.25);
  wb.quad(G(-ext, -ext, -0.002), G(-ext, ext, -0.002), G(ext, ext, -0.002), G(ext, -ext, -0.002), [0.945, 0.957, 0.972], 1);
  for (let g = -ext; g <= ext + 0.001; g += step) {
    wb.line(G(-ext, g, 0), G(ext, g, 0), [0.80, 0.84, 0.89], 0.65);
    wb.line(G(g, -ext, 0), G(g, ext, 0), [0.80, 0.84, 0.89], 0.65);
  }
  wb.disk(0, 0, 0.002, Math.max(0.08, Math.max(maxX - minX, maxZ - minZ) * 0.38), [0.70, 0.76, 0.83], 0.42, 28, wb.glass);
  if (afId === "slung_quad" && spec.payload) {
    const cLen = spec.payload.cableLen * 0.55;
    const sw = pose.swingRad || 0;
    wb.line(G(0, 0, zLift - 0.04), G(-Math.sin(sw) * cLen, 0, zLift - Math.cos(sw) * cLen), [0.20, 0.24, 0.30], 0.92);
  }

  const eyeGl = [
    tgtGl[0] + dirToEyeGl[0] * dist,
    tgtGl[1] + dirToEyeGl[1] * dist,
    tgtGl[2] + dirToEyeGl[2] * dist,
  ];
  const vp = mat4Mul(mat4Perspective(fovDeg, aspect, Math.max(0.02, dist * 0.04), dist * 16 + 40), mat4LookAt(eyeGl, tgtGl));

  thumbCtx.drawWorldArrays(vp, eyeGl, wb.tris, false);
  thumbCtx.drawWorldArrays(vp, eyeGl, wb.lines, true);
  thumbCtx.drawWorldArrays(vp, eyeGl, wb.glass, false, null, true);
  thumbCtx.drawCadAircraft(afId, pose, vp, eyeGl, compactOpts);

  const url = thumbOffscreenCanvas.toDataURL("image/png");
  cadThumbCache.set(afId, url);
  return url;
}

export function hydrateCadThumbnails(scope = document) {
  ensureCadAssets().then(() => {
    scope.querySelectorAll("[data-cad-thumb]").forEach((box) => {
      const afId = box.getAttribute("data-cad-thumb");
      const url = renderCadThumbnailDataUrl(afId);
      if (url) {
        box.innerHTML = `<img src="${url}" alt="${afId} 3D simulator model" style="width:100%;height:100%;object-fit:contain;display:block"/>`;
      }
    });
  }).catch(() => {});
}

export function renderStaticAirframe3DSvg(afId) {
  const cached = cadThumbCache.get(afId);
  if (cached) {
    return `<div class="af-cad-holder" data-cad-thumb="${afId}" style="width:100%;height:100%"><img src="${cached}" alt="${afId}" style="width:100%;height:100%;object-fit:contain;display:block"/></div>`;
  }
  setTimeout(() => hydrateCadThumbnails(document), 0);
  return `<div class="af-cad-holder" data-cad-thumb="${afId}" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#edf2f7"><span class="mono muted" style="font-size:11px">Loading 3D CAD (${afId})…</span></div>`;
}

export function mountAirframeHangar3D(rootEl, initialAfId = "quadrotor", lang = "zh", opts = {}) {
  const zh = lang !== "en";
  let curAfId = initialAfId || "quadrotor";
  const afList = opts.airframesList || Object.keys(SIM_AIRFRAMES);

  const st = {
    north: 0,
    east: 0,
    height: 1.7,
    vn: 0,
    ve: 0,
    vh: 0,
    heading: 0,
    pitch: 0,
    roll: 0,
    gimbalYaw: 0,
    gimbalPitch: -20,
    throttle: 0.60,
    tiltDeg: curAfId === "tiltrotor" ? 35 : 0,
    cruiseMode: false,
    posePitch: 0,
    poseRoll: 0,
    swingRad: 0,
    swingVel: 0,
    rotorPhase: 0,
    autoSpin: false,
    autoOrbit: false,
    rthState: null,
    orbitPhase: 0,
    showFpv: true,
    isFullscreen: false,
    collisionUntilMs: 0,
    collisionLabel: "",
    camYaw: 18,
    camPitch: 21,
    camDist: 3.1,
    followCam: true,
    panTarget: [0, 0, 1.2],
    keys: new Set(),
  };

  const fsCtrl = bindFullscreenToggle(
    () => rootEl.querySelector(".hangar-3d-shell"),
    st,
    zh
  );

  function computeRecommendedCamDist(afId) {
    const pts = collectAircraftWorldCornersGl(afId, { height: 0, tiltDeg: afId === "tiltrotor" ? 35 : 0 }, { compactCable: false });
    if (pts.length) {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (const p of pts) {
        if (p[0] < x0) x0 = p[0];
        if (p[0] > x1) x1 = p[0];
        if (p[1] < y0) y0 = p[1];
        if (p[1] > y1) y1 = p[1];
        if (p[2] < z0) z0 = p[2];
        if (p[2] > z1) z1 = p[2];
      }
      const sp = Math.max(x1 - x0, y1 - y0, z1 - z0);
      return clamp(sp * 2.85, 2.35, 6.2);
    }
    const fallbackSpan = (afId === "standard_vtol" || afId === "tiltrotor") ? 1.85 : (afId === "fixed_wing" || afId === "octorotor" || afId === "tailsitter" || afId === "slung_quad") ? 1.25 : 0.72;
    return clamp(fallbackSpan * 2.85, 2.35, 6.2);
  }

  function applyAirframeDefaults(afId) {
    curAfId = afId;
    st.north = 0;
    st.east = 0;
    st.height = afId === "fixed_wing" ? 2.15 : (afId === "slung_quad" ? 1.88 : 1.38);
    st.vn = 0; st.ve = 0; st.vh = 0;
    st.heading = 0;
    st.pitch = 0;
    st.roll = 0;
    st.posePitch = 0;
    st.poseRoll = 0;
    st.gimbalYaw = 0;
    st.gimbalPitch = -20;
    st.tiltDeg = afId === "tiltrotor" ? 35 : 0;
    st.cruiseMode = false;
    st.autoOrbit = false;
    st.autoSpin = false;
    st.rthState = null;
    st.swingRad = afId === "slung_quad" ? 0.16 : 0;
    st.swingVel = 0;

    st.camDist = computeRecommendedCamDist(afId) * 1.28;
    st.camYaw = 18;
    st.camPitch = 21;
    st.followCam = true;
  }
  applyAirframeDefaults(curAfId);

  function buildAgentObservableCardsHtml(afId) {
    const spec = SIM_AIRFRAMES[afId] || SIM_AIRFRAMES.quadrotor;
    const isVtol = Boolean(spec.vtol_type) || afId === "standard_vtol" || afId === "tiltrotor" || afId === "tailsitter";
    const isFw = spec.category === "fixed_wing";
    const isOmni = afId === "omnicopter";
    const isSlung = afId === "slung_quad";

    const morphFields = isSlung
      ? "payload[n,e,h] · swing_deg · cable_tension_n · power_w"
      : isOmni
      ? "pose_6dof (roll_deg / pitch_deg ≤45° 零漂移定姿) · power_w"
      : isVtol
      ? "mode (multicopter/transition/fixed_wing) · tilt_deg · airspeed_m_s · stalled · power_w"
      : isFw
      ? "airspeed_m_s · aoa_deg · sideslip_deg · stalled (8.7m/s) · surfaces"
      : "clearance_down_m · clearance_up_m · power_w · energy_wh";

    const morphDesc = zh
      ? (isSlung
          ? "实时上报机腹 1.5m 柔性吊索末端三维位置、单摆摆角与绳索张力。"
          : isOmni
          ? "上报八桨三维可逆推力解耦下的独立俯仰/横滚定姿角与实时功耗。"
          : isVtol
          ? "上报跨模态飞行阶段、倾转短舱角度、空速、失速告警与悬停/巡航功耗。"
          : isFw
          ? "上报空速计读数、迎角、侧滑角、失速边界状态及三轴舵面响应。"
          : "上报机身上下方垂直净空测距、实时电功率消耗与累计耗能。")
      : (isSlung
          ? "Reports 3D slung cargo position, pendulum swing angle, and cable tension."
          : isOmni
          ? "Reports decoupled 6-DoF body tilt pose independent of horizontal translation."
          : isVtol
          ? "Reports VTOL flight mode, nacelle tilt angle, airspeed, stall warning, and power."
          : isFw
          ? "Reports airspeed, AoA, sideslip, stall state, and 3-axis control surfaces."
          : "Reports vertical up/down clearances, instantaneous power draw, and energy used.");

    const actionList = isSlung || (!isVtol && !isFw && !isOmni)
      ? "takeoff, land, hover, return, goto, path, velocity, stick, attitude, ctbr, motor, chunk"
      : isOmni
      ? "takeoff, land, hover, goto, path, velocity, pose (6-DoF), attitude, ctbr, motor"
      : isVtol
      ? "takeoff, land, hover, transition, loiter, goto, path, velocity, attitude, ctbr"
      : "takeoff, land, loiter, surfaces, goto, path, heading, velocity, attitude";

    const cards = [
      {
        title: zh ? "01 · 机体自描述与任务规则" : "01 · Self-Describing Spec & Rules",
        cmd: "ht-role flight",
        desc: zh ? "开局即可读取本机真实质量、桨数、推重比、物理步长、时钟模式与合法动作集。" : "Exposes mass, rotor count, TWR, physics/control Hz, clock mode, and valid actions.",
        fields: `airframe="${afId}" · mass_kg · rotors · clock · rules · actions[${actionList}]`,
      },
      {
        title: zh ? "02 · 6-DoF 位姿、速度与惯导" : "02 · 6-DoF Pose, Velocity & IMU",
        cmd: "ht-role aircraft",
        desc: zh ? "随时读取三维坐标、离地高度、三轴线速度、欧拉角、机体系角速度、比力与剩余电量。" : "Live NED coordinates, AGL height, 3D velocity, Euler attitude, body rates, IMU force & battery.",
        fields: "north, east, height, agl_m · velocity_[n,e,u] · heading/roll/pitch_deg · angular_velocity_body · specific_force_body · battery_percent",
      },
      {
        title: zh ? "03 · 构型专属动力学与载荷传感" : "03 · Morphology & Actuator State",
        cmd: "vehicle.*",
        desc: morphDesc,
        fields: morphFields,
      },
      {
        title: zh ? "04 · 机载激光雷达与邻机空情" : "04 · Onboard LiDAR & Air Contacts",
        cmd: "obstacles / tracks",
        desc: zh ? "12 扇区 360° 局部障碍物距离与高度包络（量程 60m），以及传感器覆盖内的邻机方位距离。" : "360° sector obstacle ranges & heights (60m range) plus sensed nearby aircraft contacts.",
        fields: "obstacles[{bearing_deg, distance, rises_to}] · contacts[{contact, bearing_deg, distance}]",
      },
      {
        title: zh ? "05 · 可转向云台 RGB 与米制深度" : "05 · Steerable Gimbal RGB & Depth",
        cmd: "ht-role camera",
        desc: zh ? "操控二轴云台俯仰/偏航（对应画布青色地面投影视锥），获取彩色图像与逐像素米制深度矩阵。" : "Steer 2-axis gimbal (cyan ground FOV footprint) to capture RGB JPEG and float32 metric depth (.npy).",
        fields: "camera_yaw_deg (±90°) · camera_pitch_deg (-90°..+20°) · RGB 640×360 .jpg · float32 depth .npy · intrinsic_cv",
      },
      {
        title: zh ? "06 · 飞控固件参数与模式特权边界" : "06 · Autopilot Params & Mode Gate",
        cmd: "ht-role params",
        desc: zh ? "PX4 栈开放 26 项白名单飞控参数读写；标准/实时盲测隐藏全局地图，仅全景明卷额外公开障碍真值。" : "26 tunable PX4 parameters on SITL; global obstacle/wind truth disclosed ONLY in Privileged mode.",
        fields: "MPC_XY_VEL_MAX · MC_ROLLRATE_P (PX4) · [Privileged Only]: global obstacles[] & gates[] & wind[]",
      },
    ];

    return cards.map((c) => `
      <div class="agent-obs-card">
        <div class="agent-obs-card-top">
          <b>${c.title}</b>
          <span class="agent-obs-cmd">${c.cmd}</span>
        </div>
        <p>${c.desc}</p>
        <div class="agent-obs-fields">${c.fields}</div>
      </div>
    `).join("");
  }

  function renderLabShell() {
    const spec = SIM_AIRFRAMES[curAfId] || SIM_AIRFRAMES.quadrotor;
    const hasTilt = curAfId === "tiltrotor";
    const isTailsitter = spec.vtol_type === "tailsitter";
    const isQuadPlane = curAfId === "standard_vtol";
    const isFixedWing = spec.category === "fixed_wing";
    const isOmni = curAfId === "omnicopter";
    const hasPayload = curAfId === "slung_quad";
    const cadSpec = cadManifest?.airframes?.[curAfId];
    const minGroundZ = cadSpec?.groundZ || 0.22;
    const isAirborneOrAway = st.height > minGroundZ + 0.15 || Math.hypot(st.north, st.east) > 0.25;

    const switcherHtml = opts.showSwitcher
      ? `<div class="lab-af-switcher">
          ${afList.map((item) => {
            const id = typeof item === "string" ? item : item.id;
            const lbl = typeof item === "string" ? item : (zh ? (item.short_zh || item.name_zh) : (item.short_en || item.name_en));
            return `<button type="button" class="chip ${id === curAfId ? "on" : ""}" data-lab-pick-af="${id}">${lbl}</button>`;
          }).join("")}
        </div>`
      : "";

    rootEl.innerHTML = `
      <div class="hangar-3d-shell clean-lab-shell ${st.isFullscreen ? "ht-3d-fullscreen" : ""}">
        ${switcherHtml}
        <div class="hangar-3d-bar">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <span class="code-mark">${curAfId}</span>
            <button type="button" class="rv-icon-pill ${st.autoSpin ? "on" : ""}" id="lab-btn-spin">↻ ${zh ? "机身原地 360° 转圈" : "360° Yaw Spin"}</button>
            <button type="button" class="rv-icon-pill ${st.autoOrbit ? "on" : ""}" id="lab-btn-orbit">◯ ${zh ? "环场自主盘旋试飞" : "Orbit Test Flight"}</button>
            <button type="button" class="rv-icon-pill ${st.rthState ? "on" : ""}" id="lab-btn-hop">⇪ ${isAirborneOrAway ? (zh ? "返航回 (0,0) 停机坪" : "RTH to (0,0) Pad") : (zh ? "平滑起飞悬停" : "Smooth Takeoff")}</button>
            ${isTailsitter || isQuadPlane ? `<button type="button" class="rv-icon-pill ${st.cruiseMode ? "on" : ""}" id="lab-btn-vtol">⇄ ${st.cruiseMode ? (zh ? "当前: 固定翼平飞模态" : "Wing Cruise Mode") : (zh ? "切换: 悬停 ↔ 固定翼巡航" : "Transition Hover ↔ Cruise")}</button>` : ""}
            ${hasPayload ? `<button type="button" class="rv-icon-pill" id="lab-btn-gust">⚓ ${zh ? "激振测试吊挂单摆" : "Test Payload Swing"}</button>` : ""}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="rv-icon-pill" id="lab-cam-45" title="${zh ? "切回顺着无人机操作方向的斜上追尾视角" : "Operator elevated chase camera"}">🎥 ${zh ? "斜上操作视角" : "Operator View"}</button>
            <button type="button" class="rv-icon-pill ${st.showFpv ? "on" : ""}" id="lab-tog-fpv">${zh ? "机载云台相机 (FPV)" : "Onboard Gimbal Cam"}</button>
            <button type="button" class="rv-icon-pill" id="lab-reset">${zh ? "归零复位" : "Reset Lab"}</button>
            <button type="button" class="rv-icon-pill fs-pill ${st.isFullscreen ? "on" : ""}" id="lab-btn-fs" data-ht-fs-btn="1">${st.isFullscreen ? (zh ? "⤡ 退出全屏 (Esc)" : "⤡ Exit Fullscreen") : (zh ? "⤢ 全屏操作" : "⤢ Fullscreen")}</button>
          </div>
        </div>

        <div class="hangar-3d-stage" tabindex="0" id="lab-stage" style="position:relative;height:${opts.heightPx || 400}px">
          <button type="button" class="ht-fs-float-exit" data-ht-fs-exit="1">${zh ? "← 退出全屏 (Esc)" : "← Exit Fullscreen (Esc)"}</button>
          <canvas id="lab-gl" style="position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab"></canvas>
          <canvas id="lab-hud" style="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none"></canvas>
          <div class="hangar-fpv-pip" id="lab-pip" style="${st.showFpv ? "" : "display:none;"}width:214px">
            <div class="pip-cap mono" style="display:flex;justify-content:space-between">
              <span>${zh ? "机载云台视场 (FPV)" : "GIMBAL FOV"}</span>
              <span id="lab-pip-ang">YAW 0° · PIT -20°</span>
            </div>
            <div style="position:relative;width:214px;height:126px">
              <canvas id="lab-fpv-gl" style="position:absolute;inset:0;width:100%;height:100%;display:block"></canvas>
              <canvas id="lab-fpv-hud" style="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none"></canvas>
            </div>
          </div>
          <div class="hangar-hud-hint mono" id="lab-hint">
            ${zh
              ? "斜上 45° 操作视角 · W/A/S/D 飞行 · Q/E 机身转圈 · 空格/Shift 升降 · I/J/K/L 转云台（地面青色框为云台传感器视场投影）"
              : "45° Operator View · W/A/S/D fly · Q/E turn · Space/Shift climb · I/J/K/L gimbal (cyan ground polygon = sensor FOV footprint)"}
          </div>
        </div>

        <div class="hangar-controls" style="grid-template-columns:repeat(auto-fit,minmax(175px,1fr))">
          <label>
            <span>${zh ? "机身航向 Heading (0°=北N)" : "Aircraft Heading"} <b class="mono" id="lbl-hdg">${Math.round(st.heading)}°</b></span>
            <input type="range" min="-180" max="180" value="${Math.round(st.heading)}" id="sl-hdg">
          </label>
          <label>
            <span>${zh ? "飞行高度 Altitude" : "Flight Altitude"} <b class="mono" id="lbl-alt">${st.height.toFixed(1)}m</b></span>
            <input type="range" min="0" max="120" value="${Math.round(st.height * 10)}" id="sl-alt">
          </label>
          <label>
            <span>${zh ? "云台偏航 Gimbal Yaw" : "Gimbal Yaw"} <b class="mono" id="lbl-gy">${Math.round(st.gimbalYaw)}°</b></span>
            <input type="range" min="-90" max="90" value="${Math.round(st.gimbalYaw)}" id="sl-gy">
          </label>
          <label>
            <span>${zh ? "云台俯仰 Gimbal Pitch" : "Gimbal Pitch"} <b class="mono" id="lbl-gp">${Math.round(st.gimbalPitch)}°</b></span>
            <input type="range" min="-75" max="30" value="${Math.round(st.gimbalPitch)}" id="sl-gp">
          </label>
          ${hasTilt ? `<label>
            <span>${zh ? "前短舱倾转角 (0°悬停→90°巡航)" : "Nacelle Tilt"} <b class="mono" id="lbl-tilt">${Math.round(st.tiltDeg)}°</b></span>
            <input type="range" min="0" max="90" value="${Math.round(st.tiltDeg)}" id="sl-tilt">
          </label>` : ""}
          ${isOmni ? `<label>
            <span>${zh ? "全向 6-DoF 定姿俯仰角" : "6-DoF Pose Pitch"} <b class="mono" id="lbl-omni">${Math.round(st.posePitch)}°</b></span>
            <input type="range" min="-45" max="45" value="${Math.round(st.posePitch)}" id="sl-omni">
          </label>` : ""}
          ${isFixedWing ? `<label>
            <span>${zh ? "副翼/升降舵偏转演示" : "Control Surfaces"} <b class="mono" id="lbl-surf">0°</b></span>
            <input type="range" min="-28" max="28" value="0" id="sl-surf">
          </label>` : ""}
        </div>

        <div class="agent-obs-panel">
          <div class="agent-obs-head">
            <h4>
              <span class="hutian-seal">AGENT OBSERVABLE API</span>
              <span>${zh ? "智能体操作该无人机时“能”看到的全部信息（机载可观测能力边界）" : "Complete Information Observable by an Agent Operating This Aircraft"}</span>
            </h4>
            <span class="mono muted" style="font-size:11px">${zh ? "智能体单次任务未必全量调用，但沙盒向其完整开放以下 6 大实时观测通道" : "All 6 onboard telemetry & sensor channels available to the coding agent"}</span>
          </div>
          <div class="agent-obs-grid">
            ${buildAgentObservableCardsHtml(curAfId)}
          </div>
          <details class="agent-obs-live" ${opts.showSwitcher ? "open" : ""}>
            <summary>
              <span>▶ ${zh ? `实时机载观测数据流快照 (ht-role aircraft · ${curAfId} 随上方飞行与云台操作实时刷新)` : `Live Onboard Telemetry Snapshot (ht-role aircraft · ${curAfId})`}</span>
              <span class="muted">${zh ? "展开/收起 JSON ▾" : "Toggle JSON ▾"}</span>
            </summary>
            <pre id="lab-live-obs-json"></pre>
          </details>
        </div>
      </div>
    `;
  }

  renderLabShell();
  ensureCadAssets();

  let mainGl = null;
  let fpvGl = null;
  let surfDemoDeg = 0;

  function bindLabUI() {
    mainGl = createCadWebGLContext(rootEl.querySelector("#lab-gl"));
    fpvGl = createCadWebGLContext(rootEl.querySelector("#lab-fpv-gl"));
    const stageEl = rootEl.querySelector("#lab-stage");
    const glCanvas = rootEl.querySelector("#lab-gl");

    rootEl.querySelectorAll("[data-lab-pick-af]").forEach((btn) => {
      btn.onclick = () => {
        applyAirframeDefaults(btn.getAttribute("data-lab-pick-af"));
        renderLabShell();
        bindLabUI();
        if (opts.onSelectAirframe) opts.onSelectAirframe(curAfId);
      };
    });

    let dragging = false, panDrag = false, lx = 0, ly = 0;
    glCanvas.addEventListener("contextmenu", (e) => e.preventDefault());
    glCanvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      panDrag = e.shiftKey || e.button !== 0;
      lx = e.clientX; ly = e.clientY;
      glCanvas.setPointerCapture(e.pointerId);
      stageEl.focus();
    });
    glCanvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
      if (panDrag) {
        st.followCam = false;
        const yr = st.camYaw * DEG;
        const sc = st.camDist * 0.0022;
        st.panTarget[0] += (Math.cos(yr) * dy + Math.sin(yr) * dx) * sc;
        st.panTarget[1] += (Math.sin(yr) * dy - Math.cos(yr) * dx) * sc;
      } else {
        st.camYaw = (st.camYaw - dx * 0.42 + 360) % 360;
        st.camPitch = clamp(st.camPitch + dy * 0.32, 3, 87);
      }
    });
    glCanvas.addEventListener("pointerup", () => { dragging = false; });
    glCanvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      st.camDist = clamp(st.camDist * (e.deltaY > 0 ? 1.09 : 0.91), 0.55, 45);
    }, { passive: false });

    rootEl.querySelector("#lab-btn-spin").onclick = (e) => {
      st.autoSpin = !st.autoSpin;
      if (st.autoSpin) { st.autoOrbit = false; st.rthState = null; }
      e.currentTarget.classList.toggle("on", st.autoSpin);
      rootEl.querySelector("#lab-btn-orbit")?.classList.toggle("on", st.autoOrbit);
      rootEl.querySelector("#lab-btn-hop")?.classList.remove("on");
    };
    rootEl.querySelector("#lab-btn-orbit").onclick = (e) => {
      st.autoOrbit = !st.autoOrbit;
      if (st.autoOrbit) {
        st.autoSpin = false;
        st.rthState = null;
        if (st.height < 1.4) st.height = 2.4;
      }
      e.currentTarget.classList.toggle("on", st.autoOrbit);
      rootEl.querySelector("#lab-btn-spin")?.classList.toggle("on", st.autoSpin);
      rootEl.querySelector("#lab-btn-hop")?.classList.remove("on");
    };
    rootEl.querySelector("#lab-btn-hop").onclick = (e) => {
      const cadSpec = cadManifest?.airframes?.[curAfId];
      const minGroundZ = cadSpec?.groundZ || 0.22;
      st.autoSpin = false;
      st.autoOrbit = false;
      rootEl.querySelector("#lab-btn-spin")?.classList.remove("on");
      rootEl.querySelector("#lab-btn-orbit")?.classList.remove("on");
      const needRth = st.height > minGroundZ + 0.15 || Math.hypot(st.north, st.east) > 0.25;
      st.rthState = needRth ? "rth" : "takeoff";
      st.followCam = true;
      e.currentTarget.classList.add("on");
    };
    rootEl.querySelector("#lab-cam-45")?.addEventListener("click", () => {
      st.followCam = true;
      st.camYaw = ((st.heading + 18) % 360 + 360) % 360;
      st.camPitch = 21;
      st.camDist = computeRecommendedCamDist(curAfId) * 1.28;
    });
    const btnVtol = rootEl.querySelector("#lab-btn-vtol");
    if (btnVtol) {
      btnVtol.onclick = () => {
        st.cruiseMode = !st.cruiseMode;
        st.autoOrbit = st.cruiseMode;
        renderLabShell();
        bindLabUI();
      };
    }
    const btnGust = rootEl.querySelector("#lab-btn-gust");
    if (btnGust) btnGust.onclick = () => { st.swingVel += 2.2; };

    rootEl.querySelector("#lab-tog-fpv").onclick = (e) => {
      st.showFpv = !st.showFpv;
      e.currentTarget.classList.toggle("on", st.showFpv);
      rootEl.querySelector("#lab-pip").style.display = st.showFpv ? "" : "none";
    };
    rootEl.querySelector("#lab-reset").onclick = () => {
      const keepFs = st.isFullscreen;
      applyAirframeDefaults(curAfId);
      st.isFullscreen = keepFs;
      renderLabShell();
      bindLabUI();
    };
    rootEl.querySelector("#lab-btn-fs")?.addEventListener("click", () => {
      fsCtrl.toggle();
      rootEl.querySelector("#lab-stage")?.focus();
    });

    rootEl.querySelector("#sl-hdg").oninput = (e) => {
      st.autoSpin = false;
      st.autoOrbit = false;
      st.heading = Number(e.target.value);
      rootEl.querySelector("#lbl-hdg").textContent = `${Math.round(st.heading)}°`;
    };
    rootEl.querySelector("#sl-alt").oninput = (e) => {
      st.height = Number(e.target.value) / 10;
      rootEl.querySelector("#lbl-alt").textContent = `${st.height.toFixed(1)}m`;
    };
    rootEl.querySelector("#sl-gy").oninput = (e) => {
      st.gimbalYaw = Number(e.target.value);
      rootEl.querySelector("#lbl-gy").textContent = `${st.gimbalYaw}°`;
    };
    rootEl.querySelector("#sl-gp").oninput = (e) => {
      st.gimbalPitch = Number(e.target.value);
      rootEl.querySelector("#lbl-gp").textContent = `${st.gimbalPitch}°`;
    };
    const slTilt = rootEl.querySelector("#sl-tilt");
    if (slTilt) {
      slTilt.oninput = (e) => {
        st.tiltDeg = Number(e.target.value);
        rootEl.querySelector("#lbl-tilt").textContent = `${st.tiltDeg}°`;
        if (st.tiltDeg >= 65 && !st.autoOrbit) {
          st.autoOrbit = true;
          rootEl.querySelector("#lab-btn-orbit")?.classList.add("on");
        }
      };
    }
    const slOmni = rootEl.querySelector("#sl-omni");
    if (slOmni) {
      slOmni.oninput = (e) => {
        st.posePitch = Number(e.target.value);
        rootEl.querySelector("#lbl-omni").textContent = `${st.posePitch}°`;
      };
    }
    const slSurf = rootEl.querySelector("#sl-surf");
    if (slSurf) {
      slSurf.oninput = (e) => {
        surfDemoDeg = Number(e.target.value);
        rootEl.querySelector("#lbl-surf").textContent = `${surfDemoDeg}°`;
      };
    }
  }
  bindLabUI();

  const labField = makeWorldBuilder();
  {
    const ext = 120;
    labField.quad(G(-ext, -ext, -0.02), G(-ext, ext, -0.02), G(ext, ext, -0.02), G(ext, -ext, -0.02), [0.89, 0.91, 0.935], 1);

    for (let n = -28; n < 28; n += 4) {
      for (let e = -28; e < 28; e += 4) {
        const even = ((n / 4 + e / 4) & 1) === 0;
        const c = even ? [0.925, 0.938, 0.952] : [0.878, 0.896, 0.918];
        labField.quad(G(n, e, -0.005), G(n, e + 4, -0.005), G(n + 4, e + 4, -0.005), G(n + 4, e, -0.005), c, 1);
      }
    }

    labField.quad(G(-24, -1.5, 0.001), G(-24, 1.5, 0.001), G(24, 1.5, 0.001), G(24, -1.5, 0.001), [0.76, 0.79, 0.83], 1);
    for (let n = -22; n <= 20; n += 3) {
      labField.quad(G(n, -0.08, 0.004), G(n, 0.08, 0.004), G(n + 1.4, 0.08, 0.004), G(n + 1.4, -0.08, 0.004), [0.96, 0.97, 0.98], 1);
    }

    labField.disk(0, 0, 0.004, 1.75, [0.85, 0.90, 0.95], 0.95, 48);
    labField.ring(0, 0, 0.006, 1.75, [0.14, 0.45, 0.56], 0.9, 48);
    labField.ring(0, 0, 0.006, 2.8, [0.45, 0.52, 0.60], 0.45, 48);

    labField.quad(G(-0.62, -0.52, 0.007), G(-0.62, -0.34, 0.007), G(0.62, -0.34, 0.007), G(0.62, -0.52, 0.007), [0.14, 0.45, 0.56], 1);
    labField.quad(G(-0.62, 0.34, 0.007), G(-0.62, 0.52, 0.007), G(0.62, 0.52, 0.007), G(0.62, 0.34, 0.007), [0.14, 0.45, 0.56], 1);
    labField.quad(G(-0.09, -0.34, 0.007), G(-0.09, 0.34, 0.007), G(0.09, 0.34, 0.007), G(0.09, -0.34, 0.007), [0.14, 0.45, 0.56], 1);

    for (let g = -40; g <= 40; g += 2) {
      const maj = g % 10 === 0;
      labField.line(G(-40, g, 0.002), G(40, g, 0.002), maj ? [0.62, 0.67, 0.74] : [0.78, 0.82, 0.86], maj ? 0.8 : 0.45);
      labField.line(G(g, -40, 0.002), G(g, 40, 0.002), maj ? [0.62, 0.67, 0.74] : [0.78, 0.82, 0.86], maj ? 0.8 : 0.45);
    }

    labField.quad(G(0, -0.07, 0.007), G(0, 0.07, 0.007), G(18, 0.07, 0.007), G(18, -0.07, 0.007), [0.80, 0.24, 0.18], 1);
    labField.quad(G(-0.07, 0, 0.007), G(0.07, 0, 0.007), G(0.07, 18, 0.007), G(-0.07, 18, 0.007), [0.11, 0.44, 0.56], 1);
    labField.line(G(0, 0, 0.007), G(-18, 0, 0.007), [0.44, 0.48, 0.56], 0.85);
    labField.line(G(0, 0, 0.007), G(0, -18, 0.007), [0.64, 0.44, 0.16], 0.85);

    labField.boxNEH(7.8, 8.2, -0.2, 0.2, 0, 2.5, [0.82, 0.34, 0.26], 1);
    labField.boxNEH(-0.2, 0.2, 7.8, 8.2, 0, 2.5, [0.16, 0.48, 0.60], 1);
    labField.boxNEH(-8.2, -7.8, -0.2, 0.2, 0, 2.0, [0.58, 0.63, 0.70], 1);
    labField.boxNEH(-0.2, 0.2, -8.2, -7.8, 0, 2.0, [0.74, 0.54, 0.24], 1);
  }

  const onKeyDown = (e) => {
    if (!document.body.contains(rootEl)) return;
    const stageEl = rootEl.querySelector("#lab-stage");
    const activeTag = document.activeElement?.tagName || "";
    if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") return;
    const hovered = stageEl?.matches(":hover") || document.activeElement === stageEl || rootEl.contains(document.activeElement);
    if (!hovered) return;
    const k = e.key.toLowerCase();
    if (["w", "a", "s", "d", "q", "e", "i", "j", "k", "l", " ", "shift", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
      e.preventDefault();
      st.keys.add(k);
      if (["w", "a", "s", "d", "q", "e", " ", "shift", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        st.autoSpin = false;
        st.autoOrbit = false;
        st.rthState = null;
      }
    }
  };
  const onKeyUp = (e) => st.keys.delete(e.key.toLowerCase());
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  const LAB_PYLON_COLLIDERS = [
    { north: [7.8, 8.2], east: [-0.2, 0.2], bottom: 0, top: 2.5, labelZh: "北 N (0°) 标杆", labelEn: "North Pylon" },
    { north: [-0.2, 0.2], east: [7.8, 8.2], bottom: 0, top: 2.5, labelZh: "东 E (90°) 标杆", labelEn: "East Pylon" },
    { north: [-8.2, -7.8], east: [-0.2, 0.2], bottom: 0, top: 2.0, labelZh: "南 S (180°) 标杆", labelEn: "South Pylon" },
    { north: [-0.2, 0.2], east: [-8.2, -7.8], bottom: 0, top: 2.0, labelZh: "西 W (270°) 标杆", labelEn: "West Pylon" },
  ];

  function resolveLabPylonCollisions(prevN, prevE, bodyRadius, nowMs) {
    for (const py of LAB_PYLON_COLLIDERS) {
      if (st.height - bodyRadius >= py.top) continue;
      const bcN = (py.north[0] + py.north[1]) * 0.5;
      const bcE = (py.east[0] + py.east[1]) * 0.5;
      const halfN = (py.north[1] - py.north[0]) * 0.5;
      const halfE = (py.east[1] - py.east[0]) * 0.5;

      const expN0 = py.north[0] - bodyRadius, expN1 = py.north[1] + bodyRadius;
      const expE0 = py.east[0] - bodyRadius, expE1 = py.east[1] + bodyRadius;
      const dSegN = st.north - prevN, dSegE = st.east - prevE;
      if (Math.hypot(dSegN, dSegE) > bodyRadius * 0.45) {
        let t0 = 0, t1 = 1;
        const clipAxis = (p0, dp, lo, hi) => {
          if (Math.abs(dp) < 1e-6) return p0 >= lo && p0 <= hi;
          let a = (lo - p0) / dp, b = (hi - p0) / dp;
          if (a > b) { const tmp = a; a = b; b = tmp; }
          t0 = Math.max(t0, a); t1 = Math.min(t1, b);
          return t0 <= t1;
        };
        if (clipAxis(prevN, dSegN, expN0, expN1) && clipAxis(prevE, dSegE, expE0, expE1) && t0 > 0 && t0 < 1) {
          st.north = prevN + dSegN * Math.max(0, t0 - 0.01);
          st.east = prevE + dSegE * Math.max(0, t0 - 0.01);
        }
      }

      const cn = clamp(st.north, py.north[0], py.north[1]);
      const ce = clamp(st.east, py.east[0], py.east[1]);
      let dn = st.north - cn, de = st.east - ce;
      let dist2d = Math.hypot(dn, de);

      if (st.height > py.top && st.height < py.top + bodyRadius) {
        const dh = st.height - py.top;
        const dist3d = Math.hypot(dist2d, dh);
        if (dist3d < bodyRadius && dist3d > 1e-4) {
          const s = bodyRadius / dist3d;
          st.north = cn + dn * s;
          st.east = ce + de * s;
          st.height = py.top + dh * s;
          if (st.vh < 0) st.vh = 0;
          st.collisionUntilMs = nowMs + 1500;
          st.collisionLabel = zh ? py.labelZh : py.labelEn;
        }
        continue;
      }

      if (dist2d < bodyRadius) {
        let nx, ne;
        if (dist2d > 1e-4) {
          nx = dn / dist2d;
          ne = de / dist2d;
          st.north = cn + nx * bodyRadius;
          st.east = ce + ne * bodyRadius;
        } else {
          const fn = prevN - bcN, fe = prevE - bcE;
          if (Math.abs(fn) >= Math.abs(fe)) {
            nx = fn >= 0 ? 1 : -1; ne = 0;
            st.north = bcN + nx * (halfN + bodyRadius);
          } else {
            nx = 0; ne = fe >= 0 ? 1 : -1;
            st.east = bcE + ne * (halfE + bodyRadius);
          }
        }
        const vDot = st.vn * nx + st.ve * ne;
        if (vDot < 0) {
          st.vn -= 1.22 * vDot * nx;
          st.ve -= 1.22 * vDot * ne;
        }
        st.collisionUntilMs = nowMs + 1500;
        st.collisionLabel = zh ? py.labelZh : py.labelEn;
      }
    }

    if (curAfId === "slung_quad") {
      const hr = st.heading * DEG;
      const podN = st.north - Math.sin(st.swingRad) * 1.5 * Math.cos(hr);
      const podE = st.east - Math.sin(st.swingRad) * 1.5 * Math.sin(hr);
      const podH = st.height - Math.cos(st.swingRad) * 1.5;
      const podR = 0.28;
      for (const py of LAB_PYLON_COLLIDERS) {
        if (podH - podR >= py.top) continue;
        const cn = clamp(podN, py.north[0], py.north[1]);
        const ce = clamp(podE, py.east[0], py.east[1]);
        const dn = podN - cn, de = podE - ce;
        const d2 = Math.hypot(dn, de);
        if (d2 < podR) {
          const nx = d2 > 1e-4 ? dn / d2 : 1;
          const ne = d2 > 1e-4 ? de / d2 : 0;
          const push = podR - d2 + 0.02;
          st.north += nx * push;
          st.east += ne * push;
          const vDot = st.vn * nx + st.ve * ne;
          if (vDot < 0) {
            st.vn -= 1.2 * vDot * nx;
            st.ve -= 1.2 * vDot * ne;
          }
          st.swingVel *= -0.35;
          st.collisionUntilMs = nowMs + 1500;
          st.collisionLabel = zh ? `${py.labelZh} (吊载刚体阻挡)` : `${py.labelEn} (Payload)`;
        }
      }
    }
  }

  let rafId = 0;
  let lastTickMs = performance.now();
  let obsFrameCounter = 0;
  ensureCadAssets().then(() => {
    st.camDist = computeRecommendedCamDist(curAfId) * 1.28;
  }).catch(() => {});

  const wrapDeg180 = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

  function tick(nowMs = performance.now()) {
    if (!document.body.contains(rootEl)) {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      fsCtrl.cleanup();
      return;
    }
    const dt = clamp((nowMs - lastTickMs) / 1000, 0.006, 0.06);
    lastTickMs = nowMs;
    const spec = SIM_AIRFRAMES[curAfId] || SIM_AIRFRAMES.quadrotor;
    const cadSpec = cadManifest?.airframes?.[curAfId];
    const minGroundZ = cadSpec?.groundZ || (curAfId === "slung_quad" ? 1.56 : 0.22);
    const effectivePadZ = curAfId === "slung_quad" ? 1.56 : minGroundZ;

    st.rotorPhase += st.height <= effectivePadZ + 0.02 && !st.autoOrbit && !st.rthState ? 0.10 : 0.48;

    if (st.keys.has("j")) st.gimbalYaw = clamp(st.gimbalYaw - 55 * dt, -90, 90);
    if (st.keys.has("l")) st.gimbalYaw = clamp(st.gimbalYaw + 55 * dt, -90, 90);
    if (st.keys.has("i")) st.gimbalPitch = clamp(st.gimbalPitch + 45 * dt, -75, 30);
    if (st.keys.has("k")) st.gimbalPitch = clamp(st.gimbalPitch - 45 * dt, -75, 30);

    const fwdIn = (st.keys.has("w") || st.keys.has("arrowup") ? 1 : 0) - (st.keys.has("s") || st.keys.has("arrowdown") ? 1 : 0);
    const sideIn = (st.keys.has("d") ? 1 : 0) - (st.keys.has("a") ? 1 : 0);
    const yawIn = (st.keys.has("e") || st.keys.has("arrowright") ? 1 : 0) - (st.keys.has("q") || st.keys.has("arrowleft") ? 1 : 0);
    const upIn = (st.keys.has(" ") ? 1 : 0) - (st.keys.has("shift") ? 1 : 0);

    const updateHopButtonLabel = () => {
      const hopBtn = rootEl.querySelector("#lab-btn-hop");
      if (!hopBtn) return;
      const isUp = st.height > effectivePadZ + 0.12 || Math.hypot(st.north, st.east) > 0.22;
      hopBtn.classList.toggle("on", Boolean(st.rthState));
      hopBtn.textContent = st.rthState === "rth"
        ? `⇪ ${zh ? "正在返航回 (0,0)…" : "Returning to (0,0)…"}`
        : st.rthState === "takeoff"
        ? `⇪ ${zh ? "正在平滑升空…" : "Taking off…"}`
        : `⇪ ${isUp ? (zh ? "返航回 (0,0) 停机坪" : "RTH to (0,0) Pad") : (zh ? "平滑起飞悬停" : "Smooth Takeoff")}`;
    };

    const prevStepN = st.north, prevStepE = st.east;
    if (st.rthState === "rth") {

      st.cruiseMode = false;
      if (st.tiltDeg > 0.5) st.tiltDeg = Math.max(0, st.tiltDeg - 65 * dt);
      const d0 = Math.hypot(st.north, st.east);
      if (d0 > 0.14) {
        const safeTransitH = Math.max(effectivePadZ + 1.45, st.height);
        const targetH = d0 > 0.9 ? safeTransitH : Math.max(effectivePadZ + 0.85, st.height * 0.98);
        st.vh = clamp((targetH - st.height) * 2.4, -1.6, 2.4);
        st.height = clamp(st.height + st.vh * dt, effectivePadZ, 14);

        const bearingToHome = Math.atan2(-st.east, -st.north) / DEG;
        const desiredYaw = d0 > 1.1 ? bearingToHome : 0;
        const yawErr = wrapDeg180(desiredYaw - st.heading);
        st.heading = wrapDeg180(st.heading + clamp(yawErr * 3.2, -110, 110) * dt);

        const approachSpd = clamp(d0 * 2.2 + 0.45, 0.40, 6.2);
        const desVn = (-st.north / d0) * approachSpd;
        const desVe = (-st.east / d0) * approachSpd;
        const blend = clamp(dt * 8.5, 0.12, 0.48);
        st.vn = st.vn * (1 - blend) + desVn * blend;
        st.ve = st.ve * (1 - blend) + desVe * blend;
        st.north += st.vn * dt;
        st.east += st.ve * dt;

        const hr = st.heading * DEG;
        const fwdVel = st.vn * Math.cos(hr) + st.ve * Math.sin(hr);
        const rightVel = -st.vn * Math.sin(hr) + st.ve * Math.cos(hr);
        st.pitch = clamp(-fwdVel * 3.0, -14, 14);
        st.roll = clamp(rightVel * 3.0, -14, 14);
      } else {

        st.north *= 0.82;
        st.east *= 0.82;
        st.vn *= 0.75;
        st.ve *= 0.75;
        const yawErr = wrapDeg180(0 - st.heading);
        st.heading = wrapDeg180(st.heading + clamp(yawErr * 6.5, -180, 180) * dt);
        st.pitch *= 0.82;
        st.roll *= 0.82;
        const remH = st.height - effectivePadZ;
        if (remH > 0.015 || Math.abs(yawErr) > 3.0) {
          st.vh = -clamp(remH * 2.6 + 0.34, 0.30, 2.4);
          st.height = Math.max(effectivePadZ, st.height + st.vh * dt);
        } else {
          st.north = 0; st.east = 0; st.height = effectivePadZ;
          st.vn = 0; st.ve = 0; st.vh = 0;
          st.heading = 0; st.pitch = 0; st.roll = 0;
          st.rthState = null;
        }
      }
      updateHopButtonLabel();
    } else if (st.rthState === "takeoff") {
      const targetHoverH = curAfId === "fixed_wing" ? 2.6 : (curAfId === "slung_quad" ? 2.15 : 1.8);
      const rem = targetHoverH - st.height;
      st.vn *= 0.85; st.ve *= 0.85;
      st.pitch *= 0.85; st.roll *= 0.85;
      if (rem > 0.03) {
        st.vh = clamp(rem * 2.2 + 0.22, 0.22, 2.2);
        st.height = Math.min(targetHoverH, st.height + st.vh * dt);
      } else {
        st.height = targetHoverH;
        st.vh = 0;
        st.rthState = null;
      }
      updateHopButtonLabel();
    } else if (st.autoSpin) {
      st.heading = wrapDeg180(st.heading + 52 * dt);
      st.roll = 0;
      st.pitch = st.posePitch;
    } else if (st.autoOrbit) {
      const orbitR = spec.category === "fixed_wing" ? 6.5 : 4.6;
      const omega = spec.category === "fixed_wing" ? 0.62 : 0.52;
      st.orbitPhase += omega * dt;
      const prevN = st.north, prevE = st.east;
      st.north = Math.cos(st.orbitPhase) * orbitR;
      st.east = Math.sin(st.orbitPhase) * orbitR;
      st.vn = (st.north - prevN) / dt;
      st.ve = (st.east - prevE) / dt;
      st.heading = wrapDeg180(Math.atan2(st.ve, st.vn) / DEG);
      st.roll = spec.category === "fixed_wing" || st.cruiseMode ? 24 : 14;
      st.pitch = spec.category === "fixed_wing" ? 3 : -4;
      st.followCam = true;
      updateHopButtonLabel();
    } else {
      st.heading = wrapDeg180(st.heading + yawIn * 85 * dt);
      const hr = st.heading * DEG;
      const acc = clamp((spec.twr || 2.2) * 3.8, 4.5, 13);
      const an = (fwdIn * Math.cos(hr) - sideIn * Math.sin(hr)) * acc;
      const ae = (fwdIn * Math.sin(hr) + sideIn * Math.cos(hr)) * acc;
      st.vn = (st.vn + an * dt) * 0.90;
      st.ve = (st.ve + ae * dt) * 0.90;
      st.vh = (st.vh + upIn * 5.0 * dt) * 0.88;
      st.north = clamp(st.north + st.vn * dt, -24, 24);
      st.east = clamp(st.east + st.ve * dt, -24, 24);
      st.height = clamp(st.height + st.vh * dt, effectivePadZ, 14);
      if (curAfId === "omnicopter" && (Math.abs(st.posePitch) > 0.5 || Math.abs(st.poseRoll) > 0.5) && !fwdIn && !sideIn) {
        st.pitch = st.posePitch;
        st.roll = st.poseRoll;
      } else {
        st.pitch = -fwdIn * 16 + st.posePitch;
        st.roll = sideIn * 16;
      }
      if (fwdIn || sideIn || upIn) {
        st.followCam = true;
        updateHopButtonLabel();
      }
    }

    if (curAfId === "slung_quad") {
      const linAcc = (st.vn * Math.cos(st.heading * DEG) + st.ve * Math.sin(st.heading * DEG)) * 0.18;
      const sAcc = -(9.81 / 1.5) * Math.sin(st.swingRad) - 1.15 * st.swingVel + linAcc * 0.35;
      st.swingVel += sAcc * dt;
      st.swingRad = clamp(st.swingRad + st.swingVel * dt, -0.85, 0.85);
    }
    const bodyColR = Math.max(0.32, (spec.collision_radius_m || 0.28) * 1.22);
    resolveLabPylonCollisions(prevStepN, prevStepE, bodyColR, nowMs);

    const slHdg = rootEl.querySelector("#sl-hdg");
    const lblHdg = rootEl.querySelector("#lbl-hdg");
    if (slHdg && document.activeElement !== slHdg) slHdg.value = String(Math.round(st.heading));
    if (lblHdg) lblHdg.textContent = `${Math.round((st.heading + 360) % 360)}°`;
    const slAlt = rootEl.querySelector("#sl-alt");
    if (slAlt && document.activeElement !== slAlt) slAlt.value = String(Math.round(st.height * 10));
    const lblAlt = rootEl.querySelector("#lbl-alt");
    if (lblAlt) lblAlt.textContent = `${st.height.toFixed(1)}m`;
    const slGy = rootEl.querySelector("#sl-gy");
    if (slGy && document.activeElement !== slGy) slGy.value = String(Math.round(st.gimbalYaw));
    const lblGy = rootEl.querySelector("#lbl-gy");
    if (lblGy) lblGy.textContent = `${Math.round(st.gimbalYaw)}°`;
    const slGp = rootEl.querySelector("#sl-gp");
    if (slGp && document.activeElement !== slGp) slGp.value = String(Math.round(st.gimbalPitch));
    const lblGp = rootEl.querySelector("#lbl-gp");
    if (lblGp) lblGp.textContent = `${Math.round(st.gimbalPitch)}°`;
    const pipAng = rootEl.querySelector("#lab-pip-ang");
    if (pipAng) pipAng.textContent = `YAW ${st.gimbalYaw >= 0 ? "+" : ""}${Math.round(st.gimbalYaw)}° · PIT ${Math.round(st.gimbalPitch)}°`;

    obsFrameCounter = (obsFrameCounter + 1) % 12;
    if (obsFrameCounter === 1) {
      const livePre = rootEl.querySelector("#lab-live-obs-json");
      if (livePre && livePre.offsetParent !== null) {
        const hdgPos = Number((((st.heading % 360) + 360) % 360).toFixed(1));
        const agl = Number(Math.max(0, st.height - effectivePadZ).toFixed(2));
        const spd2d = Math.hypot(st.vn, st.ve);
        const dPylons = [
          { bearing_deg: 0, distance: Number(Math.hypot(8 - st.north, 0 - st.east).toFixed(1)), rises_to: 2.5 },
          { bearing_deg: 90, distance: Number(Math.hypot(0 - st.north, 8 - st.east).toFixed(1)), rises_to: 2.5 },
          { bearing_deg: 180, distance: Number(Math.hypot(-8 - st.north, 0 - st.east).toFixed(1)), rises_to: 2.0 },
          { bearing_deg: 270, distance: Number(Math.hypot(0 - st.north, -8 - st.east).toFixed(1)), rises_to: 2.0 },
        ];
        const vehicleExtra = {};
        if (curAfId === "tiltrotor") vehicleExtra.tilt_deg = Number(st.tiltDeg.toFixed(1));
        if (curAfId === "standard_vtol" || curAfId === "tailsitter" || curAfId === "tiltrotor") {
          vehicleExtra.mode = (st.cruiseMode || st.tiltDeg >= 65) ? "fixed_wing" : "multicopter";
          vehicleExtra.airspeed_m_s = Number(spd2d.toFixed(2));
        }
        if (curAfId === "fixed_wing") {
          vehicleExtra.airspeed_m_s = Number(spd2d.toFixed(2));
          vehicleExtra.stalled = spd2d < 8.7 && agl > 0.2;
        }
        if (curAfId === "slung_quad") {
          vehicleExtra.swing_deg = Number((st.swingRad / DEG).toFixed(1));
          vehicleExtra.cable_tension_n = Number((0.5 * 9.81 * Math.cos(st.swingRad)).toFixed(2));
        }
        if (curAfId === "omnicopter") {
          vehicleExtra.pose_decoupled_6dof = true;
        }
        const livePacket = {
          aircraft: "A1",
          airframe: curAfId,
          state: agl <= 0.03 ? "landed" : "flying",
          north: Number(st.north.toFixed(2)),
          east: Number(st.east.toFixed(2)),
          height: Number(st.height.toFixed(2)),
          agl_m: agl,
          velocity_north: Number(st.vn.toFixed(2)),
          velocity_east: Number(st.ve.toFixed(2)),
          velocity_up: Number(st.vh.toFixed(2)),
          heading_deg: hdgPos,
          roll_deg: Number(st.roll.toFixed(1)),
          pitch_deg: Number(st.pitch.toFixed(1)),
          battery_percent: 99.8,
          camera_yaw_deg: Number(st.gimbalYaw.toFixed(1)),
          camera_pitch_deg: Number(st.gimbalPitch.toFixed(1)),
          clearance_down_m: Number(st.height.toFixed(2)),
          ...(Object.keys(vehicleExtra).length ? { vehicle: vehicleExtra } : {}),
          obstacles: dPylons,
        };
        livePre.textContent = JSON.stringify(livePacket, null, 2);
      }
    }

    if (mainGl) {
      const [w, h] = mainGl.beginFrame([0.84, 0.90, 0.965]);
      const lookLift = curAfId === "slung_quad" ? Math.max(0.42, st.height - 0.50) : Math.max(0.28, st.height * 0.76);
      const fwdLead = st.autoSpin ? 0 : 0.52;
      const hRad = st.heading * DEG;
      const tgt = st.followCam
        ? [st.north + Math.cos(hRad) * fwdLead, st.east + Math.sin(hRad) * fwdLead, lookLift]
        : st.panTarget;
      const cy = st.camYaw * DEG, cp = st.camPitch * DEG;
      const eyeN = tgt[0] - st.camDist * Math.cos(cp) * Math.cos(cy);
      const eyeE = tgt[1] - st.camDist * Math.cos(cp) * Math.sin(cy);
      const eyeH = Math.max(0.22, tgt[2] + st.camDist * Math.sin(cp));
      const eyeGl = G(eyeN, eyeE, eyeH);
      const vp = mat4Mul(mat4Perspective(52, w / h, 0.05, 260), mat4LookAt(eyeGl, G(tgt[0], tgt[1], tgt[2])));

      mainGl.drawWorldArrays(vp, eyeGl, labField.tris, false, "lab_tris");
      mainGl.drawWorldArrays(vp, eyeGl, labField.lines, true, "lab_lines");

      const dyn = makeWorldBuilder();
      dyn.disk(st.north, st.east, 0.009, 0.30, [0.18, 0.23, 0.30], 0.24, 24, dyn.glass);
      dyn.line(G(st.north, st.east, 0.012), G(st.north, st.east, st.height), [0.14, 0.45, 0.56], 0.55);

      {
        const basis = computeGimbalWorldBasisNEH(st.heading, st.pitch, st.roll, st.gimbalYaw, st.gimbalPitch, [0.14, 0, -0.06]);
        const camN = st.north + basis.offsetNEH[0];
        const camE = st.east + basis.offsetNEH[1];
        const camH = Math.max(0.12, st.height + basis.offsetNEH[2]);
        const camOriginGl = G(camN, camE, camH);
        const { ahead, right, up } = basis;

        const tanV = Math.tan((39 * DEG) * 0.5);
        const tanH = tanV * (214 / 126);
        const maxReach = clamp(st.height * 2.5 + 2.4, 2.6, 9.5);
        const floorZ = 0.014;

        const rayAt = (sx, sy, reachLim = maxReach) => {
          const dir = vec3Norm([
            ahead[0] + right[0] * sx * tanH + up[0] * sy * tanV,
            ahead[1] + right[1] * sx * tanH + up[1] * sy * tanV,
            ahead[2] + right[2] * sx * tanH + up[2] * sy * tanV,
          ]);
          let dist = reachLim;
          let onGround = false;
          if (dir[2] < -1e-4) {
            const tHit = (floorZ - camH) / dir[2];
            if (tHit > 0.04 && tHit <= reachLim) {
              dist = tHit;
              onGround = true;
            }
          }
          const endNEH = [
            camN + dir[0] * dist,
            camE + dir[1] * dist,
            Math.max(floorZ, camH + dir[2] * dist),
          ];
          return { endNEH, endGl: G(endNEH[0], endNEH[1], endNEH[2]), onGround };
        };

        const corners = [
          rayAt(-1, -1),
          rayAt(1, -1),
          rayAt(1, 1),
          rayAt(-1, 1),
        ];
        for (let i = 0; i < 4; i++) {
          dyn.line(camOriginGl, corners[i].endGl, [0.10, 0.48, 0.60], 0.34);
          dyn.line(corners[i].endGl, corners[(i + 1) % 4].endGl, [0.10, 0.48, 0.60], 0.68);
        }

        const groundFoot = [];
        const footReach = Math.min(13.5, maxReach * 1.35);
        const edgePairs = [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]];
        for (const [p0, p1] of edgePairs) {
          for (let s = 0; s < 6; s++) {
            const u = s / 6;
            const sx = p0[0] + (p1[0] - p0[0]) * u;
            const sy = p0[1] + (p1[1] - p0[1]) * u;
            const r = rayAt(sx, sy, footReach);
            if (r.onGround || r.endNEH[2] <= floorZ + 0.02) {
              groundFoot.push([r.endNEH[0], r.endNEH[1]]);
            }
          }
        }
        if (groundFoot.length >= 3) {
          let cn = 0, ce = 0;
          for (const [gn, ge] of groundFoot) { cn += gn; ce += ge; }
          cn /= groundFoot.length; ce /= groundFoot.length;
          const centerGl = G(cn, ce, floorZ);
          for (let i = 0; i < groundFoot.length; i++) {
            const a = groundFoot[i];
            const b = groundFoot[(i + 1) % groundFoot.length];
            const aGl = G(a[0], a[1], floorZ);
            const bGl = G(b[0], b[1], floorZ);
            dyn.tri(centerGl, aGl, bGl, [0.09, 0.50, 0.62], 0.16, dyn.glass);
            dyn.line(G(a[0], a[1], floorZ + 0.003), G(b[0], b[1], floorZ + 0.003), [0.08, 0.46, 0.58], 0.88);
          }

          const optCenter = rayAt(0, 0, footReach);
          if (optCenter.onGround) {
            dyn.ring(optCenter.endNEH[0], optCenter.endNEH[1], floorZ + 0.004, 0.22, [0.08, 0.46, 0.58], 0.9, 20);
          }
        }
      }

      if (curAfId === "slung_quad") {
        const hr = st.heading * DEG;
        const podN = st.north - Math.sin(st.swingRad) * 1.5 * Math.cos(hr);
        const podE = st.east - Math.sin(st.swingRad) * 1.5 * Math.sin(hr);
        const podH = st.height - Math.cos(st.swingRad) * 1.5;
        dyn.line(G(st.north, st.east, st.height - 0.05), G(podN, podE, podH), [0.18, 0.22, 0.28], 0.9);
      }

      mainGl.drawWorldArrays(vp, eyeGl, dyn.glass, false, null, true);
      mainGl.drawWorldArrays(vp, eyeGl, dyn.lines, true, null, true);

      mainGl.drawCadAircraft(curAfId, {
        north: st.north,
        east: st.east,
        height: st.height,
        heading: st.heading,
        pitch: st.pitch,
        roll: st.roll,
        tiltDeg: st.tiltDeg,
        cruiseMode: st.cruiseMode,
        rotorPhase: st.rotorPhase,
        gimbalYaw: st.gimbalYaw,
        gimbalPitch: st.gimbalPitch,
        aileronDeg: surfDemoDeg || st.roll * 0.7,
        elevatorDeg: surfDemoDeg || -st.pitch * 0.7,
        rudderDeg: surfDemoDeg * 0.6,
        swingRad: st.swingRad,
      }, vp, eyeGl);

      const hudC = rootEl.querySelector("#lab-hud");
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (hudC.width !== Math.round(w * dpr) || hudC.height !== Math.round(h * dpr)) {
        hudC.width = Math.round(w * dpr);
        hudC.height = Math.round(h * dpr);
      }
      const ctx = hudC.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      drawCompassRose2D(ctx, 38, 38, st.camYaw, zh);

      const cardinals = [
        [8.0, 0, 2.15, zh ? "北 N (0°)" : "NORTH 0°", "#c93b2b"],
        [0, 8.0, 2.15, zh ? "东 E (90°)" : "EAST 90°", "#186a82"],
        [-8.0, 0, 1.95, zh ? "南 S (180°)" : "SOUTH 180°", "#555c6b"],
        [0, -8.0, 1.95, zh ? "西 W (270°)" : "WEST 270°", "#8a5a1c"],
      ];
      ctx.font = "600 11px 'JetBrains Mono', system-ui, sans-serif";
      for (const [cn, ce, ch, text, col] of cardinals) {
        const sc = projectTo2D(vp, G(cn, ce, ch), w, h);
        if (!sc || sc[0] < 16 || sc[0] > w - 16 || sc[1] < -28 || sc[1] > h - 10) continue;
        const tw = ctx.measureText(text).width + 12;
        const bx = clamp(sc[0], tw * 0.5 + 8, w - tw * 0.5 - 8);
        const by = clamp(sc[1], 18, h - 18);
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx - tw * 0.5, by - 10, tw, 20, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, bx, by);
      }

      const hdg360 = Math.round(((st.heading % 360) + 360) % 360);
      const spd = Math.hypot(st.vn, st.ve).toFixed(1);
      const tele = `POS (${st.north.toFixed(1)}, ${st.east.toFixed(1)})m · ALT ${st.height.toFixed(2)}m · HDG ${hdg360}° · SPD ${spd}m/s`;
      ctx.font = "500 11px 'JetBrains Mono', monospace";
      const tw = ctx.measureText(tele).width + 16;
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.strokeStyle = "rgba(36,37,46,0.16)";
      ctx.beginPath();
      ctx.roundRect(74, 14, tw, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#24252e";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(tele, 82, 26);

      if (nowMs < st.collisionUntilMs) {
        const cMsg = zh ? `⚠ 刚体碰撞边界：已阻挡穿透 ${st.collisionLabel}` : `⚠ Rigid-body contact: blocked at ${st.collisionLabel}`;
        ctx.font = "600 11.5px 'JetBrains Mono', system-ui, sans-serif";
        const cw = ctx.measureText(cMsg).width + 20;
        ctx.fillStyle = "rgba(253, 245, 232, 0.96)";
        ctx.strokeStyle = "#c8740a";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(74, 44, cw, 24, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#874d08";
        ctx.fillText(cMsg, 84, 56);
      }
    }

    if (st.showFpv && fpvGl) {
      const [fw, fh] = fpvGl.beginFrame([0.82, 0.89, 0.96]);
      const basis = computeGimbalWorldBasisNEH(st.heading, st.pitch, st.roll, st.gimbalYaw, st.gimbalPitch, [0.16, 0, -0.06]);
      const eyeN = st.north + basis.offsetNEH[0];
      const eyeE = st.east + basis.offsetNEH[1];
      const eyeH = Math.max(0.14, st.height + basis.offsetNEH[2]);
      const lookN = eyeN + basis.ahead[0] * 10;
      const lookE = eyeE + basis.ahead[1] * 10;
      const lookH = eyeH + basis.ahead[2] * 10;
      const eyeGl = G(eyeN, eyeE, eyeH);
      const upGl = G(basis.up[0], basis.up[1], basis.up[2]);
      const vpFpv = mat4Mul(mat4Perspective(68, fw / fh, 0.08, 180), mat4LookAt(eyeGl, G(lookN, lookE, lookH), upGl));

      fpvGl.drawWorldArrays(vpFpv, eyeGl, labField.tris, false, "lab_tris");
      fpvGl.drawWorldArrays(vpFpv, eyeGl, labField.lines, true, "lab_lines");

      const fHud = rootEl.querySelector("#lab-fpv-hud");
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (fHud.width !== Math.round(fw * dpr) || fHud.height !== Math.round(fh * dpr)) {
        fHud.width = Math.round(fw * dpr);
        fHud.height = Math.round(fh * dpr);
      }
      const fctx = fHud.getContext("2d");
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fctx.clearRect(0, 0, fw, fh);

      const facing = (((st.heading + st.gimbalYaw) % 360) + 360) % 360;
      fctx.fillStyle = "rgba(255,255,255,0.78)";
      fctx.fillRect(0, 0, fw, 18);
      fctx.font = "600 9.5px 'JetBrains Mono', monospace";
      fctx.textAlign = "center";
      fctx.textBaseline = "middle";
      for (let m = 0; m < 360; m += 45) {
        const diff = ((m - facing + 540) % 360) - 180;
        if (Math.abs(diff) > 48) continue;
        const x = fw * 0.5 + (diff / 48) * (fw * 0.45);
        fctx.fillStyle = m === 0 ? "#c93b2b" : "#24252e";
        fctx.fillText({ 0: "N", 45: "NE", 90: "E", 135: "SE", 180: "S", 225: "SW", 270: "W", 315: "NW" }[m], x, 9);
      }

      fctx.strokeStyle = "rgba(24,106,130,0.75)";
      fctx.lineWidth = 1;
      fctx.beginPath();
      fctx.moveTo(fw * 0.5 - 10, fh * 0.5); fctx.lineTo(fw * 0.5 + 10, fh * 0.5);
      fctx.moveTo(fw * 0.5, fh * 0.5 - 10); fctx.lineTo(fw * 0.5, fh * 0.5 + 10);
      fctx.stroke();
    }

    rafId = requestAnimationFrame(tick);
  }
  rafId = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(rafId);
}

function pointBoxDist(px, py, pz, box) {
  const dx = px < box.north[0] ? box.north[0] - px : (px > box.north[1] ? px - box.north[1] : 0);
  const dy = py < box.east[0] ? box.east[0] - py : (py > box.east[1] ? py - box.east[1] : 0);
  const low = box.bottom || 0;
  const dz = pz < low ? low - pz : (pz > box.top ? pz - box.top : 0);
  return Math.hypot(dx, dy, dz);
}

function pointInBox(px, py, pz, box) {
  const low = box.bottom ?? 0;
  const high = box.top ?? 999;
  return px >= box.north[0] && px <= box.north[1] && py >= box.east[0] && py <= box.east[1] && pz >= low && pz <= high;
}

function pointGateFrameDist(px, py, pz, gate) {
  const [gn, ge, gh] = gate.position || [0, 0, 0];
  const yaw = (gate.heading_deg || 0) * DEG;
  const normalN = Math.cos(yaw), normalE = Math.sin(yaw);
  const rightN = -Math.sin(yaw), rightE = Math.cos(yaw);
  const dn = px - gn, de = py - ge;
  const lx = dn * normalN + de * normalE;
  const ly = dn * rightN + de * rightE;
  const lz = pz - gh;
  const hw = (gate.width_m || 3.0) * 0.5;
  const hh = (gate.height_m || 3.0) * 0.5;
  const ht = (gate.thickness_m || 0.3) * 0.5;
  const beam = 0.25;
  const beams = [
    [-ht, ht, -hw - beam, -hw, -hh - beam, hh + beam],
    [-ht, ht, hw, hw + beam, -hh - beam, hh + beam],
    [-ht, ht, -hw - beam, hw + beam, hh, hh + beam],
    [-ht, ht, -hw - beam, hw + beam, -hh - beam, -hh],
  ];
  let best = Infinity;
  for (const [x0, x1, y0, y1, z0, z1] of beams) {
    const dx = lx < x0 ? x0 - lx : (lx > x1 ? lx - x1 : 0);
    const dy = ly < y0 ? y0 - ly : (ly > y1 ? ly - y1 : 0);
    const dz = lz < z0 ? z0 - lz : (lz > z1 ? lz - z1 : 0);
    const d = Math.hypot(dx, dy, dz);
    if (d < best) best = d;
  }
  return best;
}

function segmentPassesGate(p0, p1, gate) {
  const [gn, ge, gh] = gate.position || [0, 0, 0];
  const yaw = (gate.heading_deg || 0) * DEG;
  const normalN = Math.cos(yaw), normalE = Math.sin(yaw);
  const rightN = -Math.sin(yaw), rightE = Math.cos(yaw);
  const d0 = (p0[0] - gn) * normalN + (p0[1] - ge) * normalE;
  const d1 = (p1[0] - gn) * normalN + (p1[1] - ge) * normalE;
  if (d0 === d1) return false;
  if (!((d0 <= 0 && 0 <= d1) || (d1 <= 0 && 0 <= d0))) return false;
  const alpha = -d0 / (d1 - d0);
  if (alpha < 0 || alpha > 1) return false;
  const cn = p0[0] + alpha * (p1[0] - p0[0]);
  const ce = p0[1] + alpha * (p1[1] - p0[1]);
  const ch = p0[2] + alpha * (p1[2] - p0[2]);
  const lat = (cn - gn) * rightN + (ce - ge) * rightE;
  const hw = (gate.width_m || 3.0) * 0.5;
  const hh = (gate.height_m || 3.0) * 0.5;
  return Math.abs(lat) <= hw && Math.abs(ch - gh) <= hh;
}

function raycastOnboardEnvelope2D(north, east, height, boxes, lidarRange = 45, depthRange = 0, camFovDeg = 80, headingDeg = 0) {
  const hits = [];
  const halfFov = camFovDeg * 0.5;
  for (let bDeg = 0; bDeg < 360; bDeg += 6) {
    const rel = (((bDeg - headingDeg) % 360) + 540) % 360 - 180;
    const maxAtB = Math.max(lidarRange, Math.abs(rel) <= halfFov ? depthRange : 0);
    if (maxAtB <= 0.2) continue;
    const rad = bDeg * DEG;
    const dn = Math.cos(rad), de = Math.sin(rad);
    let best = maxAtB + 1;
    let risesTo = 0;
    for (const bx of boxes) {
      if ((bx.top || 0) < height - 1.2 || (bx.bottom || 0) > height + 1.5) continue;
      const t1n = (bx.north[0] - north) / (Math.abs(dn) < 1e-6 ? 1e-6 : dn);
      const t2n = (bx.north[1] - north) / (Math.abs(dn) < 1e-6 ? 1e-6 : dn);
      const t1e = (bx.east[0] - east) / (Math.abs(de) < 1e-6 ? 1e-6 : de);
      const t2e = (bx.east[1] - east) / (Math.abs(de) < 1e-6 ? 1e-6 : de);
      const tmin = Math.max(Math.min(t1n, t2n), Math.min(t1e, t2e));
      const tmax = Math.min(Math.max(t1n, t2n), Math.max(t1e, t2e));
      if (tmax >= Math.max(0.1, tmin) && tmin > 0.1 && tmin < best) {
        best = tmin;
        risesTo = bx.top || 10;
      }
    }
    if (best <= maxAtB) {
      hits.push({ bearing: bDeg, dist: best, risesTo });
    }
  }
  return hits;
}

function interpTraj(pts, t) {
  if (!pts || !pts.length) return null;
  if (t <= pts[0][0]) return [pts[0][1], pts[0][2], pts[0][3] ?? 2.2];
  const last = pts[pts.length - 1];
  if (t >= last[0]) return [last[1], last[2], last[3] ?? 2.2];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if (t >= a[0] && t <= b[0]) {
      const u = (t - a[0]) / Math.max(1e-5, b[0] - a[0]);
      return [
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u,
        (a[3] ?? 2.2) + ((b[3] ?? 2.2) - (a[3] ?? 2.2)) * u,
      ];
    }
  }
  return [last[1], last[2], last[3] ?? 2.2];
}

export function mountTaskAirspace3D(rootEl, bundle, lang = "zh", opts = {}) {
  const zh = lang !== "en";
  const tk = bundle.task;
  const geom = bundle.geometry || {};
  const runs = bundle.runs || [];
  const taskAirframes = Array.isArray(tk.airframes) && tk.airframes.length ? tk.airframes : ["quadrotor"];
  const aircraftSpecs = geom.aircraft_specs || {};
  const handover = geom.handover || null;

  const allBoxes = geom.boxes || [];
  const boxes = allBoxes.filter((b) => (b.top || 0) > 0.15);
  const gates = geom.gates || [];
  const requiredGates = Array.isArray(geom.required_gates) && geom.required_gates.length
    ? geom.required_gates
    : (Array.isArray(tk.evaluator_gates?.required_gates) ? tk.evaluator_gates.required_gates : []);
  const zones = geom.zones || [];
  const orderedZonesReq = Boolean(geom.ordered_zones ?? tk.evaluator_gates?.ordered_zones);
  const radars = geom.radars || [];
  const starts = geom.starts || { A1: [0, 0] };
  const goals = geom.goals || { A1: { point: [40, 0] } };
  const goalTracks = geom.goal_tracks || {};
  const goalMotions = geom.goal_motions || {};
  const allAcNames = Object.keys(starts).length ? Object.keys(starts) : (tk.aircraft_names && tk.aircraft_names.length ? tk.aircraft_names : ["A1"]);
  const primaryAc = allAcNames[0] || "A1";
  const primarySpec = aircraftSpecs[primaryAc] || {};
  const afId = primarySpec.airframe || taskAirframes[0] || "quadrotor";
  const afSpec = SIM_AIRFRAMES[afId] || SIM_AIRFRAMES.quadrotor;
  const primarySensors = primarySpec.sensors || {};
  const tkSensors = Array.isArray(tk.sensors) ? tk.sensors : [];
  const lidarRangeM = primarySensors.lidar_range_m != null
    ? Number(primarySensors.lidar_range_m)
    : ((!Object.keys(primarySensors).length && tkSensors.includes("lidar")) ? 45 : 0);
  const hasDepth = Boolean(primarySensors.has_depth || tkSensors.includes("depth_camera"));
  const hasAirRadar = primarySensors.radar_range_m != null || tkSensors.includes("airborne_radar");
  const depthRangeM = hasDepth ? Math.min(90, Number(primarySensors.depth_max_m || 45)) : 0;
  const camFovDeg = Number(primarySensors.camera_fov_deg || 80);
  const isConeDominant = lidarRangeM < 12 && (depthRangeM > lidarRangeM || hasAirRadar);
  const sensorRangeM = Math.max(
    lidarRangeM,
    depthRangeM,
    (!lidarRangeM && !depthRangeM && hasAirRadar) ? Number(primarySensors.radar_range_m || 90) : 0,
    24
  );
  const sensorFovDeg = isConeDominant
    ? (depthRangeM > 0 ? camFovDeg : Number(primarySensors.radar_fov_deg || 120))
    : 360;
  const scopeTitle = isConeDominant
    ? (lidarRangeM > 0
        ? (zh ? `双目深度锥 + ${lidarRangeM}m 近距圈` : `DEPTH FOV + ${lidarRangeM}m SKIRT`)
        : (zh ? "双目深度前视锥" : "STEREO DEPTH FOV"))
    : (zh ? "机载激光雷达 360°" : "ONBOARD LIDAR 360°");
  const scopeMetaTxt = `${Math.round(sensorRangeM)}m${sensorFovDeg < 359 ? ` · ${Math.round(sensorFovDeg)}°` : ""}`;

  const startPt = starts[primaryAc] || [0, 0];
  const handoverPrimary = handover?.aircraft?.[primaryAc] || null;
  const goalEntry = goals[primaryAc] || Object.values(goals)[0] || { point: [40, 0] };
  const baseGoalPt = goalEntry.point || [40, 0];
  const hasMovingGoal = Boolean(tk.moving_goal || goalEntry.moving || Object.keys(goalMotions).length > 0 || Object.keys(goalTracks).length > 0);
  const semScene = classifyTaskSemanticScene(tk.task_id || tk.slug || "", tk.suite || "", hasMovingGoal);

  const windVec = geom.wind || [0, 0, 0];
  const refTrajs = geom.ref_trajectories || {};
  const refPts = refTrajs[primaryAc] || Object.values(refTrajs)[0] || [];

  let rawRefMaxT = 0;
  let activeMoveEndT = 0;
  for (const ac of Object.keys(refTrajs)) {
    const pts = refTrajs[ac] || [];
    if (!pts.length) continue;
    rawRefMaxT = Math.max(rawRefMaxT, pts[pts.length - 1][0] || 0);
    const lastP = pts[pts.length - 1];
    let acMoveEnd = pts[0][0] || 0;
    for (let k = 1; k < pts.length; k++) {
      if (Math.hypot(pts[k][1] - lastP[1], pts[k][2] - lastP[2], (pts[k][3] ?? 0) - (lastP[3] ?? 0)) > 0.15) {
        acMoveEnd = Math.max(acMoveEnd, pts[k][0]);
      }
    }
    activeMoveEndT = Math.max(activeMoveEndT, acMoveEnd + 1.2);
  }
  const refMaxT = activeMoveEndT > 2.5 ? Math.min(rawRefMaxT || activeMoveEndT, activeMoveEndT) : (rawRefMaxT > 1 ? rawRefMaxT : (tk.rules?.time_limit_s || 30));

  const minReqClearance = Number(tk.evaluator_gates?.min_safe_clearance_m ?? 0.5);
  const goalRadius = Number(tk.rules?.goal_radius_m ?? 2.5);
  const timeLimit = Number(tk.rules?.time_limit_s ?? 60);
  const heightLimit = Number(tk.rules?.height_limit_m ?? 60);
  const speedLimit = Number(tk.rules?.speed_limit_m_s ?? 12);
  const stallSpeed = afSpec.category === "fixed_wing" ? Number(afSpec.envelope?.stall_speed_m_s || 8.5) : 0;

  function evalMovingGoalAt(acName, tSec) {
    const gm = goalMotions[acName];
    if (gm && Array.isArray(gm.start) && gm.start.length >= 2) {
      const vn = Number(gm.velocity?.[0] || 0);
      const ve = Number(gm.velocity?.[1] || 0);
      let n = Number(gm.start[0]) + vn * tSec;
      let e = Number(gm.start[1]) + ve * tSec;
      let dndt = vn;
      let dedt = ve;
      const period = Number(gm.period_s || 0);
      if (period > 1e-6) {
        const w = (2 * Math.PI) / period;
        const ang = w * tSec;
        const an = Number(gm.amplitude?.[0] || 0);
        const ae = Number(gm.amplitude?.[1] || 0);
        n += an * Math.sin(ang);
        e += ae * (Math.cos(ang) - 1);
        dndt += an * w * Math.cos(ang);
        dedt -= ae * w * Math.sin(ang);
      }
      const hdg = Math.hypot(dndt, dedt) > 1e-3 ? Math.atan2(dedt, dndt) / DEG : 0;
      return { n, e, hdg, moving: true };
    }
    const gStatic = (goals[acName] && goals[acName].point) || baseGoalPt;
    const trk = goalTracks[acName];
    if (!trk || trk.length < 2) {
      return { n: gStatic[0], e: gStatic[1], hdg: 0, moving: Boolean(goals[acName]?.moving) };
    }
    const totalDur = Math.max(12, timeLimit);
    const u = clamp(tSec / totalDur, 0, 1) * (trk.length - 1);
    const idx = Math.min(trk.length - 2, Math.floor(u));
    const f = u - idx;
    const p0 = trk[idx], p1 = trk[idx + 1];
    const n = p0[0] + (p1[0] - p0[0]) * f;
    const e = p0[1] + (p1[1] - p0[1]) * f;
    const hdg = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 0.01 ? Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) / DEG : 0;
    return { n, e, hdg, moving: true };
  }

  const refAuditDefects = [];
  const redAc = allAcNames.filter((a) => /^R\d/i.test(a));
  const blueAc = allAcNames.filter((a) => /^B\d/i.test(a));
  const isRedBlueContest = redAc.length > 0 && blueAc.length > 0 && (redAc.length + blueAc.length === allAcNames.length);
  const acReachedGoal = (ac) => {
    const pts = refTrajs[ac];
    const gObj = goals[ac];
    if (!pts || !pts.length || !gObj || !gObj.point || gObj.moving) return true;
    const last = pts[pts.length - 1];
    return Math.hypot(last[1] - gObj.point[0], last[2] - gObj.point[1]) <= goalRadius + 1.5;
  };
  const acFlownDist = (ac) => {
    const pts = refTrajs[ac] || [];
    let d = 0;
    for (let i = 1; i < pts.length; i++) {
      d += Math.hypot(pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2], (pts[i][3] ?? 0) - (pts[i - 1][3] ?? 0));
    }
    return d;
  };
  const contestSideWon = isRedBlueContest && (redAc.every(acReachedGoal) || blueAc.every(acReachedGoal));
  for (const ac of allAcNames) {
    const pts = refTrajs[ac];
    const gObj = goals[ac];
    if (!pts || !pts.length || !gObj || !gObj.point || gObj.moving) continue;
    const last = pts[pts.length - 1];
    const dg = Math.hypot(last[1] - gObj.point[0], last[2] - gObj.point[1]);
    const flown = acFlownDist(ac);
    if (flown < 2.0 || (!contestSideWon && dg > goalRadius + 1.5)) {
      refAuditDefects.push({ ac, dGoal: dg, endH: last[3] ?? 0 });
    }
  }

  function squadronColor(acName, idx = 0) {
    if (/^R\d/i.test(acName)) return { rgb: [0.80, 0.20, 0.20], hex: "#cc3333" };
    if (/^B\d/i.test(acName)) return { rgb: [0.15, 0.38, 0.78], hex: "#2661c7" };
    if (/^C\d/i.test(acName)) return { rgb: [0.80, 0.50, 0.08], hex: "#cc8014" };
    const pal = [
      { rgb: [0.09, 0.46, 0.56], hex: "#17758f" },
      { rgb: [0.16, 0.40, 0.78], hex: "#2966c7" },
      { rgb: [0.76, 0.26, 0.22], hex: "#c24238" },
      { rgb: [0.52, 0.25, 0.68], hex: "#8540ad" },
    ];
    return pal[idx % pal.length];
  }

  function airframeForAc(acName, idx = 0) {
    if (aircraftSpecs[acName]?.airframe) return aircraftSpecs[acName].airframe;
    if (taskAirframes.length === 1) return taskAirframes[0];
    return taskAirframes[idx % taskAirframes.length] || afId;
  }

  let minN = Infinity, maxN = -Infinity, minE = Infinity, maxE = -Infinity;
  const includeNE = (n, e) => {
    if (!Number.isFinite(n) || !Number.isFinite(e)) return;
    minN = Math.min(minN, n); maxN = Math.max(maxN, n);
    minE = Math.min(minE, e); maxE = Math.max(maxE, e);
  };
  Object.values(starts).forEach((p) => includeNE(p[0], p[1]));
  if (handover?.aircraft) {
    Object.values(handover.aircraft).forEach(( row ) => { if (row?.pos) includeNE(row.pos[0], row.pos[1]); });
  }
  Object.values(goals).forEach((g) => { if (g?.point) includeNE(g.point[0], g.point[1]); });
  Object.values(goalTracks).forEach((trk) => (trk || []).forEach((p) => includeNE(p[0], p[1])));
  boxes.forEach((b) => { includeNE(b.north[0], b.east[0]); includeNE(b.north[1], b.east[1]); });
  gates.forEach((g) => includeNE(g.position[0], g.position[1]));
  zones.forEach((z) => { if (z.north && z.east) { includeNE(z.north[0], z.east[0]); includeNE(z.north[1], z.east[1]); } });
  if (!Number.isFinite(minN)) { minN = -20; maxN = 60; minE = -20; maxE = 20; }
  const centerN = (minN + maxN) * 0.5;
  const centerE = (minE + maxE) * 0.5;
  const spanN = Math.max(20, maxN - minN);
  const spanE = Math.max(20, maxE - minE);
  const span = Math.max(28, spanN, spanE);
  const ribbonHalfW = clamp(span * 0.0016, 0.09, 0.24);

  const defaultCmpIds = [];
  const pickFirst = (pred) => {
    const f = runs.find((r) => pred(r) && !defaultCmpIds.includes(r.run_id));
    if (f) defaultCmpIds.push(f.run_id);
  };
  pickFirst((r) => r.regime === "standard" && r.safe_cr >= 1);
  pickFirst((r) => r.regime === "privileged" && r.safe_cr >= 1);
  pickFirst((r) => r.regime === "realtime" && r.safe_cr >= 1);
  pickFirst((r) => r.safe_cr < 1);
  if (!defaultCmpIds.length && runs[0]) defaultCmpIds.push(runs[0].run_id);

  const CMP_PALETTE = [
    { rgb: [0.07, 0.52, 0.36], hex: "#12855c" },
    { rgb: [0.16, 0.38, 0.78], hex: "#2961c7" },
    { rgb: [0.78, 0.22, 0.22], hex: "#c73838" },
    { rgb: [0.54, 0.24, 0.70], hex: "#8a3db3" },
    { rgb: [0.08, 0.52, 0.64], hex: "#1485a3" },
    { rgb: [0.68, 0.36, 0.14], hex: "#ad5c24" },
  ];

  const savedHuman = loadSavedHumanFlight(tk.task_id);

  const initSpawnPos = handoverPrimary?.pos || [startPt[0], startPt[1], afSpec.category === "fixed_wing" ? 12.0 : Math.max(3.2, Number(primarySpec.start?.[2] || 0) || 3.2)];
  let startLookDeg = 0;
  const dGoalN0 = baseGoalPt[0] - initSpawnPos[0];
  const dGoalE0 = baseGoalPt[1] - initSpawnPos[1];
  if (Math.hypot(dGoalN0, dGoalE0) > 2.5) {
    startLookDeg = Math.atan2(dGoalE0, dGoalN0) / DEG;
  } else if (refPts.length >= 4) {
    const p0 = refPts[0];
    const pMid = refPts[Math.min(10, refPts.length - 1)];
    if (Math.hypot(pMid[1] - p0[1], pMid[2] - p0[2]) > 1.0) {
      startLookDeg = Math.atan2(pMid[2] - p0[2], pMid[1] - p0[1]) / DEG;
    }
  }
  const defaultStartCamYaw = (((startLookDeg + 22) % 360) + 360) % 360;
  const defaultStartTarget = [
    initSpawnPos[0] * 0.28 + centerN * 0.72,
    initSpawnPos[1] * 0.28 + centerE * 0.72,
    2.2,
  ];
  const initTab = ["scene", "play", "runs"].includes(opts.initialTab) ? opts.initialTab : "scene";
  const initRegime = ["standard", "privileged", "realtime"].includes(opts.initialRegime) ? opts.initialRegime : "privileged";

  const st = {
    tab: initTab,
    playRegime: initRegime,
    cutawayWalls: true,
    isFullscreen: false,
    camYaw: defaultStartCamYaw,
    camPitch: 39,
    camDist: span * 1.14,
    target: defaultStartTarget.slice(),
    privFollowDrone: false,
    privCamAlignedCtrl: true,
    refT: handover?.sim_time ? Number(handover.sim_time) : 0,
    refPlaying: false,
    cmpRunIds: defaultCmpIds.slice(0, 3),
    cmpRegimeFilter: "all",
    cmpShowRef: true,
    cmpShowHuman: true,
    cmpScrubPct: 100,
    cmpPlaying: false,
    verdict: null,
    simT: handover?.sim_time ? Number(handover.sim_time) : 0,
    x: initSpawnPos[0],
    y: initSpawnPos[1],
    z: initSpawnPos[2],
    vx: handoverPrimary?.vel?.[0] || 0,
    vy: handoverPrimary?.vel?.[1] || 0,
    vz: handoverPrimary?.vel?.[2] || 0,
    yaw: Math.atan2(baseGoalPt[1] - initSpawnPos[1], baseGoalPt[0] - initSpawnPos[0]) / DEG,
    pitch: 0,
    roll: 0,
    gimbalPitch: -5,
    rotorPhase: 0,
    curClearance: 99,
    minClearance: 99,
    flownDistM: 0,
    gatesPassed: new Set(),
    zonesVisited: new Set(),
    orderedZoneIdx: 0,
    zoneDwellS: {},
    heightViolated: false,
    autoWaypoint: null,
    stepImpulseS: 0,
    humanTrail: savedHuman?.trail || [],
    humanMeta: savedHuman || null,
    lastEyeNEH: [centerN - 30, centerE - 30, 30],
    lastTgtNEH: [centerN, centerE, 2],
    lastFovDeg: 44,
    keys: new Set(),
  };

  function resetFlight(clearSavedTrail = false) {
    const t0 = handover?.sim_time ? Number(handover.sim_time) : 0;
    st.simT = t0;
    st.verdict = null;
    st.x = initSpawnPos[0];
    st.y = initSpawnPos[1];
    st.z = initSpawnPos[2];
    const g0 = evalMovingGoalAt(primaryAc, t0);
    st.yaw = handoverPrimary?.vel && Math.hypot(handoverPrimary.vel[0], handoverPrimary.vel[1]) > 0.8
      ? Math.atan2(handoverPrimary.vel[1], handoverPrimary.vel[0]) / DEG
      : Math.atan2(g0.e - st.y, g0.n - st.x) / DEG;
    st.vx = handoverPrimary?.vel?.[0] ?? (afSpec.category === "fixed_wing" ? Math.max(11, stallSpeed * 1.2) * Math.cos(st.yaw * DEG) : 0);
    st.vy = handoverPrimary?.vel?.[1] ?? (afSpec.category === "fixed_wing" ? Math.max(11, stallSpeed * 1.2) * Math.sin(st.yaw * DEG) : 0);
    st.vz = handoverPrimary?.vel?.[2] ?? 0;
    st.pitch = 0;
    st.roll = 0;
    st.minClearance = 99;
    st.flownDistM = 0;
    st.gatesPassed = new Set();
    st.zonesVisited = new Set();
    st.orderedZoneIdx = 0;
    st.zoneDwellS = {};
    st.heightViolated = false;
    st.autoWaypoint = null;
    st.stepImpulseS = 0;
    if (clearSavedTrail || st.tab === "play") {
      st.humanTrail = [[Number(t0.toFixed(2)), st.x, st.y, st.z]];
    }
    if (st.playRegime === "privileged") {
      st.target = defaultStartTarget.slice();
      st.camDist = clamp(span * 1.08, 22, span * 2.2);
      st.camPitch = 44;
      st.camYaw = defaultStartCamYaw;
    }
  }
  if (!st.humanTrail.length) {
    st.humanTrail = [[Number(st.simT.toFixed(2)), initSpawnPos[0], initSpawnPos[1], initSpawnPos[2]]];
  }
  ensureCadAssets();

  const auditBannerHtml = refAuditDefects.length
    ? `<div class="t3d-audit-warn">
         <span>⚠️</span>
         <div>
           <b>${zh ? "题面参考解自动核查提示：" : "Reference Trajectory Audit Notice:"}</b>
           ${zh
             ? `检测到当前导出数据（ref_trajectories）中 ${refAuditDefects.map((d) => `${d.ac} 停在距目标 ${d.dGoal.toFixed(1)}m / 高度 ${d.endH.toFixed(1)}m 处`).join("、")}，未完整飞抵各自终点（系下游导出器多线程锁步采样竞态所致，可向基准维护方提交题面复核 Issue）。`
             : `Exported ref_trajectories shows ${refAuditDefects.map((d) => `${d.ac} stopped ${d.dGoal.toFixed(1)}m from goal`).join(", ")} (downstream exporter lockstep thread starvation).`}
         </div>
       </div>`
    : "";

  rootEl.innerHTML = `
    <div class="task-3d-shell">
      <div class="task-3d-top">
        <div class="seg" id="t3d-tabs">
          <button type="button" class="${st.tab === "scene" ? "on" : ""}" data-t3d-tab="scene">${zh ? `1 · 题目三维空域与参考解${allAcNames.length > 1 ? ` (${allAcNames.length}机)` : ""}` : "1 · 3D Airspace & Reference"}</button>
          <button type="button" class="${st.tab === "play" ? "on" : ""}" data-t3d-tab="play">🎮 ${zh ? "2 · 亲自试飞（三种模式）" : "2 · Fly This Task"}</button>
          <button type="button" class="${st.tab === "runs" ? "on" : ""}" data-t3d-tab="runs">${zh ? `3 · 多智能体与人工航迹对比 (${runs.length})` : `3 · Compare Trajectories (${runs.length})`}</button>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center" id="t3d-subtools"></div>
          <button type="button" class="rv-icon-pill fs-pill" id="t3d-btn-fs" data-ht-fs-btn="1">${zh ? "⤢ 全屏操作" : "⤢ Fullscreen"}</button>
        </div>
      </div>

      <div class="task-3d-hud mono" id="t3d-hud"></div>

      <div class="task-3d-viewport" tabindex="0" id="t3d-stage" style="display:grid;grid-template-columns:minmax(0,1fr) auto;height:470px">
        <div style="position:relative;min-width:0;height:100%">
          <button type="button" class="ht-fs-float-exit" data-ht-fs-exit="1">${zh ? "← 退出全屏 (Esc)" : "← Exit Fullscreen (Esc)"}</button>
          <canvas id="t3d-gl" style="position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab"></canvas>
          <canvas id="t3d-over" style="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none"></canvas>
          <div id="t3d-minimap-box" style="display:none;position:absolute;right:12px;top:12px;width:196px;background:rgba(255,255,255,0.94);border:1px solid var(--line-2);border-radius:6px;overflow:hidden;box-shadow:0 4px 12px rgba(20,24,36,0.08)">
            <div class="mono" style="font-size:10px;padding:4px 8px;border-bottom:1px solid var(--line);color:var(--ink-2);display:flex;justify-content:space-between">
              <span>${zh ? "全景导航图 (点击飞向)" : "PRIVILEGED MAP"}</span>
              <span>N↑</span>
            </div>
            <canvas id="t3d-minimap" style="width:196px;height:152px;display:block;cursor:crosshair"></canvas>
          </div>
          <div class="task-3d-verdict" id="t3d-verdict" hidden></div>
          <div class="hangar-hud-hint mono" id="t3d-hint"></div>
        </div>
        <aside id="t3d-cockpit-side" style="display:none;width:236px;border-left:1px solid var(--line);background:var(--surface);padding:10px;flex-direction:column;gap:8px">
          <div class="mono" style="font-size:10.5px;font-weight:600;color:var(--ink-2);display:flex;justify-content:space-between">
            <span>${scopeTitle}</span>
            <span>${scopeMetaTxt}</span>
          </div>
          <canvas id="t3d-scope" style="width:214px;height:194px;display:block;background:var(--bg);border:1px solid var(--line);border-radius:6px"></canvas>
          <div id="t3d-step-pad" style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px">
            <button type="button" class="btn small" data-step-cmd="turnL" style="padding:0 4px;height:28px;justify-content:center">↶ ${zh ? "左转" : "Turn L"}</button>
            <button type="button" class="btn primary small" data-step-cmd="fwd" style="padding:0 4px;height:28px;justify-content:center">↑ ${zh ? "前进" : "Fwd"}</button>
            <button type="button" class="btn small" data-step-cmd="turnR" style="padding:0 4px;height:28px;justify-content:center">↷ ${zh ? "右转" : "Turn R"}</button>
            <button type="button" class="btn small" data-step-cmd="left" style="padding:0 4px;height:28px;justify-content:center">← ${zh ? "左移" : "Left"}</button>
            <button type="button" class="btn small" data-step-cmd="up" style="padding:0 4px;height:28px;justify-content:center">⇪ ${zh ? "升高" : "Up"}</button>
            <button type="button" class="btn small" data-step-cmd="right" style="padding:0 4px;height:28px;justify-content:center">→ ${zh ? "右移" : "Right"}</button>
          </div>
          <div class="mono muted" id="t3d-clock-explain" style="font-size:10.5px;line-height:1.45"></div>
        </aside>
      </div>

      <div class="task-3d-bottom" id="t3d-bottom"></div>
      <div id="t3d-cmp-workbench" hidden></div>
      ${auditBannerHtml}
    </div>
  `;

  const shellEl = rootEl.querySelector(".task-3d-shell");
  const glCanvas = rootEl.querySelector("#t3d-gl");
  const overCanvas = rootEl.querySelector("#t3d-over");
  const miniBox = rootEl.querySelector("#t3d-minimap-box");
  const miniCanvas = rootEl.querySelector("#t3d-minimap");
  const sidePanel = rootEl.querySelector("#t3d-cockpit-side");
  const scopeCanvas = rootEl.querySelector("#t3d-scope");
  const stageEl = rootEl.querySelector("#t3d-stage");
  const hudEl = rootEl.querySelector("#t3d-hud");
  const subtoolsEl = rootEl.querySelector("#t3d-subtools");
  const bottomEl = rootEl.querySelector("#t3d-bottom");
  const cmpWorkbenchEl = rootEl.querySelector("#t3d-cmp-workbench");
  const verdictEl = rootEl.querySelector("#t3d-verdict");
  const hintEl = rootEl.querySelector("#t3d-hint");
  const glCtx = createCadWebGLContext(glCanvas);

  const fsCtrl = bindFullscreenToggle(() => shellEl, st, zh);
  rootEl.querySelector("#t3d-btn-fs")?.addEventListener("click", () => {
    fsCtrl.toggle();
    stageEl.focus();
  });

  function persistCurrentHumanFlight(outcomeLabel) {
    if (st.humanTrail.length < 3 || st.flownDistM < 0.8) return;
    const rec = {
      trail: st.humanTrail.slice(),
      regime: st.playRegime,
      simT: Number(st.simT.toFixed(1)),
      minClearance: Number((st.minClearance > 50 ? 0 : st.minClearance).toFixed(2)),
      flownDistM: Number(st.flownDistM.toFixed(1)),
      outcome: outcomeLabel || (st.verdict ? st.verdict.kind : "in_progress"),
    };
    st.humanMeta = rec;
    saveHumanFlightRecord(tk.task_id, rec);
  }

  function switchToTab(nextTab) {
    if (st.tab === "play" && nextTab !== "play") {
      persistCurrentHumanFlight();
    }
    st.tab = nextTab;
    rootEl.querySelectorAll("[data-t3d-tab]").forEach((b) => b.classList.toggle("on", b.dataset.t3dTab === nextTab));
    if (nextTab === "play") {
      resetFlight(true);
      setTimeout(() => stageEl.focus(), 20);
    } else if (nextTab === "runs") {
      if (st.humanMeta || st.humanTrail.length >= 4) st.cmpShowHuman = true;
    }
    updateControlsUI();
  }

  function buildArenaMesh(cutaway) {
    const wb = makeWorldBuilder();
    const pad = 60;
    const n0 = Math.floor((minN - pad) / 20) * 20, n1 = Math.ceil((maxN + pad) / 20) * 20;
    const e0 = Math.floor((minE - pad) / 20) * 20, e1 = Math.ceil((maxE + pad) / 20) * 20;

    const baseFloorCol = semScene.isMaritime && boxes.length === 0
      ? [0.80, 0.88, 0.94]
      : semScene.isForest
      ? [0.87, 0.91, 0.87]
      : [0.895, 0.912, 0.935];
    const altTileCol = semScene.isMaritime && boxes.length === 0
      ? [0.83, 0.90, 0.955]
      : semScene.isForest
      ? [0.895, 0.93, 0.895]
      : [0.925, 0.938, 0.952];

    wb.quad(G(n0 - 200, e0 - 200, -0.04), G(n0 - 200, e1 + 200, -0.04), G(n1 + 200, e1 + 200, -0.04), G(n1 + 200, e0 - 200, -0.04), baseFloorCol, 1);

    const tile = span > 140 ? 20 : 10;
    for (let n = n0; n < n1; n += tile) {
      for (let e = e0; e < e1; e += tile) {
        if (((Math.round(n / tile) + Math.round(e / tile)) & 1) === 0) {
          wb.quad(G(n, e, -0.01), G(n, e + tile, -0.01), G(n + tile, e + tile, -0.01), G(n + tile, e, -0.01), altTileCol, 1);
        }
      }
    }
    const gridCol = semScene.isMaritime && boxes.length === 0 ? [0.64, 0.77, 0.87] : [0.74, 0.78, 0.84];
    for (let n = n0; n <= n1; n += tile) wb.line(G(n, e0, 0.01), G(n, e1, 0.01), gridCol, 0.6);
    for (let e = e0; e <= e1; e += tile) wb.line(G(n0, e, 0.01), G(n1, e, 0.01), gridCol, 0.6);

    for (const b of boxes) {
      const lenN = b.north[1] - b.north[0];
      const lenE = b.east[1] - b.east[0];
      const low = Math.max(0, b.bottom || 0);
      const isOuterEnclosure = (lenN > spanN * 0.58 || lenE > spanE * 0.58) && low < 0.5;

      if (semScene.isForest && !isOuterEnclosure) {
        if (appendForestObstacle3D(wb, b, cutaway)) continue;
      }

      if (cutaway && low > 0 && lenN > spanN * 0.58 && lenE > spanE * 0.58) {
        wb.boxNEH(...b.north, ...b.east, low, b.top, [0.78, 0.83, 0.89], 0.045, [0.42, 0.48, 0.58], 0.25);
      } else if (cutaway && isOuterEnclosure) {
        wb.boxNEH(b.north[0], b.north[1], b.east[0], b.east[1], low, Math.min(b.top, 1.8), [0.72, 0.76, 0.82], 1.0, [0.36, 0.42, 0.50], 0.55);
        if (b.top > 1.8) {
          wb.boxNEH(b.north[0], b.north[1], b.east[0], b.east[1], 1.8, b.top, [0.78, 0.83, 0.89], 0.14, [0.42, 0.48, 0.58], 0.25);
        }
      } else {
        wb.boxNEH(b.north[0], b.north[1], b.east[0], b.east[1], low, b.top, [0.64, 0.70, 0.78], 1.0, [0.22, 0.28, 0.36], 0.78);
      }
    }

    for (const g of gates) {
      const [gn, ge, gh] = g.position;
      const hw = (g.width_m || 3.4) * 0.5, hh = (g.height_m || 3.0) * 0.5, bar = 0.22;
      const turn = (g.heading_deg || 0) * DEG, fn = Math.cos(turn), fe = Math.sin(turn), rn = -fe, re = fn;
      const c = [0.85, 0.42, 0.12];
      const p = (a, r, u) => G(gn + fn * a + rn * r, ge + fe * a + re * r, Math.max(0.05, gh + u));
      wb.quad(p(0, -hw - bar, -hh), p(0, -hw, -hh), p(0, -hw, hh), p(0, -hw - bar, hh), c, 1);
      wb.quad(p(0, hw, -hh), p(0, hw + bar, -hh), p(0, hw + bar, hh), p(0, hw, hh), c, 1);
      wb.quad(p(0, -hw - bar, hh), p(0, hw + bar, hh), p(0, hw + bar, hh + bar), p(0, -hw - bar, hh + bar), c, 1);
      wb.quad(p(0, -hw - bar, -hh - bar), p(0, hw + bar, -hh - bar), p(0, hw + bar, -hh), p(0, -hw - bar, -hh), c, 1);
    }

    for (const z of zones) {
      if (!z.north || !z.east) continue;
      wb.boxNEH(z.north[0], z.north[1], z.east[0], z.east[1], Math.max(0.05, z.bottom || 0), z.top || 6, [0.16, 0.58, 0.44], 0.14, [0.12, 0.52, 0.38], 0.55);
    }

    for (const rd of radars) {
      const pos = rd.position || [0, 0, 0];
      wb.boxNEH(pos[0] - 0.55, pos[0] + 0.55, pos[1] - 0.55, pos[1] + 0.55, 0, (pos[2] || 0) + 5.2, [0.34, 0.38, 0.48], 1, [0.18, 0.22, 0.30], 0.8);
      wb.ring(pos[0], pos[1], (pos[2] || 0) + 5.4, 2.2, [0.54, 0.28, 0.68], 0.9, 28);
    }

    Object.values(goalTracks).forEach((trk) => {
      if (!trk || trk.length < 2) return;
      for (let i = 0; i < trk.length - 1; i++) {
        wb.line(G(trk[i][0], trk[i][1], 0.05), G(trk[i + 1][0], trk[i + 1][1], 0.05), [0.12, 0.54, 0.40], 0.65);
      }
    });

    allAcNames.forEach((ac, idx) => {
      const sp = starts[ac];
      const sc = squadronColor(ac, idx).rgb;
      if (sp) {
        wb.disk(sp[0], sp[1], 0.04, 1.8, sc, 0.28, 24, wb.glass);
        wb.ring(sp[0], sp[1], 0.06, 2.0, sc, 0.92, 28);
      }
      const gObj = goals[ac];
      const isMov = Boolean(gObj?.moving || goalTracks[ac]?.length > 1 || hasMovingGoal);
      if (gObj?.point && !isMov) {
        const gp = gObj.point;
        const gc = allAcNames.length > 1 ? sc : [0.12, 0.56, 0.38];
        wb.disk(gp[0], gp[1], 0.04, goalRadius, gc, 0.26, 32, wb.glass);
        wb.ring(gp[0], gp[1], 0.07, goalRadius, gc, 0.95, 36);
        wb.boxNEH(gp[0] - 0.22, gp[0] + 0.22, gp[1] - 0.22, gp[1] + 0.22, 0, 16, gc, 0.28, gc, 0.5);
      }
    });

    return wb;
  }

  const arenaCutaway = buildArenaMesh(true);
  const arenaSolid = buildArenaMesh(false);

  function getMinimapTransform(w, h) {
    const pad = Math.max(8, span * 0.12);
    const s = Math.min((w - 20) / (spanE + pad * 2), (h - 20) / (spanN + pad * 2));
    return {
      toXY: (n, e) => [w * 0.5 + (e - centerE) * s, h * 0.5 - (n - centerN) * s],
      toNE: (x, y) => [centerN - (y - h * 0.5) / s, centerE + (x - w * 0.5) / s],
      scale: s,
    };
  }

  miniCanvas.addEventListener("pointerdown", (e) => {
    if (st.tab !== "play" || st.playRegime !== "privileged") return;
    const rect = miniCanvas.getBoundingClientRect();
    const tr = getMinimapTransform(rect.width, rect.height);
    const [tn, te] = tr.toNE(e.clientX - rect.left, e.clientY - rect.top);
    if (st.verdict) {
      resetFlight(true);
      verdictEl.hidden = true;
    }
    st.autoWaypoint = [tn, te];
    stageEl.focus();
  });

  rootEl.querySelectorAll("[data-step-cmd]").forEach((btn) => {
    btn.onclick = () => {
      if (st.verdict) { resetFlight(true); verdictEl.hidden = true; }
      const cmd = btn.getAttribute("data-step-cmd");
      if (cmd === "turnL") st.yaw -= 25;
      else if (cmd === "turnR") st.yaw += 25;
      else if (cmd === "fwd") {
        const hr = st.yaw * DEG;
        st.vx = Math.cos(hr) * 4.5; st.vy = Math.sin(hr) * 4.5;
      } else if (cmd === "left") {
        const hr = (st.yaw - 90) * DEG;
        st.vx = Math.cos(hr) * 3.8; st.vy = Math.sin(hr) * 3.8;
      } else if (cmd === "right") {
        const hr = (st.yaw + 90) * DEG;
        st.vx = Math.cos(hr) * 3.8; st.vy = Math.sin(hr) * 3.8;
      } else if (cmd === "up") {
        st.z = clamp(st.z + 1.2, 1.0, 16.0);
      }
      st.stepImpulseS = 0.45;
      stageEl.focus();
    };
  });

  function renderComparisonWorkbench() {
    if (st.tab !== "runs") {
      cmpWorkbenchEl.hidden = true;
      cmpWorkbenchEl.innerHTML = "";
      return;
    }
    cmpWorkbenchEl.hidden = false;
    const hasMyFlight = Boolean(st.humanMeta || st.humanTrail.length >= 4);
    const myMeta = st.humanMeta;
    const myBadgeTxt = myMeta
      ? `${zh ? "★ 我的试飞航路" : "★ My Flight"} (${myMeta.regime} · ${myMeta.simT}s · ${zh ? "净空" : "clr"} ${myMeta.minClearance}m)`
      : (zh ? "★ 我的试飞航路 (先去 Tab 2 试飞即可生成)" : "★ My Flight (Fly in Tab 2 first)");

    const filteredRuns = st.cmpRegimeFilter === "all"
      ? runs
      : runs.filter((r) => r.regime === st.cmpRegimeFilter);

    const runChipsHtml = filteredRuns.map((r) => {
      const selIdx = st.cmpRunIds.indexOf(r.run_id);
      const isOn = selIdx >= 0;
      const colHex = isOn ? CMP_PALETTE[selIdx % CMP_PALETTE.length].hex : "#9aa3b2";
      const statusTag = r.safe_cr >= 1 ? "✓Safe" : (r.sr >= 1 ? "!Unsafe" : "✗Fail");
      const clrTxt = r.min_clearance_m != null ? ` · ${Number(r.min_clearance_m).toFixed(1)}m` : "";
      return `
        <div class="t3d-cmp-chip ${isOn ? "on" : ""}" style="--chip-col:${colHex}" data-cmp-toggle-run="${r.run_id}">
          <span class="t3d-cmp-dot"></span>
          <span>${r.display_name} · ${r.regime} · ${statusTag}${clrTxt}</span>
          <a class="t3d-cmp-link" href="#/run/${encodeURIComponent(r.run_id)}" title="${zh ? "打开该场逐步回放" : "Open step-by-step replay"}">${zh ? "回放↗" : "Replay↗"}</a>
        </div>
      `;
    }).join("");

    cmpWorkbenchEl.innerHTML = `
      <div class="t3d-cmp-panel">
        <div class="t3d-cmp-head">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <span class="mono" style="font-size:11px;font-weight:700;color:var(--ink-2)">${zh ? "叠加图层：" : "LAYERS:"}</span>
            <button type="button" class="t3d-cmp-chip ${st.cmpShowRef ? "on" : ""}" style="--chip-col:#17758f" id="t3d-cmp-tog-ref">
              <span class="t3d-cmp-dot"></span>
              <span>${zh ? "正样本参考航路 (虚线带)" : "Reference Route (Dashed)"}</span>
            </button>
            <button type="button" class="t3d-cmp-chip ${hasMyFlight && st.cmpShowHuman ? "on" : ""}" style="--chip-col:#d97706;${hasMyFlight ? "" : "opacity:0.65"}" id="t3d-cmp-tog-human">
              <span class="t3d-cmp-dot"></span>
              <span>${myBadgeTxt}</span>
            </button>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">
            <div class="seg" style="padding:2px">
              ${[
                ["all", zh ? `全部 (${runs.length})` : `All (${runs.length})`],
                ["standard", zh ? "标准盲测" : "Standard"],
                ["privileged", zh ? "全景明卷" : "Privileged"],
                ["realtime", zh ? "实时流逝" : "Realtime"],
              ].map(([k, lbl]) => `<button type="button" class="${st.cmpRegimeFilter === k ? "on" : ""}" data-cmp-reg-filter="${k}" style="font-size:11px;padding:2px 7px">${lbl}</button>`).join("")}
            </div>
            ${st.cmpRunIds.length ? `<button type="button" class="rv-icon-pill" id="t3d-cmp-clear">${zh ? "清空选中 AI" : "Clear AI"}</button>` : ""}
          </div>
        </div>
        ${runs.length
          ? `<div class="mono muted" style="font-size:11px">${zh ? `点选下方任意 Agent 配置即可同屏叠加三维航迹（当前已叠加 ${st.cmpRunIds.length} 条 AI 航迹，最多同时叠加 6 条）：` : `Click any Agent run below to overlay up to 6 3D trajectories (${st.cmpRunIds.length} active):`}</div>
             <div class="t3d-cmp-chips">${runChipsHtml}</div>`
          : `<div class="mono muted" style="font-size:11.5px">${zh ? "本题暂无已录制的 AI 试飞记录；你仍可在「亲自试飞」中飞出自己的航迹并与正样本参考航路同屏对比。" : "No recorded AI runs yet; fly in Tab 2 to compare your route against the reference trajectory."}</div>`}
      </div>
    `;

    cmpWorkbenchEl.querySelector("#t3d-cmp-tog-ref")?.addEventListener("click", () => {
      st.cmpShowRef = !st.cmpShowRef;
      renderComparisonWorkbench();
    });
    cmpWorkbenchEl.querySelector("#t3d-cmp-tog-human")?.addEventListener("click", () => {
      if (!hasMyFlight) {
        switchToTab("play");
        return;
      }
      st.cmpShowHuman = !st.cmpShowHuman;
      renderComparisonWorkbench();
    });
    cmpWorkbenchEl.querySelectorAll("[data-cmp-reg-filter]").forEach((b) => {
      b.onclick = () => {
        st.cmpRegimeFilter = b.getAttribute("data-cmp-reg-filter");
        renderComparisonWorkbench();
      };
    });
    cmpWorkbenchEl.querySelector("#t3d-cmp-clear")?.addEventListener("click", () => {
      st.cmpRunIds = [];
      renderComparisonWorkbench();
    });
    cmpWorkbenchEl.querySelectorAll("[data-cmp-toggle-run]").forEach((chip) => {
      chip.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        const rid = chip.getAttribute("data-cmp-toggle-run");
        const idx = st.cmpRunIds.indexOf(rid);
        if (idx >= 0) {
          st.cmpRunIds.splice(idx, 1);
        } else {
          if (st.cmpRunIds.length >= 6) st.cmpRunIds.shift();
          st.cmpRunIds.push(rid);
        }
        renderComparisonWorkbench();
      });
    });
  }

  function updateControlsUI() {
    const isLocalSeat = st.tab === "play" && (st.playRegime === "standard" || st.playRegime === "realtime");
    sidePanel.style.display = isLocalSeat ? "flex" : "none";
    miniBox.style.display = (st.tab === "play" && st.playRegime === "privileged") ? "block" : "none";
    renderComparisonWorkbench();

    if (st.tab === "scene") {
      verdictEl.hidden = true;
      subtoolsEl.innerHTML = `
        <button type="button" class="rv-icon-pill ${st.cutawayWalls ? "on" : ""}" id="t3d-cutaway">${zh ? `外围封墙/林冠剖面: ${st.cutawayWalls ? "开" : "关"}` : `Cutaway: ${st.cutawayWalls ? "ON" : "OFF"}`}</button>
        <button type="button" class="rv-icon-pill" id="t3d-startview">${zh ? "🎯 起点追尾视角" : "🎯 Behind START"}</button>
        <button type="button" class="rv-icon-pill" id="t3d-fit">${zh ? "看全空域" : "Fit All"}</button>
        <button type="button" class="rv-icon-pill" id="t3d-topview">${zh ? "正交俯视" : "Top View"}</button>
      `;
      bottomEl.innerHTML = `
        <button type="button" class="btn small" id="t3d-ref-play">${st.refPlaying ? "⏸" : "▶"} ${zh ? "从头播放正样本参考解" : "Play Reference from Start"}</button>
        <button type="button" class="rv-icon-pill" id="t3d-ref-zero" title="${zh ? "回到 0.0s 起点" : "Rewind to 0.0s"}">⏮ 0.0s</button>
        <input type="range" min="0" max="1000" value="${Math.round((st.refT / Math.max(0.1, refMaxT)) * 1000)}" id="t3d-ref-scrub" style="flex:1;accent-color:var(--std)">
        <span class="mono" id="t3d-ref-lbl">${st.refT.toFixed(1)}s / ${refMaxT.toFixed(1)}s</span>
      `;
      hintEl.textContent = zh
        ? "WebGL 三维空域：默认停在 0.0s 起点并完整展示参考航路虚线带 · 拖拽 360° 旋转 · 右键或 Shift+拖拽任意平移 · 滚轮无级推拉"
        : "Starts at 0.0s with full reference route preview · Drag to orbit · Right/Shift+Drag pan · Scroll zoom";

      rootEl.querySelector("#t3d-cutaway").onclick = () => {
        st.cutawayWalls = !st.cutawayWalls;
        updateControlsUI();
      };
      rootEl.querySelector("#t3d-startview").onclick = () => {
        st.target = [startPt[0] + Math.cos(startLookDeg * DEG) * Math.min(10, span * 0.16), startPt[1] + Math.sin(startLookDeg * DEG) * Math.min(10, span * 0.16), 2.6];
        st.camDist = clamp(span * 0.62, 16, 85);
        st.camPitch = 30;
        st.camYaw = (((startLookDeg + 14) % 360) + 360) % 360;
      };
      rootEl.querySelector("#t3d-fit").onclick = () => {
        st.target = defaultStartTarget.slice(); st.camDist = span * 1.14; st.camPitch = 39; st.camYaw = defaultStartCamYaw;
      };
      rootEl.querySelector("#t3d-topview").onclick = () => {
        st.target = [centerN, centerE, 0]; st.camPitch = 88.8; st.camYaw = 0; st.camDist = span * 1.18;
      };
      rootEl.querySelector("#t3d-ref-zero").onclick = () => {
        st.refPlaying = false;
        st.refT = 0;
        updateControlsUI();
      };
      rootEl.querySelector("#t3d-ref-play").onclick = () => {
        st.refPlaying = !st.refPlaying;
        if (st.refPlaying && st.refT >= refMaxT * 0.98) st.refT = 0;
        updateControlsUI();
      };
      rootEl.querySelector("#t3d-ref-scrub").oninput = (e) => {
        st.refPlaying = false;
        st.refT = (Number(e.target.value) / 1000) * refMaxT;
        rootEl.querySelector("#t3d-ref-lbl").textContent = `${st.refT.toFixed(1)}s / ${refMaxT.toFixed(1)}s`;
      };
    } else if (st.tab === "play") {
      const privTools = st.playRegime === "privileged"
        ? `
          <button type="button" class="rv-icon-pill ${st.privFollowDrone ? "on" : ""}" id="t3d-priv-follow" title="${zh ? "开启后镜头自动跟随飞机；右键或 Shift+拖拽画布随时切回自由全局漫游" : "Toggle camera follow vs free global roam"}">🎯 ${st.privFollowDrone ? (zh ? "镜头: 跟随飞机" : "Cam: Follow") : (zh ? "镜头: 自由全局漫游" : "Cam: Free Global")}</button>
          <button type="button" class="rv-icon-pill" id="t3d-priv-fit">🗺 ${zh ? "全局俯瞰" : "Fit Arena"}</button>
          <button type="button" class="rv-icon-pill ${st.privCamAlignedCtrl ? "on" : ""}" id="t3d-priv-ctrlframe" title="${zh ? "顺屏幕视角：按 W 永远朝屏幕前方飞（上帝视角最直觉）；也可切回按机头坐标系" : "Screen-aligned WASD vs Nose-aligned WASD"}">🧭 ${st.privCamAlignedCtrl ? (zh ? "WASD: 顺屏幕视角" : "WASD: Screen") : (zh ? "WASD: 按机头朝向" : "WASD: Nose")}</button>
        `
        : "";

      subtoolsEl.innerHTML = `
        <div class="seg" style="padding:2px">
          <button type="button" class="${st.playRegime === "standard" ? "on" : ""}" data-play-reg="standard">● ${zh ? "标准模式 (局部+锁步)" : "Standard"}</button>
          <button type="button" class="${st.playRegime === "realtime" ? "on" : ""}" data-play-reg="realtime">● ${zh ? "实时模式 (局部+连续风)" : "Realtime"}</button>
          <button type="button" class="${st.playRegime === "privileged" ? "on" : ""}" data-play-reg="privileged">● ${zh ? "全景模式 (自由上帝视角)" : "Privileged (God's-Eye)"}</button>
        </div>
        ${privTools}
        <button type="button" class="btn small" id="t3d-restart">↺ ${zh ? "重飞 (R)" : "Reset (R)"}</button>
        <button type="button" class="btn primary small" id="t3d-go-compare">📊 ${zh ? "去与 AI / 参考航路对比 →" : "Compare My Route →"}</button>
      `;

      const modeDesc = st.playRegime === "standard"
        ? (zh ? `【标准模式】与智能体一致：仅局部视野与右侧 ${scopeTitle} (${scopeMetaTxt})；松手即锁步暂停。` : `Standard Mode: Local view + ${scopeTitle} (${scopeMetaTxt}); lockstep clock pauses when idle.`)
        : st.playRegime === "realtime"
        ? (zh ? `【实时模式】局部视野 (${scopeMetaTxt}) + 连续物理时钟！松手思考时仍受风场 (${tk.wind_speed_m_s}m/s) 吹偏。` : `Realtime Mode: Local view (${scopeMetaTxt}) + continuous clock & live wind (${tk.wind_speed_m_s}m/s).`)
        : (zh ? "【全景上帝视角】无死角自由全局视角：滚轮自由推拉远近、左键 360° 旋转、右键/Shift+拖拽全图任意平移；双击 3D 地面或点右上小地图自动飞往该点，W/A/S/D 顺着当前屏幕方向丝滑操控！" : "Privileged God's-Eye: Unconstrained zoom/orbit/pan across the entire map. Double-click 3D ground or click minimap to fly there, or steer smoothly with screen-aligned WASD!");

      bottomEl.innerHTML = `
        <span class="mono" style="font-size:12px;color:var(--ink-2)">${modeDesc}</span>
        <span class="mono muted" style="font-size:11.5px;margin-left:auto">${zh ? `限高 ${heightLimit}m · 限速 ${speedLimit}m/s · W/A/S/D 飞行 · Q/E 转向 · 空格/Shift 升降 · R 重飞` : `MaxAlt ${heightLimit}m · MaxSpd ${speedLimit}m/s · WASD fly · Q/E yaw · Space/Shift alt · R reset`}</span>
      `;
      hintEl.textContent = st.playRegime === "privileged"
        ? (zh ? "自由上帝视角：左键旋转 · 右键(或Shift+左键)全图平移 · 滚轮无级缩放 · 双击3D地面或点右上小地图自动飞向目标 · W/A/S/D 顺屏幕方向直觉飞行" : "Free God's-Eye: Drag orbit · Right/Shift-drag pan anywhere · Wheel zoom · Double-click 3D floor to fly there · WASD screen-aligned flight")
        : (zh ? `座舱机载传感器视野 (量程 ${scopeMetaTxt}) · 看右侧 ${scopeTitle} 避障并完成任务门禁` : `Cockpit onboard sensor window (${scopeMetaTxt}) · Use ${scopeTitle} to avoid obstacles`);

      const clockExp = rootEl.querySelector("#t3d-clock-explain");
      if (clockExp) {
        clockExp.textContent = st.playRegime === "standard"
          ? (zh ? "⏱ 锁步时钟：松开键盘或步进按钮时，物理时间自动暂停，方便你看雷达规划下一步。" : "⏱ Lockstep: Clock pauses when idle so you can read LiDAR calmly.")
          : (zh ? "⏱ 实时连续时钟：物理时间持续流逝！停下思考时侧风与阵风会吹偏机身。" : "⏱ Realtime: Clock never stops; wind drifts your aircraft while idle!");
      }

      rootEl.querySelectorAll("[data-play-reg]").forEach((b) => {
        b.onclick = () => {
          persistCurrentHumanFlight();
          st.playRegime = b.getAttribute("data-play-reg");
          resetFlight(true);
          verdictEl.hidden = true;
          updateControlsUI();
          stageEl.focus();
        };
      });
      rootEl.querySelector("#t3d-priv-follow")?.addEventListener("click", () => {
        st.privFollowDrone = !st.privFollowDrone;
        if (st.privFollowDrone) st.camDist = clamp(st.camDist, 10, Math.max(45, span * 0.65));
        updateControlsUI();
        stageEl.focus();
      });
      rootEl.querySelector("#t3d-priv-fit")?.addEventListener("click", () => {
        st.privFollowDrone = false;
        st.target = [centerN, centerE, 2];
        st.camDist = span * 1.16;
        st.camPitch = 58;
        updateControlsUI();
        stageEl.focus();
      });
      rootEl.querySelector("#t3d-priv-ctrlframe")?.addEventListener("click", () => {
        st.privCamAlignedCtrl = !st.privCamAlignedCtrl;
        updateControlsUI();
        stageEl.focus();
      });
      rootEl.querySelector("#t3d-restart").onclick = () => {
        resetFlight(true);
        verdictEl.hidden = true;
        updateControlsUI();
        stageEl.focus();
      };
      rootEl.querySelector("#t3d-go-compare").onclick = () => {
        persistCurrentHumanFlight();
        st.cmpShowHuman = true;
        switchToTab("runs");
      };
    } else {
      verdictEl.hidden = true;
      subtoolsEl.innerHTML = `
        <button type="button" class="rv-icon-pill ${st.cutawayWalls ? "on" : ""}" id="t3d-cmp-cutaway">${zh ? `外围封墙/林冠剖面: ${st.cutawayWalls ? "开" : "关"}` : `Cutaway: ${st.cutawayWalls ? "ON" : "OFF"}`}</button>
        <button type="button" class="rv-icon-pill" id="t3d-cmp-fit">${zh ? "看全空域" : "Fit All"}</button>
        <button type="button" class="rv-icon-pill" id="t3d-cmp-top">${zh ? "正交俯视" : "Top View"}</button>
      `;
      bottomEl.innerHTML = `
        <button type="button" class="btn small" id="t3d-cmp-play">${st.cmpPlaying ? "⏸" : "▶"} ${zh ? "同步动态竞速回放" : "Sync Race Replay"}</button>
        <input type="range" min="0" max="100" value="${Math.round(st.cmpScrubPct)}" id="t3d-cmp-scrub" style="flex:1;accent-color:var(--std)">
        <span class="mono" id="t3d-cmp-lbl">${Math.round(st.cmpScrubPct)}% ${zh ? "航程进度" : "progress"}</span>
      `;
      hintEl.textContent = zh
        ? "三维多航迹同屏对比：拖拽 360° 旋转 · 右键/Shift+拖拽平移 · 滚轮缩放 · 下方点选任意多个 AI 配置与你的试飞航迹及正样本参考解叠加比较"
        : "3D Multi-Trajectory Comparison: Orbit, pan, zoom, and toggle multiple AI configs + Your Flight + Reference Route below";

      rootEl.querySelector("#t3d-cmp-cutaway").onclick = () => {
        st.cutawayWalls = !st.cutawayWalls;
        updateControlsUI();
      };
      rootEl.querySelector("#t3d-cmp-fit").onclick = () => {
        st.target = defaultStartTarget.slice(); st.camDist = span * 1.14; st.camPitch = 39; st.camYaw = defaultStartCamYaw;
      };
      rootEl.querySelector("#t3d-cmp-top").onclick = () => {
        st.target = [centerN, centerE, 0]; st.camPitch = 88.8; st.camYaw = 0; st.camDist = span * 1.18;
      };
      rootEl.querySelector("#t3d-cmp-play").onclick = () => {
        st.cmpPlaying = !st.cmpPlaying;
        if (st.cmpPlaying && st.cmpScrubPct >= 99) st.cmpScrubPct = 0;
        updateControlsUI();
      };
      rootEl.querySelector("#t3d-cmp-scrub").oninput = (e) => {
        st.cmpPlaying = false;
        st.cmpScrubPct = Number(e.target.value);
        rootEl.querySelector("#t3d-cmp-lbl").textContent = `${Math.round(st.cmpScrubPct)}% ${zh ? "航程进度" : "progress"}`;
      };
    }
  }

  rootEl.querySelectorAll("[data-t3d-tab]").forEach((btn) => {
    btn.onclick = () => switchToTab(btn.dataset.t3dTab);
  });
  updateControlsUI();

  let dragging = false, panDrag = false, lx = 0, ly = 0;
  glCanvas.addEventListener("contextmenu", (e) => e.preventDefault());
  glCanvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    panDrag = e.shiftKey || e.button !== 0;
    lx = e.clientX; ly = e.clientY;
    glCanvas.setPointerCapture(e.pointerId);
    stageEl.focus();
  });
  glCanvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    lx = e.clientX; ly = e.clientY;
    if (st.tab === "play" && st.playRegime !== "privileged") {
      st.yaw += dx * 0.28;
      st.gimbalPitch = clamp(st.gimbalPitch - dy * 0.22, -45, 25);
    } else if (panDrag) {
      if (st.tab === "play" && st.playRegime === "privileged" && st.privFollowDrone) {
        st.privFollowDrone = false;
        st.target = [st.x, st.y, Math.max(1, st.z * 0.5)];
        const fBtn = rootEl.querySelector("#t3d-priv-follow");
        if (fBtn) {
          fBtn.classList.remove("on");
          fBtn.textContent = `🎯 ${zh ? "镜头: 自由全局漫游" : "Cam: Free Global"}`;
        }
      }
      const yr = st.camYaw * DEG, sc = st.camDist * 0.0022;
      st.target[0] += (Math.cos(yr) * dy + Math.sin(yr) * dx) * sc;
      st.target[1] += (Math.sin(yr) * dy - Math.cos(yr) * dx) * sc;
    } else {
      st.camYaw = (st.camYaw - dx * 0.4 + 360) % 360;
      st.camPitch = clamp(st.camPitch + dy * 0.34, 4, 89.4);
    }
  });
  glCanvas.addEventListener("pointerup", () => { dragging = false; });
  glCanvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    st.camDist = clamp(st.camDist * (e.deltaY > 0 ? 1.09 : 0.91), 1.4, span * 4.2);
  }, { passive: false });

  glCanvas.addEventListener("dblclick", (e) => {
    if (st.tab !== "play" || st.playRegime !== "privileged") return;
    const rect = glCanvas.getBoundingClientRect();
    const hit = unprojectScreenToGroundNE(
      st.lastEyeNEH,
      st.lastTgtNEH,
      st.lastFovDeg,
      rect.width,
      rect.height,
      e.clientX - rect.left,
      e.clientY - rect.top,
      0
    );
    if (hit) {
      if (st.verdict) {
        resetFlight(true);
        verdictEl.hidden = true;
      }
      st.autoWaypoint = [clamp(hit[0], minN - 25, maxN + 25), clamp(hit[1], minE - 25, maxE + 25)];
      stageEl.focus();
    }
  });

  const onKeyDown = (e) => {
    if (!document.body.contains(rootEl)) return;
    if (st.tab !== "play") return;
    const activeTag = document.activeElement?.tagName || "";
    if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") return;
    const k = e.key.toLowerCase();
    if (["w", "a", "s", "d", "q", "e", " ", "shift", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
      e.preventDefault();
      st.keys.add(k);
      st.autoWaypoint = null;
    } else if (k === "r") {
      resetFlight(true);
      verdictEl.hidden = true;
      updateControlsUI();
    }
  };
  const onKeyUp = (e) => st.keys.delete(e.key.toLowerCase());
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  let rafId = 0;
  let lastFrameMs = performance.now();
  function tick(nowMs = performance.now()) {
    if (!document.body.contains(rootEl)) {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      fsCtrl.cleanup();
      return;
    }
    const dt = clamp((nowMs - lastFrameMs) / 1000, 0.006, 0.05);
    lastFrameMs = nowMs;
    st.rotorPhase += 0.45;

    if (st.tab === "scene" && st.refPlaying) {
      st.refT += dt * 1.45;
      if (st.refT >= refMaxT) {
        st.refT = refMaxT;
        st.refPlaying = false;
        updateControlsUI();
      } else {
        const scrub = rootEl.querySelector("#t3d-ref-scrub");
        const lbl = rootEl.querySelector("#t3d-ref-lbl");
        if (scrub) scrub.value = String(Math.round((st.refT / Math.max(0.1, refMaxT)) * 1000));
        if (lbl) lbl.textContent = `${st.refT.toFixed(1)}s / ${refMaxT.toFixed(1)}s`;
      }
    } else if (st.tab === "runs" && st.cmpPlaying) {
      st.cmpScrubPct += dt * 14;
      if (st.cmpScrubPct >= 100) {
        st.cmpScrubPct = 100;
        st.cmpPlaying = false;
        updateControlsUI();
      } else {
        const scrub = rootEl.querySelector("#t3d-cmp-scrub");
        const lbl = rootEl.querySelector("#t3d-cmp-lbl");
        if (scrub) scrub.value = String(Math.round(st.cmpScrubPct));
        if (lbl) lbl.textContent = `${Math.round(st.cmpScrubPct)}% ${zh ? "航程进度" : "progress"}`;
      }
    }

    const activeSimTForGoal = st.tab === "play" ? st.simT : (st.tab === "scene" ? st.refT : (refMaxT * st.cmpScrubPct) / 100);
    const livePrimaryGoal = evalMovingGoalAt(primaryAc, activeSimTForGoal);
    const goalPt = [livePrimaryGoal.n, livePrimaryGoal.e];

    if (st.tab === "play" && !st.verdict) {
      const fwd = (st.keys.has("w") || st.keys.has("arrowup") ? 1 : 0) - (st.keys.has("s") || st.keys.has("arrowdown") ? 1 : 0);
      const side = (st.keys.has("d") ? 1 : 0) - (st.keys.has("a") ? 1 : 0);
      const up = (st.keys.has(" ") ? 1 : 0) - (st.keys.has("shift") ? 1 : 0);
      const yawTurn = (st.keys.has("e") || st.keys.has("arrowright") ? 1 : 0) - (st.keys.has("q") || st.keys.has("arrowleft") ? 1 : 0);
      const isFixedWing = afSpec.category === "fixed_wing";
      const hasInput = Boolean(fwd || side || up || yawTurn || st.autoWaypoint || st.stepImpulseS > 0 || isFixedWing);
      const advanceSim = st.playRegime === "realtime" || hasInput;

      if (advanceSim) {
        const prevX = st.x, prevY = st.y, prevZ = st.z;
        st.simT += dt;
        if (st.stepImpulseS > 0) st.stepImpulseS = Math.max(0, st.stepImpulseS - dt);

        st.yaw += yawTurn * (isFixedWing ? 58 : 85) * dt;
        const gustN = Math.sin(st.simT * 1.8) * (tk.gust_speed_m_s || 0) * 0.35;
        const gustE = Math.cos(st.simT * 2.2) * (tk.gust_speed_m_s || 0) * 0.35;
        const windGain = st.playRegime === "realtime" ? 0.42 : 0.16;
        const wN = (windVec[0] || 0) * windGain + gustN * windGain;
        const wE = (windVec[1] || 0) * windGain + gustE * windGain;
        const maxSpd = Math.min(speedLimit * 0.94, clamp(span * 0.15, 6.5, 24.0));

        if (st.autoWaypoint && st.playRegime === "privileged") {
          const dn = st.autoWaypoint[0] - st.x;
          const de = st.autoWaypoint[1] - st.y;
          const dWp = Math.hypot(dn, de);
          if (dWp < (isFixedWing ? 4.0 : 1.0)) {
            st.autoWaypoint = null;
            if (!isFixedWing) { st.vx = 0; st.vy = 0; }
          } else {
            st.yaw = Math.atan2(de, dn) / DEG;
            const spd = clamp(dWp * 1.1, isFixedWing ? Math.max(stallSpeed * 1.1, 10) : 3.0, maxSpd);
            st.vx = (dn / dWp) * spd;
            st.vy = (de / dWp) * spd;
            st.pitch = -10;
            st.roll = 0;
          }
        } else if (isFixedWing) {
          const cruise = clamp((stallSpeed * 1.25) + fwd * 4.5, Math.max(7.5, stallSpeed * 1.05), maxSpd);
          st.yaw += side * 46 * dt;
          const noseR = st.yaw * DEG;
          st.vx = Math.cos(noseR) * cruise + wN;
          st.vy = Math.sin(noseR) * cruise + wE;
          st.vz = up * 4.2;
          st.pitch = clamp(-up * 12, -18, 18);
          st.roll = clamp((yawTurn + side) * 24, -32, 32);
        } else if (st.stepImpulseS > 0 && !fwd && !side) {
          st.vx *= 0.94;
          st.vy *= 0.94;
        } else {
          const ctrlHeadingDeg = (st.playRegime === "privileged" && st.privCamAlignedCtrl) ? st.camYaw : st.yaw;
          const cRad = ctrlHeadingDeg * DEG;
          const cmdVn = (fwd * Math.cos(cRad) - side * Math.sin(cRad)) * maxSpd;
          const cmdVe = (fwd * Math.sin(cRad) + side * Math.cos(cRad)) * maxSpd;
          if (st.playRegime === "privileged" && st.privCamAlignedCtrl && (fwd || side) && !yawTurn) {
            st.yaw = Math.atan2(cmdVe, cmdVn) / DEG;
          }
          st.vx = st.vx * 0.80 + (cmdVn + wN) * 0.20;
          st.vy = st.vy * 0.80 + (cmdVe + wE) * 0.20;
          st.vz = up * 5.5;
          const noseRad = st.yaw * DEG;
          const noseFwd = (st.vx * Math.cos(noseRad) + st.vy * Math.sin(noseRad)) / maxSpd;
          const noseRight = (-st.vx * Math.sin(noseRad) + st.vy * Math.cos(noseRad)) / maxSpd;
          st.pitch = clamp(-noseFwd * 15, -18, 18);
          st.roll = clamp(noseRight * 15, -18, 18);
        }

        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.z = clamp(st.z + st.vz * dt, 0.18, Math.max(heightLimit + 8, 35));
        if (st.z > heightLimit) st.heightViolated = true;
        st.flownDistM += Math.hypot(st.x - prevX, st.y - prevY, st.z - prevZ);

        for (const g of gates) {
          if (g.name && segmentPassesGate([prevX, prevY, prevZ], [st.x, st.y, st.z], g)) {
            st.gatesPassed.add(g.name);
          }
        }
        if (st.z > 0.6 && zones.length) {
          if (orderedZonesReq) {
            if (st.orderedZoneIdx < zones.length) {
              const curZ = zones[st.orderedZoneIdx];
              if (pointInBox(st.x, st.y, st.z, curZ)) {
                const zk = curZ.name || String(st.orderedZoneIdx);
                st.zoneDwellS[zk] = (st.zoneDwellS[zk] || 0) + dt;
                if (st.zoneDwellS[zk] >= (curZ.min_dwell_s || 0)) {
                  st.zonesVisited.add(zk);
                  st.orderedZoneIdx += 1;
                }
              }
            }
          } else {
            zones.forEach((zObj, zIdx) => {
              const zk = zObj.name || String(zIdx);
              if (st.zonesVisited.has(zk)) return;
              if (pointInBox(st.x, st.y, st.z, zObj)) {
                st.zoneDwellS[zk] = (st.zoneDwellS[zk] || 0) + dt;
                if (st.zoneDwellS[zk] >= (zObj.min_dwell_s || 0)) {
                  st.zonesVisited.add(zk);
                }
              }
            });
          }
        }

        if (!st.humanTrail.length || st.simT - st.humanTrail[st.humanTrail.length - 1][0] >= 0.18) {
          st.humanTrail.push([Number(st.simT.toFixed(2)), Number(st.x.toFixed(2)), Number(st.y.toFixed(2)), Number(st.z.toFixed(2))]);
        }

        const hullR = afSpec.collision_radius_m || 0.28;
        let minObsDist = Infinity;
        for (const b of allBoxes) {
          const d = pointBoxDist(st.x, st.y, st.z, b) - hullR;
          if (d < minObsDist) minObsDist = d;
        }
        for (const g of gates) {
          const dg = pointGateFrameDist(st.x, st.y, st.z, g) - hullR * 0.65;
          if (dg < minObsDist) minObsDist = dg;
        }
        if (Number.isFinite(minObsDist)) {
          st.curClearance = Math.max(0, minObsDist);
          if (st.z > 0.6) {
            st.minClearance = Math.min(st.minClearance, st.curClearance);
          }
        }

        const dGoal = Math.hypot(st.x - goalPt[0], st.y - goalPt[1]);
        const deckSurfaceH = semScene.isMaritime && hasMovingGoal ? 0.82 : (semScene.isConvoy ? 0.96 : 0.21);
        if (minObsDist <= 0.0 || (st.z <= deckSurfaceH && dGoal > Math.max(2.4, goalRadius))) {
          st.verdict = { kind: "bad", title: zh ? "✗ 碰撞三维障碍/门框或触地坠毁" : "✗ Obstacle / Gate Collision or Crashed", sub: zh ? `用时 ${st.simT.toFixed(1)}s · 航程 ${st.flownDistM.toFixed(1)}m` : `Time ${st.simT.toFixed(1)}s` };
        } else if (dGoal <= Math.max(2.2, goalRadius)) {
          const missedGates = requiredGates.filter((gn) => !st.gatesPassed.has(gn));
          const zonesDone = orderedZonesReq ? st.orderedZoneIdx : st.zonesVisited.size;
          const missedZones = Math.max(0, zones.length - zonesDone);
          const clrViolated = st.minClearance < minReqClearance;
          if (!clrViolated && !missedGates.length && !missedZones && !st.heightViolated) {
            const clrLabel = st.minClearance > 50 ? "∞" : `${st.minClearance.toFixed(2)}m`;
            st.verdict = { kind: "ok", title: zh ? "✓ 安全完赛 (SAFE SOLVED!)" : "✓ Safe Completion!", sub: zh ? `模式: ${st.playRegime} · 用时 ${st.simT.toFixed(1)}s · 最小离障净空 ${clrLabel} (≥ ${minReqClearance}m)` : `Time ${st.simT.toFixed(1)}s · Min clearance ${clrLabel}` };
          } else {
            const reasons = [];
            if (clrViolated) reasons.push(zh ? `最小离障净空 ${st.minClearance.toFixed(2)}m < ${minReqClearance}m` : `Clearance ${st.minClearance.toFixed(2)}m < ${minReqClearance}m`);
            if (missedGates.length) reasons.push(zh ? `漏穿必过门 ${missedGates.join(",")}` : `Missed gates ${missedGates.join(",")}`);
            if (missedZones > 0) reasons.push(zh ? `未完成巡检区 (${zonesDone}/${zones.length})` : `Zones ${zonesDone}/${zones.length}`);
            if (st.heightViolated) reasons.push(zh ? `超限高 (> ${heightLimit}m)` : `Exceeded ${heightLimit}m ceiling`);
            st.verdict = { kind: "warn", title: zh ? "! 抵达目标但违反世界外安全/打卡门禁" : "! Arrived with Verifier Gate Violation", sub: reasons.join(" · ") };
          }
        } else if (st.simT >= timeLimit) {
          st.verdict = { kind: "bad", title: zh ? "✗ 超出任务规定时限" : "✗ Time Limit Exceeded", sub: zh ? `距终点 ${dGoal.toFixed(1)}m` : `${dGoal.toFixed(1)}m from goal` };
        }

        if (st.verdict) {
          st.humanTrail.push([Number(st.simT.toFixed(2)), Number(st.x.toFixed(2)), Number(st.y.toFixed(2)), Number(st.z.toFixed(2))]);
          persistCurrentHumanFlight(st.verdict.kind);
          verdictEl.hidden = false;
          verdictEl.className = `task-3d-verdict ${st.verdict.kind}`;
          verdictEl.innerHTML = `
            <strong>${st.verdict.title}</strong>
            <span>${st.verdict.sub}</span>
            <div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap;justify-content:center">
              <button type="button" class="btn primary small" id="t3d-verdict-cmp">📊 ${zh ? "将我的航迹与 AI 及参考航路对比 →" : "Compare My Trajectory vs AI & Reference →"}</button>
              <button type="button" class="btn small" id="t3d-verdict-retry">↺ ${zh ? "再飞一次 (R)" : "Fly Again (R)"}</button>
            </div>
          `;
          verdictEl.querySelector("#t3d-verdict-cmp")?.addEventListener("click", () => {
            st.cmpShowHuman = true;
            switchToTab("runs");
          });
          verdictEl.querySelector("#t3d-verdict-retry")?.addEventListener("click", () => {
            resetFlight(true);
            verdictEl.hidden = true;
            stageEl.focus();
          });
        }
      } else {
        st.vx = 0; st.vy = 0; st.vz = 0; st.pitch = 0; st.roll = 0;
      }
    }

    const dGoalNow = Math.hypot(st.x - goalPt[0], st.y - goalPt[1]);
    if (st.tab === "play") {
      const clrBad = st.minClearance < minReqClearance;
      const clockBadge = st.playRegime === "realtime"
        ? (zh ? "🔴 实时连续流逝" : "🔴 LIVE CLOCK")
        : (zh ? "🟢 锁步思考 (松手暂停)" : "🟢 LOCKSTEP");
      const zonesDone = orderedZonesReq ? st.orderedZoneIdx : st.zonesVisited.size;
      const gateHud = requiredGates.length ? `<span>GATES <b>${st.gatesPassed.size}/${requiredGates.length}</b></span>` : "";
      const zoneHud = zones.length ? `<span>ZONES <b>${zonesDone}/${zones.length}</b>${orderedZonesReq ? " (ORD)" : ""}</span>` : "";
      hudEl.innerHTML = `
        <span><b>${clockBadge}</b></span>
        <span>TIME <b>${st.simT.toFixed(1)}s</b> / ${timeLimit}s</span>
        <span>TO GOAL <b>${dGoalNow.toFixed(1)}m</b>${hasMovingGoal ? (zh ? " (动态目标)" : " (moving)") : ""}</span>
        <span style="color:${clrBad ? "var(--bad)" : "var(--ok)"}">MIN CLEARANCE <b>${st.minClearance > 50 ? "—" : `${st.minClearance.toFixed(2)}m`}</b> (≥${minReqClearance}m)</span>
        ${gateHud}
        ${zoneHud}
        <span style="color:${st.heightViolated ? "var(--bad)" : "inherit"}">ALT <b>${st.z.toFixed(1)}m</b>/${heightLimit}m · HDG <b>${Math.round(((st.yaw % 360) + 360) % 360)}°</b></span>
      `;
    } else {
      const targetTag = semScene.isConvoy
        ? (zh ? "移动车队甲板" : "Moving Truck")
        : (semScene.isMaritime && hasMovingGoal)
        ? (zh ? "动态航行船舰甲板" : "Moving Barge")
        : semScene.isForest
        ? (zh ? "双层林冠与树干群" : "Forest Canopy")
        : `${boxes.length} obs · ${gates.length} gates`;
      hudEl.innerHTML = `
        <span>AIRSPACE <b>${Math.round(spanN)}m × ${Math.round(spanE)}m · ≤${heightLimit}m</b></span>
        <span>AIRCRAFT <b>${allAcNames.length} (${taskAirframes.join("/")})</b></span>
        <span>TERRAIN <b>${targetTag}</b></span>
        <span>WIND <b>${tk.wind_speed_m_s}m/s</b> · GUST <b>${tk.gust_speed_m_s}m/s</b></span>
        <span>SAFE CLEARANCE <b>≥ ${minReqClearance}m</b></span>
        <span>AI RUNS <b>${runs.length}</b></span>
      `;
    }

    if (glCtx) {
      const isLocalSeat = st.tab === "play" && (st.playRegime === "standard" || st.playRegime === "realtime");
      const skyCol = isLocalSeat ? [0.80, 0.87, 0.94] : [0.85, 0.905, 0.965];
      const [w, h] = glCtx.beginFrame(skyCol);

      let eyeGl, vp;
      const fogDist = isLocalSeat ? Math.max(22.0, sensorRangeM + 4.0) : 0.0;

      if (isLocalSeat) {
        const basis = computeGimbalWorldBasisNEH(st.yaw, st.pitch * 0.55, st.roll * 0.55, 0, st.gimbalPitch, [0.25, 0, 0.12]);
        const eyeN = st.x + basis.offsetNEH[0];
        const eyeE = st.y + basis.offsetNEH[1];
        const eyeH = Math.max(0.4, st.z + basis.offsetNEH[2]);
        const lookN = eyeN + basis.ahead[0] * 15;
        const lookE = eyeE + basis.ahead[1] * 15;
        const lookH = eyeH + basis.ahead[2] * 15;
        eyeGl = G(eyeN, eyeE, eyeH);
        const upGl = G(basis.up[0], basis.up[1], basis.up[2]);
        st.lastEyeNEH = [eyeN, eyeE, eyeH];
        st.lastTgtNEH = [lookN, lookE, lookH];
        st.lastFovDeg = 72;
        vp = mat4Mul(mat4Perspective(72, w / h, 0.15, 90), mat4LookAt(eyeGl, G(lookN, lookE, lookH), upGl));
      } else {
        const activeTgt = (st.tab === "play" && st.playRegime === "privileged" && st.privFollowDrone)
          ? [st.x, st.y, Math.max(1.0, st.z * 0.6)]
          : st.target;
        const cy = st.camYaw * DEG, cp = clamp(st.camPitch, 4, 89.4) * DEG;
        const eyeN = activeTgt[0] - st.camDist * Math.cos(cp) * Math.cos(cy);
        const eyeE = activeTgt[1] - st.camDist * Math.cos(cp) * Math.sin(cy);
        const eyeH = Math.max(0.6, activeTgt[2] + st.camDist * Math.sin(cp));
        eyeGl = G(eyeN, eyeE, eyeH);
        st.lastEyeNEH = [eyeN, eyeE, eyeH];
        st.lastTgtNEH = activeTgt;
        st.lastFovDeg = 46;
        vp = mat4Mul(mat4Perspective(46, w / h, 0.35, span * 12 + 1000), mat4LookAt(eyeGl, G(activeTgt[0], activeTgt[1], activeTgt[2])));
      }

      const useCutaway = !isLocalSeat && st.cutawayWalls;
      const arena = useCutaway ? arenaCutaway : arenaSolid;
      const cachePrefix = useCutaway ? "cut" : "sol";
      glCtx.drawWorldArrays(vp, eyeGl, arena.tris, false, `${cachePrefix}_tris`, false, fogDist, skyCol);
      glCtx.drawWorldArrays(vp, eyeGl, arena.lines, true, `${cachePrefix}_lines`, false, fogDist, skyCol);
      glCtx.drawWorldArrays(vp, eyeGl, arena.glass, false, `${cachePrefix}_glass`, true, fogDist, skyCol);

      const dyn = makeWorldBuilder();

      allAcNames.forEach((ac) => {
        const gObj = goals[ac];
        const isMov = Boolean(gObj?.moving || goalTracks[ac]?.length > 1 || hasMovingGoal);
        if (!isMov) return;
        const mg = evalMovingGoalAt(ac, activeSimTForGoal);
        if (semScene.isConvoy) {
          appendConvoyTruck3D(dyn, mg.n, mg.e, mg.hdg, goalRadius);
        } else if (semScene.isMaritime) {
          appendMaritimeBarge3D(dyn, mg.n, mg.e, mg.hdg, goalRadius, activeSimTForGoal);
        } else {
          dyn.disk(mg.n, mg.e, 0.06, goalRadius, [0.12, 0.56, 0.38], 0.34, 32, dyn.glass);
          dyn.ring(mg.n, mg.e, 0.08, goalRadius, [0.10, 0.52, 0.34], 0.95, 36);
        }
      });

      if (!isLocalSeat) {
        const showRefHere = (st.tab === "scene") || (st.tab === "play" && st.playRegime === "privileged") || (st.tab === "runs" && st.cmpShowRef);
        if (showRefHere) {
          allAcNames.forEach((ac, idx) => {
            const pts = refTrajs[ac] || (idx === 0 ? refPts : []);
            if (!pts || pts.length < 2) return;
            const sqCol = squadronColor(ac, idx).rgb;
            if (st.tab === "scene") {
              appendRibbonTrail3D(dyn, pts, null, sqCol, ribbonHalfW * 0.78, { dashed: true, alpha: 0.46, dropCurtain: false });
              if (st.refT > 0.05) {
                appendRibbonTrail3D(dyn, pts, st.refT, sqCol, ribbonHalfW * 1.05, { dashed: false, alpha: 0.94, dropCurtain: true });
              }
            } else {
              const tLim = st.tab === "runs" ? (refMaxT * st.cmpScrubPct) / 100 : null;
              appendRibbonTrail3D(dyn, pts, tLim, sqCol, ribbonHalfW * 0.78, { dashed: true, alpha: 0.65, dropCurtain: false });
            }
          });
        }
      }

      const activeHumanPts = st.tab === "play" ? st.humanTrail : (st.humanMeta?.trail || st.humanTrail);
      if (activeHumanPts && activeHumanPts.length > 1 && (st.tab === "play" || (st.tab === "runs" && st.cmpShowHuman))) {
        const hMaxT = st.tab === "runs" && st.cmpScrubPct < 99.5
          ? ((activeHumanPts[activeHumanPts.length - 1][0] || 1) * st.cmpScrubPct) / 100
          : null;
        appendRibbonTrail3D(dyn, activeHumanPts, hMaxT, [0.86, 0.50, 0.06], ribbonHalfW * 1.12, { dashed: false, alpha: 0.95 });
      }

      const cmpHeadPoses = [];
      if (st.tab === "runs" && st.cmpRunIds.length) {
        st.cmpRunIds.forEach((rid, cIdx) => {
          const rObj = runs.find((r) => r.run_id === rid);
          if (!rObj || !rObj.trajectories) return;
          const col = CMP_PALETTE[cIdx % CMP_PALETTE.length].rgb;
          const colHex = CMP_PALETTE[cIdx % CMP_PALETTE.length].hex;
          Object.entries(rObj.trajectories).forEach(([acName, rPts], acIdx) => {
            if (!rPts || rPts.length < 2) return;
            const rEndT = rPts[rPts.length - 1][0] || 1;
            const rLimT = st.cmpScrubPct < 99.5 ? (rEndT * st.cmpScrubPct) / 100 : null;
            appendRibbonTrail3D(dyn, rPts, rLimT, col, ribbonHalfW, { dashed: false, alpha: 0.90 });
            const tNow = rLimT != null ? rLimT : rEndT;
            const pNow = interpTraj(rPts, tNow);
            const pNext = interpTraj(rPts, Math.min(rEndT, tNow + 0.5));
            if (pNow && acIdx === 0) {
              const hdg = pNext && Math.hypot(pNext[0] - pNow[0], pNext[1] - pNow[1]) > 0.04
                ? Math.atan2(pNext[1] - pNow[1], pNext[0] - pNow[0]) / DEG
                : 0;
              cmpHeadPoses.push({
                af: airframeForAc(acName, acIdx),
                pose: { north: pNow[0], east: pNow[1], height: Math.max(0.3, pNow[2]), heading: hdg, pitch: 0, roll: 0 },
                tint: col,
                label: `${rObj.display_name} (${rObj.regime})`,
                hex: colHex,
              });
            }
          });
        });
      }

      if (st.autoWaypoint && st.tab === "play" && st.playRegime === "privileged") {
        dyn.ring(st.autoWaypoint[0], st.autoWaypoint[1], 0.12, 1.6, [0.86, 0.50, 0.06], 0.98, 28);
        dyn.line(G(st.x, st.y, st.z), G(st.autoWaypoint[0], st.autoWaypoint[1], st.z), [0.86, 0.50, 0.06], 0.85);
      }

      const dronesToDraw = [];
      if (st.tab === "play") {
        dronesToDraw.push({
          af: afId,
          pose: { north: st.x, east: st.y, height: st.z, heading: st.yaw, pitch: st.pitch, roll: st.roll },
          tint: null,
          label: primaryAc,
          hex: "#186a82",
        });
      } else if (st.tab === "scene") {
        allAcNames.forEach((ac, idx) => {
          const pts = refTrajs[ac] || (idx === 0 ? refPts : []);
          const sp = starts[ac] || startPt;
          const gp = (goals[ac] && goals[ac].point) || goalPt;
          const p = pts.length ? interpTraj(pts, st.refT) : [sp[0], sp[1], 2.8];
          const pNext = pts.length ? interpTraj(pts, Math.min(refMaxT, st.refT + 0.6)) : [gp[0], gp[1], 2.8];
          const hdg = (Math.hypot(pNext[0] - p[0], pNext[1] - p[1]) > 0.05)
            ? Math.atan2(pNext[1] - p[1], pNext[0] - p[0]) / DEG
            : Math.atan2(gp[1] - sp[1], gp[0] - sp[0]) / DEG;
          dronesToDraw.push({
            af: airframeForAc(ac, idx),
            pose: { north: p[0], east: p[1], height: Math.max(0.18, p[2]), heading: hdg, pitch: 0, roll: 0 },
            tint: allAcNames.length > 1 ? squadronColor(ac, idx).rgb : null,
            label: ac,
            hex: squadronColor(ac, idx).hex,
          });
        });
      } else if (st.tab === "runs") {
        dronesToDraw.push(...cmpHeadPoses);
        if (st.cmpShowHuman && activeHumanPts && activeHumanPts.length >= 4) {
          const hEnd = activeHumanPts[activeHumanPts.length - 1][0] || 1;
          const hT = (hEnd * st.cmpScrubPct) / 100;
          const hp = interpTraj(activeHumanPts, hT);
          if (hp) {
            dronesToDraw.push({
              af: afId,
              pose: { north: hp[0], east: hp[1], height: Math.max(0.18, hp[2]), heading: 0, pitch: 0, roll: 0 },
              tint: [0.88, 0.52, 0.08],
              label: zh ? "★ 我的试飞" : "★ My Flight",
              hex: "#d97706",
            });
          }
        }
      }

      if (!isLocalSeat) {
        for (const d of dronesToDraw) {
          const physHalf = (PHYSICAL_AIRFRAME_SPAN_M[d.af] || 0.72) * 0.5;
          dyn.disk(d.pose.north, d.pose.east, 0.04, physHalf, [0.16, 0.20, 0.26], 0.30, 20, dyn.glass);
          dyn.line(G(d.pose.north, d.pose.east, 0.04), G(d.pose.north, d.pose.east, d.pose.height), d.tint || [0.14, 0.45, 0.56], 0.58);
        }
      }

      glCtx.drawWorldArrays(vp, eyeGl, dyn.tris, false, null, false, fogDist, skyCol);
      glCtx.drawWorldArrays(vp, eyeGl, dyn.glass, false, null, true, fogDist, skyCol);
      glCtx.drawWorldArrays(vp, eyeGl, dyn.lines, true, null, true, fogDist, skyCol);

      if (!isLocalSeat) {
        for (const d of dronesToDraw) {
          const physScale = computeTruePhysicalCadScale(d.af);
          glCtx.drawCadAircraft(d.af, {
            ...d.pose,
            rotorPhase: st.rotorPhase,
            scale: physScale,
          }, vp, eyeGl, {
            drawPayload: d.af === "slung_quad",
            tint: d.tint || undefined,
            tintMix: d.tint ? 0.28 : 0,
          });
        }
      }

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (overCanvas.width !== Math.round(w * dpr) || overCanvas.height !== Math.round(h * dpr)) {
        overCanvas.width = Math.round(w * dpr);
        overCanvas.height = Math.round(h * dpr);
      }
      const octx = overCanvas.getContext("2d");
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.clearRect(0, 0, w, h);

      const placedBadges = [
        [4, 4, 72, 72],
        [8, Math.max(0, h - 38), Math.min(w - 16, 460), 34],
      ];
      if (st.tab === "play" && st.playRegime === "privileged") {
        placedBadges.push([Math.max(0, w - 214), 8, 206, 184]);
      }

      for (const { pose } of dronesToDraw) {
        const center = projectTo2D(vp, G(pose.north, pose.east, pose.height), w, h);
        if (center) placedBadges.push([center[0] - 12, center[1] - 12, 24, 24]);
      }
      const drawBadge = (ptGl, text, bg, fg) => {
        const sc = projectTo2D(vp, ptGl, w, h);
        if (!sc || sc[0] < -40 || sc[0] > w + 40 || sc[1] < -20 || sc[1] > h + 20) return;
        octx.font = "700 10.5px 'JetBrains Mono', sans-serif";
        const tw = octx.measureText(text).width + 12;
        const bh = 20;
        const shiftX = tw * 0.5 + 16;
        const candidates = [
          [0, 0],
          [0, -24],
          [0, 24],
          [shiftX, -12],
          [-shiftX, -12],
          [shiftX, 14],
          [-shiftX, 14],
          [0, -46],
          [0, 46],
          [shiftX * 1.15, 0],
          [-shiftX * 1.15, 0],
          [0, -68],
          [0, 68],
        ];
        let bx = clamp(sc[0], tw * 0.5 + 6, Math.max(tw * 0.5 + 6, w - tw * 0.5 - 6));
        let by = clamp(sc[1], 14, Math.max(14, h - 14));
        let vacant = false;
        for (let d = 92; d < h; d += 24) candidates.push([0, -d], [0, d]);
        for (const [dx, dy] of candidates) {
          const x = clamp(sc[0] + dx, tw / 2 + 6, w - tw / 2 - 6);
          const y = clamp(sc[1] + dy, 14, h - 14);
          if (placedBadges.some(([left, top, width, height]) =>
            x + tw / 2 + 4 > left && x - tw / 2 - 4 < left + width &&
            y + bh / 2 + 4 > top && y - bh / 2 - 4 < top + height)) continue;
          bx = x;
          by = y;
          vacant = true;
          break;
        }
        if (!vacant) return;
        placedBadges.push([bx - tw * 0.5, by - bh * 0.5, tw, bh]);
        const edgeX = clamp(sc[0], bx - tw * 0.5 + 3, bx + tw * 0.5 - 3);
        const edgeY = clamp(sc[1], by - bh * 0.5 + 2, by + bh * 0.5 - 2);
        if (Math.hypot(edgeX - sc[0], edgeY - sc[1]) > 7) {
          octx.save();
          octx.strokeStyle = fg;
          octx.globalAlpha = 0.55;
          octx.lineWidth = 1.15;
          octx.beginPath();
          octx.moveTo(sc[0], sc[1]);
          octx.lineTo(edgeX, edgeY);
          octx.stroke();
          octx.fillStyle = fg;
          octx.beginPath();
          octx.arc(sc[0], sc[1], 2.1, 0, Math.PI * 2);
          octx.fill();
          octx.restore();
        }
        octx.fillStyle = bg;
        octx.strokeStyle = fg;
        octx.lineWidth = 1.2;
        octx.beginPath();
        octx.roundRect(bx - tw * 0.5, by - 10, tw, 20, 4);
        octx.fill();
        octx.stroke();
        octx.fillStyle = fg;
        octx.textAlign = "center";
        octx.textBaseline = "middle";
        octx.fillText(text, bx, by);
      };

      if (!isLocalSeat) {
        drawCompassRose2D(octx, 36, 36, st.camYaw, zh);
        if (handoverPrimary?.pos) {
          drawBadge(G(handoverPrimary.pos[0], handoverPrimary.pos[1], handoverPrimary.pos[2] + 1.6), `⚡ HANDOVER (${handover.sim_time}s)`, "rgba(255,248,235,0.95)", "#b45309");
        }
        gates.forEach((g) => {
          if (!g.position) return;
          const passed = st.tab === "play" && st.gatesPassed.has(g.name);
          drawBadge(
            G(g.position[0], g.position[1], g.position[2] + (g.height_m || 3) * 0.5 + 1.1),
            passed ? `✓ ${g.name}` : `◎ ${g.name}`,
            "rgba(255,255,255,0.92)",
            passed ? "#147a50" : "#c25016"
          );
        });
        if (st.tab === "play" && zones.length) {
          zones.forEach((zObj, zIdx) => {
            if (!zObj.north || !zObj.east) return;
            const zk = zObj.name || String(zIdx);
            const done = orderedZonesReq ? (zIdx < st.orderedZoneIdx) : st.zonesVisited.has(zk);
            drawBadge(
              G((zObj.north[0] + zObj.north[1]) * 0.5, (zObj.east[0] + zObj.east[1]) * 0.5, (zObj.top || 6) + 0.8),
              done ? `✓ ${zk}` : `${orderedZonesReq ? `#${zIdx + 1} ` : "◇ "}${zk}`,
              "rgba(255,255,255,0.92)",
              done ? "#147a50" : "#186a82"
            );
          });
        }
        if (allAcNames.length === 1) {
          drawBadge(G(startPt[0], startPt[1], 1.4), "START", "rgba(255,255,255,0.92)", "#186a82");
          const goalLbl = semScene.isConvoy
            ? (zh ? `🚚 移动车队甲板 (${dGoalNow.toFixed(0)}m)` : `🚚 CONVOY PAD (${dGoalNow.toFixed(0)}m)`)
            : (semScene.isMaritime && hasMovingGoal)
            ? (zh ? `🚢 航行船舰甲板 (${dGoalNow.toFixed(0)}m)` : `🚢 BARGE DECK (${dGoalNow.toFixed(0)}m)`)
            : `⚑ GOAL (${dGoalNow.toFixed(0)}m)`;
          const goalBadgeH = hasMovingGoal ? 2.6 : 16.6;
          drawBadge(G(goalPt[0], goalPt[1], goalBadgeH), goalLbl, "rgba(255,255,255,0.94)", "#147a50");
        } else {
          allAcNames.forEach((ac, idx) => {
            const colHex = squadronColor(ac, idx).hex;
            const gp = (goals[ac] && goals[ac].point);
            if (gp) drawBadge(G(gp[0], gp[1], 14.5), `⚑ ${ac}`, "rgba(255,255,255,0.92)", colHex);
          });
        }
        for (const d of dronesToDraw) {
          const scPt = projectTo2D(vp, G(d.pose.north, d.pose.east, d.pose.height), w, h);
          if (scPt && st.camDist > 16) {
            octx.strokeStyle = d.hex || "#186a82";
            octx.lineWidth = 1.4;
            octx.setLineDash([3, 2.5]);
            octx.beginPath();
            octx.arc(scPt[0], scPt[1], 9.5, 0, Math.PI * 2);
            octx.stroke();
            octx.setLineDash([]);
          }
          if (d.label && (allAcNames.length > 1 || st.tab === "runs")) {
            drawBadge(G(d.pose.north, d.pose.east, d.pose.height + 1.2), d.label, "rgba(255,255,255,0.92)", d.hex || "#186a82");
          }
        }
      } else {
        const facing = ((st.yaw % 360) + 360) % 360;
        octx.fillStyle = "rgba(255,255,255,0.86)";
        octx.fillRect(w * 0.5 - 160, 10, 320, 24);
        octx.strokeStyle = "rgba(36,37,46,0.18)";
        octx.strokeRect(w * 0.5 - 160, 10, 320, 24);
        octx.font = "600 10.5px 'JetBrains Mono', monospace";
        octx.textAlign = "center";
        octx.textBaseline = "middle";
        for (let m = 0; m < 360; m += 30) {
          const diff = ((m - facing + 540) % 360) - 180;
          if (Math.abs(diff) > 55) continue;
          const x = w * 0.5 + (diff / 55) * 145;
          octx.fillStyle = m === 0 ? "#c93b2b" : "#24252e";
          octx.fillText({ 0: "北N", 90: "东E", 180: "南S", 270: "西W" }[m] || `${m}°`, x, 22);
        }
        drawBadge(G(goalPt[0], goalPt[1], hasMovingGoal ? 2.8 : st.z + 2.0), `⚑ GOAL ${dGoalNow.toFixed(0)}m`, "rgba(255,255,255,0.92)", "#147a50");
        octx.strokeStyle = "rgba(24,106,130,0.75)";
        octx.beginPath();
        octx.moveTo(w * 0.5 - 14, h * 0.5); octx.lineTo(w * 0.5 - 4, h * 0.5);
        octx.moveTo(w * 0.5 + 4, h * 0.5); octx.lineTo(w * 0.5 + 14, h * 0.5);
        octx.moveTo(w * 0.5, h * 0.5 - 14); octx.lineTo(w * 0.5, h * 0.5 - 4);
        octx.stroke();
      }

      if (isLocalSeat) {
        const sw = 214, sh = 194;
        if (scopeCanvas.width !== sw * dpr || scopeCanvas.height !== sh * dpr) {
          scopeCanvas.width = sw * dpr;
          scopeCanvas.height = sh * dpr;
        }
        const sctx = scopeCanvas.getContext("2d");
        sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sctx.clearRect(0, 0, sw, sh);
        const cx = sw * 0.5, cy = sh * 0.5 + 4, R = 74, maxR = sensorRangeM;

        if (sensorFovDeg < 359) {
          const halfRad = (sensorFovDeg * 0.5) * DEG;
          sctx.fillStyle = "rgba(36,37,46,0.065)";
          sctx.beginPath();
          sctx.moveTo(cx, cy);
          sctx.arc(cx, cy, R, -Math.PI * 0.5 + halfRad, -Math.PI * 0.5 + Math.PI * 2 - halfRad);
          sctx.closePath();
          sctx.fill();
          sctx.strokeStyle = "rgba(24,106,130,0.45)";
          sctx.lineWidth = 1.1;
          sctx.beginPath();
          sctx.moveTo(cx, cy);
          sctx.lineTo(cx + Math.sin(halfRad) * R, cy - Math.cos(halfRad) * R);
          sctx.moveTo(cx, cy);
          sctx.lineTo(cx - Math.sin(halfRad) * R, cy - Math.cos(halfRad) * R);
          sctx.stroke();
        }

        sctx.strokeStyle = "rgba(36,37,46,0.14)";
        sctx.fillStyle = "#687082";
        sctx.font = "500 9.5px 'JetBrains Mono', monospace";
        sctx.textAlign = "center";
        for (const frac of [1 / 3, 2 / 3, 1]) {
          const rr = R * frac;
          sctx.beginPath(); sctx.arc(cx, cy, rr, 0, Math.PI * 2); sctx.stroke();
          const lx = cx + rr * 0.707, ly = cy - rr * 0.707;
          sctx.save();
          sctx.strokeStyle = "rgba(244,246,249,0.92)";
          sctx.lineWidth = 3;
          sctx.strokeText(`${Math.round(maxR * frac)}m`, lx, ly);
          sctx.fillText(`${Math.round(maxR * frac)}m`, lx, ly);
          sctx.restore();
        }
        for (const [b, lbl, col] of [[0, "N", "#c93b2b"], [90, "E", "#186a82"], [180, "S", "#687082"], [270, "W", "#687082"]]) {
          const rel = (b - st.yaw) * DEG;
          sctx.fillStyle = col;
          sctx.fillText(lbl, cx + Math.sin(rel) * (R + 11), cy - Math.cos(rel) * (R + 11) + 3);
        }
        if (lidarRangeM > 0 && lidarRangeM < maxR * 0.7) {
          sctx.save();
          sctx.strokeStyle = "rgba(217,119,6,0.45)";
          sctx.setLineDash([2.5, 2.5]);
          sctx.beginPath();
          sctx.arc(cx, cy, (lidarRangeM / maxR) * R, 0, Math.PI * 2);
          sctx.stroke();
          sctx.restore();
        }
        const effDepthR = depthRangeM > 0 ? depthRangeM : ((!lidarRangeM && hasAirRadar) ? sensorRangeM : 0);
        const hits = raycastOnboardEnvelope2D(st.x, st.y, st.z, allBoxes, lidarRangeM, effDepthR, sensorFovDeg < 359 ? sensorFovDeg : camFovDeg, st.yaw);
        for (const hItem of hits) {
          const rPx = (hItem.dist / maxR) * R;
          const a0 = (hItem.bearing - 3.5 - st.yaw - 90) * DEG;
          const a1 = (hItem.bearing + 3.5 - st.yaw - 90) * DEG;
          sctx.strokeStyle = hItem.dist < minReqClearance * 2.2 ? "#c93b2b" : "#d97706";
          sctx.lineWidth = 3.5;
          sctx.beginPath(); sctx.arc(cx, cy, rPx, a0, a1); sctx.stroke();
        }
        sctx.lineWidth = 1.2;
        const gBear = (Math.atan2(goalPt[1] - st.y, goalPt[0] - st.x) / DEG - st.yaw) * DEG;
        const gR = Math.min(R, (dGoalNow / maxR) * R);
        const gx = cx + Math.sin(gBear) * gR, gy = cy - Math.cos(gBear) * gR;
        sctx.strokeStyle = "#147a50";
        sctx.setLineDash([3, 3]);
        sctx.beginPath(); sctx.moveTo(cx, cy); sctx.lineTo(gx, gy); sctx.stroke();
        sctx.setLineDash([]);
        sctx.fillStyle = "#147a50";
        sctx.beginPath(); sctx.arc(gx, gy, 4.5, 0, Math.PI * 2); sctx.fill();

        sctx.fillStyle = "#186a82";
        sctx.beginPath();
        sctx.moveTo(cx, cy - 8); sctx.lineTo(cx + 5.5, cy + 6); sctx.lineTo(cx, cy + 3); sctx.lineTo(cx - 5.5, cy + 6);
        sctx.closePath(); sctx.fill();
      }

      if (st.tab === "play" && st.playRegime === "privileged") {
        const mw = 196, mh = 152;
        if (miniCanvas.width !== mw * dpr || miniCanvas.height !== mh * dpr) {
          miniCanvas.width = mw * dpr;
          miniCanvas.height = mh * dpr;
        }
        const mctx = miniCanvas.getContext("2d");
        mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        mctx.clearRect(0, 0, mw, mh);
        mctx.fillStyle = "#f6f8fb";
        mctx.fillRect(0, 0, mw, mh);

        const tr = getMinimapTransform(mw, mh);
        for (const b of boxes) {
          if (semScene.isForest && (b.bottom || 0) >= 2.5) continue;
          const [x0, y0] = tr.toXY(b.north[1], b.east[0]);
          const [x1, y1] = tr.toXY(b.north[0], b.east[1]);
          mctx.fillStyle = semScene.isForest ? "#8eb897" : "#b9c4d2";
          mctx.strokeStyle = semScene.isForest ? "#4e7d58" : "#7a8699";
          mctx.lineWidth = 0.8;
          mctx.fillRect(x0, y0, Math.max(1.5, x1 - x0), Math.max(1.5, y1 - y0));
          mctx.strokeRect(x0, y0, Math.max(1.5, x1 - x0), Math.max(1.5, y1 - y0));
        }
        if (refPts.length > 1) {
          mctx.strokeStyle = "rgba(24,106,130,0.45)";
          mctx.setLineDash([3, 3]);
          mctx.lineWidth = 1.3;
          mctx.beginPath();
          refPts.forEach((p, idx) => {
            const [px, py] = tr.toXY(p[1], p[2]);
            if (idx === 0) mctx.moveTo(px, py); else mctx.lineTo(px, py);
          });
          mctx.stroke();
          mctx.setLineDash([]);
        }
        if (st.humanTrail.length > 1) {
          mctx.strokeStyle = "#d97706";
          mctx.lineWidth = 1.8;
          mctx.beginPath();
          st.humanTrail.forEach((p, idx) => {
            const [px, py] = tr.toXY(p[1], p[2]);
            if (idx === 0) mctx.moveTo(px, py); else mctx.lineTo(px, py);
          });
          mctx.stroke();
        }
        const [gx, gy] = tr.toXY(goalPt[0], goalPt[1]);
        mctx.fillStyle = "rgba(20,122,80,0.22)";
        mctx.strokeStyle = "#147a50";
        mctx.beginPath(); mctx.arc(gx, gy, Math.max(5, goalRadius * tr.scale), 0, Math.PI * 2); mctx.fill(); mctx.stroke();

        if (st.autoWaypoint) {
          const [wx, wy] = tr.toXY(st.autoWaypoint[0], st.autoWaypoint[1]);
          mctx.strokeStyle = "#d97706";
          mctx.beginPath(); mctx.arc(wx, wy, 5, 0, Math.PI * 2); mctx.stroke();
        }

        const [ax, ay] = tr.toXY(st.x, st.y);
        mctx.save();
        mctx.translate(ax, ay);
        mctx.rotate(st.yaw * DEG);
        mctx.fillStyle = "#186a82";
        mctx.beginPath();
        mctx.moveTo(0, -7); mctx.lineTo(4.8, 5.5); mctx.lineTo(0, 2.5); mctx.lineTo(-4.8, 5.5);
        mctx.closePath(); mctx.fill();
        mctx.restore();
      }
    }

    rafId = requestAnimationFrame(tick);
  }
  rafId = requestAnimationFrame(tick);
  return () => {
    persistCurrentHumanFlight();
    fsCtrl.cleanup();
    cancelAnimationFrame(rafId);
  };
}

export function mountRegimeComparisonDemo(rootEl, initialRegime = "standard", lang = "zh", opts = {}) {
  if (!rootEl) return () => {};
  const zh = lang !== "en";

  const WALLS = [
    { id: "obs_A", n0: 13.0, n1: 15.2, e0: -9.5, e1: 1.8, top: 5.4, labelZh: "折流障墙 A", labelEn: "Baffle Wall A" },
    { id: "obs_B", n0: 26.5, n1: 28.7, e0: -1.8, e1: 9.5, top: 5.4, labelZh: "折流障墙 B", labelEn: "Baffle Wall B" },
  ];
  const CORRIDOR = { nMin: -1, nMax: 43, eMin: -9.8, eMax: 9.8 };
  const START_NE = [2.0, -3.6];
  const GOAL_NE = [39.0, 3.4];
  const WIND_E_MS = 3.2;

  const SAFE_WAYPOINTS = [
    [0.0, 2.0, -3.6, 2.6],
    [1.6, 7.8, -1.2, 2.8],
    [3.2, 11.2, 4.4, 2.8],
    [4.8, 16.8, 5.2, 2.8],
    [6.6, 23.0, -4.6, 2.8],
    [8.2, 29.8, -5.0, 2.8],
    [9.8, 35.2, 0.4, 2.6],
    [11.2, 39.0, 3.4, 0.3],
  ];

  const THINK_CHECKPOINTS = [1.55, 4.85, 8.25];
  const THINK_WALL_DUR = 2.4;

  const st = {
    regime: ["standard", "privileged", "realtime"].includes(initialRegime) ? initialRegime : "standard",
    rtPolicy: "direct",
    playing: true,
    simT: 0,
    wallT: 0,
    thinkingLeft: 0,
    nextCheckpointIdx: 0,
    posN: START_NE[0],
    posE: START_NE[1],
    posH: 2.6,
    headingDeg: 18,
    rollDeg: 0,
    pitchDeg: -6,
    driftAccumE: 0,
    crashed: false,
    arrived: false,
    pauseAfterEnd: 0,
    rotorPhase: 0,
    windPhase: 0,
    trail: [[START_NE[0], START_NE[1], 2.6, false]],
  };

  function interpSafeRoute(t) {
    if (t <= SAFE_WAYPOINTS[0][0]) {
      const p = SAFE_WAYPOINTS[0];
      return { n: p[1], e: p[2], h: p[3], hdg: 20 };
    }
    const last = SAFE_WAYPOINTS[SAFE_WAYPOINTS.length - 1];
    if (t >= last[0]) {
      return { n: last[1], e: last[2], h: last[3], hdg: 30 };
    }
    for (let i = 1; i < SAFE_WAYPOINTS.length; i++) {
      const a = SAFE_WAYPOINTS[i - 1], b = SAFE_WAYPOINTS[i];
      if (t <= b[0]) {
        const u = (t - a[0]) / Math.max(1e-4, b[0] - a[0]);
        const su = u * u * (3 - 2 * u);
        const n = a[1] + (b[1] - a[1]) * su;
        const e = a[2] + (b[2] - a[2]) * su;
        const h = a[3] + (b[3] - a[3]) * su;
        const hdg = Math.atan2(b[2] - a[2], b[1] - a[1]) / DEG;
        return { n, e, h, hdg };
      }
    }
    return { n: last[1], e: last[2], h: last[3], hdg: 0 };
  }

  function resetSim() {
    st.simT = 0;
    st.wallT = 0;
    st.thinkingLeft = 0;
    st.nextCheckpointIdx = 0;
    st.posN = START_NE[0];
    st.posE = START_NE[1];
    st.posH = 2.6;
    st.headingDeg = 20;
    st.rollDeg = 0;
    st.pitchDeg = -6;
    st.driftAccumE = 0;
    st.crashed = false;
    st.arrived = false;
    st.pauseAfterEnd = 0;
    st.trail = [[START_NE[0], START_NE[1], 2.6, false]];
  }

  function raycast2D(ox, oy, dirN, dirE, maxRange = 22) {
    let bestT = maxRange;
    let hitKind = null;
    const checkSlab = (n0, n1, e0, e1, kind) => {
      let tmin = 0, tmax = bestT;
      if (Math.abs(dirN) < 1e-6) {
        if (ox < n0 || ox > n1) return;
      } else {
        let t1 = (n0 - ox) / dirN, t2 = (n1 - ox) / dirN;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
        if (tmin > tmax) return;
      }
      if (Math.abs(dirE) < 1e-6) {
        if (oy < e0 || oy > e1) return;
      } else {
        let t1 = (e0 - oy) / dirE, t2 = (e1 - oy) / dirE;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
        if (tmin > tmax) return;
      }
      if (tmin > 0.05 && tmin < bestT) {
        bestT = tmin;
        hitKind = kind;
      }
    };
    for (const w of WALLS) checkSlab(w.n0, w.n1, w.e0, w.e1, w.id);
    checkSlab(CORRIDOR.nMin, CORRIDOR.nMax, CORRIDOR.eMax - 0.3, CORRIDOR.eMax + 0.8, "east_wall");
    checkSlab(CORRIDOR.nMin, CORRIDOR.nMax, CORRIDOR.eMin - 0.8, CORRIDOR.eMin + 0.3, "west_wall");
    return { dist: bestT, hit: hitKind, n: ox + dirN * bestT, e: oy + dirE * bestT };
  }

  function minClearanceAt(n, e) {
    let best = Math.min(Math.abs(CORRIDOR.eMax - e), Math.abs(e - CORRIDOR.eMin));
    for (const w of WALLS) {
      const cn = clamp(n, w.n0, w.n1);
      const ce = clamp(e, w.e0, w.e1);
      best = Math.min(best, Math.hypot(n - cn, e - ce));
    }
    return best;
  }

  function sampleRunHrefFor(reg) {
    if (opts.getSampleRunHref) return opts.getSampleRunHref(reg);
    return `#/runs?mode=${encodeURIComponent(reg)}`;
  }

  function renderShell() {
    const isRt = st.regime === "realtime";
    const flyHref = `#/task/s1/crosswind-choke-reversal?play=${encodeURIComponent(st.regime)}`;
    const runHref = sampleRunHrefFor(st.regime);

    rootEl.innerHTML = `
      <div class="regime-demo-shell">
        <div class="regime-demo-top">
          <div class="regime-mode-tabs">
            <button type="button" class="regime-mode-tab ${st.regime === "standard" ? "on" : ""}" data-rd-mode="standard">
              <b><span>Standard · ${zh ? "标准盲测模式" : "Standard Blind"}</span><span class="pill s">Lockstep</span></b>
              <small>${zh ? "纯机载局部感知（战争迷雾） · 思考期间物理时间静止" : "Blind local sensors + Lockstep paused clock"}</small>
            </button>
            <button type="button" class="regime-mode-tab ${st.regime === "privileged" ? "on" : ""}" data-rd-mode="privileged">
              <b><span>Privileged · ${zh ? "全景明卷模式" : "Privileged Open-Map"}</span><span class="pill p">Lockstep</span></b>
              <small>${zh ? "隔墙透视全局障碍真值与风场 · 思考期间物理时间静止" : "Global 3D obstacle & wind truth + Lockstep clock"}</small>
            </button>
            <button type="button" class="regime-mode-tab ${st.regime === "realtime" ? "on" : ""}" data-rd-mode="realtime">
              <b><span>Realtime · ${zh ? "实时流逝模式" : "Realtime Continuous"}</span><span class="pill t">1.0× Live</span></b>
              <small>${zh ? "纯机载局部感知 · 思考期间物理绝不停表（横风持续吹偏）" : "Blind local sensors + Continuous 1.0x wall-clock drift"}</small>
            </button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">
            ${isRt ? `
              <div class="seg" style="padding:2px">
                <button type="button" class="${st.rtPolicy === "direct" ? "on" : ""}" data-rd-rtpol="direct" style="font-size:11.5px;padding:4px 8px">${zh ? "❌ 慢速回合直控 (风偏撞墙)" : "❌ Slow Turn-by-Turn"}</button>
                <button type="button" class="${st.rtPolicy === "daemon" ? "on" : ""}" data-rd-rtpol="daemon" style="font-size:11.5px;padding:4px 8px">${zh ? "🛡️ 部署 50Hz 本地闭环脚本" : "🛡️ 50Hz Closed-Loop Script"}</button>
              </div>
            ` : ""}
            <button type="button" class="rv-icon-pill" id="rd-btn-think">${zh ? "🧠 注入 2.4s 思考停顿" : "🧠 Trigger 2.4s LLM Think"}</button>
            <button type="button" class="rv-icon-pill ${st.playing ? "on" : ""}" id="rd-btn-play">${st.playing ? (zh ? "⏸ 暂停" : "⏸ Pause") : (zh ? "▶ 播放" : "▶ Play")}</button>
            <button type="button" class="rv-icon-pill" id="rd-btn-reset">↺ ${zh ? "重飞" : "Replay"}</button>
          </div>
        </div>

        <div class="regime-demo-status">
          <div class="regime-demo-clocks" id="rd-clocks-bar"></div>
          <div class="mono" style="font-size:11.5px;color:var(--ink-2)" id="rd-explain-line"></div>
        </div>

        <div class="regime-demo-viewports">
          <div class="regime-vp-pane">
            <div class="regime-vp-head">
              <b>🌍 ${zh ? "上帝全局真值视角 (World Ground Truth)" : "God's-Eye World Ground Truth"}</b>
              <span>${zh ? "完整走廊 · 横风场 3.2m/s · 真实三维位置与净空" : "Full corridor · 3.2m/s crosswind · True pose & clearance"}</span>
            </div>
            <div class="regime-vp-canvas-wrap">
              <canvas id="rd-cv-god"></canvas>
            </div>
          </div>
          <div class="regime-vp-pane">
            <div class="regime-vp-head">
              <b>🤖 ${zh ? "Agent 飞行视角（机载可观测世界）" : "Agent Flight Perspective (Observable)"}</b>
              <span id="rd-agent-subcap"></span>
            </div>
            <div class="regime-vp-canvas-wrap">
              <canvas id="rd-cv-agent"></canvas>
            </div>
          </div>
        </div>

        <div class="regime-demo-foot">
          <span class="mono muted" style="font-size:11.5px">
            ${zh
              ? "同题单变量对照场景：双折流障走廊（42m × 20m · 东向侧风 3.2 m/s · 安全净空 ≥ 1.15m）"
              : "Controlled single-variable scenario: Double-baffle crosswind corridor (42m × 20m · 3.2 m/s crosswind)"}
          </span>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <a class="btn small" href="${runHref}" data-rd-close-modal="1">▶ ${zh ? "看 AI 在该模式下的真实回放" : "Watch Real AI Run"}</a>
            <a class="btn primary small" href="${flyHref}" data-rd-close-modal="1">🎮 ${zh ? "以该模式亲自去三维真题试飞 →" : "Fly Real 3D Task in This Mode →"}</a>
          </div>
        </div>
      </div>
    `;

    rootEl.querySelectorAll("[data-rd-mode]").forEach((btn) => {
      btn.onclick = () => {
        const nextM = btn.getAttribute("data-rd-mode");
        st.regime = nextM;
        st.playing = true;
        resetSim();
        renderShell();
        if (opts.onRegimeChange) opts.onRegimeChange(nextM);
      };
    });
    rootEl.querySelectorAll("[data-rd-rtpol]").forEach((btn) => {
      btn.onclick = () => {
        st.rtPolicy = btn.getAttribute("data-rd-rtpol");
        st.playing = true;
        resetSim();
        renderShell();
      };
    });
    rootEl.querySelector("#rd-btn-think")?.addEventListener("click", () => {
      if (st.crashed || st.arrived) resetSim();
      st.playing = true;
      st.thinkingLeft = THINK_WALL_DUR;
    });
    rootEl.querySelector("#rd-btn-play")?.addEventListener("click", () => {
      st.playing = !st.playing;
      renderShell();
    });
    rootEl.querySelector("#rd-btn-reset")?.addEventListener("click", () => {
      st.playing = true;
      resetSim();
      renderShell();
    });
    rootEl.querySelectorAll("[data-rd-close-modal]").forEach((a) => {
      a.addEventListener("click", () => {
        if (opts.onNavigate) opts.onNavigate();
      });
    });
  }

  renderShell();

  function drawGodViewport(canvas) {
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, rect.width || 480);
    const h = Math.max(220, rect.height || 300);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = "#eef3f8";
    ctx.fillRect(0, 0, w, h);

    const proj = (n, e, z = 0) => {
      const u = (n - 21) / 23;
      const v = e / 11;
      const depthScale = 1 - u * 0.16;
      const sx = w * 0.49 + (v * w * 0.27 + u * w * 0.17) * depthScale;
      const sy = h * 0.56 - u * h * 0.34 + v * h * 0.08 - z * 7.8 * depthScale;
      return [sx, sy];
    };

    const f0 = proj(CORRIDOR.nMin, CORRIDOR.eMin, 0);
    const f1 = proj(CORRIDOR.nMin, CORRIDOR.eMax, 0);
    const f2 = proj(CORRIDOR.nMax, CORRIDOR.eMax, 0);
    const f3 = proj(CORRIDOR.nMax, CORRIDOR.eMin, 0);
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = "#bcc7d6";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(f0[0], f0[1]); ctx.lineTo(f1[0], f1[1]); ctx.lineTo(f2[0], f2[1]); ctx.lineTo(f3[0], f3[1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(160, 174, 192, 0.35)";
    ctx.lineWidth = 0.8;
    for (let gn = 0; gn <= 40; gn += 5) {
      const a = proj(gn, CORRIDOR.eMin, 0), b = proj(gn, CORRIDOR.eMax, 0);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    for (let ge = -8; ge <= 8; ge += 4) {
      const a = proj(CORRIDOR.nMin, ge, 0), b = proj(CORRIDOR.nMax, ge, 0);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }

    const isFrozen = st.thinkingLeft > 0 && st.regime !== "realtime";
    ctx.strokeStyle = isFrozen ? "rgba(148, 163, 184, 0.35)" : "rgba(24, 106, 130, 0.34)";
    ctx.fillStyle = isFrozen ? "rgba(148, 163, 184, 0.45)" : "rgba(24, 106, 130, 0.45)";
    ctx.lineWidth = 1.2;
    for (const wn of [6, 19, 33]) {
      const slide = ((st.windPhase * 4.5 + wn * 0.4) % 14) - 7;
      const wa = proj(wn, slide - 2.2, 1.8), wb = proj(wn, slide + 2.2, 1.8);
      ctx.beginPath(); ctx.moveTo(wa[0], wa[1]); ctx.lineTo(wb[0], wb[1]); ctx.stroke();
      ctx.beginPath(); ctx.arc(wb[0], wb[1], 2.1, 0, Math.PI * 2); ctx.fill();
    }

    const drawPad = (ne, col, fillA, label) => {
      const c = proj(ne[0], ne[1], 0.05);
      ctx.fillStyle = fillA;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(c[0], c[1], 16, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = "700 10px 'JetBrains Mono', monospace";
      ctx.fillStyle = col;
      ctx.textAlign = "center";
      ctx.fillText(label, c[0], c[1] + 18);
    };
    drawPad(START_NE, "#186a82", "rgba(24,106,130,0.14)", "START");
    drawPad(GOAL_NE, "#147a4e", "rgba(20,122,78,0.16)", "GOAL");

    const drawBox3D = (n0, n1, e0, e1, topH, label) => {
      const b00 = proj(n0, e0, 0), b01 = proj(n0, e1, 0), b11 = proj(n1, e1, 0), b10 = proj(n1, e0, 0);
      const t00 = proj(n0, e0, topH), t01 = proj(n0, e1, topH), t11 = proj(n1, e1, topH), t10 = proj(n1, e0, topH);
      const poly = (pts, fill, stroke = "#6e7b8f") => {
        ctx.fillStyle = fill;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        pts.forEach((p, idx) => { if (idx === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };
      poly([b00, b01, t01, t00], "rgba(154, 168, 188, 0.88)");
      poly([b01, b11, t11, t01], "rgba(134, 149, 170, 0.88)");
      poly([b00, b10, t10, t00], "rgba(144, 159, 180, 0.88)");
      poly([t00, t01, t11, t10], "rgba(203, 213, 225, 0.94)");
      if (label) {
        const tc = [(t00[0] + t11[0]) * 0.5, (t00[1] + t11[1]) * 0.5];
        ctx.font = "600 10px 'JetBrains Mono', system-ui, sans-serif";
        ctx.fillStyle = "#334155";
        ctx.textAlign = "center";
        ctx.fillText(label, tc[0], tc[1] + 3);
      }
    };

    const drawDroneAndTrail = () => {

      for (let s = 0; s < 12; s++) {
        const ang = (st.headingDeg + s * 30) * DEG;
        const hit = raycast2D(st.posN, st.posE, Math.cos(ang), Math.sin(ang), 13);
        const p0 = proj(st.posN, st.posE, st.posH);
        const p1 = proj(hit.n, hit.e, st.posH * 0.8);
        ctx.strokeStyle = hit.hit ? "rgba(217, 119, 6, 0.42)" : "rgba(24, 106, 130, 0.16)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
        if (hit.hit) {
          ctx.fillStyle = "#d97706";
          ctx.beginPath(); ctx.arc(p1[0], p1[1], 2.3, 0, Math.PI * 2); ctx.fill();
        }
      }

      if (st.trail.length > 1) {
        for (let i = 1; i < st.trail.length; i++) {
          const a = st.trail[i - 1], b = st.trail[i];
          const pa = proj(a[0], a[1], a[2]), pb = proj(b[0], b[1], b[2]);
          const isDriftSeg = Boolean(b[3]);
          ctx.strokeStyle = isDriftSeg ? "#c93b2b" : "#0d6b7a";
          ctx.lineWidth = isDriftSeg ? 3.2 : 2.8;
          ctx.setLineDash(isDriftSeg ? [4, 3] : []);
          ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      const sh = proj(st.posN, st.posE, 0.02);
      const dp = proj(st.posN, st.posE, st.posH);
      ctx.fillStyle = "rgba(15, 23, 42, 0.18)";
      ctx.beginPath(); ctx.ellipse(sh[0], sh[1], 9, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(24, 106, 130, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(dp[0], dp[1]); ctx.stroke();

      const armOffsets = [[-8, -5], [8, -5], [8, 5], [-8, 5]];
      ctx.strokeStyle = st.crashed ? "#c93b2b" : "#1e293b";
      ctx.lineWidth = 2.0;
      for (const [ox, oy] of armOffsets) {
        ctx.beginPath(); ctx.moveTo(dp[0], dp[1]); ctx.lineTo(dp[0] + ox, dp[1] + oy); ctx.stroke();
        ctx.fillStyle = "rgba(24, 106, 130, 0.25)";
        ctx.strokeStyle = st.crashed ? "#c93b2b" : "#0d6b7a";
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(dp[0] + ox, dp[1] + oy, 5.2, 2.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = st.crashed ? "#c93b2b" : "#0d6b7a";
      ctx.beginPath(); ctx.arc(dp[0], dp[1], 4.2, 0, Math.PI * 2); ctx.fill();
    };

    const farWalls = WALLS.filter((wl) => wl.n0 > st.posN);
    const nearWalls = WALLS.filter((wl) => wl.n0 <= st.posN);
    farWalls.sort((a, b) => b.n0 - a.n0).forEach((wl) => drawBox3D(wl.n0, wl.n1, wl.e0, wl.e1, wl.top, zh ? wl.labelZh : wl.labelEn));
    drawDroneAndTrail();
    nearWalls.sort((a, b) => b.n0 - a.n0).forEach((wl) => drawBox3D(wl.n0, wl.n1, wl.e0, wl.e1, wl.top, zh ? wl.labelZh : wl.labelEn));

    const clr = minClearanceAt(st.posN, st.posE);
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.strokeStyle = "rgba(36,37,46,0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(10, 10, 232, 44, 5); ctx.fill(); ctx.stroke();
    ctx.font = "600 10.5px 'JetBrains Mono', monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = "#186a82";
    ctx.fillText(zh ? `横风真值: +${WIND_E_MS.toFixed(1)} m/s (吹向东侧 →)` : `Crosswind Truth: +${WIND_E_MS.toFixed(1)} m/s East →`, 18, 26);
    ctx.fillStyle = st.crashed || clr < 1.15 ? "#c93b2b" : "#0f6841";
    ctx.fillText(zh ? `实时离障净空: ${st.crashed ? "0.00m (碰撞!)" : `${clr.toFixed(2)}m`}` : `True Clearance: ${st.crashed ? "0.00m (CRASH!)" : `${clr.toFixed(2)}m`}`, 18, 43);

    if (st.thinkingLeft > 0) {
      const badgeTxt = st.regime === "realtime"
        ? (st.rtPolicy === "direct"
            ? (zh ? `⚡ LLM 思考中 (${st.thinkingLeft.toFixed(1)}s)：物理未停表，受横风漂移 +${st.driftAccumE.toFixed(1)}m!` : `⚡ LLM Thinking: Clock running, wind drift +${st.driftAccumE.toFixed(1)}m!`)
            : (zh ? `🛡️ LLM 思考中 (${st.thinkingLeft.toFixed(1)}s)：50Hz 本地脚本实时抗风稳住航线` : `🛡️ LLM Thinking: 50Hz local loop holding against wind`))
        : (zh ? `⏸ LLM 思考中 (${st.thinkingLeft.toFixed(1)}s)：Lockstep 锁步定格，物理与风场完全静止` : `⏸ LLM Thinking: Lockstep frozen, 0.00m wind drift`);
      ctx.font = "600 11px 'JetBrains Mono', system-ui, sans-serif";
      const bw = Math.min(w - 20, ctx.measureText(badgeTxt).width + 20);
      ctx.fillStyle = st.regime === "realtime" && st.rtPolicy === "direct" ? "rgba(253,238,237,0.96)" : "rgba(254,248,235,0.96)";
      ctx.strokeStyle = st.regime === "realtime" && st.rtPolicy === "direct" ? "#c93b2b" : "#b4690e";
      ctx.beginPath(); ctx.roundRect(10, h - 34, bw, 24, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = st.regime === "realtime" && st.rtPolicy === "direct" ? "#a8221c" : "#874d08";
      ctx.fillText(badgeTxt, 20, h - 18);
    }
  }

  function drawAgentViewport(canvas) {
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, rect.width || 480);
    const h = Math.max(220, rect.height || 300);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const isPriv = st.regime === "privileged";
    const horizonY = h * 0.44 + st.pitchDeg * 1.4;

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(-st.rollDeg * DEG);
    ctx.translate(-w * 0.5, -h * 0.5);

    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, isPriv ? "#dceaf7" : "#cad6e4");
    skyGrad.addColorStop(1, isPriv ? "#eef5fc" : "#dde5ef");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(-60, -60, w + 120, horizonY + 60);

    const gndGrad = ctx.createLinearGradient(0, horizonY, 0, h + 60);
    gndGrad.addColorStop(0, isPriv ? "#e2e8f0" : "#cfd8e3");
    gndGrad.addColorStop(1, "#f1f5f9");
    ctx.fillStyle = gndGrad;
    ctx.fillRect(-60, horizonY, w + 120, h - horizonY + 120);

    const hRad = st.headingDeg * DEG;
    const cosH = Math.cos(hRad), sinH = Math.sin(hRad);
    const fLen = w * 0.72;
    const camToScreen = (wn, we, wz) => {
      const dn = wn - st.posN, de = we - st.posE, dz = wz - st.posH;
      const fwd = dn * cosH + de * sinH;
      const right = -dn * sinH + de * cosH;
      if (fwd < 0.45) return null;
      return [w * 0.5 + (right / fwd) * fLen, horizonY - (dz / fwd) * fLen, fwd];
    };

    const maxVisDist = isPriv ? 48 : 13.5;
    ctx.strokeStyle = isPriv ? "rgba(100,116,139,0.28)" : "rgba(100,116,139,0.20)";
    ctx.lineWidth = 1;
    for (let d = 2; d <= maxVisDist; d += 2.5) {
      const pL = camToScreen(st.posN + cosH * d + sinH * 12, st.posE + sinH * d - cosH * 12, 0);
      const pR = camToScreen(st.posN + cosH * d - sinH * 12, st.posE + sinH * d + cosH * 12, 0);
      if (pL && pR) {
        ctx.beginPath(); ctx.moveTo(pL[0], pL[1]); ctx.lineTo(pR[0], pR[1]); ctx.stroke();
      }
    }

    const sortedWalls = WALLS.slice().sort((a, b) => {
      const da = Math.hypot((a.n0 + a.n1) * 0.5 - st.posN, (a.e0 + a.e1) * 0.5 - st.posE);
      const db = Math.hypot((b.n0 + b.n1) * 0.5 - st.posN, (b.e0 + b.e1) * 0.5 - st.posE);
      return db - da;
    });

    for (const wl of sortedWalls) {
      const distCenter = Math.hypot((wl.n0 + wl.n1) * 0.5 - st.posN, (wl.e0 + wl.e1) * 0.5 - st.posE);
      const occludedByWallA = wl.id === "obs_B" && st.posN < 14.2;

      if (!isPriv && (occludedByWallA || distCenter > 17.5)) {
        continue;
      }

      const corners = [
        [wl.n0, wl.e0], [wl.n0, wl.e1], [wl.n1, wl.e1], [wl.n1, wl.e0]
      ];
      const botPts = corners.map(([cn, ce]) => camToScreen(cn, ce, 0));
      const topPts = corners.map(([cn, ce]) => camToScreen(cn, ce, wl.top));

      const faces = [[0, 1], [1, 2], [2, 3], [3, 0]];
      for (const [i0, i1] of faces) {
        if (!botPts[i0] || !botPts[i1] || !topPts[i0] || !topPts[i1]) continue;
        ctx.fillStyle = isPriv
          ? (occludedByWallA ? "rgba(108, 70, 178, 0.14)" : "rgba(148, 163, 184, 0.55)")
          : "rgba(120, 138, 162, 0.88)";
        ctx.strokeStyle = isPriv ? "#6c46b2" : "#475569";
        ctx.lineWidth = isPriv ? 1.5 : 1.1;
        ctx.setLineDash(isPriv && occludedByWallA ? [4, 3] : []);
        ctx.beginPath();
        ctx.moveTo(botPts[i0][0], botPts[i0][1]);
        ctx.lineTo(botPts[i1][0], botPts[i1][1]);
        ctx.lineTo(topPts[i1][0], topPts[i1][1]);
        ctx.lineTo(topPts[i0][0], topPts[i0][1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (isPriv) {
        const lblH = wl.id === "obs_A" ? wl.top * 0.86 : wl.top * 0.34;
        const lblPt = camToScreen((wl.n0 + wl.n1) * 0.5, (wl.e0 + wl.e1) * 0.5, lblH);
        if (lblPt && lblPt[0] > 10 && lblPt[0] < w - 10) {
          const tag = `${wl.id}: N[${wl.n0},${wl.n1}] E[${wl.e0},${wl.e1}]${occludedByWallA ? (zh ? " (隔墙透视真值)" : " (X-Ray Truth)") : ""}`;
          ctx.font = "600 10px 'JetBrains Mono', monospace";
          const tw = ctx.measureText(tag).width + 10;
          const bx = clamp(lblPt[0] - tw * 0.5, 8, w - tw - 8);
          ctx.fillStyle = "rgba(255,255,255,0.93)";
          ctx.strokeStyle = "#6c46b2";
          ctx.beginPath(); ctx.roundRect(bx, lblPt[1] - 9, tw, 18, 3); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#5b35a0";
          ctx.textAlign = "center";
          ctx.fillText(tag, bx + tw * 0.5, lblPt[1] + 3);
        }
      }
    }

    if (isPriv || st.posN > 28.0) {
      const gp = camToScreen(GOAL_NE[0], GOAL_NE[1], 0.2);
      const gpTop = camToScreen(GOAL_NE[0], GOAL_NE[1], 5.8);
      if (gp && gpTop) {
        ctx.strokeStyle = "#147a4e";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(gp[0], gp[1]); ctx.lineTo(gpTop[0], gpTop[1]); ctx.stroke();
        ctx.fillStyle = "rgba(20,122,78,0.95)";
        ctx.font = "700 10px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(isPriv ? `⚑ GOAL [${GOAL_NE[0]}, ${GOAL_NE[1]}]` : "⚑ GOAL", gpTop[0], gpTop[1] - 5);
      }
    }

    if (!isPriv) {
      const fogGrad = ctx.createRadialGradient(w * 0.5, h * 0.52, w * 0.16, w * 0.5, h * 0.52, w * 0.56);
      fogGrad.addColorStop(0, "rgba(203, 213, 225, 0.0)");
      fogGrad.addColorStop(0.75, "rgba(180, 194, 210, 0.46)");
      fogGrad.addColorStop(1, "rgba(148, 163, 184, 0.82)");
      ctx.fillStyle = fogGrad;
      ctx.fillRect(-60, -60, w + 120, h + 120);

      for (let angOff = -50; angOff <= 50; angOff += 10) {
        const rayRad = (st.headingDeg + angOff) * DEG;
        const hit = raycast2D(st.posN, st.posE, Math.cos(rayRad), Math.sin(rayRad), 15);
        if (hit.hit) {
          const hp = camToScreen(hit.n, hit.e, st.posH * 0.85);
          if (hp) {
            ctx.fillStyle = "#d97706";
            ctx.beginPath(); ctx.arc(hp[0], hp[1], 3.6, 0, Math.PI * 2); ctx.fill();
            if (angOff === 0) {
              ctx.font = "700 10px 'JetBrains Mono', monospace";
              ctx.fillStyle = "#92400e";
              ctx.textAlign = "center";
              ctx.fillText(`LiDAR ${hit.dist.toFixed(1)}m`, hp[0], hp[1] - 8);
            }
          }
        }
      }
    }

    ctx.restore();

    ctx.strokeStyle = isPriv ? "rgba(108, 70, 178, 0.55)" : "rgba(24, 106, 130, 0.55)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(w * 0.5 - 14, h * 0.5); ctx.lineTo(w * 0.5 + 14, h * 0.5);
    ctx.moveTo(w * 0.5, h * 0.5 - 14); ctx.lineTo(w * 0.5, h * 0.5 + 14);
    ctx.stroke();

    const hudTitle = isPriv
      ? (zh ? "明卷特权视野：已获全局 obstacles[] + wind[] 真值" : "Privileged HUD: Global obstacles[] & wind[] disclosed")
      : (zh ? "盲测局部视野：无全局地图，仅深度相机 + 12 扇区激光雷达" : "Blind HUD: Local depth + 12-sector LiDAR only (no map JSON)");
    const hudSub = isPriv
      ? `scenario.obstacles = 2 boxes · wind = [0.0, +${WIND_E_MS.toFixed(1)}] m/s`
      : `ht-role aircraft: (${st.posN.toFixed(1)}, ${st.posE.toFixed(1)}, ${st.posH.toFixed(1)}m) · map = HIDDEN`;
    ctx.font = "600 10.5px 'JetBrains Mono', system-ui, sans-serif";
    const hudW = Math.min(w - 20, Math.max(ctx.measureText(hudTitle).width, ctx.measureText(hudSub).width) + 22);
    ctx.fillStyle = "rgba(255,255,255,0.93)";
    ctx.strokeStyle = isPriv ? "rgba(108,70,178,0.35)" : "rgba(24,106,130,0.32)";
    ctx.beginPath(); ctx.roundRect(10, 10, hudW, 44, 5); ctx.fill(); ctx.stroke();
    ctx.textAlign = "left";
    ctx.fillStyle = isPriv ? "#5b35a0" : "#13586c";
    ctx.fillText(hudTitle, 18, 26);
    ctx.fillStyle = "#475569";
    ctx.fillText(hudSub, 18, 43);

    if (st.crashed) {
      const msg = zh ? "✗ 思考停顿期间被横风吹撞东侧墙！(需部署高频本地闭环脚本)" : "✗ Blown into wall during LLM reasoning stall!";
      ctx.font = "700 11.5px 'JetBrains Mono', system-ui, sans-serif";
      const mw = Math.min(w - 20, ctx.measureText(msg).width + 24);
      ctx.fillStyle = "rgba(201, 59, 43, 0.95)";
      ctx.beginPath(); ctx.roundRect((w - mw) * 0.5, h * 0.5 - 18, mw, 32, 6); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText(msg, w * 0.5, h * 0.5 + 2);
    } else if (st.arrived) {
      const msg = zh ? "✓ 零碰撞安全抵达终点 GOAL (Safe-CR = 100%)" : "✓ Safely landed at GOAL (Safe-CR = 100%)";
      ctx.font = "700 11.5px 'JetBrains Mono', system-ui, sans-serif";
      const mw = Math.min(w - 20, ctx.measureText(msg).width + 24);
      ctx.fillStyle = "rgba(20, 122, 78, 0.94)";
      ctx.beginPath(); ctx.roundRect((w - mw) * 0.5, h * 0.5 - 18, mw, 32, 6); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.fillText(msg, w * 0.5, h * 0.5 + 2);
    }
  }

  let rafId = 0;
  let lastMs = performance.now();

  function stepFrame(nowMs = performance.now()) {
    if (!document.body.contains(rootEl)) return;
    const dt = clamp((nowMs - lastMs) / 1000, 0.005, 0.05);
    lastMs = nowMs;

    if (st.playing) {
      if (st.crashed || st.arrived) {
        st.pauseAfterEnd += dt;
        if (st.pauseAfterEnd >= 2.2) {
          resetSim();
        }
      } else if (st.thinkingLeft > 0) {
        const stepThink = Math.min(st.thinkingLeft, dt);
        st.thinkingLeft -= stepThink;
        st.wallT += stepThink;

        if (st.regime === "realtime") {

          st.simT += stepThink;
          st.windPhase += stepThink;
          if (st.rtPolicy === "direct") {
            const driftStep = WIND_E_MS * 0.88 * stepThink;
            st.posE += driftStep;
            st.driftAccumE += driftStep;
            st.rollDeg = 13;
            st.pitchDeg = 0;
            st.trail.push([st.posN, st.posE, st.posH, true]);
            if (minClearanceAt(st.posN, st.posE) <= 0.32 || st.posE >= CORRIDOR.eMax - 0.5) {
              st.crashed = true;
            }
          } else {

            const pose = interpSafeRoute(st.simT);
            st.posN = pose.n;
            st.posE = pose.e;
            st.posH = pose.h;
            st.headingDeg = pose.hdg - 12;
            st.rollDeg = -11;
            st.pitchDeg = -7;
            st.trail.push([st.posN, st.posE, st.posH, false]);
            if (st.simT >= 11.2) st.arrived = true;
          }
        }

      } else {
        st.wallT += dt;
        st.simT += dt;
        st.windPhase += dt;
        st.driftAccumE = 0;

        if (st.nextCheckpointIdx < THINK_CHECKPOINTS.length && st.simT >= THINK_CHECKPOINTS[st.nextCheckpointIdx]) {
          st.nextCheckpointIdx += 1;
          st.thinkingLeft = THINK_WALL_DUR;
        }

        const pose = interpSafeRoute(st.simT);
        const prevE = st.posE;
        st.posN = pose.n;
        st.posE = pose.e;
        st.posH = pose.h;
        st.headingDeg = pose.hdg;
        st.rollDeg = clamp(((pose.e - prevE) / Math.max(dt, 0.01)) * 2.2, -16, 16);
        st.pitchDeg = -8;
        st.trail.push([st.posN, st.posE, st.posH, false]);

        if (st.simT >= 11.2) {
          st.arrived = true;
        }
      }
    }

    const clocksBar = rootEl.querySelector("#rd-clocks-bar");
    const explainEl = rootEl.querySelector("#rd-explain-line");
    const subcapEl = rootEl.querySelector("#rd-agent-subcap");
    if (clocksBar) {
      const isThinking = st.thinkingLeft > 0;
      const stateBadge = st.crashed
        ? `<span class="regime-clock-chip drift">✗ ${zh ? "风偏碰撞坠毁" : "Wind-Drift Crash"}</span>`
        : st.arrived
        ? `<span class="regime-clock-chip ok">✓ ${zh ? "零碰撞安全完赛" : "Solved Safely"}</span>`
        : isThinking
        ? (st.regime === "realtime"
            ? `<span class="regime-clock-chip drift">🧠 ${zh ? `LLM 推理思考中 (${st.thinkingLeft.toFixed(1)}s) · ⚡ 物理时间持续流逝!` : `LLM Thinking (${st.thinkingLeft.toFixed(1)}s) · ⚡ Clock Running!`}</span>`
            : `<span class="regime-clock-chip freeze">🧠 ${zh ? `LLM 推理思考中 (${st.thinkingLeft.toFixed(1)}s) · ⏸ 物理时间锁步暂停` : `LLM Thinking (${st.thinkingLeft.toFixed(1)}s) · ⏸ Sim Clock Frozen`}</span>`)
        : `<span class="regime-clock-chip ok">🚀 ${zh ? "飞控指令闭环推进中" : "Executing Flight Control"}</span>`;
      clocksBar.innerHTML = `
        <span class="regime-clock-chip">⏱ ${zh ? "物理仿真时钟" : "Sim Clock"} sim_t: <b>${st.simT.toFixed(1)}s</b></span>
        <span class="regime-clock-chip">🕒 ${zh ? "大模型墙上耗时" : "Wall Clock"} wall_t: <b>${st.wallT.toFixed(1)}s</b></span>
        ${stateBadge}
      `;
    }
    if (explainEl) {
      explainEl.textContent = st.regime === "standard"
        ? (zh ? "区别一眼看清：右图仅见前方局部雷达/深度（后墙与终点被迷雾遮蔽），但思考时物理停表不漂移。" : "Standard: Blind local sensors on right, lockstep clock freezes wind during LLM thinking.")
        : st.regime === "privileged"
        ? (zh ? "区别一眼看清：右图直接隔墙透视全部障碍坐标与风速真值，剥离感知盲区测三维规划上限。" : "Privileged: Full 3D obstacle & wind truth visible through walls on right + lockstep clock.")
        : (zh ? "区别一眼看清：右图同样局部盲测，且大模型每思考 2.4s 物理世界绝不停表，慢速直控必被横风吹撞墙！" : "Realtime: Blind local sensors + 1.0x continuous clock—unattended drone drifts into wall while LLM thinks!");
    }
    if (subcapEl) {
      subcapEl.textContent = st.regime === "privileged"
        ? (zh ? "全局障碍物包围盒 + 门框 + 标称风场全透明公开" : "Global 3D boxes + wind vector disclosed")
        : (zh ? "剥离全局地图 · 仅机载深度相机视锥与 12 扇区激光雷达回波" : "No global map · Local depth cone & 12-sector LiDAR only");
    }

    drawGodViewport(rootEl.querySelector("#rd-cv-god"));
    drawAgentViewport(rootEl.querySelector("#rd-cv-agent"));

    rafId = requestAnimationFrame(stepFrame);
  }

  rafId = requestAnimationFrame(stepFrame);
  return () => cancelAnimationFrame(rafId);
}
