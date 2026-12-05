"use client";

import { useEffect, useRef } from "react";
import { barcode } from "@/lib/terminal";

export type ReceiptData = {
  name: string;
  role: string;
  location: string[];
  email: string;
  items: { name: string; platforms: string }[];
  labels: {
    terminal: string;
    date: string;
    ticket: string;
    qty: string;
    item: string;
    platforms: string;
    items: string;
    approved: string;
    thanks: string;
  };
  status: { printing: string; ready: string; torn: string };
  aria: string;
  locale: string;
};

// ---------- palette (mirrors the CSS tokens) ----------
const C = {
  paper: "#f2ede2",
  paperEdge: "#ddd5c4",
  print: "#1b1915",
  printSoft: "#5b564c",
  thermal: "#e2482c",
  body: "#1f1c17",
  bodyHi: "#2f2b24",
  slot: "#050504",
  lcd: "#a7b394",
  lcdInk: "#1f2618",
  ok: "#34b36c",
};

const SEG = 9; // rest length of one paper segment, css px
const GRAVITY = 0.32;
const DAMP = 0.985;
const FEED_SPEED = 2.6; // px per step while printing
const IDLE_CUT_MS = 9000;
const MAX_TURN = 0.016; // rad per segment: a minimum in-plane bend radius of ~560px (paper barely bends in its own plane)
const TEAR_STRETCH = 1.2; // how far past its length the paper can be pulled before it tears
// [neighbour span, stiffness] pairs for in-plane bending resistance
const BEND: [number, number][] = [
  [2, 0.6],
  [4, 0.35],
  [8, 0.2],
];

type Pt = { x: number; y: number; px: number; py: number };
type Strip = { pts: Pt[]; seg: number[]; vStart: number; alpha: number; pinned: boolean };

function cssVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** Atkinson-dithered, circle-masked portrait as a list of dots. */
function ditherPortrait(img: HTMLImageElement, dots: number): Uint8Array {
  const c = document.createElement("canvas");
  c.width = c.height = dots;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.drawImage(img, 0, 0, dots, dots);
  const { data } = x.getImageData(0, 0, dots, dots);
  const g = new Float32Array(dots * dots);
  for (let i = 0; i < dots * dots; i++) {
    const l = (data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11) / 255;
    g[i] = Math.pow(l, 0.62) * 255; // lift the shadows so the face reads on paper
  }
  const out = new Uint8Array(dots * dots);
  const r = dots / 2;
  for (let y = 0; y < dots; y++) {
    for (let xx = 0; xx < dots; xx++) {
      const i = y * dots + xx;
      const inside = (xx - r + 0.5) ** 2 + (y - r + 0.5) ** 2 <= r * r;
      if (!inside) continue;
      const old = g[i];
      const nv = old < 128 ? 0 : 255;
      out[i] = nv === 0 ? 1 : 0;
      const err = (old - nv) / 8;
      const spread = [
        [1, 0],
        [2, 0],
        [-1, 1],
        [0, 1],
        [1, 1],
        [0, 2],
      ];
      for (const [dx, dy] of spread) {
        const nx = xx + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < dots && ny < dots) g[ny * dots + nx] += err;
      }
    }
  }
  return out;
}

