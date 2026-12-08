// Genera favicons PNG, logo y la imagen para redes sociales (Open Graph).
// Uso: node tools/generar-imagenes.js   (requiere Playwright)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const img = (f) => path.join(root, "assets/img", f);
const font = (f) => "data:font/woff2;base64," + fs.readFileSync(path.join(root, "assets/fonts", f)).toString("base64");
const svg = fs.readFileSync(img("favicon.svg"), "utf8");

const ogHTML = `<!doctype html><html><head><style>
@font-face{font-family:F;src:url(${font("fraunces-latin-opsz-normal.woff2")})}
@font-face{font-family:F;font-style:italic;src:url(${font("fraunces-latin-opsz-italic.woff2")})}
@font-face{font-family:H;src:url(${font("hanken-grotesk-latin-wght-normal.woff2")})}
body{margin:0;width:1200px;height:630px;background:#FBF8F2;font-family:H;color:#182320;position:relative;overflow:hidden}
.band{position:absolute;left:0;right:0;bottom:0;height:70px;border-top:4px solid #182320;background-color:#F3E2B8;
background-image:radial-gradient(circle,#D9A13B 0 13%,transparent 14%),conic-gradient(from 45deg,#23408E 0 25%,transparent 0 50%,#23408E 0 75%,transparent 0),radial-gradient(circle at 0 0,#A8432A 0 16%,transparent 17%),radial-gradient(circle at 100% 0,#A8432A 0 16%,transparent 17%),radial-gradient(circle at 0 100%,#A8432A 0 16%,transparent 17%),radial-gradient(circle at 100% 100%,#A8432A 0 16%,transparent 17%);background-size:66px 66px}
.arch{position:absolute;right:70px;top:60px;width:330px;height:430px;border-radius:200px 200px 24px 24px;background:#0E5E5B;display:grid;place-items:center;box-shadow:inset 0 0 0 10px #0A4845}
.big{font-family:F;color:#FBF8F2;text-align:center;font-size:118px;line-height:.9}.big small{display:block;font-family:H;font-size:22px;letter-spacing:6px;color:#D9A13B;margin-top:14px}
.txt{position:absolute;left:80px;top:70px;width:680px}
.k{font-weight:700;letter-spacing:5px;font-size:20px;color:#0E5E5B;text-transform:uppercase;display:flex;align-items:center;gap:16px}
h1{font-family:F;font-weight:400;font-size:76px;line-height:1;margin:26px 0 22px;letter-spacing:-2px}h1 em{color:#0E5E5B}
p{font-size:27px;color:#47524D;margin:0}
</style></head><body>
<div class="txt"><div class="k">${svg.replace("<svg", '<svg width="56" height="56"')} Farmacia Mar del Plata</div>
<h1>Tu farmacia en Triana, <em>abierta de 9 a 22 h</em></h1>
<p>Los 365 días del año · festivos incluidos<br>C/ López de Gómara, 24 · Sevilla</p></div>
<div class="arch"><div class="big">9–22<small>TODOS LOS DÍAS</small></div></div>
<div class="band"></div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [name, s, pad, bg] of [["favicon-32.png", 32, 0, null], ["apple-touch-icon.png", 180, 18, "#FBF8F2"], ["icon-192.png", 192, 16, "#FBF8F2"], ["icon-512.png", 512, 44, "#FBF8F2"], ["logo.png", 512, 0, null]]) {
    await p.setViewportSize({ width: s, height: s });
    await p.setContent(`<body style="margin:0;background:${bg || "transparent"};display:grid;place-items:center;width:${s}px;height:${s}px">${svg.replace("<svg", `<svg width="${s - pad * 2}" height="${s - pad * 2}"`)}</body>`);
    await p.screenshot({ path: img(name), omitBackground: !bg });
  }
  await p.setViewportSize({ width: 1200, height: 630 });
  await p.setContent(ogHTML, { waitUntil: "networkidle" });
  await p.waitForTimeout(300);
  await p.screenshot({ path: img("og-default.png") });
  await b.close();
  console.log("Imágenes generadas");
})();
