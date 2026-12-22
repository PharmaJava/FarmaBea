/* Interior (imaginado): mostrador, cajoneras y la estantería de albarelos. */
import * as T from "three";
import * as X from "./textures.js";
import { Batch, box, cyl, mat, person, lerp } from "./kit.js";
import { G } from "./street.js";

const H = 3.1, X0 = -5.7, X1 = 6.2, ZB = -8.2;
export const SHELF = { x: 3.35, z: ZB + 0.32, w: 4.7, y: [0.98, 1.92] };

/* iconos 24x24 como los de la web */
const ICON = {
  chat: "M4 5h16v11H9l-5 4z M8 9h8 M8 12h5", rx: "M6 20V4h6a4 4 0 0 1 0 8H6 M10 12l9 9 M19 13l-8 8", pulse: "M2 12h5l3-8 4 16 3-8h5", grid: "M3 5h18v14H3z M9 5v14 M15 5v14 M3 12h18", drop: "M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z",
  baby: "M12 4a5 5 0 1 0 .01 0 M10 9h.01 M14 9h.01 M10.5 11.5q1.5 1 3 0 M5 21c0-4 3-6 7-6s7 2 7 6", leaf: "M5 19C4 9 10 4 20 4c0 10-5 16-15 15z M5 19c3-6 6-8 10-10", bone: "M8 4v6 M16 4v6 M8 14v6 M16 14v6 M8 12h8 M5 4h6 M13 4h6 M5 20h6 M13 20h6",
  paw: "M12 12c3 0 5 3 5 5s-2 3-5 3-5-1-5-3 2-5 5-5z M6 9h.02 M10 5h.02 M14 5h.02 M18 9h.02", recycle: "M12 4l4 6 M16 10l-3-.5 M18 13l3 5h-8 M13 18l2-2.4 M6 13l-3 5h6 M12 4L8 10",
};

