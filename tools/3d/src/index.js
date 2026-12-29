/* Farmacia Mar del Plata — recorrido 3D de la portada.
   Uso: const v = await start({ canvas, services, onPick }); v.frame({ p, state, … }) */
import * as T from "three";
import { buildStreet, DOOR_X } from "./street.js";
import { buildInside, SHELF } from "./inside.js";
import { clamp, lerp, smooth, quality } from "./kit.js";

/* cámara: p, posición, objetivo, fov, desplazamiento de encuadre (x, y). a = apaisado, v = vertical */
const KEYS = {
  a: [
    [0, [-13, 2.6, 38], [-2.2, 8.4, 0], 41, -0.1, 0.09], [0.05, [-13, 2.6, 38], [-2.2, 8.4, 0], 41, -0.1, 0.09],
    [0.16, [2.4, 2.0, 18.5], [0.2, 3.4, 0], 40, 0, 0.13], [0.32, [-1.4, 1.75, 15.4], [0.2, 2.9, 0], 40, 0, 0.13], [0.48, [-4.8, 1.7, 13.2], [-0.5, 2.6, 0], 40, 0, 0.12],
    [0.58, [DOOR_X - 0.1, 1.62, 5.4], [DOOR_X, 1.7, 0], 44, 0, 0], [0.67, [DOOR_X, 1.58, -0.9], [DOOR_X, 1.45, -6], 50, -0.17, 0], [0.75, [DOOR_X + 0.1, 1.55, -1.8], [DOOR_X - 0.1, 1.45, -6], 48, -0.22, 0],
    [0.86, [2.8, 1.75, -1.7], [SHELF.x, 1.6, SHELF.z], 49, 0.205, 0], [1, [SHELF.x + 0.1, 1.72, -1.9], [SHELF.x, 1.6, SHELF.z], 49, 0.205, 0],
  ],
  v: [
    [0, [-11, 2.4, 42], [-0.6, 7.2, 0], 50, 0, -0.07], [0.05, [-11, 2.4, 42], [-0.6, 7.2, 0], 50, 0, -0.07],
    [0.16, [2.4, 2.2, 28], [0.1, 4.6, 0], 50, 0, 0.03], [0.32, [-1, 2.0, 26], [0.1, 4.4, 0], 50, 0, 0.03], [0.48, [-3.4, 1.9, 23], [-0.5, 4.0, 0], 50, 0, 0.06],
    [0.58, [DOOR_X, 1.62, 6], [DOOR_X, 1.8, 0], 52, 0, 0.2], [0.67, [DOOR_X, 1.58, -0.5], [DOOR_X, 1.45, -6], 58, 0, -0.1], [0.75, [DOOR_X - 0.2, 1.55, -2.1], [DOOR_X - 0.25, 1.35, -6], 56, 0, -0.12],
    [0.86, [3.0, 1.85, -1.1], [SHELF.x, 1.85, SHELF.z], 70, 0, 0.21], [1, [SHELF.x, 1.85, -1.15], [SHELF.x, 1.85, SHELF.z], 70, 0, 0.21],
  ],
};
/* interpolación cúbica monótona: movimientos fluidos, sin rebotes y con pausas limpias */
function track(xs, ys) {
  const n = xs.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = 0; m[n - 1] = 0; for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const h0 = xs[i] - xs[i - 1], h1 = xs[i + 1] - xs[i], a = 2 * h1 + h0, b = h1 + 2 * h0; m[i] = (a + b) / (a / d[i - 1] + b / d[i]); } }
  return (x) => { if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1]; let i = 0; while (x > xs[i + 1]) i++; const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1]; };
}
const rig = (keys) => { const xs = keys.map((k) => k[0]), get = [(k) => k[1][0], (k) => k[1][1], (k) => k[1][2], (k) => k[2][0], (k) => k[2][1], (k) => k[2][2], (k) => k[3], (k) => k[4], (k) => k[5]].map((f) => track(xs, keys.map(f))); return (p) => get.map((f) => f(p)); };
const RIG = { a: rig(KEYS.a), v: rig(KEYS.v) };