/** Lays out (and optionally paints) the receipt. Returns its height in css px. */
function paintReceipt(
  ctx: CanvasRenderingContext2D | null,
  W: number,
  d: ReceiptData,
  ticketNo: number,
  portrait: Uint8Array | null,
  fonts: { mono: string; display: string }
): number {
  const k = W / 280;
  const pad = 18 * k;
  const lh = 17 * k;
  const monoPx = 10.5 * k;
  let y = 16 * k;

  const text = (s: string, x: number, align: CanvasTextAlign, color = C.print, size = monoPx, font = fonts.mono, weight = 500) => {
    if (!ctx) return;
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(s, x, y);
  };
  const dashed = () => {
    if (ctx) {
      ctx.fillStyle = C.printSoft;
      for (let x = pad; x < W - pad; x += 6 * k) ctx.fillRect(x, y - 3 * k, 3 * k, 1 * k);
    }
    y += lh * 0.8;
  };
  const row = (l: string, r: string, color = C.print) => {
    text(l.toUpperCase(), pad, "left", color);
    text(r.toUpperCase(), W - pad, "right", color);
    y += lh;
  };

  // portrait
  const pSize = 92 * k;
  if (portrait && ctx) {
    const dots = Math.round(Math.sqrt(portrait.length));
    const dot = pSize / dots;
    const ox = (W - pSize) / 2;
    ctx.fillStyle = C.print;
    for (let i = 0; i < portrait.length; i++) {
      if (!portrait[i]) continue;
      ctx.fillRect(ox + (i % dots) * dot, y + Math.floor(i / dots) * dot, dot * 0.92, dot * 0.92);
    }
  }
  y += pSize + 30 * k;

  text(d.name.toUpperCase(), W / 2, "center", C.print, 30 * k, fonts.display, 800);
  y += 20 * k;
  text(d.role.toUpperCase(), W / 2, "center", C.print);
  y += lh * 0.95;
  for (const l of d.location) {
    text(l.toUpperCase(), W / 2, "center", C.printSoft);
    y += lh * 0.95;
  }
  y += 4 * k;
  dashed();

  const now = new Date();
  const date = now.toLocaleDateString(d.locale === "fr" ? "fr-FR" : "en-GB");
  const time = now.toLocaleTimeString(d.locale === "fr" ? "fr-FR" : "en-GB", { hour: "2-digit", minute: "2-digit" });
  row(d.labels.terminal, "IK-01");
  row(d.labels.date, `${date} ${time}`);
  row(d.labels.ticket, String(ticketNo).padStart(4, "0"));
  dashed();

  text(d.labels.qty.toUpperCase(), pad, "left", C.printSoft);
  text(d.labels.item.toUpperCase(), pad + 34 * k, "left", C.printSoft);
  text(d.labels.platforms.toUpperCase(), W - pad, "right", C.printSoft);
  y += lh;
  for (const it of d.items) {
    text("1", pad, "left");
    text(it.name.toUpperCase(), pad + 34 * k, "left");
    text(it.platforms, W - pad, "right");
    y += lh;
  }
  y += 2 * k;
  dashed();
  text(d.labels.items.toUpperCase(), pad, "left", C.print, 13 * k, fonts.mono, 500);
  text(String(d.items.length), W - pad, "right", C.print, 22 * k, fonts.display, 800);
  y += lh * 0.9;
  if (ctx) {
    ctx.fillStyle = C.print;
    ctx.fillRect(pad, y - 4 * k, W - pad * 2, 1.2 * k);
    ctx.fillRect(pad, y - 1 * k, W - pad * 2, 1.2 * k);
  }
  y += lh * 1.2;
  text(`** ${d.labels.approved.toUpperCase()} **`, W / 2, "center", C.thermal, 11 * k, fonts.mono, 500);
  y += lh;
  text(d.email.toUpperCase(), W / 2, "center", C.printSoft);
  y += lh * 0.6;

  // barcode
  const bars = barcode(`IK${ticketNo}`);
  const unit = 1.7 * k;
  const bw = bars.reduce((a, b) => a + b, 0) * unit;
  if (ctx) {
    let x = (W - bw) / 2;
    ctx.fillStyle = C.print;
    bars.forEach((b, i) => {
      if (i % 2 === 0) ctx.fillRect(x, y, b * unit, 34 * k);
      x += b * unit;
    });
  }
  y += 34 * k + lh;
  text(d.labels.thanks.toUpperCase(), W / 2, "center", C.print, 11 * k, fonts.mono, 500);
  y += 26 * k;
  return Math.ceil(y);
}

