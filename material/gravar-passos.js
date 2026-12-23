// Monta o vídeo de passo a passo a partir do que o estudio.js capturou: as
// telas reais do app num celular desenhado, o dedo tocando onde a pessoa
// toca, a legenda e a narração de cada passo, e a música do resumo por baixo.
// Nada aqui é carregado pelo app (como a pasta testes/).
//
// Uso:  node material/gravar-passos.js material/roteiros/treinador.js pasta-das-capturas saida.mp4
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");
const { execFileSync, spawn } = require("child_process");
const { narrar } = require("./narrar.js");

const RAIZ = path.join(__dirname, "..");
const FPS = 30;
const W = 540, H = 960; // em CSS; a foto sai com o dobro (1080x1920)

function duracao(arq) {
  return parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq]).toString().trim());
}
const CACHE = path.join(os.tmpdir(), "treinolivre-vozes");
fs.mkdirSync(CACHE, { recursive: true });
async function voz(texto) {
  if (!texto) return null;
  const arq = path.join(CACHE, crypto.createHash("sha1").update((process.env.VOZ_NEURAL || "") + texto).digest("hex").slice(0, 16) + ".mp3");
  if (!fs.existsSync(arq)) {
    // um pouco mais ligeira que a voz do tradutor: o vídeo fica mais animado
    const cru = arq.replace(/\.mp3$/, "-cru.mp3");
    await narrar(texto, cru);
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", cru, "-filter:a", "atempo=" + (process.env.VOZ_NEURAL ? "1.04" : "1.12"), arq]);
  }
  return { arq, seg: duracao(arq) };
}

