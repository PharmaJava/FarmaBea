/* Texturas dibujadas con canvas: ninguna imagen externa. */
import { CanvasTexture, SRGBColorSpace, NoColorSpace, RepeatWrapping } from "three";

let seed = 7;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const reseed = (s) => { seed = s; };

function canvas(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h); return c;
}
function tex(c, { rx = 1, ry = 1, color = true, repeat = true } = {}) {
  const t = new CanvasTexture(c);
  t.colorSpace = color ? SRGBColorSpace : NoColorSpace;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
function grain(g, w, h, amount) {
  const d = g.getImageData(0, 0, w, h), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const n = (rnd() - 0.5) * amount; a[i] += n; a[i + 1] += n; a[i + 2] += n; }
  g.putImageData(d, 0, 0);
}
function blotches(g, w, h, n, col, rMin, rMax) {
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h, r = rMin + rnd() * (rMax - rMin);
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
      if (x + ox + r < 0 || x + ox - r > w || y + oy + r < 0 || y + oy - r > h) continue;
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
      gr.addColorStop(0, col); gr.addColorStop(1, col.replace(/[\d.]+\)$/, "0)"));
      g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r);
    }
  }
}

/* revoco: 1 repetición = 4 m */
export const stucco = () => tex(canvas(512, 512, (g, w, h) => {
  g.fillStyle = "#f6f3ec"; g.fillRect(0, 0, w, h);
  blotches(g, w, h, 14, "rgba(120,105,80,.035)", 90, 220);
  grain(g, w, h, 13);
}), { rx: 0.25, ry: 0.25 });

/* ladrillo visto claro: 1 repetición = 1 m */
const brickCanvas = (bump) => canvas(512, 512, (g, w, h) => {
  g.fillStyle = bump ? "#3a3a3a" : "#b8a88a"; g.fillRect(0, 0, w, h);
  const rows = 14, cols = 4, bh = h / rows, bw = w / cols;
  for (let r = 0; r < rows; r++) for (let c = -1; c <= cols; c++) {
    const x = c * bw + (r % 2 ? bw / 2 : 0), y = r * bh, k = ((c + cols) % cols) * 7.3 + r * 3.1;
    const n = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1;
    g.fillStyle = bump ? "#d8d8d8" : `hsl(${34 + n * 7}, ${31 + n * 12}%, ${66 + n * 11}%)`;
    g.fillRect(x + 2.5, y + 2.5, bw - 5, bh - 5);
  }
  grain(g, w, h, bump ? 30 : 16);
});
export const brick = () => tex(brickCanvas(false));
export const brickBump = () => tex(brickCanvas(true), { color: false });

/* asfalto: 1 repetición = 5 m */
export const asphalt = () => tex(canvas(512, 512, (g, w, h) => {
  g.fillStyle = "#55575a"; g.fillRect(0, 0, w, h);
  blotches(g, w, h, 18, "rgba(20,20,22,.16)", 40, 150); blotches(g, w, h, 10, "rgba(190,185,175,.09)", 40, 120);
  grain(g, w, h, 46);
  g.strokeStyle = "rgba(25,25,28,.5)"; g.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { x += (rnd() - .3) * 26; y += (rnd() - .5) * 26; g.lineTo(x, y); } g.stroke(); }
}), { rx: 0.2, ry: 0.2 });

/* acera de losetas: 1 repetición = 1,6 m */
export const paving = () => tex(canvas(512, 512, (g, w, h) => {
  g.fillStyle = "#8f887b"; g.fillRect(0, 0, w, h);
  const n = 4, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = `hsl(38, ${12 + rnd() * 6}%, ${66 + rnd() * 8}%)`; g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
    g.fillStyle = "rgba(80,70,55,.16)";
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { g.beginPath(); g.arc(i * s + (a + .5) * s / 4, j * s + (b + .5) * s / 4, 9, 0, 7); g.fill(); }
  }
  blotches(g, w, h, 10, "rgba(60,50,40,.12)", 30, 100); grain(g, w, h, 18);
}), { rx: 0.625, ry: 0.625 });