/** Bake the receipt into an offscreen canvas, with torn (serrated) top and bottom edges. */
function bakeTexture(
  W: number,
  dpr: number,
  d: ReceiptData,
  ticketNo: number,
  portrait: Uint8Array | null,
  fonts: { mono: string; display: string }
) {
  const H = paintReceipt(null, W, d, ticketNo, portrait, fonts);
  const c = document.createElement("canvas");
  c.width = Math.ceil(W * dpr);
  c.height = Math.ceil(H * dpr);
  const ctx = c.getContext("2d")!;
  ctx.scale(dpr, dpr);
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  // faint thermal banding
  ctx.fillStyle = "rgba(0,0,0,0.018)";
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
  paintReceipt(ctx, W, d, ticketNo, portrait, fonts);
  // serrated edges
  ctx.globalCompositeOperation = "destination-out";
  const t = 7;
  ctx.beginPath();
  for (let x = 0; x <= W + t; x += t) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x + t / 2, t * 0.55);
    ctx.lineTo(x + t, 0);
  }
  for (let x = 0; x <= W + t; x += t) {
    ctx.moveTo(x, H);
    ctx.lineTo(x + t / 2, H - t * 0.55);
    ctx.lineTo(x + t, H);
  }
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  return { canvas: c, H };
}

