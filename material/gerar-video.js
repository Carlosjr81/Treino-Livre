// Monta o vídeo narrado de cada perfil: os mesmos slides da apresentação,
// desenhados em HTML, gravados em 1920×1080 pelo Chromium, e colados com a
// narração do narrar.js.
//
// Por que não gravar a apresentação rodando: o PowerPoint não roda aqui, e um
// vídeo feito de imagem parada mais áudio é previsível — cada slide dura
// exatamente a fala dele, e o arquivo sai pequeno.
//
// Uso:  node material/gerar-video.js [id-do-perfil]
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");

const PERFIS = require("./perfis");
const { narrar, duracao } = require("./narrar");
const SAIDA = path.join(__dirname, "saida");
const RASCUNHO = path.join(__dirname, ".video");

const RESPIRO = 0.8;   // segundos de silêncio depois de cada fala
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function html(p, sl, n, total) {
  const capa = sl.capa;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { width:1920px; height:1080px; overflow:hidden;
    font-family:"DejaVu Sans", system-ui, sans-serif;
    background:
      radial-gradient(900px 560px at 86% 14%, ${p.cor}1f, transparent 70%),
      radial-gradient(760px 520px at 8% 92%, ${p.cor}14, transparent 70%),
      linear-gradient(145deg,#0D0A14 0%,#15101F 55%,#241228 100%);
    color:#fff; position:relative; }
  .faixa { position:absolute; top:0; left:0; right:0; height:9px;
    background:linear-gradient(90deg, ${p.cor}, ${p.cor}66 70%, transparent); }
  .grade { position:absolute; inset:0; opacity:.055;
    background-image:linear-gradient(${p.cor} 1px, transparent 1px),
                     linear-gradient(90deg, ${p.cor} 1px, transparent 1px);
    background-size:62px 62px; }
  .area { position:absolute; inset:0; padding:118px 150px 108px;
    display:flex; flex-direction:column; justify-content:center; }
  .marca { font-size:21px; letter-spacing:.3em; text-transform:uppercase;
    color:${p.cor}; font-weight:700; margin-bottom:${capa ? 46 : 30}px; }
  h1 { font-size:${capa ? 92 : 68}px; line-height:1.08; font-weight:800;
       letter-spacing:-.012em; max-width:1480px; }
  .sub { font-size:${capa ? 34 : 30}px; color:${capa ? "#cfd3dc" : p.cor};
         margin-top:${capa ? 26 : 20}px; font-weight:${capa ? 400 : 600}; }
  ul { list-style:none; margin-top:62px; max-width:1420px; }
  li { font-size:35px; line-height:1.4; color:#d6dae3; margin-bottom:34px;
       padding-left:52px; position:relative; }
  li::before { content:""; position:absolute; left:0; top:17px; width:26px;
    height:4px; border-radius:2px; background:${p.cor}; }
  .pub { font-size:25px; color:#9aa0ad; margin-top:46px;
    border-left:4px solid ${p.cor}; padding-left:26px; max-width:1100px; }
  .rodape { position:absolute; left:150px; right:150px; bottom:52px;
    display:flex; justify-content:space-between; align-items:flex-end;
    font-size:19px; color:#7c828f; }
  .rodape b { color:#9aa0ad; font-weight:600; }
</style></head><body>
  <div class="faixa"></div><div class="grade"></div>
  <div class="area">
    <div class="marca">${capa ? "Treino Livre" : esc(p.nome)}</div>
    <h1>${esc(sl.t)}</h1>
    ${sl.sub ? `<div class="sub">${esc(sl.sub)}</div>` : ""}
    ${capa && p.publico ? `<div class="pub">${esc(p.publico)}</div>` : ""}
    ${(sl.b || []).length ? `<ul>${sl.b.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
  </div>
  <div class="rodape">
    <span><b>Treino Livre</b> · desenvolvido por Carlos Jr. (@carlos.jr.81)</span>
    <span>${n ? `${n} / ${total}` : ""}</span>
  </div>
</body></html>`;
}

async function umPerfil(p, pagina) {
  const tmp = path.join(RASCUNHO, p.id);
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });

  // a capa não é narrada por si: ela abre com a fala do primeiro slide
  const cenas = [{ capa: true, t: p.titulo, sub: p.subtitulo, narra: "" }]
    .concat(p.slides)
    .concat([{ t: "Treino Livre", sub: "Bom treino.",
      b: ["O manual completo em PDF acompanha este vídeo."],
      narra: "O manual completo em pê dê éfe acompanha este vídeo. Até a próxima." }]);

  const partes = [];
  for (let i = 0; i < cenas.length; i++) {
    const c = cenas[i];
    const n = i === 0 || i === cenas.length - 1 ? 0 : i;
    const img = path.join(tmp, `q${String(i).padStart(2, "0")}.png`);
    const arq = path.join(tmp, `q${String(i).padStart(2, "0")}.html`);
    fs.writeFileSync(arq, html(p, c, n, p.slides.length));
    await pagina.goto("file://" + arq, { waitUntil: "load" });
    await pagina.screenshot({ path: img });

    let som = null, seg = 2.6;
    if (c.narra) {
      som = path.join(tmp, `q${String(i).padStart(2, "0")}.mp3`);
      seg = narrar(c.narra, som, tmp).segundos + RESPIRO;
    } else {
      seg = 3.2;   // a capa fica no ar enquanto a vinheta de silêncio corre
    }
    partes.push({ img, som, seg });
    process.stdout.write(`  ${p.id} ${i + 1}/${cenas.length} ${seg.toFixed(1)}s\n`);
  }

  // a trilha: cada fala no seu lugar, com silêncio entre elas
  const lista = path.join(tmp, "audio.txt");
  const linhas = [];
  partes.forEach((pt, i) => {
    const sil = path.join(tmp, `s${i}.mp3`);
    const silSeg = pt.som ? RESPIRO : pt.seg;
    execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-t", String(silSeg),
      "-i", "anullsrc=r=24000:cl=mono", "-c:a", "libmp3lame", "-b:a", "96k", sil]);
    if (pt.som) linhas.push(pt.som);
    linhas.push(sil);
  });
  fs.writeFileSync(lista, linhas.map((f) => `file '${f}'`).join("\n"));
  const trilha = path.join(tmp, "trilha.mp3");
  // recodifica em vez de copiar: os trechos da voz e os silêncios têm taxas
  // diferentes, e o `-c copy` solta avisos de tempo e pode picotar a fala
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0",
    "-i", lista, "-ar", "24000", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "96k",
    trilha]);

  // as imagens, cada uma pelo tempo da sua fala
  const vlista = path.join(tmp, "video.txt");
  let v = "";
  partes.forEach((pt) => { v += `file '${pt.img}'\nduration ${pt.seg.toFixed(3)}\n`; });
  v += `file '${partes[partes.length - 1].img}'\n`;   // o concat pede o último repetido
  fs.writeFileSync(vlista, v);

  const dir = path.join(SAIDA, p.id);
  fs.mkdirSync(dir, { recursive: true });
  const mp4 = path.join(dir, `Video - ${p.nome} - Treino Livre.mp4`);
  execFileSync("ffmpeg", ["-y", "-v", "error",
    "-f", "concat", "-safe", "0", "-i", vlista,
    "-i", trilha,
    "-c:v", "libx264", "-preset", "medium", "-crf", "22",
    "-pix_fmt", "yuv420p", "-r", "24",
    "-vf", "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:-1:-1",
    "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", mp4]);

  fs.rmSync(tmp, { recursive: true, force: true });
  return { mp4, seg: duracao(mp4) };
}

async function main() {
  const so = process.argv[2];
  const lista = so ? PERFIS.filter((p) => p.id === so) : PERFIS;
  if (!lista.length) throw new Error("perfil desconhecido: " + so);
  fs.mkdirSync(RASCUNHO, { recursive: true });
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const p of lista) {
    const r = await umPerfil(p, pagina);
    console.log("VIDEO", p.id, Math.round(r.seg) + "s",
      Math.round(fs.statSync(r.mp4).size / 1024 / 1024 * 10) / 10 + " MB");
  }
  await navegador.close();
  fs.rmSync(RASCUNHO, { recursive: true, force: true });
}

main().catch((e) => { console.error(e); process.exit(1); });