export function buildInside(scene, services) {
  const g = new T.Group(); scene.add(g);
  const b = new Batch();
  const oak = mat("#ffffff", { map: X.wood([31, 40, 58]), roughness: 0.62 }), walnut = mat("#ffffff", { map: X.wood([25, 42, 33]), roughness: 0.5 });
  const wallM = mat("#f3eee2", { roughness: 0.95 }), top = mat("#f6f4ee", { roughness: 0.25 }), tile = mat("#ffffff", { map: X.azulejo(), roughness: 0.22 }), dark = mat("#1d2225", { roughness: 0.35 }), brass = mat("#c79a4a", { metalness: 0.85, roughness: 0.32 });
  const floor = mat("#ffffff", { map: X.terrazzo(), roughness: 0.32 }), glow = new T.MeshBasicMaterial({ color: "#fff4dc" }), teal = mat("#14605a", { roughness: 0.6 }), leaf = mat("#4d7c37", { flatShading: true }), pot = mat("#a9573a");
  b.add(floor, box(X1 - X0, 0.04, -ZB - 0.3), (X0 + X1) / 2, 0.0, ZB / 2 - 0.15);
  b.add(wallM, box(X1 - X0, G, 0.1), (X0 + X1) / 2, G / 2, ZB).add(wallM, box(0.05, G, -ZB), X0 + 0.03, G / 2, ZB / 2).add(wallM, box(0.05, G, -ZB), X1 - 0.03, G / 2, ZB / 2);
  b.add(wallM, box(X1 - X0, 0.1, -ZB - 0.45), (X0 + X1) / 2, H + 0.05, ZB / 2 - 0.25);
  // luces del techo: tiras largas
  for (const x of [-4.6, -3.05, -1.5]) b.add(glow, box(0.09, 0.03, 5.8), x, H - 0.01, -4.2);
  b.add(glow, box(4.2, 0.03, 0.09), 3.35, H - 0.01, -5.9).add(glow, box(4.2, 0.03, 0.09), 3.35, H - 0.01, -2.6);

  // estanterías de medicamentos detrás del mostrador
  const BX0 = -5.5, BX1 = 0.45, bw = BX1 - BX0;
  b.add(oak, box(bw, H - 0.1, 0.04), (BX0 + BX1) / 2, H / 2, ZB + 0.08);
  for (let i = 0; i <= 5; i++) b.add(oak, box(0.045, H - 0.1, 0.42), BX0 + (i * bw) / 5, H / 2, ZB + 0.27);
  const levels = [0.12, 0.62, 1.12, 1.6, 2.08, 2.56];
  for (const y of levels) { b.add(oak, box(bw, 0.035, 0.42), (BX0 + BX1) / 2, y, ZB + 0.27); if (y > 1) b.add(glow, box(bw - 0.1, 0.008, 0.012), (BX0 + BX1) / 2, y - 0.022, ZB + 0.45); }
  const palette = ["#ffffff", "#ffffff", "#f3efe6", "#cfe3dc", "#a9cfd6", "#f0c9b4", "#f3dfa6", "#9fc4b2", "#d7dfee", "#e7a58f", "#5d9c94"];
  X.reseed(41); const boxes = [];
  for (const y of levels.slice(0, 6)) for (let s = 0; s < 5; s++) { let x = BX0 + (s * bw) / 5 + 0.06; const xe = BX0 + ((s + 1) * bw) / 5 - 0.05; while (x < xe - 0.07) { const w = 0.06 + X.rnd() * 0.12, h = 0.12 + X.rnd() * 0.24, n = 1 + Math.floor(X.rnd() * 3), c = palette[Math.floor(X.rnd() * palette.length)]; for (let k = 0; k < n && x + w < xe; k++) { boxes.push([x + w / 2, y + 0.018 + h / 2, ZB + 0.33 + (X.rnd() - 0.5) * 0.05, w - 0.006, h, 0.16, c]); x += w; } if (X.rnd() > 0.8) x += 0.06; } }
  const inst = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat("#ffffff", { map: X.pillbox(), roughness: 0.55 }), boxes.length), m4 = new T.Matrix4(), col = new T.Color();
  boxes.forEach(([x, y, z, w, h, d, c], i) => { inst.setMatrixAt(i, m4.makeScale(w, h, d).setPosition(x, y, z)); inst.setColorAt(i, col.set(c)); }); g.add(inst);

  // mostrador: listones de nogal, cenefa de azulejo y encimera clara
  const CX = -3.05, CZ = -5.5, CW = 4.3;
  b.add(walnut, box(CW, 0.92, 0.6), CX, 0.5, CZ); for (let i = 0; i < 48; i++) b.add(walnut, box(0.05, 0.62, 0.03), CX - CW / 2 + 0.045 + i * (CW - 0.09) / 47, 0.36, CZ + 0.312);
  b.add(tile, box(CW, 0.2, 0.02), CX, 0.8, CZ + 0.315).add(top, box(CW + 0.12, 0.06, 0.78), CX, 0.99, CZ).add(brass, box(CW, 0.02, 0.02), CX, 0.69, CZ + 0.33);
  b.add(dark, box(0.52, 0.34, 0.02), CX + 1.45, 1.32, CZ + 0.02, -0.15, 0.35).add(dark, cyl(0.025, 0.025, 0.2, 8), CX + 1.45, 1.1, CZ).add(dark, cyl(0.11, 0.12, 0.015, 18), CX + 1.45, 1.025, CZ);
  // mortero de latón
  const mort = new T.LatheGeometry([[0, 0], [0.075, 0], [0.08, 0.02], [0.05, 0.05], [0.075, 0.12], [0.1, 0.19], [0.105, 0.2], [0.09, 0.19], [0.06, 0.08], [0, 0.07]].map((p) => new T.Vector2(...p)), 28);
  b.add(brass, mort, CX - 1.5, 1.02, CZ + 0.05).add(brass, new T.CapsuleGeometry(0.016, 0.24, 4, 8), CX - 1.46, 1.21, CZ + 0.05, 0, 0, -0.45);
  const plantAt = (x, y, z, s) => { b.add(pot, cyl(0.17 * s, 0.12 * s, 0.28 * s, 16), x, y + 0.14 * s, z); for (let i = 0; i < 12; i++) { const a = i * 2.4, t = 0.35 + (i % 4) * 0.2; b.add(leaf, new T.SphereGeometry(0.13 * s, 7, 5).scale(0.42, 1.7, 0.12), x + Math.sin(a) * 0.13 * s, y + (0.45 + (i % 3) * 0.12) * s, z + Math.cos(a) * 0.13 * s, t * Math.cos(a), -a, -t * Math.sin(a) * 0.6); } };
  plantAt(-0.2, 0, -4.9, 1.5); plantAt(5.6, 0, -3.2, 1.7);
  // expositor del escaparate
  b.add(oak, box(1.3, 0.5, 0.5), 1.9, 0.75, -0.85).add(oak, box(1.3, 0.85, 0.5), 4.4, 0.95, -0.85).add(teal, box(0.3, 0.3, 0.3), 1.6, 1.15, -0.85, 0, 0.4).add(pot, cyl(0.12, 0.12, 0.36, 24), 2.15, 1.18, -0.85).add(top, cyl(0.1, 0.1, 0.42, 24), 4.15, 1.58, -0.85).add(brass, new T.SphereGeometry(0.15, 24, 18), 4.65, 1.52, -0.85);

  // hornacina de azulejos con dos baldas
  const S = SHELF; b.add(mat("#0f4742", { roughness: 0.85 }), box(S.w + 0.2, 2.32, 0.04), S.x, 1.75, ZB + 0.08);
  b.add(walnut, box(S.w + 0.5, 0.1, 0.5), S.x, 2.96, S.z).add(walnut, box(0.1, 2.5, 0.5), S.x - S.w / 2 - 0.15, 1.75, S.z).add(walnut, box(0.1, 2.5, 0.5), S.x + S.w / 2 + 0.15, 1.75, S.z).add(walnut, box(S.w + 0.4, 0.92, 0.46), S.x, 0.48, S.z - 0.02);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { b.add(oak, box(0.72, 0.36, 0.02), S.x - S.w / 2 + 0.4 + i * 0.78, 0.26 + j * 0.42, S.z + 0.225).add(brass, new T.SphereGeometry(0.022, 10, 8), S.x - S.w / 2 + 0.4 + i * 0.78, 0.26 + j * 0.42, S.z + 0.25); }
  for (const y of S.y) b.add(walnut, box(S.w + 0.2, 0.06, 0.46), S.x, y - 0.03, S.z);
  b.add(glow, box(S.w, 0.012, 0.03), S.x, 2.9, S.z + 0.2).add(glow, box(S.w, 0.01, 0.02), S.x, S.y[1] - 0.065, S.z + 0.2);
  b.flush(g, { cast: false });

  const P = person({ hair: "#2a1c12", bun: false, trousers: "#3b4652" }); P.g.position.set(CX - 0.35, 0.06, CZ - 0.75); g.add(P.g);
  P.arms.forEach(({ a, f }, i) => { a.rotation.set(-0.5, 0, i ? -0.12 : 0.12); f.rotation.x = -0.85; });

  /* --- albarelos --- */
  const prof = [[0, 0], [0.155, 0], [0.17, 0.012], [0.172, 0.05], [0.16, 0.11], [0.133, 0.2], [0.127, 0.29], [0.133, 0.38], [0.158, 0.47], [0.168, 0.53], [0.158, 0.57], [0.12, 0.6], [0.112, 0.615]].map((p) => new T.Vector2(...p));
  const curve = new T.SplineCurve(prof.slice(2)), pts = [prof[0], prof[1], ...curve.getPoints(46)], jg = new T.LatheGeometry(pts, 56);
  const uv = jg.attributes.uv, ps = jg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setY(i, ps.getY(i) / 0.615);
  const cg = new T.LatheGeometry([[0, 0.675], [0.06, 0.672], [0.108, 0.65], [0.126, 0.615], [0.128, 0.6], [0.14, 0.56], [0.15, 0.545]].map((p) => new T.Vector2(...p)), 56), cp = cg.attributes.position;
  for (let i = 0; i < cp.count; i++) { const y = cp.getY(i), a = Math.atan2(cp.getZ(i), cp.getX(i)), k = y < 0.6 ? 1 + 0.06 * Math.sin(a * 14) : 1; cp.setX(i, cp.getX(i) * k); cp.setZ(i, cp.getZ(i) * k); } cg.computeVertexNormals();
  const clothM = mat("#e9dcbd", { side: T.DoubleSide, roughness: 0.95 }), string = mat("#a8432a"), ringG = new T.TorusGeometry(0.129, 0.007, 8, 40).rotateX(Math.PI / 2);
  const cT = X.contact(), COLORS = { teal: "#0e5e5b", cobalto: "#23408e", almagra: "#a8432a", albero: "#a87414" };
  const jars = services.map((s, i) => {
    const row = i < 5 ? 1 : 0, colI = i % 5, j = new T.Group(), home = new T.Vector3(S.x + (colI - 2) * 0.88, S.y[row], S.z + 0.02); j.position.copy(home); g.add(j);
    const body = new T.Mesh(jg, new T.MeshPhysicalMaterial({ map: X.jarTexture(COLORS[s.jar] || COLORS.teal, s.label, (c) => c.stroke(new Path2D(ICON[s.icon] || ICON.chat))), roughness: 0.34, clearcoat: 0.45, clearcoatRoughness: 0.22 })); body.rotation.y = Math.PI;
    const spin = new T.Group(); spin.add(body, new T.Mesh(cg, clothM), new T.Mesh(ringG, string)); spin.children[2].position.y = 0.598; j.add(spin); body.userData.jar = i;
    const sh = new T.Mesh(new T.PlaneGeometry(0.6, 0.5).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: cT, transparent: true, depthWrite: false, opacity: 0.8 })); sh.position.copy(home); sh.position.y += 0.004; g.add(sh);
    j.scale.setScalar(1.3); return { j, spin, body, home, sh, k: 0, rot: 0, goal: 0 };
  });

  const lights = [[-3.05, 2.75, -3.6, 15, 9], [-3.05, 2.6, -6.9, 7, 6], [3.35, 2.7, -5.7, 13, 8], [2.6, 2.7, -1.6, 9, 7]].map(([x, y, z, i, d]) => { const l = new T.PointLight("#fff0dc", i, d, 1.7); l.position.set(x, y, z); l.userData.i = i; g.add(l); return l; });
  let sel = 0, on = 1;
  return {
    g, jars, hit: jars.map((j) => j.body),
    select(i) { if (i !== sel) { sel = i; jars[i].goal += Math.PI * 2; } },
    update(dt, now, { lit, focus, hover }) {
      on = lerp(on, lit, 1 - Math.exp(-dt * 6)); lights.forEach((l) => (l.intensity = l.userData.i * on)); glow.color.set("#fff4dc").multiplyScalar(0.06 + 0.94 * on); g.visible = on > 0.02 || focus > 0;
      P.g.rotation.y = Math.sin(now * 0.4) * 0.12; P.head.rotation.set(Math.sin(now * 0.9) * 0.03, Math.sin(now * 0.55) * 0.18, 0); P.arms[1].f.rotation.x = -0.85 + Math.sin(now * 1.3) * 0.06;
      const e = 1 - Math.exp(-dt * 7);
      jars.forEach((q, i) => {
        q.k = lerp(q.k, i === sel ? focus : i === hover ? 0.18 * focus : 0, e); q.rot = lerp(q.rot, q.goal, 1 - Math.exp(-dt * 3.4));
        q.j.position.set(q.home.x, q.home.y + q.k * 0.05, q.home.z + q.k * 0.42); q.j.scale.setScalar(1.3 + q.k * 0.2); q.spin.rotation.y = q.rot + (i === sel ? Math.sin(now * 0.7) * 0.1 * focus : 0); q.sh.material.opacity = 0.8 * (1 - q.k * 0.7);
      });
    },
  };
}
