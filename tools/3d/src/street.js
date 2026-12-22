/* La esquina de López de Gómara con Veterinarios, a escala (metros). Fachada en z = 0, calle hacia +z. */
import * as T from "three";
import * as X from "./textures.js";
import { Batch, box, wall, cyl, mat, person, foliage, clamp, lerp, smooth } from "./kit.js";

export const G = 3.75, FLOOR = 2.95, TOP = G + FLOOR * 4;          // bajo + 4 plantas
export const SHOP_A = [-5.4, -0.7], SHOP_B = [0.7, 5.6], DOOR_X = -3.05;

export function buildStreet(scene) {
  const M = {
    white: mat("#ffffff", { map: X.stucco(), roughness: 0.92 }),
    brick: mat("#ffffff", { map: X.brick(), bumpMap: X.brickBump(), bumpScale: 1.1, roughness: 0.95 }),
    ochre: mat("#dba15c", { roughness: 0.9 }), cream: mat("#e2c792", { map: X.stucco(), roughness: 0.95 }), far: mat("#b9b3a6", { roughness: 1 }),
    frame: mat("#eceae4", { roughness: 0.5 }), blind: mat("#ddd6c6", { roughness: 0.75 }), black: mat("#202326", { roughness: 0.55, metalness: 0.4 }),
    steel: mat("#9aa1a5", { roughness: 0.38, metalness: 0.75 }), ac: mat("#e2e2dd", { roughness: 0.6 }), grey: mat("#45494d", { roughness: 0.7 }),
    glass: mat("#26343c", { roughness: 0.08, metalness: 0.35 }), lit: mat("#26343c", { roughness: 0.3, emissive: "#ffae52", emissiveIntensity: 0 }),
    pave: mat("#ffffff", { map: X.paving(), roughness: 0.95 }), asph: mat("#ffffff", { map: X.asphalt(), roughness: 0.96 }), curb: mat("#b7b1a5"),
    paint: mat("#e9e6dc", { roughness: 0.85 }), bike: mat("#4f8a6c", { roughness: 0.95 }), leaf: mat("#3f6e2b", { roughness: 0.75, side: T.DoubleSide }), leaf2: mat("#6a9a3d", { roughness: 0.75, side: T.DoubleSide }),
    trunk: mat("#7b5c3d", { roughness: 1 }), pot: mat("#a9573a"), blue: mat("#2b4f96", { side: T.DoubleSide }), sand: mat("#dccfae", { side: T.DoubleSide }), earth: mat("#8f7450", { roughness: 1 }), orange: mat("#ee8420", { roughness: 0.6 }),
    red: mat("#7d2f27", { roughness: 0.8 }),
  };
  const b = new Batch(), root = new T.Group(); scene.add(root);

  /* --- ventanas con hueco real --- */
  const litSet = [];
  function window_(x, y, z, w, h, { blind = 0.4, bars = false, lit = false } = {}) {
    const zi = z - 0.16;
    b.add(lit ? M.lit : M.glass, box(w, h, 0.02), x, y + h / 2, zi);
    b.add(M.frame, box(w, 0.05, 0.06), x, y + 0.025, zi + 0.02).add(M.frame, box(w, 0.05, 0.06), x, y + h - 0.025, zi + 0.02);
    for (const s of [-1, 0, 1]) b.add(M.frame, box(0.05, h, 0.06), x + s * (w / 2 - 0.025), y + h / 2, zi + 0.02);
    if (blind) for (let i = 0, n = Math.round(blind * h / 0.09); i < n; i++) b.add(M.blind, box(w - 0.06, 0.08, 0.03), x, y + h - 0.05 - i * 0.09, zi + 0.06);
    b.add(M.white, box(w + 0.16, 0.06, 0.3), x, y - 0.03, z - 0.06);
    if (bars) { for (let i = 0; i <= 7; i++) b.add(M.frame, box(0.022, h + 0.1, 0.022), x - w / 2 + (i * w) / 7, y + h / 2, z + 0.07); for (const k of [0, 0.5, 1]) b.add(M.frame, box(w + 0.05, 0.03, 0.022), x, y + k * h, z + 0.07); }
  }
  function acUnit(x, y, z) { b.add(M.ac, box(0.78, 0.55, 0.3), x, y, z + 0.2); b.add(M.grey, new T.TorusGeometry(0.19, 0.018, 6, 22), x - 0.12, y, z + 0.36); b.add(M.grey, cyl(0.17, 0.17, 0.01, 20), x - 0.12, y, z + 0.352, Math.PI / 2); b.add(M.steel, box(0.7, 0.04, 0.34), x, y - 0.3, z + 0.18); }
  const railing = (x0, x1, y, z, h = 0.95, step = 0.12) => { b.add(M.black, box(x1 - x0, 0.045, 0.045), (x0 + x1) / 2, y + h, z).add(M.black, box(x1 - x0, 0.03, 0.03), (x0 + x1) / 2, y + 0.08, z); for (let x = x0; x <= x1 + 0.001; x += step) b.add(M.black, box(0.018, h, 0.018), x, y + h / 2, z); };
  const railingZ = (z0, z1, y, x, h = 0.95) => { b.add(M.black, box(0.045, 0.045, z1 - z0), x, y + h, (z0 + z1) / 2); for (let z = z0; z <= z1 + 0.001; z += 0.13) b.add(M.black, box(0.018, h, 0.018), x, y + h / 2, z); };
  const plant = (x, y, z, s = 1) => { b.add(M.pot, cyl(0.13 * s, 0.1 * s, 0.2 * s, 10), x, y + 0.1 * s, z); b.add(M.leaf, foliage(46, 0.26 * s, 0.24 * s, 0.24 * s, 0.17 * s, X.rnd), x, y + 0.4 * s, z).add(M.leaf2, foliage(30, 0.27 * s, 0.26 * s, 0.25 * s, 0.15 * s, X.rnd), x, y + 0.42 * s, z); };

  /* ================= BLOQUE DE LA FARMACIA ================= */
  const W0 = -6, W1 = 0, W2 = 16, W3 = 20.5, D = 11;
  X.reseed(11);
  // bajo: muros con los huecos de los dos escaparates
  b.add(M.white, wall(W0, 0, 6.3, G, [[SHOP_A[0], 0, SHOP_A[1], 2.95], [SHOP_B[0], 0.45, SHOP_B[1], 2.95]], 0.35));
  b.add(M.grey, wall(6.3, 0, W3, G, [[8.2, 0, 10.6, 2.7], [11.4, 0.5, 15.2, 2.7]], 0.3));
  for (const [a, c] of [[8.2, 10.6], [11.4, 15.2]]) b.add(M.glass, box(c - a, 2.7, 0.03), (a + c) / 2, 1.35, -0.25);
  for (let i = 0; i < 9; i++) b.add(M.black, box(1.9, 0.03, 0.05), 7.4, 3.0 + i * 0.055, 0.02);
  // plantas: torre de ladrillo, paño blanco y torre de ladrillo
  b.add(M.brick, wall(W0, G, W1, TOP + 0.5, [], 0.3)).add(M.brick, wall(W2, G, W3, TOP + 0.5, [], 0.3));
  const cols = [2.3, 5.9, 9.7, 13.2], holes = [], WW = 1.25, WH = 1.35;
  for (let f = 0; f < 4; f++) for (const x of cols) holes.push([x - WW / 2, G + f * FLOOR + 0.95, x + WW / 2, G + f * FLOOR + 0.95 + WH]);
  b.add(M.white, wall(W1, G, W2, TOP + 0.5, holes, 0.3));
  const bars = ["1101", "1011", "0110", "1001"], lits = ["0100", "1001", "0010", "0101"];
  for (let f = 0; f < 4; f++) cols.forEach((x, i) => window_(x, G + f * FLOOR + 0.95, 0, WW, WH, { blind: [0.55, 0.3, 0.75, 0.4][(f * 3 + i) % 4], bars: bars[f][i] === "1", lit: lits[f][i] === "1" }));
  [[4.1, 0], [7.8, 1], [11.5, 0], [4.2, 2], [11.4, 2], [7.7, 3], [14.7, 1]].forEach(([x, f]) => acUnit(x, G + f * FLOOR + 1.1, 0));
  for (let f = 0; f <= 4; f++) b.add(M.ochre, box(W3 - W0 + 0.1, 0.26, 0.12), (W0 + W3) / 2, G + f * FLOOR + 0.1, 0.02);
  b.add(M.white, box(W3 - W0 + 0.3, 0.12, 0.5), (W0 + W3) / 2, TOP + 0.55, -0.12);
  b.add(M.steel, cyl(0.04, 0.04, TOP - 0.2, 8), W2 - 0.5, TOP / 2, 0.08);
  // costados, trasera y cubierta (el bajo de la farmacia queda hueco para entrar)
  const side = new Batch();
  b.add(M.brick, box(0.3, TOP + 0.5 - G, D), W0 + 0.15, (TOP + 0.5 + G) / 2, -D / 2 - 0.3).add(M.white, box(0.3, G, D), W0 + 0.15, G / 2, -D / 2 - 0.3);
  b.add(M.brick, box(0.3, TOP + 0.5, D), W3 - 0.15, (TOP + 0.5) / 2, -D / 2 - 0.3);
  b.add(M.white, box(W3 - W0, TOP + 0.5, 0.3), (W0 + W3) / 2, (TOP + 0.5) / 2, -D - 0.15);
  b.add(M.far, box(W3 - W0 - 0.4, 0.2, D), (W0 + W3) / 2, TOP + 0.1, -D / 2 - 0.2).add(M.far, box(W3 - W0 - 0.7, 0.2, D - 0.2), (W0 + W3) / 2, G - 0.1, -D / 2 - 0.35);
  b.add(M.white, box(0.2, G, D - 0.3), 6.35, G / 2, -D / 2 - 0.4);
  // terrazas del costado izquierdo
  for (let f = 0; f < 4; f++) {
    const y = G + f * FLOOR; b.add(M.ochre, box(1.3, 0.24, 6.6), W0 - 0.6, y + 0.1, -5.6); railingZ(-8.8, -2.4, y + 0.2, W0 - 1.2); 
    b.add(M.glass, box(0.05, 2.2, 5.4), W0 - 0.02, y + 1.35, -5.6); for (let i = 0; i < 4; i++) b.add(M.frame, box(0.09, 2.25, 0.09), W0 - 0.03, y + 1.35, -8.2 + i * 1.75);
    b.add(M.blind, box(0.04, 1.1 + (f % 2) * 0.6, 1.6), W0 - 0.07, y + 2.4 - (1.1 + (f % 2) * 0.6) / 2, -7.3); b.add(M.black, box(1.2, 0.95, 0.03), W0 - 0.6, y + 0.68, -2.42);
    plant(W0 - 0.9, y + 0.22, -3 - f * 0.8); plant(W0 - 0.9, y + 0.22, -6.2 + f * 0.5);
  }
  for (const [x, h] of [[-3, 2.6], [4, 1.9], [11, 2.9], [18.5, 2.2]]) { b.add(M.steel, cyl(0.025, 0.03, h, 6), x, TOP + 0.5 + h / 2, -3); for (let i = 0; i < 4; i++) b.add(M.steel, box(1.1 - i * 0.2, 0.02, 0.02), x, TOP + 0.4 + h - i * 0.2, -3); }

  /* ================= VECINO DE LA IZQUIERDA ================= */
  const L0 = -34, L1 = -13.5, LZ = -4.5, LT = G - 0.6 + 4 * 2.9;
  b.add(M.brick, box(L1 - L0, LT, 10), (L0 + L1) / 2, LT / 2, LZ - 5.6);
  b.add(M.brick, box(1.9, LT, 1.2), L1 - 0.95, LT / 2, LZ - 0.2).add(M.brick, box(1.2, LT, 1.2), -23.6, LT / 2, LZ - 0.2).add(M.brick, box(2, LT, 1.2), L0 + 1, LT / 2, LZ - 0.2);
  b.add(M.white, box(L1 - L0 + 0.4, 0.3, 11.6), (L0 + L1) / 2, LT + 0.1, LZ - 5);
  for (let f = 0; f < 4; f++) {
    const y = G - 0.6 + f * 2.9;
    b.add(M.ochre, box(L1 - L0 + 0.1, 0.26, 1.5), (L0 + L1) / 2, y, LZ + 0.02);
    [[-23, -15.4], [-32, -24.2]].forEach(([a, c], k) => {
      b.add(M.white, box(c - a, 2.6, 0.1), (a + c) / 2, y + 1.4, LZ - 0.62);
      railing(a, c, y + 0.13, LZ + 0.62, 0.95, 0.16);
      const n = 4, w = (c - a) / n;
      for (let i = 0; i < n; i++) {
        const lit = (f * 3 + i + k * 2) % 5 === 0;
        b.add(lit ? M.lit : M.glass, box(w - 0.5, 2.05, 0.05), a + (i + 0.5) * w, y + 1.2, LZ - 0.55);
        if ((i + f + k) % 3 === 0) b.add(M.sand, box(w - 0.1, 0.03, 1.5), a + (i + 0.5) * w, y + 2.25, LZ + 0.95, 0.62);
        else if ((i + f) % 3 === 1) b.add(M.blind, box(w - 0.1, 1.5, 0.04), a + (i + 0.5) * w, y + 2.05, LZ + 0.55);
        if ((i * 2 + f) % 3 === 0) plant(a + (i + 0.4) * w, y + 0.15, LZ + 0.4, 1.3);
      }
    });
  }
  for (const x of [-16.5, -19, -21.5, -26, -29]) { b.add(M.glass, box(1.1, 1.2, 0.06), x, 1.7, LZ - 0.6 + 0.02); }
  // jardín con verja
  b.add(M.earth, box(8, 0.16, 9), -10, 0.1, -4.6).add(M.earth, box(20, 0.16, 4), -23.5, 0.1, -2.2);
  b.add(M.white, box(28, 0.4, 0.25), -20.2, 0.2, 0);
  for (let x = -34; x <= -6.3; x += 0.17) b.add(M.black, box(0.022, 1.6, 0.022), x, 1.15, 0);
  b.add(M.black, box(28, 0.05, 0.05), -20.2, 1.8, 0).add(M.black, box(28, 0.05, 0.05), -20.2, 0.6, 0);
  for (let i = 0; i < 17; i++) { const x = -7.3 - i * 1.55 - X.rnd() * 0.5, r = 0.75 + X.rnd() * 0.5, y = 0.2 + r * 0.7, z = -1.1 - X.rnd() * 1.2; b.add(M.leaf, foliage(420, r * 1.15, r, r, 0.2, X.rnd), x, y, z).add(M.leaf2, foliage(230, r * 1.18, r * 1.05, r, 0.17, X.rnd), x, y + 0.03, z).add(M.bush || (M.bush = mat("#27431c", { roughness: 1 })), new T.IcosahedronGeometry(r * 0.66, 2), x, y, z); }

  /* ================= LA ESQUINA Y EL BLOQUE CREMA ================= */
  const C0 = 34, C1 = 56, CZ = -5, CT = 15;
  b.add(M.cream, box(C1 - C0, CT, 12), (C0 + C1) / 2, CT / 2, CZ - 6).add(M.white, box(C1 - C0 + 0.4, 0.3, 12.4), (C0 + C1) / 2, CT + 0.1, CZ - 6);
  for (let f = 0; f < 5; f++) for (let i = 0; i < 6; i++) {
    const x = C0 + 2 + i * 3.5, y = 1 + f * 2.85, lit = (f * 5 + i * 3) % 7 === 0;
    b.add(lit ? M.lit : M.glass, box(1.3, 1.4, 0.08), x, y + 0.75, CZ + 0.02).add(M.blind, box(1.34, 0.4 + ((i + f) % 3) * 0.25, 0.1), x, y + 1.35, CZ + 0.05);
    if ((f + i) % 3 === 1 && f) b.add(M.blue, box(1.9, 0.03, 1.1), x, y + 1.45, CZ + 0.5, 0.75);
    if ((f * 2 + i) % 5 === 2 && f) { b.add(M.cream, box(2.2, 0.12, 0.9), x, y - 0.1, CZ + 0.45); railing(x - 1.1, x + 1.1, y - 0.05, CZ + 0.88, 0.85, 0.15); }
  }
  for (let f = 0; f < 5; f++) for (let i = 0; i < 3; i++) b.add(M.glass, box(0.08, 1.3, 1.2), C0 - 0.02, 1.7 + f * 2.85, CZ - 2 - i * 3.6);

  // fondo del barrio, desenfocado por la bruma
  X.reseed(5);
  for (let i = 0; i < 26; i++) { const w = 9 + X.rnd() * 9, h = 9 + X.rnd() * 9, x = -120 + i * 10; b.add(i % 4 ? M.far : M.cream, box(w, h, 10), x, h / 2, -46 - X.rnd() * 26); }
  // Giralda y Torre Sevilla
  const gx = -30, gz = -118; b.add(M.cream, box(10, 40, 10), gx, 20, gz).add(M.cream, box(7.6, 9, 7.6), gx, 44, gz).add(M.cream, box(5, 6, 5), gx, 51, gz).add(M.cream, cyl(1.6, 2.2, 5, 10), gx, 56, gz).add(M.cream, new T.ConeGeometry(1.5, 5, 10), gx, 61, gz);
  b.add(M.red, cyl(9, 11, 62, 28), 78, 31, -135);

  /* ================= SUELO ================= */
  b.add(M.pave, box(150, 0.2, 26), -20.5, -0.1, -7.6 + 0.2).add(M.pave, box(40, 0.2, 40), 51, -0.1, -14.6);
  b.add(M.curb, box(75, 0.22, 0.25), -17, -0.1, 5.5).add(M.curb, box(35, 0.22, 0.25), 48, -0.1, 5.5);
  b.add(M.asph, box(220, 0.2, 40), 0, -0.24, 25.4).add(M.asph, box(12, 0.2, 60), 26, -0.23, -22);
  b.add(M.bike, box(110, 0.02, 1.5), 0, 0.012, 4.5);
  for (let i = 0; i < 9; i++) b.add(M.paint, box(0.55, 0.012, 3.4), 20.9 + i * 1.15, -0.128, 3.2);
  for (let i = 0; i < 22; i++) b.add(M.paint, box(2.4, 0.012, 0.13), -58 + i * 6, -0.132, 15);
  for (let i = 0; i < 16; i++) b.add(M.paint, box(0.1, 0.012, 4.6), -36 + i * 2.6 - (i > 7 ? 0 : 0), -0.132, 8.1);

  /* ================= MOBILIARIO ================= */
  // farola de brazo curvo
  const lampX = 13.2, arc = new T.CatmullRomCurve3([[0, 0, 0], [0, 5.5, 0], [0.12, 7.4, 0], [-0.5, 8.7, 0], [-1.9, 9.2, 0]].map((p) => new T.Vector3(...p)));
  b.add(M.steel, new T.TubeGeometry(arc, 40, 0.075, 10), lampX, 0, 3.4).add(M.steel, cyl(0.13, 0.16, 1.1, 12), lampX, 0.55, 3.4).add(M.grey, box(0.9, 0.12, 0.3), lampX - 2.2, 9.2, 3.4);
  // semáforo
  b.add(M.black, cyl(0.06, 0.07, 3.4, 10), 19.4, 1.7, 4.3).add(M.black, box(0.32, 0.95, 0.28), 19.4, 3.3, 4.3);
  // poste solar con cruz
  b.add(M.steel, cyl(0.055, 0.06, 4.6, 10), 33.2, 2.3, 4).add(M.blue, box(1.5, 0.05, 0.9), 33.2, 4.7, 4, 0.2, 0, -0.35);
  const green = mat("#1fae5a", { emissive: "#1fae5a", emissiveIntensity: 0.4 }); b.add(green, box(0.75, 0.25, 0.14), 32.8, 3.7, 4).add(green, box(0.25, 0.75, 0.14), 32.8, 3.7, 4);
  // naranjos y palmera
  function tree(x, z, s, fruit) {
    b.add(M.trunk, cyl(0.09 * s, 0.14 * s, 1.9 * s, 8), x, 0.95 * s, z).add(M.earth, box(1.1, 0.03, 1.1), x, 0.02, z);
    const cy = 2.75 * s; b.add(M.leaf, foliage(1500, 1.5 * s, 1.22 * s, 1.5 * s, 0.24, X.rnd), x, cy, z).add(M.leaf2, foliage(850, 1.54 * s, 1.27 * s, 1.54 * s, 0.21, X.rnd), x, cy + 0.04, z).add(M.bush, new T.IcosahedronGeometry(0.88 * s, 2), x, cy, z);
    for (const [a, r] of [[0.4, 0.5], [2.5, 0.45], [4.4, 0.5]]) b.add(M.trunk, cyl(0.035 * s, 0.07 * s, 1.1 * s, 6), x + Math.cos(a) * 0.25 * s, 2.15 * s, z + Math.sin(a) * 0.25 * s, Math.sin(a) * r, 0, -Math.cos(a) * r);
    if (fruit) for (let i = 0; i < 26; i++) { const a = X.rnd() * 6.3, p = 0.5 + X.rnd() * 1.75; b.add(M.orange, new T.IcosahedronGeometry(0.075, 1), x + Math.cos(a) * Math.sin(p) * 1.34 * s, 2.75 * s + Math.cos(p) * 1.1 * s, z + Math.sin(a) * Math.sin(p) * 1.34 * s); }
  }
  X.reseed(23); tree(17, 3.2, 1.1, true); tree(-10.5, 3.2, 1.15, true); tree(-19, 3.2, 1.05, true); tree(-28, 3.2, 1.1, true); tree(41, 2.5, 1.2, false);
  const px = 35.8, pz = 1.5; for (let i = 0; i < 15; i++) b.add(M.trunk, cyl(0.27 - i * 0.004, 0.21, 0.5, 9), px + Math.sin(i * 0.12) * 0.25, 0.25 + i * 0.47, pz);
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4, up = 0.95 - (i / 22) * 1.35, pts = []; for (let k = 0; k <= 7; k++) { const r = k * 0.42; pts.push(new T.Vector3(r, up * r * 0.75 - r * r * 0.17, 0)); }
    const g = new T.BufferGeometry(), v = []; for (let k = 0; k < 7; k++) { const w0 = 0.34 * Math.sin(((k + 0.4) / 7.4) * 3.0), w1 = 0.34 * Math.sin(((k + 1.4) / 7.6) * 3.0), p = pts[k], q = pts[k + 1]; for (const s of [-1, 1]) { const A = [p.x, p.y, 0], B = [q.x, q.y, 0], Cc = [p.x + 0.12, p.y - w0 * 0.55, s * w0], Dd = [q.x + 0.12, q.y - w1 * 0.55, s * w1]; (s > 0 ? [A, Cc, B, B, Cc, Dd] : [A, B, Cc, B, Dd, Cc]).forEach((o) => v.push(...o)); } }
    g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(new Array((v.length / 3) * 2).fill(0), 2)); g.computeVertexNormals();
    b.add(M.frond || (M.frond = mat("#557f3b", { side: T.DoubleSide, roughness: 0.8 })), g, px + 0.24, 7.1, pz, 0, a, 0);
  }
  // coches aparcados
  function car(x, z, color, taxi) {
    const body = mat(color, { roughness: 0.28, metalness: 0.35 }), s = new T.Shape(); s.moveTo(-2.1, 0.32); s.lineTo(-2.12, 0.72); s.quadraticCurveTo(-2.05, 0.92, -1.75, 0.95); s.lineTo(-1.45, 0.98); s.quadraticCurveTo(-1.05, 1.45, -0.6, 1.48); s.lineTo(0.35, 1.48); s.quadraticCurveTo(0.75, 1.42, 1.05, 1.0); s.quadraticCurveTo(1.85, 0.92, 2.05, 0.74); s.lineTo(2.1, 0.32); s.closePath();
    const ex = new T.ExtrudeGeometry(s, { depth: 1.44, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.12, bevelSegments: 4, curveSegments: 10 }).translate(0, 0, -0.72);
    const ry = -Math.PI / 2; b.add(body, ex, x, -0.14, z, 0, ry);
    const win = new T.Shape([[-1.32, 0.98], [-0.95, 1.37], [0.3, 1.39], [0.85, 0.98]].map((p) => new T.Vector2(...p))); const wg = new T.ExtrudeGeometry(win, { depth: 1.72, bevelEnabled: false }).translate(0, 0, -0.86); b.add(M.glass, wg, x, -0.14, z, 0, ry);
    b.add(M.glass, box(1.35, 0.42, 0.05), x, 1.06, z - 1.22, -0.72).add(M.glass, box(1.3, 0.46, 0.05), x, 1.06, z + 1.0, 0.86);
    for (const sx of [-0.78, 0.78]) for (const sz of [-1.3, 1.32]) { b.add(M.black, cyl(0.33, 0.33, 0.22, 22), x + sx, 0.19, z + sz, 0, 0, Math.PI / 2).add(M.steel, cyl(0.19, 0.19, 0.235, 12), x + sx, 0.19, z + sz, 0, 0, Math.PI / 2); }
    for (const sx of [-0.62, 0.62]) b.add(M.red, box(0.34, 0.14, 0.05), x + sx, 0.66, z + 2.16 - (sx ? 0 : 0)).add(M.frame, box(0.34, 0.13, 0.05), x + sx, 0.58, z - 2.17);
    if (taxi) b.add(M.frame, box(0.6, 0.16, 0.2), x, 1.5, z - 0.1).add(M.paint, box(0.62, 0.05, 0.21), x, 1.44, z - 0.1);
  }
  car(-13.4, 8.2, "#e9e9e6", true); car(-18.6, 8.2, "#22304c"); car(-26.4, 8.2, "#c8ccce"); car(9.8, 8.2, "#f1f0ec"); car(15, 8.2, "#7a1f22");
  b.flush(root);

  /* ================= FARMACIA: piezas que se mueven ================= */
  const shop = new T.Group(); root.add(shop);
  const mesh = (g, m, x, y, z, p = shop, cast = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
  const serif = "Fraunces, Georgia, serif";
  const sg = (t, o) => { const m = X.sign(t, o); return new T.MeshStandardMaterial({ map: m, transparent: true, roughness: 0.6, alphaTest: 0.05, emissive: "#3ddc84", emissiveIntensity: 0 }); };
  const s1 = mesh(new T.PlaneGeometry(4.5, 0.62), sg("FARMACIA", { font: `700 122px ${serif}`, color: "#17713b", spacing: 22, w: 1024, h: 141 }), (SHOP_A[0] + SHOP_A[1]) / 2, 3.38, 0.03, shop, false);
  const s2 = mesh(new T.PlaneGeometry(4.3, 0.62), sg("Mar del Plata", { font: `italic 600 122px ${serif}`, color: "#17713b", w: 980, h: 141 }), (SHOP_B[0] + SHOP_B[1]) / 2 - 0.2, 3.38, 0.03, shop, false);
  s1.renderOrder = s2.renderOrder = 1;

  // toldos
  const cloth = mat("#1d7d6b", { side: T.DoubleSide, roughness: 0.85 }), SL = 0.36, LEN = 1.75;
  const awnings = [SHOP_A, SHOP_B].map(([a, c]) => {
    const w = c - a + 0.7, g = new T.Group(); g.position.set((a + c) / 2, 3.0, 0.1); shop.add(g);
    mesh(new T.CapsuleGeometry(0.085, w - 0.1, 4, 12).rotateZ(Math.PI / 2), M.frame, 0, 0.02, 0.05, g);
    const arm = new T.Group(); arm.rotation.x = SL; g.add(arm);
    const pl = new T.BoxGeometry(w, 0.018, 1).translate(0, 0, 0.5), top = mesh(pl, cloth, 0, 0.05, 0.05, arm);
    const bars = [-1, 1].map((s) => mesh(new T.BoxGeometry(0.05, 0.05, 1).translate(0, 0, 0.5), M.frame, s * (w / 2 - 0.35), 0, 0.05, arm));
    const end = new T.Group(); arm.add(end);
    mesh(new T.CapsuleGeometry(0.045, w - 0.05, 4, 10).rotateZ(Math.PI / 2), M.frame, 0, 0.03, 0, end);
    const val = new T.Group(); val.rotation.x = -SL; end.add(val);
    const vt = X.sign("FARMACIA", { font: `700 62px ${serif}`, color: "#f6f2e6", spacing: 20, w: 1400, h: 84, bg: "#1b7564" });
    mesh(new T.BoxGeometry(w, 0.32, 0.015), [cloth, cloth, cloth, cloth, mat("#fff", { map: vt, roughness: 0.85 }), cloth], 0, -0.16, 0.05, val);
    return { set(e) { const L = lerp(0.1, LEN, e); top.scale.z = L; bars.forEach((q) => (q.scale.z = L)); end.position.z = L + 0.05; val.scale.y = lerp(0.25, 1, e); } };
  });

  // persianas metálicas
  const shut = [SHOP_A, [SHOP_B[0], SHOP_B[1]]].map(([a, c], i) => {
    const t = X.slats(); t.repeat.set(1, 3); const h = i ? 2.5 : 2.95;
    const o = mesh(new T.BoxGeometry(c - a, h, 0.05).translate(0, -h / 2, 0), mat("#c9ced2", { map: t, metalness: 0.45, roughness: 0.5 }), (a + c) / 2, 2.95, -0.1);
    return { set(k) { o.visible = k > 0.01; o.scale.y = Math.max(0.01, k); t.repeat.y = 3 * k; } };
  });

  // carpintería y puertas correderas
  const glassM = new T.MeshStandardMaterial({ color: "#dff0ec", transparent: true, opacity: 0.14, roughness: 0.04, metalness: 0.1, depthWrite: false });
  const fr = new Batch(), fm = mat("#d9dcda", { roughness: 0.4, metalness: 0.5 }), Zg = -0.2, DW = 1.15;
  fr.add(fm, box(SHOP_A[1] - SHOP_A[0], 0.12, 0.1), (SHOP_A[0] + SHOP_A[1]) / 2, 2.6, Zg);
  for (const x of [SHOP_A[0] + 0.04, DOOR_X - DW, DOOR_X + DW, SHOP_A[1] - 0.04]) fr.add(fm, box(0.08, 2.95, 0.1), x, 1.475, Zg);
  for (const x of [SHOP_B[0] + 0.04, 3.15, SHOP_B[1] - 0.04]) fr.add(fm, box(0.08, 2.5, 0.1), x, 1.7, Zg);
  fr.add(fm, box(SHOP_B[1] - SHOP_B[0], 0.08, 0.1), 3.15, 2.9, Zg).add(fm, box(SHOP_B[1] - SHOP_B[0], 0.1, 0.4), 3.15, 0.48, -0.15).flush(shop);
  const pane = (x, y, w, h, p = shop, z = Zg) => { const o = mesh(new T.PlaneGeometry(w, h), glassM, x, y, z, p, false); o.receiveShadow = false; return o; };
  pane((SHOP_A[0] + DOOR_X - DW) / 2, 1.3, DOOR_X - DW - SHOP_A[0], 2.6); pane((SHOP_A[1] + DOOR_X + DW) / 2, 1.3, SHOP_A[1] - DOOR_X - DW, 2.6); pane(3.15, 1.7, 4.9, 2.4); pane(DOOR_X, 2.78, 4.6, 0.3);
  const doors = [-1, 1].map((s) => {
    const g = new T.Group(); g.position.set(DOOR_X + s * DW / 2, 0, Zg - 0.09); shop.add(g); pane(0, 1.28, DW, 2.5, g, 0);
    const q = new Batch(); for (const k of [-1, 1]) q.add(fm, box(0.06, 2.52, 0.05), k * (DW / 2 - 0.03), 1.28, 0); q.add(fm, box(DW, 0.07, 0.05), 0, 0.04, 0).add(fm, box(DW, 0.06, 0.05), 0, 2.52, 0).flush(g);
    const cm = new T.MeshBasicMaterial({ color: "#1fae5a", side: T.DoubleSide }); mesh(new T.PlaneGeometry(0.3, 0.1), cm, 0, 1.5, 0.01, g, false); mesh(new T.PlaneGeometry(0.1, 0.3), cm, 0, 1.5, 0.011, g, false);
    return { g, s };
  });
  const setDoors = (k) => doors.forEach(({ g, s }) => (g.position.x = DOOR_X + s * (DW / 2 + k * (DW - 0.06))));

  // cruz de LED con barrido animado
  const cross = new T.Group(); cross.position.set(6.55, 4.15, 0.85); cross.rotation.y = 0.0; shop.add(cross);
  const u = { on: { value: 1 }, time: { value: 0 } };
  const led = new T.ShaderMaterial({ uniforms: u, vertexShader: "varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 v;uniform float on,time;void main(){vec2 g=fract(v*22.)-.5;float d=smoothstep(.46,.2,length(g));float m=max(abs(v.x),abs(v.y)),n=min(abs(v.x),abs(v.y));float r=m+n*.6;float w=.55+.45*sin(r*13.-time*3.2);vec3 c=mix(vec3(.02,.05,.035),mix(vec3(.02,.42,.16),vec3(.25,1.,.5),w)*d*1.5+vec3(.0,.09,.03),on);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
  const cs = new T.Shape([[-.2, -.58], [.2, -.58], [.2, -.2], [.58, -.2], [.58, .2], [.2, .2], [.2, .58], [-.2, .58], [-.2, .2], [-.58, .2], [-.58, -.2], [-.2, -.2]].map((p) => new T.Vector2(...p)));
  mesh(new T.ExtrudeGeometry(cs, { depth: 0.16, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.03, bevelSegments: 2 }).translate(0, 0, -0.08), mat("#1a3d2b", { roughness: 0.4 }), 0, 0, 0, cross);
  mesh(new T.ShapeGeometry(cs), led, 0, 0, 0.115, cross, false); const back = mesh(new T.ShapeGeometry(cs), led, 0, 0, -0.115, cross, false); back.rotation.y = Math.PI;
  mesh(box(0.06, 0.06, 0.9), M.black, 0, 0.35, -0.5, cross);
  const halo = X.halo(), spr = (c, s, x, y, z, p) => { const o = new T.Sprite(new T.SpriteMaterial({ map: halo, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); o.scale.setScalar(s); o.position.set(x, y, z); p.add(o); return o; };
  const crossHalo = spr("#25d06a", 4.4, 0, 0, 0.2, cross), crossL = new T.PointLight("#3fe081", 0, 9, 1.8); crossL.position.set(0, 0, 0.6); cross.add(crossL);

  const porch = new T.PointLight("#ffe2b8", 0, 11, 1.4); porch.position.set(-0.4, 3.9, 3.4); shop.add(porch);
  // farola y semáforo encendidos
  const lampHalo = spr("#ffbf66", 6, lampX - 2.2, 9.05, 3.4, root), lampL = new T.SpotLight("#ffc984", 0, 26, 1.05, 0.8, 1.3); lampL.position.set(lampX - 2.2, 9.05, 3.4); lampL.target.position.set(lampX - 3.4, 0, 1.6); root.add(lampL, lampL.target);
  const bulb = mesh(box(0.7, 0.03, 0.22), new T.MeshBasicMaterial({ color: "#fff3d6" }), lampX - 2.2, 9.12, 3.4, root, false);
  const tl = ["#ff4b36", "#ffb01f", "#3be07a"].map((c, i) => mesh(new T.CircleGeometry(0.09, 18), new T.MeshBasicMaterial({ color: c }), 19.4, 3.6 - i * 0.29, 4.45, root, false));

  // gato
  const cat = new T.Group(), ck = mat("#17171a", { roughness: 0.6 }); cat.position.set(1.7, 0, 1.15); cat.rotation.y = -0.35; root.add(cat);
  mesh(new T.LatheGeometry([[0, 0], [0.15, 0.01], [0.17, 0.08], [0.13, 0.2], [0.085, 0.31], [0, 0.36]].map((p) => new T.Vector2(...p)), 20), ck, 0, 0, 0, cat);
  const ch = new T.Group(); ch.position.set(0, 0.39, 0.03); cat.add(ch); mesh(new T.SphereGeometry(0.095, 20, 16), ck, 0, 0, 0, ch).scale.set(1.05, 0.92, 0.95);
  for (const s of [-1, 1]) { mesh(new T.ConeGeometry(0.036, 0.085, 4), ck, s * 0.055, 0.095, 0, ch); mesh(new T.SphereGeometry(0.014, 10, 10), new T.MeshBasicMaterial({ color: "#c9f25e" }), s * 0.036, 0.012, 0.086, ch, false); }
  const tail = new T.Group(); tail.position.set(0.12, 0.03, -0.06); cat.add(tail); mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0, 0], [0.14, 0.0, 0.02], [0.24, 0.05, 0.05], [0.25, 0.17, 0.05]].map((p) => new T.Vector3(...p))), 18, 0.022, 8), ck, 0, 0, 0, tail);

  // farmacéutica que echa y recoge el toldo
  const P = person(); P.g.visible = false; root.add(P.g);
  const pole = mesh(cyl(0.014, 0.014, 1, 8), M.steel, 0, 0, 0, root), hook = new T.Vector3(), hand = new T.Vector3();
  // vencejos
  const birds = new T.Group(); root.add(birds);
  const bm = new T.MeshBasicMaterial({ color: "#23303a", side: T.DoubleSide }), flock = [0, 1, 2, 3, 4].map((i) => { const g = new T.Group(); const w = [-1, 1].map((s) => { const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute([0, 0, 0.12, s * 0.75, 0.06, -0.25, 0, 0, -0.12], 3)); const m = new T.Mesh(q, bm); g.add(m); return m; }); birds.add(g); return { g, w, i }; });

  /* ================= API ================= */
  let walk = 0, wasT = null, shutK = null, doorK = 0;
  const foldK = [null, null];
  return {
    M,
    /* devuelve true si las sombras deben recalcularse */
    update(dt, now, S, doorWish, snap) {
      const k = snap ? 1 : 1 - Math.exp(-dt * 5); let moved = false;
      const go = (cur, to) => { if (cur === null) return to; const n = lerp(cur, to, k); if (Math.abs(n - cur) > 0.0008) moved = true; return Math.abs(n - to) < 0.0005 ? to : n; };
      shutK = go(shutK, S.open || S.inside ? 0 : 1); shut.forEach((s) => s.set(shutK));
      S.fold.forEach((f, i) => { foldK[i] = go(foldK[i], 1 - f); awnings[i].set(foldK[i]); });
      // sale de la puerta (z<0) a la acera y vuelve
      const w0 = walk; walk = snap ? (S.busy ? 1 : 0) : clamp(walk + (S.busy ? dt : -dt) / 1.7);
      if (walk !== w0) moved = true;
      doorK = go(doorK, Math.max(doorWish, walk > 0.02 && walk < 0.75 ? 1 : 0)); setDoors(doorK);
      P.g.visible = walk > 0.01; pole.visible = walk > 0.97;
      if (P.g.visible) {
        const e = smooth(0, 1, walk), tx = S.rod ? 0.35 : -0.42, going = walk < 0.98;
        P.g.position.set(lerp(DOOR_X, tx, smooth(0.35, 1, e)), 0, lerp(-1.4, 1.75, smooth(0, 0.65, e)));
        P.g.rotation.y = going ? (S.busy ? (e < 0.5 ? 0.2 : 1.2) : (e < 0.5 ? Math.PI : -1.9)) : Math.PI + (S.rod ? -0.35 : 0.35);
        const st = going ? Math.sin(now * 9) * 0.5 : 0; P.legs[0].rotation.x = st; P.legs[1].rotation.x = -st;
        P.g.position.y = going ? Math.abs(Math.sin(now * 9)) * 0.03 : 0;
        if (going) { P.arms.forEach(({ a, f }, i) => { a.rotation.set(i ? st * 0.8 : -st * 0.8, 0, 0); f.rotation.x = -0.25; }); P.head.rotation.x = 0; }
        else {
          const c = now * 6.5, cx = Math.cos(c) * 0.07, cy = Math.sin(c) * 0.07; P.head.rotation.x = -0.35;
          P.arms.forEach(({ a, f }, i) => { a.rotation.set(-0.75 + cy * (i ? 2.4 : 0.6), 0, (i ? -1 : 1) * 0.28); f.rotation.x = -0.95 + cx * (i ? 2.6 : 0.4); });
          const dir = new T.Vector3(Math.sin(P.g.rotation.y), 0, Math.cos(P.g.rotation.y)); hand.copy(P.g.position).addScaledVector(dir, 0.42).add(new T.Vector3(cx, 1.12 + cy, 0));
          hook.set(S.rod ? 0.55 : -0.62, 2.96, 0.2); pole.position.copy(hand).lerp(hook, 0.5); pole.scale.y = hand.distanceTo(hook); pole.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), hook.clone().sub(hand).normalize());
        }
      }
      const on = S.open ? 1 : 0, dk = S.dark; u.on.value = go(u.on.value, on); u.time.value = now;
      crossHalo.material.opacity = u.on.value * (0.16 + dk * 0.5) * (0.88 + 0.12 * Math.sin(now * 3.2)); crossL.intensity = u.on.value * dk * 4.5;
      const nl = smooth(0.35, 0.7, dk); s1.material.emissiveIntensity = s2.material.emissiveIntensity = nl * u.on.value * 0.75; porch.intensity = nl * (0.25 + u.on.value * 0.75) * 9; lampL.intensity = nl * 105; lampHalo.material.opacity = nl * 0.85; bulb.material.color.set(nl > 0.4 ? "#fff3d6" : "#cfcfca");
      M.lit.emissiveIntensity = nl * 0.95; M.lit.color.set(nl > 0.3 ? "#3a2408" : "#26343c");
      const ph = now % 16; tl[0].visible = ph < 8; tl[1].visible = ph >= 14; tl[2].visible = ph >= 8 && ph < 14;
      cat.visible = dk > 0.6; if (cat.visible) { ch.rotation.y = Math.sin(now * 0.5) * 0.55; tail.rotation.y = Math.sin(now * 1.7) * 0.35; }
      birds.visible = dk < 0.35; if (birds.visible) flock.forEach(({ g, w, i }) => { const a = now * 0.16 + i * 0.32 + Math.sin(i * 9) * 0.3; g.position.set(4 + Math.cos(a) * (24 + i * 2.5), 19 + Math.sin(a * 2.3 + i) * 2.2 + i * 0.7, -12 + Math.sin(a) * 15); g.rotation.y = -a; const f = Math.sin(now * 9 + i * 2) * 0.5; w[0].rotation.z = f; w[1].rotation.z = -f; });
      return moved || (P.g.visible && walk !== w0);
    },
  };
}