/* terrazo del interior: 1 repetición = 2 m */
export const terrazzo = () => tex(canvas(1024, 1024, (g, w, h) => {
  g.fillStyle = "#e9e3d6"; g.fillRect(0, 0, w, h);
  const cols = ["#b9ad97", "#8a8f86", "#d8b98a", "#c98f73", "#5f8378", "#f8f5ee", "#a69a86"];
  for (let i = 0; i < 1700; i++) {
    g.fillStyle = cols[Math.floor(rnd() * cols.length)];
    const x = rnd() * w, y = rnd() * h, r = 2 + rnd() * 9, a = rnd() * 6;
    g.beginPath(); for (let k = 0; k < 5; k++) g.lineTo(x + Math.cos(a + k * 1.26) * r * (.6 + rnd() * .6), y + Math.sin(a + k * 1.26) * r * (.6 + rnd() * .6)); g.fill();
  }
  g.strokeStyle = "rgba(90,80,65,.35)"; g.lineWidth = 2.5; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
}), { rx: 0.5, ry: 0.5 });

/* roble: 1 repetición = 1,2 m, veta horizontal */
export const wood = (base = [30, 42, 52]) => tex(canvas(512, 512, (g, w, h) => {
  g.fillStyle = `hsl(${base[0]},${base[1]}%,${base[2]}%)`; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 230; i++) {
    const y = rnd() * h, a = .04 + rnd() * .11; g.strokeStyle = rnd() > .4 ? `rgba(70,38,14,${a})` : `rgba(255,225,180,${a})`; g.lineWidth = .6 + rnd() * 2.4;
    g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (rnd() - .5) * 14, w * .7, y + (rnd() - .5) * 14, w, y); g.stroke();
  }
  grain(g, w, h, 10);
}), { rx: 0.83, ry: 0.83 });

/* azulejo de Triana: 1 repetición = 2x2 piezas = 0,4 m */
export const azulejo = () => tex(canvas(512, 512, (g, w) => {
  const s = w / 2;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    g.save(); g.translate(i * s, j * s);
    g.fillStyle = "#f4efe0"; g.fillRect(0, 0, s, s);
    const q = (x, y, r, a0, a1, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); };
    const C = [[0, 0, 0], [s, 0, 1], [s, s, 2], [0, s, 3]];
    C.forEach(([x, y, k]) => { const a = k * Math.PI / 2; q(x, y, s * .43, a, a + Math.PI / 2, "#1f4a9c", 15); q(x, y, s * .3, a, a + Math.PI / 2, "#d79b33", 9); g.fillStyle = "#1c7a62"; g.beginPath(); g.moveTo(x, y); g.arc(x, y, s * .19, a, a + Math.PI / 2); g.fill(); });
    g.translate(s / 2, s / 2);
    for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.fillStyle = k % 2 ? "#1f4a9c" : "#d79b33"; g.beginPath(); g.ellipse(0, -s * .13, s * .034, s * .1, 0, 0, 7); g.fill(); }
    g.fillStyle = "#f4efe0"; g.beginPath(); g.arc(0, 0, s * .045, 0, 7); g.fill();
    g.restore();
    g.strokeStyle = "rgba(90,85,70,.55)"; g.lineWidth = 3; g.strokeRect(i * s, j * s, s, s);
  }
}), { rx: 2.5, ry: 2.5 });

export const slats = () => tex(canvas(64, 256, (g, w, h) => {
  for (let i = 0; i < 8; i++) { const y = i * 32, gr = g.createLinearGradient(0, y, 0, y + 32); gr.addColorStop(0, "#7c838a"); gr.addColorStop(.25, "#c6ccd1"); gr.addColorStop(.8, "#a4abb1"); gr.addColorStop(1, "#4f555a"); g.fillStyle = gr; g.fillRect(0, y, w, 32); }
}));