const SKY_FS = `varying vec3 d;uniform vec3 top,bot,sunC,sunD;uniform float stars,sunK;
float h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
void main(){vec3 n=normalize(d);float y=clamp(n.y*1.35+.02,0.,1.);vec3 c=mix(bot,top,pow(y,.62));float s=max(0.,dot(n,sunD));c+=sunC*(pow(s,900.)*3.+pow(s,60.)*.28+pow(s,7.)*.16)*sunK;
vec3 q=floor(n*170.);float r=h(q);vec3 f=fract(n*170.)-.5;c+=vec3(.9,.93,1.)*step(.9972,r)*smoothstep(.42,.05,length(f))*stars*(.35+.65*h(q+3.))*smoothstep(.04,.3,n.y);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;

export async function start({ canvas, services, onPick, force = false, lite = false }) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !force });
  try { await Promise.all([document.fonts.load("600 40px Fraunces"), document.fonts.load("italic 600 40px Fraunces")]); } catch (e) {}
  r.toneMapping = T.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false;
  if (lite) quality.leaves = 0.5;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, 0.08, 600); scene.fog = new T.Fog("#cfe0e6", 45, 210);

  const su = { top: { value: new T.Color() }, bot: { value: new T.Color() }, sunC: { value: new T.Color("#ffdf9e") }, sunD: { value: new T.Vector3(0, 1, 0) }, stars: { value: 0 }, sunK: { value: 1 } };
  const sky = new T.Mesh(new T.SphereGeometry(400, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: su, vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: SKY_FS })); scene.add(sky);
  const moon = new T.Mesh(new T.CircleGeometry(7, 40), new T.MeshBasicMaterial({ color: "#f6efd9", fog: false, transparent: true })); scene.add(moon);

  // entorno neutro para los reflejos
  { const e = new T.Scene(), pm = new T.PMREMGenerator(r); e.add(new T.Mesh(new T.SphereGeometry(50, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 d;void main(){float y=normalize(d).y;vec3 c=mix(vec3(.42,.38,.33),vec3(.62,.78,.95),smoothstep(-.12,.35,y));c+=vec3(1.)*smoothstep(.55,.9,y)*.5;gl_FragColor=vec4(c,1.);}" }))); scene.environment = pm.fromScene(e, 0.02).texture; pm.dispose(); }

  const sun = new T.DirectionalLight("#fff", 3); sun.castShadow = true; sun.shadow.mapSize.setScalar(lite ? 1024 : 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 26, bottom: -22, near: 1, far: 140 }); sun.target.position.set(1, 3, 0); scene.add(sun, sun.target);
  const hemi = new T.HemisphereLight("#bcd9ea", "#a8957a", 1); scene.add(hemi);

  const street = buildStreet(scene), inside = buildInside(scene, services);
  const col = new T.Color(), W = new T.Color("#fff6e6"), WARM = new T.Color("#ff9d52"), MOON = new T.Color("#8fa9e0");

  let w = 0, h = 0, dpr = Math.min(devicePixelRatio || 1, lite ? 1.6 : 2), shadowT = -99, view = "a", lastKey = "", needShadow = true, slow = 0, n = 0;
  function size() {
    const a = canvas.clientWidth, c = canvas.clientHeight; if (!a || !c) return; if (a === w && c === h && r.getPixelRatio() === dpr) return;
    w = a; h = c; r.setPixelRatio(dpr); r.setSize(w, h, false); cam.aspect = w / h; view = w / h < 0.95 ? "v" : "a";
  }

  function light(S) {
    const key = `${S.t.toFixed(1)}`; if (key === lastKey) return; lastKey = key;
    // la sombra apenas cambia de un minuto a otro: se recalcula cada pocos minutos de reloj
    if (Math.abs(S.t - shadowT) > (lite ? 9 : 3)) { shadowT = S.t; needShadow = true; }
    const day = 1 - S.dark, q = clamp((S.t - S.rise) / (S.set - S.rise)), el = Math.sin(Math.PI * q) * 0.74 + 0.08, az = lerp(-1.0, 1.3, q), low = 1 - smooth(0.05, 0.55, el);
    su.top.value.setStyle(S.top); su.bot.value.setStyle(S.bot); su.stars.value = clamp(S.dark * 1.2 - 0.2); scene.fog.color.copy(su.bot.value).lerp(su.top.value, 0.25);
    const isDay = day > 0.35; su.sunK.value = smooth(0.2, 0.8, day);
    // el disco se ve al fondo; la luz entra desde el lado de la calle para que la fachada tenga volumen
    su.sunD.value.set(Math.sin(az) * Math.cos(el * 0.62), Math.sin(el * 0.62), -Math.cos(az * 0.9) * Math.cos(el * 0.62)).normalize();
    if (isDay) { sun.position.set(Math.sin(az) * Math.cos(el) * 60 + 1, Math.sin(el) * 60 + 3, Math.cos(az) * Math.cos(el) * 42 + 9); sun.color.copy(W).lerp(WARM, low * 0.85); sun.intensity = lerp(1.7, 4.1, 1 - low) * smooth(0.35, 0.8, day); }
    else { sun.position.set(-28, 42, 40); sun.color.copy(MOON); sun.intensity = 0.55 * smooth(0.65, 1, S.dark); }
    hemi.intensity = lerp(0.3, 0.62, day); hemi.color.set(day > 0.5 ? "#c5deec" : "#5a71a8").lerp(col.copy(su.top.value), 0.25); hemi.groundColor.set("#a8957a").multiplyScalar(lerp(0.25, 1, day));
    scene.environmentIntensity = lerp(0.05, 0.4, day); r.toneMappingExposure = lerp(1.15, 0.98, day);
    const np = ((S.t - S.set + 1440) % 1440) / (1440 - S.set + S.rise), ma = lerp(-0.75, 0.55, np); moon.visible = S.dark > 0.2; moon.material.opacity = S.dark; moon.position.set(Math.sin(ma) * 230, 70 + Math.sin(Math.PI * clamp(np)) * 55, -Math.cos(ma) * 230); moon.lookAt(cam.position);
  }

  const ray = new T.Raycaster(), ptr = new T.Vector2(); let hover = -1, focus = 0, mx = 0, my = 0, sx = 0, sy = 0;
  const pick = (e) => { const b = canvas.getBoundingClientRect(); ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(ptr, cam); const o = ray.intersectObjects(inside.hit)[0]; return o ? o.object.userData.jar : -1; };
  canvas.addEventListener("pointermove", (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; hover = focus > 0.5 ? pick(e) : -1; canvas.style.cursor = hover >= 0 ? "pointer" : ""; });
  canvas.addEventListener("click", (e) => { if (focus > 0.5) { const i = pick(e); if (i >= 0) onPick(i); } });

  let first = true, clock = 0;
  return {
    select: (i) => inside.select(i),
    get info() { return { calls: r.info.render.calls, tris: r.info.render.triangles, dpr }; },
    /* p: avance del recorrido (0–1) · S: estado de la hora */
    frame(dt, p, S, idle) {
      size(); if (!w) return; clock += dt; focus = smooth(0.8, 0.87, p);
      const inK = smooth(0.62, 0.66, p); S.inside = !!S.entering;
      light(S);
      if (street.update(dt, clock, S, S.inside ? 1 : 0, first)) needShadow = true;
      inside.update(first ? 9 : dt, clock, { lit: S.open || S.inside ? 1 : 0, focus, hover });
      const [x, y, z, tx, ty, tz, fov, ox, oy] = RIG[view](p), k = 1 - Math.exp(-dt * 3); sx = lerp(sx, mx, k); sy = lerp(sy, my, k);
      const amp = lerp(1, 0.16, inK), wide = view === "a" ? clamp(1.62 / cam.aspect, 0.86, 1.32) : clamp(0.5 / cam.aspect, 0.8, 1.15);
      cam.position.set(x + sx * 0.7 * amp, Math.max(0.5, y - sy * 0.3 * amp), z); cam.fov = 2 * Math.atan(Math.tan((fov * Math.PI) / 360) * wide) * (180 / Math.PI);
      cam.lookAt(tx, ty, tz); cam.setViewOffset(w, h, ox * w, (oy + (view === "v" ? focus * clamp((cam.aspect - 0.46) * 0.85, 0, 0.1) : 0)) * h, w, h); cam.updateProjectionMatrix();
      sky.position.copy(cam.position);
      if (needShadow) { r.shadowMap.needsUpdate = true; needShadow = false; }
      r.render(scene, cam);
      // si el equipo va justo, baja la resolución antes que la fluidez
      if (!first && !idle && dt < 0.5 && !force) { slow = lerp(slow || dt, dt, 0.05); if (++n > 50 && slow > 0.038 && dpr > 0.8) { dpr = Math.max(0.8, dpr * 0.8); n = 0; slow = 0; } }
      first = false;
    },
  };
}