async function main() {
  const [rotArq, pasta, saida] = process.argv.slice(2);
  const rot = require(path.resolve(rotArq));
  const passos = JSON.parse(fs.readFileSync(path.join(pasta, "passos.json"), "utf8"));
  // a linha do tempo: abertura, cada passo, fecho
  const segs = [];
  segs.push({ tipo: "abre", fala: "Treino Livre, passo a passo. " + rot.titulo + ": " + rot.subtitulo + "." });
  passos.forEach((p, i) => segs.push(Object.assign({ tipo: "passo", n: i + 1 }, p)));
  segs.push({ tipo: "fecha", fala: "Recapitulando. " + rot.fecho.join(". ") + ". Simples assim. Treino Livre." });
  let t = 0;
  for (const s of segs) {
    s.voz = await voz(s.fala);
    const fala = s.voz ? s.voz.seg : 0;
    s.dur = s.tipo === "abre" ? Math.max(4.2, fala + 1.2) : s.tipo === "fecha" ? Math.max(5.5, fala + 1.6) : Math.max(s.semToque ? 2.6 : 2.2, fala + 1.05);
    s.ini = t;
    t += s.dur;
    process.stdout.write(".");
  }
  const total = t;
  console.log("\n" + segs.length + " cenas, " + total.toFixed(1) + " s");

  // a página que desenha cada quadro
  const playwright = require("playwright");
  const nav = await playwright.chromium.launch();
  const pg = await nav.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await pg.route("**/*", (r) => {
    const u = r.request().url();
    const m = /^http:\/\/estudio\/(.+)$/.exec(u.split("?")[0]);
    if (!m) return r.abort();
    const nome = decodeURIComponent(m[1]);
    const arq = nome.indexOf("tela/") === 0 ? path.join(pasta, nome.slice(5)) : path.join(RAIZ, nome);
    if (!fs.existsSync(arq)) return r.fulfill({ status: 404, body: "" });
    const tipo = /\.jpg$/.test(arq) ? "image/jpeg" : /\.webp$/.test(arq) ? "image/webp" : /\.woff2$/.test(arq) ? "font/woff2" : "text/html";
    return r.fulfill({ status: 200, contentType: tipo, body: fs.readFileSync(arq) });
  });
  await pg.route("http://estudio/", (r) => r.fulfill({ status: 200, contentType: "text/html", body: pagina(rot, segs) }));
  await pg.goto("http://estudio/");
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForFunction(() => Array.from(document.images).every((i) => i.complete));

  // --previa: só alguns quadros soltos, para conferir o desenho
  if (process.argv.indexOf("--previa") >= 0) {
    const ts = [1.5, 3.5].concat(segs.slice(1, 6).map((s) => s.ini + s.dur - 0.7), [segs[3].ini + 1.6, total - 1]);
    for (const [k, tt] of ts.entries()) { await pg.evaluate((x) => window.desenhar(x), tt); await pg.screenshot({ path: "/tmp/previa-" + k + ".jpg", type: "jpeg", quality: 80 }); }
    await nav.close(); console.log("prévia em /tmp/previa-*.jpg"); return;
  }
  // a foto do quadro direto pelo protocolo do Chromium: bem mais rápida
  const cdp = await pg.context().newCDPSession(pg);
  const foto = async () => Buffer.from((await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 88, optimizeForSpeed: true, clip: { x: 0, y: 0, width: W, height: H, scale: 2 } })).data, "base64");
  if (process.argv.indexOf("--medir") >= 0) {
    const t0 = Date.now();
    for (let q = 0; q < 60; q++) { await pg.evaluate((x) => window.desenhar(x), 10 + q / FPS); await foto(); }
    console.log("ms por quadro:", (Date.now() - t0) / 60); await nav.close(); return;
  }
  // o vídeo sem som, quadro a quadro
  const mudo = path.join(os.tmpdir(), "tl-mudo-" + Date.now() + ".mp4");
  const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
    "-vf", "scale=720:1280:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-tune", "stillimage", "-pix_fmt", "yuv420p", "-r", String(FPS), mudo], { stdio: ["pipe", "inherit", "inherit"] });
  const nq = Math.ceil(total * FPS);
  for (let q = 0; q < nq; q++) {
    await pg.evaluate((tt) => window.desenhar(tt), q / FPS);
    const buf = await foto();
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (q % 150 === 0) process.stdout.write(Math.round((q / nq) * 100) + "% ");
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  await nav.close();

  // o som: cada fala no seu tempo, e a música por baixo, abaixando sob a voz
  const entradas = [], filtros = [];
  const falas = segs.filter((s) => s.voz);
  falas.forEach((s, i) => {
    entradas.push("-i", s.voz.arq);
    filtros.push("[" + i + ":a]aresample=44100,adelay=" + Math.round((s.ini + 0.35) * 1000) + "|" + Math.round((s.ini + 0.35) * 1000) + "[f" + i + "]");
  });
  const nf = falas.length;
  filtros.push(falas.map((s, i) => "[f" + i + "]").join("") + "amix=inputs=" + nf + ":normalize=0,apad,atrim=0:" + total.toFixed(2) + ",asplit=2[voz][chave]");
  // --sem-musica: só a narração (os reels: a música entra no Instagram, pela
  // biblioteca de músicas liberadas para contas comerciais)
  if (process.argv.indexOf("--sem-musica") >= 0) {
    filtros.push("[chave]anullsink");
    filtros.push("[voz]alimiter=limit=0.95[som]");
  }
  const som = path.join(os.tmpdir(), "tl-som-" + Date.now() + ".m4a");
  if (process.argv.indexOf("--sem-musica") >= 0) {
    execFileSync("ffmpeg", ["-y", "-v", "error"].concat(entradas, ["-filter_complex", filtros.join(";"), "-map", "[som]", "-c:a", "aac", "-b:a", "96k", "-t", total.toFixed(2), som]));
  } else {
    // --musica arquivo: outra trilha (a batida própria dos reels, sem direito de terceiros).
    // A música passa pela REGRA DO SOM (material/mixar.js): a narração manda,
    // e o vídeo não sai se a música cobrir a voz.
    const im = process.argv.indexOf("--musica");
    const trilha = im >= 0 && process.argv[im + 1] ? path.resolve(process.argv[im + 1]) : path.join(RAIZ, "resumo-musica-v1.m4a");
    const soVoz = path.join(os.tmpdir(), "tl-voz-" + Date.now() + ".wav");
    filtros[filtros.length - 1] = filtros[filtros.length - 1].replace(",asplit=2[voz][chave]", "[som]");
    execFileSync("ffmpeg", ["-y", "-v", "error"].concat(entradas, ["-filter_complex", filtros.join(";"), "-map", "[som]", "-t", total.toFixed(2), soVoz]));
    require("./mixar.js").mixarComMusica(soVoz, trilha, total, som, { kbps: "96k" });
    fs.unlinkSync(soVoz);
  }
  fs.mkdirSync(path.dirname(path.resolve(saida)), { recursive: true });
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", mudo, "-i", som, "-c:v", "copy", "-c:a", "copy", "-shortest", "-movflags", "+faststart", saida]);
  fs.unlinkSync(mudo); fs.unlinkSync(som);
  console.log("\npronto: " + saida + " (" + (fs.statSync(saida).size / 1e6).toFixed(1) + " MB, " + total.toFixed(1) + " s)");
}