/* cajas de medicamento: el color lo pone cada instancia */
export const pillbox = () => tex(canvas(128, 128, (g) => {
  g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "rgba(20,40,60,.34)"; g.fillRect(0, 88, 128, 24);
  g.fillStyle = "rgba(20,40,60,.62)"; g.fillRect(14, 24, 74, 13); g.fillStyle = "rgba(20,40,60,.3)"; g.fillRect(14, 46, 50, 7); g.fillRect(14, 60, 62, 7);
}), { repeat: false });

/* rótulos: letras sobre transparente */
export function sign(text, { font, color, w = 1024, h = 200, spacing = 0, bg = null }) {
  return tex(canvas(w, h, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle"; g.font = font;
    if ("letterSpacing" in g) g.letterSpacing = `${spacing}px`;
    g.fillText(text, w / 2 + spacing / 2, h / 2 + 4);
  }), { repeat: false });
}

/* halo suave para farola y cruz */
export const halo = () => tex(canvas(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.18, "rgba(255,255,255,.42)"); gr.addColorStop(.5, "rgba(255,255,255,.1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
}), { repeat: false });

/* sombra de contacto */
export const contact = () => tex(canvas(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(0,0,0,.6)"); gr.addColorStop(.6, "rgba(0,0,0,.25)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}), { repeat: false });

/* cerámica del albarelo: se envuelve alrededor del tarro (el centro mira al frente) */
export function jarTexture(color, label, drawIcon) {
  const W = 1536, H = 1024;
  return tex(canvas(W, H, (g) => {
    g.fillStyle = "#f6efdf"; g.fillRect(0, 0, W, H);
    blotches(g, W, H, 16, "rgba(150,120,70,.06)", 80, 240);
    const band = (y, h) => {
      g.fillStyle = color; g.fillRect(0, y, W, h);
      g.fillStyle = "#e7bd5c"; g.fillRect(0, y - 12, W, 6); g.fillRect(0, y + h + 6, W, 6);
      const n = 24; for (let i = 0; i < n; i++) { const x = (i + .5) * W / n; g.save(); g.translate(x, y + h / 2); g.rotate(Math.PI / 4); g.fillStyle = "#f6e3b0"; g.fillRect(-11, -11, 22, 22); g.fillStyle = color; g.fillRect(-4, -4, 8, 8); g.restore(); }
    };
    band(120, 92); band(H - 215, 92);
    // hojas pintadas a mano por detrás
    g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 5; g.globalAlpha = .8;
    for (const x0 of [W * .03, W * .2, W * .8, W * .97]) {
      g.beginPath(); g.moveTo(x0, 760); g.bezierCurveTo(x0 + 50, 620, x0 - 50, 460, x0, 270); g.stroke();
      for (let k = 0; k < 7; k++) for (const s of [-1, 1]) { const y = 710 - k * 66; g.save(); g.translate(x0 + s * 30, y); g.rotate(s * .9); g.beginPath(); g.ellipse(0, 0, 11, 31, 0, 0, 7); g.fill(); g.restore(); }
    }
    g.globalAlpha = 1;
    // cartela
    const cw = 470, ch = 400, x = W / 2 - cw / 2, y = 304;
    g.fillStyle = "#fffdf6"; g.strokeStyle = color; g.lineWidth = 9; g.beginPath(); g.roundRect(x, y, cw, ch, 34); g.fill(); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.roundRect(x + 17, y + 17, cw - 34, ch - 34, 22); g.stroke();
    g.save(); g.translate(W / 2 - 96, y + 38); g.scale(8, 8); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 2.3; g.lineCap = g.lineJoin = "round"; drawIcon(g); g.restore();
    g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle";
    let fs = 124; g.font = `700 ${fs}px Fraunces, Georgia, serif`;
    while (g.measureText(label).width > cw - 64) { fs -= 3; g.font = `700 ${fs}px Fraunces, Georgia, serif`; }
    g.fillText(label, W / 2, y + 312);
  }), { repeat: false });
}
