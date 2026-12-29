/* Utilidades de construcción: lotes por material, cajas con UV en metros, muros con huecos, personas. */
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/* caja con UV proporcionales a sus medidas (texturas en metros) */
export function box(w, h, d) {
  const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0], uv.getY(k) * dims[f][1]); }
  return g;
}
/* muro con huecos rectangulares; el plano mira a +z y su cara exterior queda en z */
export function wall(x0, y0, x1, y1, holes, depth = 0.3) {
  const s = new T.Shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map((p) => new T.Vector2(...p)));
  holes.forEach(([a, b, c, d]) => s.holes.push(new T.Path([[a, b], [a, d], [c, d], [c, b]].map((p) => new T.Vector2(...p)))));
  return new T.ExtrudeGeometry(s, { depth, bevelEnabled: false }).translate(0, 0, -depth);
}
export const cyl = (r0, r1, h, n = 12) => new T.CylinderGeometry(r0, r1, h, n);

/* junta todas las piezas de un mismo material en una sola malla */
export class Batch {
  constructor() { this.m = new Map(); }
  add(mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    g.clearGroups();
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)));
    if (!this.m.has(mat)) this.m.set(mat, []);
    this.m.get(mat).push(g); return this;
  }
  flush(parent, { cast = true, receive = true } = {}) {
    for (const [mat, list] of this.m) {
      const mesh = new T.Mesh(mergeGeometries(list), mat);
      mesh.castShadow = cast && !mat.transparent; mesh.receiveShadow = receive; parent.add(mesh);
    }
    this.m.clear();
  }
}

/* follaje: miles de hojas orientadas hacia fuera sobre un elipsoide */
export const quality = { leaves: 1 };
export function foliage(n, rx, ry, rz, size, rnd) {
  const q0 = quality.leaves; n = Math.round(n * q0); if (n > 60) size *= 1 + (1 - q0) * 0.55; // menos hojas, algo mayores
  const p = new Float32Array(n * 18), nn = new Float32Array(n * 18), uv = new Float32Array(n * 12), a = new T.Vector3(), t = new T.Vector3(), s = new T.Vector3(), o = new T.Vector3(), q = new T.Vector3();
  for (let i = 0; i < n; i++) {
    const c = rnd() * 2 - 1, ph = rnd() * 6.283, sn = Math.sqrt(1 - c * c); a.set(Math.cos(ph) * sn, c, Math.sin(ph) * sn);
    const lump = 0.8 + 0.2 * Math.sin(a.x * 5 + a.y * 4) * Math.cos(a.z * 6 - a.y * 3), r = (0.62 + 0.38 * Math.sqrt(rnd())) * lump;
    o.set(a.x * rx * r, a.y * ry * r, a.z * rz * r); t.set(rnd() - 0.5, rnd() - 0.9, rnd() - 0.5).addScaledVector(a, 0.55).normalize(); s.crossVectors(t, a).normalize();
    const L = size * (0.7 + rnd() * 0.6), w = L * 0.3, v = [[0, 0], [w, L * 0.5], [0, L], [0, 0], [0, L], [-w, L * 0.5]];
    v.forEach(([x, y], k) => { q.copy(o).addScaledVector(s, x).addScaledVector(t, y); const j = (i * 6 + k) * 3; p.set([q.x, q.y, q.z], j); nn.set([a.x * 0.9, a.y * 0.9 + 0.25, a.z * 0.9], j); });
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("normal", new T.BufferAttribute(nn, 3)); g.setAttribute("uv", new T.BufferAttribute(uv, 2)); return g;
}
export const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.8, ...o });

/* persona con bata: formas suaves, estilo maqueta */
export function person({ hair = "#3a2618", skin = "#d9a27c", trousers = "#2d3a4a", bun = true } = {}) {
  const g = new T.Group(), coat = mat("#f7f6f1", { roughness: 0.75 }), sk = mat(skin, { roughness: 0.6 }), hr = mat(hair, { roughness: 0.55 }), tr = mat(trousers), dk = mat("#22262a");
  const add = (geo, m, x, y, z, parent = g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const legs = [-1, 1].map((s) => { const l = new T.Group(); l.position.set(s * 0.095, 0.82, 0); add(new T.CapsuleGeometry(0.075, 0.62, 4, 12), tr, 0, -0.38, 0, l); add(new T.CapsuleGeometry(0.055, 0.12, 4, 10).rotateX(Math.PI / 2), dk, 0, -0.77, 0.045, l); g.add(l); return l; });
  const prof = [[0.235, 0.5], [0.225, 0.62], [0.195, 0.86], [0.168, 1.05], [0.182, 1.2], [0.2, 1.32], [0.178, 1.4], [0.1, 1.455], [0.06, 1.47]].map((p) => new T.Vector2(...p));
  const c = add(new T.LatheGeometry(prof, 28), coat, 0, 0, 0); c.scale.z = 0.72; coat.side = T.DoubleSide;
  // solapas, camisa, botones, cruz e identificación
  const vee = new T.Shape([[-0.055, 0.02], [0.055, 0.02], [0, -0.2]].map((p) => new T.Vector2(...p)));
  add(new T.ShapeGeometry(vee), mat("#4f8f86"), 0, 1.415, 0.112).rotation.x = -0.24;
  for (const y of [1.12, 0.98, 0.84]) add(new T.SphereGeometry(0.011, 8, 8), mat("#b9bdb8"), 0, y, 0.131 + (1.12 - y) * 0.06);
  const gr = mat("#1f9a57"); add(new T.BoxGeometry(0.05, 0.017, 0.008), gr, 0.09, 1.25, 0.122); add(new T.BoxGeometry(0.017, 0.05, 0.008), gr, 0.09, 1.25, 0.122);
  add(new T.CylinderGeometry(0.045, 0.052, 0.1, 14), sk, 0, 1.49, 0);
  const head = new T.Group(); head.position.y = 1.62; g.add(head);
  add(new T.SphereGeometry(0.112, 28, 22), sk, 0, 0, 0, head).scale.set(0.92, 1.12, 0.98);
  add(new T.SphereGeometry(0.121, 28, 18, 0, 7, 0, 1.75), hr, 0, 0.018, -0.014, head).rotation.x = -0.42;
  if (bun) add(new T.SphereGeometry(0.052, 16, 12), hr, 0, 0.07, -0.13, head);
  for (const s of [-1, 1]) add(new T.SphereGeometry(0.0105, 8, 8), dk, s * 0.038, 0.012, 0.104, head);
  add(new T.SphereGeometry(0.014, 8, 8), sk, 0, -0.018, 0.112, head);
  const smile = add(new T.TorusGeometry(0.026, 0.004, 6, 14, 2.2), mat("#a4543f"), 0, -0.036, 0.098, head); smile.rotation.z = Math.PI + 0.47;
  const arms = [-1, 1].map((s) => {
    const a = new T.Group(); a.position.set(s * 0.2, 1.36, 0); g.add(a);
    add(new T.CapsuleGeometry(0.052, 0.2, 4, 12), coat, 0, -0.14, 0, a);
    const f = new T.Group(); f.position.y = -0.28; a.add(f);
    add(new T.CapsuleGeometry(0.044, 0.18, 4, 12), coat, 0, -0.1, 0, f); add(new T.SphereGeometry(0.044, 12, 12), sk, 0, -0.25, 0, f);
    return { a, f };
  });
  return { g, head, arms, legs };
}