export default function HeroPrinter({ data, className = "" }: { data: ReceiptData; className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let cw = 0;
    let ch = 0;
    let W = 280;
    let slot = { x: 0, y: 0 };
    let tex: { canvas: HTMLCanvasElement; H: number } | null = null;
    let portrait: Uint8Array | null = null;
    let fonts = { mono: "monospace", display: "sans-serif" };
    let ticketNo = 1;

    let strip: Strip = { pts: [], seg: [], vStart: 0, alpha: 1, pinned: true };
    let fed = 0;
    const falling: (Strip & { tex: HTMLCanvasElement; H: number })[] = [];

    let status: "boot" | "printing" | "ready" | "torn" = "boot";
    let statusUntil = 0;
    let lastInteract = performance.now();
    let cutAnim = 0; // 0..1 blade sweep
    let t = 0;

    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, inside: false };
    let grab: { strip: Strip; i: number } | null = null;

    // ---------- setup ----------
    const resetStrip = () => {
      strip = {
        pts: [
          { x: slot.x, y: slot.y, px: slot.x, py: slot.y },
          { x: slot.x, y: slot.y + 0.5, px: slot.x, py: slot.y + 0.5 },
        ],
        seg: [0.5],
        vStart: 0,
        alpha: 1,
        pinned: true,
      };
      fed = 0.5;
    };

    const rebake = () => {
      tex = bakeTexture(W, dpr, data, ticketNo, portrait, fonts);
    };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      cw = r.width;
      ch = r.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      const newW = Math.round(Math.min(290, Math.max(220, cw * 0.62)));
      const newSlot = { x: cw / 2, y: cw < 640 ? 92 : 168 };
      const dx = newSlot.x - slot.x;
      const dy = newSlot.y - slot.y;
      slot = newSlot;
      for (const p of strip.pts) {
        p.x += dx;
        p.y += dy;
        p.px += dx;
        p.py += dy;
      }
      if (newW !== W || !tex) {
        W = newW;
        rebake();
      }
    };

    // ---------- physics ----------
    const restUpTo = (s: Strip, i: number) => {
      let r = 0;
      for (let k = 0; k < i; k++) r += s.seg[k];
      return r;
    };

    const tear = (s: Strip) => {
      if (!tex) return;
      s.vStart = tex.H - fed;
      s.pinned = false;
      if (grab?.strip === s) {
        // let go: a torn ticket flies off with the hand's momentum instead of folding in it
        for (const p of s.pts) {
          p.px = p.x - pointer.vx * 0.6;
          p.py = p.y - pointer.vy * 0.6;
        }
        grab = null;
        canvas.style.cursor = "default";
      }
      // keep the same object so a hand that tore it keeps holding it
      falling.push(Object.assign(s, { tex: tex.canvas, H: tex.H }));
      // give it a little flick
      for (const p of s.pts) p.px -= (Math.random() - 0.5) * 2;
      ticketNo += 1;
      status = "torn";
      statusUntil = performance.now() + 1100;
      resetStrip();
      rebake();
    };

    const simulate = (s: Strip, wind: number) => {
      const n = s.pts.length;
      for (let i = s.pinned ? 1 : 0; i < n; i++) {
        const p = s.pts[i];
        const vx = (p.x - p.px) * DAMP;
        const vy = (p.y - p.py) * DAMP;
        p.px = p.x;
        p.py = p.y;
        const depth = i / n;
        p.x += vx + wind * depth;
        p.y += vy + GRAVITY;
        // pointer "air": moving the cursor near the paper pushes it
        if (pointer.inside && !grab) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 90 * 90) {
            const f = (1 - Math.sqrt(d2) / 90) * 0.22;
            p.x += pointer.vx * f;
            p.y += pointer.vy * f * 0.4;
          }
        }
      }
      // Where the hand holds the paper. Paper hanging from a slot can't be pushed back up:
      // keep the grip at least ~97% of the paper's length away from the slot.
      let gx = pointer.x;
      let gy = pointer.y;
      if (grab?.strip === s && s.pinned) {
        const minR = restUpTo(s, grab.i) * 0.97;
        const dx = gx - slot.x;
        const dy = gy - slot.y;
        const d = Math.hypot(dx, dy);
        if (d < minR) {
          if (d < 1) {
            gx = slot.x;
            gy = slot.y + minR;
          } else {
            gx = slot.x + (dx / d) * minR;
            gy = slot.y + (dy / d) * minR;
          }
        }
        if (gy < slot.y + 4) gy = slot.y + 4;
      }
      for (let it = 0; it < 16; it++) {
        if (s.pinned) {
          s.pts[0].x = slot.x;
          s.pts[0].y = slot.y;
        }
        if (grab && grab.strip === s) {
          const g = s.pts[grab.i];
          g.x = gx;
          g.y = gy;
        }
        for (let i = 0; i < n - 1; i++) {
          const a = s.pts[i];
          const b = s.pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.0001;
          const diff = (d - s.seg[i]) / d;
          const aFixed = (i === 0 && s.pinned) || (grab?.strip === s && grab.i === i);
          const bFixed = grab?.strip === s && grab.i === i + 1;
          if (aFixed && bFixed) continue;
          if (aFixed) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else if (bFixed) {
            a.x += dx * diff;
            a.y += dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
        // bending stiffness: paper is stiff in its own plane, so neighbours 2, 4 and 8 apart
        // resist being pulled closer than their rest distance
        for (const [span, k] of BEND) {
          for (let i = 0; i + span < n; i++) {
            const a = s.pts[i];
            const c = s.pts[i + span];
            const rest = s.seg.slice(i, i + span).reduce((x, y) => x + y, 0);
            const dx = c.x - a.x;
            const dy = c.y - a.y;
            const d = Math.hypot(dx, dy) || 0.0001;
            if (d >= rest * 0.995) continue;
            const diff = ((d - rest) / d) * k;
            const aFixed = (i === 0 && s.pinned) || (grab?.strip === s && grab.i === i);
            const cFixed = grab?.strip === s && grab.i === i + span;
            if (aFixed && cFixed) continue;
            const wa = aFixed ? 0 : cFixed ? 1 : 0.5;
            const wc = cFixed ? 0 : aFixed ? 1 : 0.5;
            a.x += dx * diff * wa;
            a.y += dy * diff * wa;
            c.x -= dx * diff * wc;
            c.y -= dy * diff * wc;
          }
        }
      }
      // Paper neither stretches nor compresses: walk away from the anchor (slot, or the hand for
      // the part below it) and put every point at exactly its rest distance from the previous one.
      const follow = (from: number) => {
        for (let i = from; i < n - 1; i++) {
          const a = s.pts[i];
          const b = s.pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          if (d < 0.001 || Math.abs(d - s.seg[i]) < 0.01) continue;
          const nx = a.x + (dx / d) * s.seg[i];
          const ny = a.y + (dy / d) * s.seg[i];
          // shift the previous position too, so the correction adds no velocity
          b.px += nx - b.x;
          b.py += ny - b.y;
          b.x = nx;
          b.y = ny;
        }
      };
      if (grab?.strip === s) follow(grab.i);
      else follow(0);
      // Minimum in-plane bend radius: clamp the turn between consecutive segments, walking
      // out from the anchor, so the sheet never squeezes one edge against the other.
      const curl = (from: number, to = n - 1) => {
        for (let i = Math.max(1, from); i < to; i++) {
          const p0 = s.pts[i - 1];
          const p1 = s.pts[i];
          const p2 = s.pts[i + 1];
          const a0 = Math.atan2(p1.y - p0.y, p1.x - p0.x);
          const a1 = Math.atan2(p2.y - p1.y, p2.x - p1.x);
          let da = a1 - a0;
          if (da > Math.PI) da -= Math.PI * 2;
          if (da < -Math.PI) da += Math.PI * 2;
          if (Math.abs(da) <= MAX_TURN) continue;
          const a = a0 + Math.sign(da) * MAX_TURN;
          const nx = p1.x + Math.cos(a) * s.seg[i];
          const ny = p1.y + Math.sin(a) * s.seg[i];
          p2.px += nx - p2.x;
          p2.py += ny - p2.y;
          p2.x = nx;
          p2.y = ny;
        }
      };
      if (grab?.strip === s) {
        if (s.pinned) curl(1, grab.i - 1); // slot → hand, leaving the hand where it is
        curl(grab.i); // hand → free end
      } else curl(1);
      // the paper can't climb back into the printer
      if (s.pinned) for (let i = 1; i < n; i++) if (s.pts[i].y < slot.y + 2) s.pts[i].y = slot.y + 2;
    };

    const feed = (amount: number) => {
      if (!tex) return;
      const room = tex.H - fed;
      const df = Math.min(amount, room);
      if (df <= 0) return;
      fed += df;
      strip.seg[0] += df;
      while (strip.seg[0] > SEG) {
        const extra = strip.seg[0] - SEG;
        const p1 = strip.pts[1];
        const dx = p1.x - slot.x;
        const dy = p1.y - slot.y;
        const d = Math.hypot(dx, dy) || 1;
        const nx = slot.x + (dx / d) * extra;
        const ny = slot.y + (dy / d) * extra;
        strip.pts.splice(1, 0, { x: nx, y: ny, px: nx, py: ny });
        strip.seg[0] = SEG;
        strip.seg.splice(0, 0, extra);
        if (grab?.strip === strip) grab.i += 1;
      }
    };

    // ---------- drawing ----------
    const drawStrip = (s: Strip, img: HTMLCanvasElement, H: number, alpha: number) => {
      const n = s.pts.length;
      if (n < 2) return;
      const vTop = s.pinned ? H - fed : s.vStart;
      // shadow
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 0.28 * alpha;
      ctx.strokeStyle = "#000";
      ctx.lineWidth = W;
      ctx.lineCap = "butt";
      ctx.beginPath();
      ctx.moveTo(s.pts[0].x + 10, s.pts[0].y + 14);
      for (let i = 1; i < n; i++) ctx.lineTo(s.pts[i].x + 10, s.pts[i].y + 14);
      ctx.stroke();

      // Textured mesh: each quad between two cross-sections is split into two triangles, each
      // affine-mapped from the receipt texture. Cross-sections use averaged normals so quads
      // share edges: no fanning on the inside of a bend, no gaps on the outside.
      const k = img.height / H; // texture px per css px
      const half = W / 2;
      const STRIDE = 2;
      const idx: number[] = [];
      for (let i = 0; i < n - 1; i += STRIDE) idx.push(i);
      idx.push(n - 1);
      const vs: number[] = [];
      let acc = vTop;
      for (let j = 0, i = 0; i < n; i++) {
        if (idx[j] === i) {
          vs.push(acc);
          j++;
        }
        if (i < n - 1) acc += s.seg[i];
      }
      const edges = idx.map((i) => {
        const a = s.pts[Math.max(0, i - 1)];
        const b = s.pts[Math.min(n - 1, i + 1)];
        let tx = b.x - a.x;
        let ty = b.y - a.y;
        const l = Math.hypot(tx, ty) || 1;
        tx /= l;
        ty /= l;
        const p = s.pts[i];
        return { lx: p.x - ty * half, ly: p.y + tx * half, rx: p.x + ty * half, ry: p.y - tx * half, tilt: Math.abs(tx) };
      });

      const tri = (
        sx0: number, sy0: number, sx1: number, sy1: number, sx2: number, sy2: number,
        dx0: number, dy0: number, dx1: number, dy1: number, dx2: number, dy2: number,
        shade: number
      ) => {
        const den = (sx1 - sx0) * (sy2 - sy0) - (sx2 - sx0) * (sy1 - sy0);
        if (Math.abs(den) < 1e-6) return;
        const ma = ((dx1 - dx0) * (sy2 - sy0) - (dx2 - dx0) * (sy1 - sy0)) / den;
        const mb = ((dy1 - dy0) * (sy2 - sy0) - (dy2 - dy0) * (sy1 - sy0)) / den;
        const mc = ((dx2 - dx0) * (sx1 - sx0) - (dx1 - dx0) * (sx2 - sx0)) / den;
        const md = ((dy2 - dy0) * (sx1 - sx0) - (dy1 - dy0) * (sx2 - sx0)) / den;
        const me = dx0 - ma * sx0 - mc * sy0;
        const mf = dy0 - mb * sx0 - md * sy0;
        // clip to the destination triangle, nudged outward by ~0.6px to hide AA seams
        const cx = (dx0 + dx1 + dx2) / 3;
        const cy = (dy0 + dy1 + dy2) / 3;
        const grow = (x: number, y: number) => {
          const ex = x - cx;
          const ey = y - cy;
          const el = Math.hypot(ex, ey) || 1;
          return [x + (ex / el) * 0.6, y + (ey / el) * 0.6];
        };
        const [g0x, g0y] = grow(dx0, dy0);
        const [g1x, g1y] = grow(dx1, dy1);
        const [g2x, g2y] = grow(dx2, dy2);
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.beginPath();
        ctx.moveTo(g0x, g0y);
        ctx.lineTo(g1x, g1y);
        ctx.lineTo(g2x, g2y);
        ctx.closePath();
        ctx.clip();
        ctx.setTransform(ma * dpr, mb * dpr, mc * dpr, md * dpr, me * dpr, mf * dpr);
        const minY = Math.max(0, Math.min(sy0, sy1, sy2) - 1);
        const maxY = Math.min(H, Math.max(sy0, sy1, sy2) + 1);
        ctx.globalAlpha = alpha;
        ctx.drawImage(img, 0, minY * k, img.width, Math.max(1, (maxY - minY) * k), 0, minY, W, maxY - minY);
        if (shade > 0.01) {
          ctx.globalAlpha = shade * alpha;
          ctx.fillStyle = "#000";
          ctx.fillRect(0, minY, W, maxY - minY);
        }
        ctx.restore();
      };

      for (let j = 0; j < edges.length - 1; j++) {
        const e0 = edges[j];
        const e1 = edges[j + 1];
        const v0 = vs[j];
        const v1 = vs[j + 1];
        // curl shading: tilted sections catch less light
        const shade = Math.min(0.3, ((e0.tilt + e1.tilt) / 2) * 0.45);
        tri(0, v0, W, v0, W, v1, e0.lx, e0.ly, e0.rx, e0.ry, e1.rx, e1.ry, shade);
        tri(0, v0, W, v1, 0, v1, e0.lx, e0.ly, e1.rx, e1.ry, e1.lx, e1.ly, shade);
      }
      ctx.globalAlpha = 1;
    };

    const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    const drawPrinter = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const bw = W + 56;
      const bh = cw < 640 ? 64 : 84;
      const x = slot.x - bw / 2;
      const y = slot.y - bh;
      // body
      const grad = ctx.createLinearGradient(0, y, 0, y + bh);
      grad.addColorStop(0, C.bodyHi);
      grad.addColorStop(1, C.body);
      ctx.fillStyle = grad;
      roundRect(x, y, bw, bh + 10, 10);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.07)";
      ctx.lineWidth = 1;
      ctx.stroke();
      // slot
      ctx.fillStyle = C.slot;
      roundRect(slot.x - W / 2 - 8, slot.y - 3, W + 16, 8, 3);
      ctx.fill();
      // serrated cutter
      ctx.fillStyle = "#8c877c";
      const tooth = 7;
      ctx.beginPath();
      for (let xx = slot.x - W / 2 - 6; xx < slot.x + W / 2 + 6; xx += tooth) {
        ctx.moveTo(xx, slot.y + 4);
        ctx.lineTo(xx + tooth / 2, slot.y + 9);
        ctx.lineTo(xx + tooth, slot.y + 4);
      }
      ctx.fill();
      ctx.fillRect(slot.x - W / 2 - 6, slot.y + 2, W + 12, 2.4);
      if (cutAnim > 0) {
        const bx = slot.x - W / 2 + (W + 20) * cutAnim - 10;
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.fillRect(bx, slot.y + 1, 18, 3);
      }
      // LCD
      const lw = Math.min(170, bw - 80);
      const lx = x + 18;
      const ly = slot.y - (cw < 640 ? 42 : 52);
      ctx.fillStyle = C.lcd;
      roundRect(lx, ly, lw, 22, 3);
      ctx.fill();
      ctx.fillStyle = C.lcdInk;
      ctx.font = `500 10px ${fonts.mono}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const label =
        status === "torn"
          ? `${data.status.torn} · ${String(ticketNo - 1).padStart(4, "0")}`
          : status === "ready"
            ? `${data.status.ready} ↓`
            : data.status.printing;
      const blink = status === "printing" && Math.floor(t / 22) % 2 === 0;
      ctx.fillText(label.toUpperCase() + (blink ? " ▮" : ""), lx + 8, ly + 11.5);
      // LED
      const ledOn = status === "printing" ? Math.floor(t / 10) % 2 === 0 : true;
      ctx.fillStyle = status === "printing" ? (ledOn ? C.thermal : "#4a1a10") : C.ok;
      ctx.beginPath();
      ctx.arc(x + bw - 22, ly + 11, 4, 0, Math.PI * 2);
      ctx.fill();
      if (ledOn) {
        ctx.globalAlpha = 0.25;
        ctx.beginPath();
        ctx.arc(x + bw - 22, ly + 11, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      // screws
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      for (const sx of [x + 8, x + bw - 8]) {
        ctx.beginPath();
        ctx.arc(sx, slot.y - 12, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const render = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const f of falling) drawStrip(f, f.tex, f.H, f.alpha);
      if (tex) drawStrip(strip, tex.canvas, tex.H, 1);
      drawPrinter();
    };

    // ---------- loop ----------
    let raf = 0;
    let running = false;
    let visible = true;
    let acc = 0;
    let last = performance.now();
    const STEP = 1000 / 60;

    const step = () => {
      t += 1;
      const now = performance.now();
      if (status === "torn" && now > statusUntil) status = "printing";
      if (status === "printing" || status === "boot") {
        if (status === "boot") status = "printing";
        // print head advances in little bursts, like a real thermal printer
        if (Math.floor(t / 4) % 5 !== 0) feed(FEED_SPEED);
        if (tex && fed >= tex.H) {
          status = "ready";
          lastInteract = now;
        }
      }
      const wind = Math.sin(t * 0.012) * 0.03 + Math.sin(t * 0.031 + 1.3) * 0.015;
      simulate(strip, wind);
      for (const f of falling) {
        simulate(f, wind * 0.5);
        if (grab?.strip !== f) f.alpha -= 0.004;
      }
      for (let i = falling.length - 1; i >= 0; i--) {
        const f = falling[i];
        const top = Math.min(...f.pts.map((p) => p.y));
        if (top > ch + 40 || f.alpha <= 0) {
          if (grab?.strip === f) grab = null;
          falling.splice(i, 1);
        }
      }

      // tearing: pulled further than the paper can stretch
      if (grab && grab.strip === strip && strip.pinned) {
        const g = strip.pts[grab.i];
        const reach = Math.hypot(g.x - slot.x, g.y - slot.y);
        if (reach > restUpTo(strip, grab.i) * TEAR_STRETCH + 24) tear(strip);
      }

      // idle auto-cut so the page stays alive
      if (status === "ready" && !grab && !pointer.inside && now - lastInteract > IDLE_CUT_MS) {
        cutAnim += 0.06;
        if (cutAnim >= 1) {
          cutAnim = 0;
          tear(strip);
        }
      }
      pointer.vx *= 0.8;
      pointer.vy *= 0.8;
    };

    const frame = (now: number) => {
      acc += Math.min(100, now - last);
      last = now;
      while (acc >= STEP) {
        step();
        acc -= STEP;
      }
      render();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduce || !visible || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    // ---------- pointer ----------
    const local = (e: PointerEvent | Touch) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const hit = (x: number, y: number): { strip: Strip; i: number } | null => {
      const candidates: Strip[] = [strip];
      for (const s of candidates) {
        for (let i = 0; i < s.pts.length - 1; i++) {
          const a = s.pts[i];
          const b = s.pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 1;
          const ux = dx / len;
          const uy = dy / len;
          const px = x - a.x;
          const py = y - a.y;
          const along = px * ux + py * uy;
          const across = px * uy - py * ux;
          if (along >= -1 && along <= len + 1 && Math.abs(across) <= W / 2 + 6) {
            return { strip: s, i: Math.max(s.pinned ? 1 : 0, i + 1 >= s.pts.length ? i : i + 1) };
          }
        }
      }
      return null;
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      pointer.vx = p.x - pointer.x;
      pointer.vy = p.y - pointer.y;
      if (Math.abs(pointer.vx) > 60) pointer.vx = 0;
      if (Math.abs(pointer.vy) > 60) pointer.vy = 0;
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.inside = true;
      lastInteract = performance.now();
      if (!grab) canvas.style.cursor = hit(p.x, p.y) ? "grab" : "default";
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      const h = hit(p.x, p.y);
      if (!h) return;
      pointer.x = p.x;
      pointer.y = p.y;
      grab = h;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
      lastInteract = performance.now();
      if (status === "ready") cutAnim = 0;
    };
    const onUp = () => {
      if (grab) {
        const g = grab.strip.pts[grab.i];
        // throw with the pointer's momentum
        g.px = g.x - pointer.vx;
        g.py = g.y - pointer.vy;
      }
      grab = null;
      canvas.style.cursor = "default";
    };
    const onLeave = () => {
      pointer.inside = false;
    };
    // Only block page scrolling when a touch starts on the paper itself.
    const onTouchStart = (e: TouchEvent) => {
      const p = local(e.touches[0]);
      if (hit(p.x, p.y)) e.preventDefault();
    };

    // ---------- boot ----------
    let cancelled = false;
    const boot = async () => {
      const mono = cssVar("--font-plex-mono") || "monospace";
      const display = cssVar("--font-shoulders") || "sans-serif";
      fonts = { mono, display };
      try {
        await Promise.all([
          document.fonts.load(`500 11px ${mono}`),
          document.fonts.load(`800 30px ${display}`),
        ]);
      } catch {}
      const img = new Image();
      img.src = "/brand/portrait-gray.png";
      try {
        await img.decode();
        portrait = ditherPortrait(img, 64);
      } catch {
        portrait = null;
      }
      if (cancelled) return;
      resize();
      resetStrip();
      if (reduce) {
        // static: fully printed, hanging straight
        fed = tex!.H;
        const n = Math.ceil(fed / SEG) + 1;
        strip.pts = Array.from({ length: n }, (_, i) => {
          const y = slot.y + Math.min(fed, i * SEG);
          return { x: slot.x, y, px: slot.x, py: y };
        });
        strip.seg = Array.from({ length: n - 1 }, (_, i) => Math.min(SEG, fed - i * SEG));
        status = "ready";
        render();
        return;
      }
      const go = () => start();
      if (window.__ikBooted) go();
      else {
        window.addEventListener("ik:booted", go, { once: true });
        window.setTimeout(go, 2600);
      }
    };
    boot();

    const ro = new ResizeObserver(() => {
      if (!tex) return;
      resize();
      if (reduce) render();
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(wrap);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("touchstart", onTouchStart, { passive: false });

    return () => {
      cancelled = true;
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("touchstart", onTouchStart);
    };
  }, [data]);

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <canvas ref={canvasRef} role="img" aria-label={data.aria} className="absolute inset-0 block select-none" />
    </div>
  );
}