// A página: tudo é função do tempo (window.desenhar(t)), para o quadro sair
// igual em qualquer máquina.
function pagina(rot, segs) {
  const dados = segs.map((s) => ({ tipo: s.tipo, n: s.n || 0, ini: s.ini, dur: s.dur, img: s.img || "", alvo: s.alvo || null, titulo: s.titulo || "",
    fala: s.fala || "", falaSeg: s.voz ? s.voz.seg : 0, digita: s.digita || "", semToque: !!s.semToque }));
  const nPassos = segs.filter((s) => s.tipo === "passo").length;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@font-face { font-family: Letreiro; src: url(http://estudio/fonte-resumo.woff2) format("woff2"); }
@font-face { font-family: Texto; src: url(http://estudio/fonte-texto.woff2) format("woff2"); }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #07040F; font-family: Texto, sans-serif; color: #fff; }
#fundo { position: absolute; inset: 0; }
.luz { position: absolute; border-radius: 50%; opacity: .5; }
#grade { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px); background-size: 36px 36px; }
#topo { position: absolute; left: 0; right: 0; top: 26px; text-align: center; }
#pilula { display: inline-block; padding: 6px 16px; border-radius: 99px; background: linear-gradient(90deg,#F58529,#E1306C,#8134AF); font-weight: 800; font-size: 14px; letter-spacing: 2px; text-transform: uppercase; box-shadow: 0 0 22px rgba(225,48,108,.55); }
#titulo { font-family: Letreiro; font-size: 31px; line-height: 1.08; margin: 12px 24px 0; text-shadow: 0 3px 0 #000, 0 0 18px rgba(225,48,108,.6); -webkit-text-stroke: 0; }
#celular { position: absolute; left: 100px; top: 150px; width: 340px; height: 680px; border-radius: 40px; padding: 7px; background: linear-gradient(160deg,#2a2a35,#0d0d12); box-shadow: 0 0 0 2px #3a3a48, 0 0 40px rgba(225,48,108,.45), 0 30px 60px rgba(0,0,0,.6); }
#tela { position: relative; width: 326px; height: 666px; border-radius: 33px; overflow: hidden; background: #000; }
.camada { position: absolute; inset: 0; }
.camada img { position: absolute; left: 0; top: 0; width: 326px; height: 652px; }
.camada .zoom { position: absolute; inset: 0; }
.anel { position: absolute; border: 3px solid #4DEBFF; border-radius: 12px; box-shadow: 0 0 16px #4DEBFF, inset 0 0 12px rgba(77,235,255,.4); }
.digita { position: absolute; color: #fff; font-size: 13px; padding: 0 10px; display: flex; align-items: center; white-space: pre-wrap; line-height: 1.25; overflow: hidden; text-shadow: 0 0 4px #000; }
.digita.multi { align-items: flex-start; padding-top: 6px; font-size: 11px; }
.dedo { position: absolute; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; background: rgba(255,255,255,.55); border: 3px solid #fff; box-shadow: 0 0 18px rgba(255,255,255,.9); }
.onda { position: absolute; border-radius: 50%; border: 3px solid #fff; }
#legenda { position: absolute; left: 22px; right: 22px; top: 846px; min-height: 92px; padding: 12px 16px; border-radius: 18px; background: rgba(12,8,24,.86); border: 1.5px solid rgba(225,48,108,.6); box-shadow: 0 0 20px rgba(225,48,108,.3); font-size: 19px; line-height: 1.32; font-weight: 600; display: flex; align-items: center; justify-content: center; text-align: center; }
#abre, #fecha { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 34px; }
#abre img, #fecha img.logo { width: 250px; }
.grande { font-family: Letreiro; font-size: 44px; line-height: 1.05; margin-top: 18px; text-shadow: 0 4px 0 #000, 0 0 24px rgba(225,48,108,.7); }
.sub { font-size: 21px; font-weight: 700; color: #ffd6e6; margin-top: 14px; line-height: 1.35; }
.item { display: flex; align-items: center; gap: 12px; text-align: left; font-size: 20px; font-weight: 700; margin-top: 14px; width: 100%; }
.item .ok { flex: 0 0 34px; height: 34px; border-radius: 50%; background: #4CD137; display: flex; align-items: center; justify-content: center; font-size: 20px; box-shadow: 0 0 14px #4CD137; }
#creditos { position: absolute; bottom: 34px; left: 0; right: 0; text-align: center; font-size: 15px; color: rgba(255,255,255,.65); }
</style></head><body>
<div id="fundo"><div class="luz" id="l1" style="width:420px;height:420px;background:radial-gradient(circle,#E1306C 0%,transparent 68%)"></div><div class="luz" id="l2" style="width:380px;height:380px;background:radial-gradient(circle,#8134AF 0%,transparent 68%)"></div><div class="luz" id="l3" style="width:300px;height:300px;background:radial-gradient(circle,#F58529 0%,transparent 68%)"></div><div id="grade"></div></div>
<div id="cena">
  <div id="topo"><div id="pilula"></div><div id="titulo"></div></div>
  <div id="celular"><div id="tela"></div></div>
  <div id="legenda"></div>
</div>
<div id="abre"><img src="http://estudio/logo-treino-livre.webp"><div class="grande">Passo a passo</div><div id="pilulaAbre" style="margin-top:18px"></div><div class="sub">${rot.subtitulo}</div></div>
<div id="fecha"><img class="logo" src="http://estudio/logo-treino-livre.webp"><div class="grande" style="font-size:38px">Simples assim!</div><div id="lista" style="width:100%;margin-top:8px"></div></div>
<div id="creditos">Telas reais do app Treino Livre</div>
<script>
const S = ${JSON.stringify(dados)};
const N = ${nPassos};
const TITULO = ${JSON.stringify(rot.titulo)};
const FECHO = ${JSON.stringify(rot.fecho)};
const ESC = 326 / 390;
const tela = document.getElementById("tela");
const camadas = S.map((s, i) => {
  if (s.tipo !== "passo") return null;
  const d = document.createElement("div"); d.className = "camada"; d.style.display = "none";
  const z = document.createElement("div"); z.className = "zoom";
  const im = document.createElement("img"); im.src = "http://estudio/tela/" + s.img; z.appendChild(im);
  let anel = null, dig = null;
  if (s.alvo) {
    anel = document.createElement("div"); anel.className = "anel";
    Object.assign(anel.style, { left: (s.alvo.x * ESC - 4) + "px", top: (s.alvo.y * ESC - 4) + "px", width: (s.alvo.w * ESC + 8) + "px", height: (s.alvo.h * ESC + 8) + "px" });
    z.appendChild(anel);
    if (s.digita) {
      dig = document.createElement("div"); dig.className = "digita" + (s.digita.indexOf("\\n") >= 0 ? " multi" : "");
      Object.assign(dig.style, { left: (s.alvo.x * ESC) + "px", top: (s.alvo.y * ESC) + "px", width: (s.alvo.w * ESC) + "px", height: (s.alvo.h * ESC) + "px" });
      z.appendChild(dig);
    }
  }
  const dedo = document.createElement("div"); dedo.className = "dedo"; dedo.style.display = "none"; z.appendChild(dedo);
  const ondas = [0, 1].map(() => { const o = document.createElement("div"); o.className = "onda"; o.style.display = "none"; z.appendChild(o); return o; });
  d.appendChild(z); tela.appendChild(d);
  return { d, z, anel, dig, dedo, ondas };
}).filter(Boolean);
// as frases da legenda, com o tempo de cada uma
S.forEach((s) => {
  const fr = (s.fala.match(/[^.!?]+[.!?]*/g) || []).map((x) => x.trim()).filter(Boolean);
  const blocos = []; let atual = "";
  fr.forEach((f) => { if ((atual + " " + f).trim().length > 95 && atual) { blocos.push(atual); atual = f; } else atual = (atual + " " + f).trim(); });
  if (atual) blocos.push(atual);
  const tot = blocos.reduce((a, b) => a + b.length, 0) || 1;
  let acc = 0;
  s.frases = blocos.map((b) => { const ini = 0.35 + (acc / tot) * s.falaSeg; acc += b.length; return { b, ini }; });
});
const sua = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const passou = (x) => { const c1 = 1.70158, c3 = c1 + 1; x = Math.min(1, Math.max(0, x)); return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
function desenharPasso(s, k, u, op, dx) {
  const c = camadas[k];
  c.d.style.display = "block"; c.d.style.opacity = op; c.d.style.transform = "translateX(" + dx + "px)";
  const toque = s.alvo && !s.semToque ? s.dur - 0.85 : null;
  let z = 1, ox = 163, oy = 326;
  if (s.alvo) {
    ox = (s.alvo.x + s.alvo.w / 2) * ESC; oy = (s.alvo.y + s.alvo.h / 2) * ESC;
    z = 1 + 0.2 * sua((u - 0.4) / 1.3);
    if (toque !== null && u > toque + 0.35) z = 1 + 0.2 * (1 - sua((u - toque - 0.35) / 0.5));
  }
  c.z.style.transformOrigin = ox + "px " + oy + "px";
  c.z.style.transform = "scale(" + z + ")";
  if (c.anel) {
    const a = sua((u - 0.5) / 0.4);
    const pulso = 0.5 + 0.5 * Math.sin(u * 6.5);
    c.anel.style.opacity = a * (0.65 + 0.35 * pulso);
    c.anel.style.transform = "scale(" + (1 + 0.04 * pulso) + ")";
  }
  if (c.dig) {
    const fim = toque !== null ? toque - 0.25 : s.dur - 0.5;
    const f = Math.max(0, Math.min(1, (u - 0.7) / Math.max(0.6, fim - 0.7)));
    c.dig.textContent = s.digita.slice(0, Math.round(s.digita.length * f)) + (f > 0 && f < 1 && Math.floor(u * 3) % 2 ? "|" : "");
    c.dig.style.background = f > 0 ? "rgba(20,14,30,.92)" : "transparent";
  }
  if (toque !== null) {
    const v = (u - (toque - 0.7)) / 0.7; // o dedo chega
    if (v > 0) {
      const x0 = 300, y0 = 690;
      const p = passou(v);
      const x = x0 + (ox - x0) * p, y = y0 + (oy - y0) * p;
      c.dedo.style.display = "block";
      const aperto = u > toque && u < toque + 0.22 ? 0.75 : 1;
      c.dedo.style.left = x + "px"; c.dedo.style.top = y + "px";
      c.dedo.style.transform = "scale(" + (aperto / z) + ")";
      c.dedo.style.opacity = u > toque + 0.6 ? Math.max(0, 1 - (u - toque - 0.6) / 0.3) : 1;
      c.ondas.forEach((o, i) => {
        const w = (u - toque - i * 0.14) / 0.55;
        if (w <= 0 || w >= 1) { o.style.display = "none"; return; }
        const r = 18 + 60 * w;
        Object.assign(o.style, { display: "block", left: (ox - r) + "px", top: (oy - r) + "px", width: 2 * r + "px", height: 2 * r + "px", opacity: 1 - w, transform: "scale(" + 1 / z + ")" });
      });
    } else c.dedo.style.display = "none";
  } else { c.dedo.style.display = "none"; c.ondas.forEach((o) => { o.style.display = "none"; }); }
}
window.desenhar = function (t) {
  // o fundo fica parado: o movimento é o da tela e do dedo, e o vídeo cabe
  // no limite de envio do Google Drive (cada quadro igual ao anterior custa quase nada)
  [["l1", -140, -60], ["l2", 300, 520], ["l3", -80, 700]].forEach(([id, x, y]) => {
    const e = document.getElementById(id);
    e.style.left = x + "px"; e.style.top = y + "px";
  });
  let i = S.findIndex((s) => t >= s.ini && t < s.ini + s.dur);
  if (i < 0) i = S.length - 1;
  const s = S[i], u = t - s.ini;
  const abre = document.getElementById("abre"), fecha = document.getElementById("fecha"), cena = document.getElementById("cena");
  abre.style.display = s.tipo === "abre" ? "flex" : "none";
  fecha.style.display = s.tipo === "fecha" ? "flex" : "none";
  cena.style.display = s.tipo === "passo" ? "block" : "none";
  document.getElementById("creditos").style.display = s.tipo === "passo" ? "none" : "block";
  if (s.tipo === "abre") {
    const im = abre.querySelector("img");
    const b = passou(u / 0.9);
    im.style.transform = "scale(" + (0.3 + 0.7 * b) + ") rotate(" + ((1 - b) * -12) + "deg)";
    im.style.opacity = Math.min(1, u / 0.3);
    abre.querySelector(".grande").style.transform = "translateY(" + (1 - sua((u - 0.5) / 0.5)) * 40 + "px)";
    abre.querySelector(".grande").style.opacity = sua((u - 0.5) / 0.5);
    const pa = document.getElementById("pilulaAbre");
    pa.innerHTML = '<span id="pilula" style="font-size:17px">Visão: ' + TITULO + '</span>';
    pa.style.opacity = sua((u - 1.0) / 0.5);
    pa.style.transform = "scale(" + (0.6 + 0.4 * passou((u - 1.0) / 0.6)) + ")";
    abre.querySelector(".sub").style.opacity = sua((u - 1.5) / 0.5);
    const sai = sua((u - (s.dur - 0.4)) / 0.4);
    abre.style.opacity = 1 - sai;
    return;
  }
  if (s.tipo === "fecha") {
    fecha.style.opacity = sua(u / 0.4);
    const l = document.getElementById("lista");
    if (!l.children.length) FECHO.forEach((f) => { const d = document.createElement("div"); d.className = "item"; d.innerHTML = '<span class="ok">✓</span><span></span>'; d.lastChild.textContent = f; l.appendChild(d); });
    Array.from(l.children).forEach((d, k) => {
      const a = (u - 1.2 - k * 0.9) / 0.4;
      d.style.opacity = sua(a); d.style.transform = "translateX(" + (1 - passou(a)) * 60 + "px)";
    });
    const lg = fecha.querySelector(".logo");
    lg.style.transform = "scale(" + (0.85 + 0.05 * Math.sin(u * 3)) + ")";
    return;
  }
  // um passo: a tela de antes sai enquanto a nova entra
  camadas.forEach((c) => { c.d.style.display = "none"; });
  const k = s.n - 1;
  const ent = sua(u / 0.35);
  if (k > 0 && u < 0.35) desenharPasso(S[i - 1], k - 1, S[i - 1].dur, 1 - ent, -30 * ent);
  desenharPasso(s, k, u, ent, 40 * (1 - ent));
  document.getElementById("pilula").textContent = "Passo " + s.n + " de " + N;
  const ti = document.getElementById("titulo");
  ti.textContent = s.titulo || (k > 0 ? S[i - 1].titulo : "");
  const tt = s.titulo && u < 0.5 ? passou(u / 0.45) : 1;
  ti.style.transform = "translateY(" + (1 - tt) * -24 + "px) scale(" + (0.85 + 0.15 * tt) + ")";
  ti.style.opacity = s.titulo ? Math.min(1, u / 0.25) : 1;
  const lg = document.getElementById("legenda");
  let fr = "";
  s.frases.forEach((f) => { if (u >= f.ini - 0.05) fr = f.b; });
  if (!fr && s.frases.length) fr = s.frases[0].b;
  lg.textContent = fr || s.titulo;
  lg.style.opacity = fr || s.titulo ? 1 : 0;
};
function W2(x) { return 0.5 + 0.5 * x; }
</script></body></html>`;
}

main().catch((e) => { console.error(e); process.exit(1); });
