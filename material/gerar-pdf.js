// Monta o manual de cada perfil em HTML e imprime em PDF pelo Chromium.
//
// Por que HTML → Chromium e não uma biblioteca de PDF: o app inteiro é feito
// de HTML e CSS, e aqui vale o mesmo. Quebra de página, cabeçalho, sumário e
// acento saem certos sem nenhuma dependência a mais — o Chromium já está na
// máquina por causa dos testes de tela.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const PERFIS = require("./perfis");
const SAIDA = path.join(__dirname, "saida");

const esc = (s) => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function paginaHtml(p) {
  // A cor da marca do perfil serve ao fundo escuro da capa e aos slides; em
  // texto sobre branco, algumas (o amarelo do dono, o ciano de quem treina)
  // não têm contraste. Por isso o perfil pode trazer uma segunda cor.
  const ct = p.corTexto || p.cor;
  const hoje = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
  const sumario = p.capitulos
    .map((c, i) => `<li><span class="n">${i + 1}</span> ${esc(c.t)}</li>`).join("");

  const corpo = p.capitulos.map((c, i) => `
    <section class="cap">
      <h2><span class="num">${i + 1}</span>${esc(c.t)}</h2>
      ${(c.p || []).map((t) => `<p>${esc(t)}</p>`).join("")}
      ${(c.passos || []).length ? `<ol class="passos">${c.passos.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>` : ""}
      ${c.nota ? `<div class="nota"><strong>Vale saber</strong><span>${esc(c.nota)}</span></div>` : ""}
    </section>`).join("");

  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<title>${esc(p.titulo)}</title>
<style>
  @page { size: A4; margin: 20mm 18mm 18mm; }
  @page capa { margin: 0; }
  * { box-sizing: border-box; }
  body { font-family: "DejaVu Sans", system-ui, sans-serif; color: #15171c;
         font-size: 10.6pt; line-height: 1.62; margin: 0; }
  .capa { page: capa; height: 297mm; display: flex; flex-direction: column;
          justify-content: center; page-break-after: always;
          background: linear-gradient(150deg, #0D0A14 0%, #1A1024 60%, #2A0F26 100%);
          color: #fff; margin: 0; padding: 0 22mm; }
  .capa .marca { font-size: 11pt; letter-spacing: .22em; text-transform: uppercase;
                 color: ${p.cor}; font-weight: 700; margin-bottom: 14mm; }
  .capa h1 { font-size: 34pt; line-height: 1.1; margin: 0 0 6mm; font-weight: 800; }
  .capa .sub { font-size: 14pt; color: #cfd3dc; margin: 0 0 10mm; font-weight: 400; }
  .capa .pub { font-size: 10.5pt; color: #9aa0ad; border-left: 3px solid ${p.cor};
               padding-left: 5mm; max-width: 110mm; }
  .capa .pe { margin-top: 18mm; font-size: 9pt; color: #7c828f; }
  h2 { font-size: 15pt; margin: 0 0 4mm; font-weight: 800; color: #15171c;
       page-break-after: avoid; }
  h2 .num { display: inline-block; min-width: 9mm; color: ${ct}; }
  .cap { page-break-inside: avoid; margin: 0 0 9mm; }
  p { margin: 0 0 3.6mm; text-align: justify; }
  ol.passos { margin: 4mm 0 4mm; padding-left: 0; counter-reset: pa; list-style: none; }
  ol.passos li { counter-increment: pa; position: relative; padding-left: 10mm;
                 margin-bottom: 2.6mm; }
  ol.passos li::before { content: counter(pa); position: absolute; left: 0; top: .5mm;
    width: 6.4mm; height: 6.4mm; border-radius: 50%; background: ${ct};
    color: #fff; font-size: 8.4pt; font-weight: 700; text-align: center;
    line-height: 6.4mm; }
  .nota { margin: 4mm 0 0; padding: 3.4mm 4mm; border-radius: 2mm;
          background: #f4f5f8; border-left: 3px solid ${ct}; font-size: 9.6pt; }
  .nota strong { display: block; color: ${ct}; font-size: 8.4pt;
                 text-transform: uppercase; letter-spacing: .1em; margin-bottom: 1.4mm; }
  .sumario { page-break-after: always; }
  .sumario h2 { border-bottom: 2px solid #e6e8ee; padding-bottom: 3mm; }
  .sumario ol { list-style: none; padding: 0; margin: 6mm 0 0; }
  .sumario li { padding: 2.2mm 0; border-bottom: 1px solid #f0f1f5; font-size: 11pt; }
  .sumario .n { display: inline-block; min-width: 8mm; color: ${ct}; font-weight: 700; }
  .fim { margin-top: 10mm; padding-top: 5mm; border-top: 2px solid #e6e8ee;
         font-size: 9pt; color: #6b7280; }
</style></head><body>
<div class="capa">
  <div class="marca">Treino Livre</div>
  <h1>${esc(p.titulo)}</h1>
  <div class="sub">${esc(p.subtitulo)}</div>
  <div class="pub">${esc(p.publico)}</div>
  <div class="pe">Manual do usuário · ${hoje}<br>Sistema Treino Livre · desenvolvido por Carlos Jr. (@carlos.jr.81)</div>
</div>
<div class="sumario"><h2>O que tem neste manual</h2><ol>${sumario}</ol></div>
${corpo}
<div class="fim">
  As sugestões do app são automáticas, feitas a partir de estudos e com auxílio de
  inteligência artificial. Não são prescrição, consulta nem acompanhamento de
  profissional de Educação Física. Procure um médico antes de começar e pare ao
  sentir dor no peito, tontura ou falta de ar.<br><br>
  Sistema Treino Livre · desenvolvido por Carlos Jr. (@carlos.jr.81) · todos os direitos reservados.
</div>
</body></html>`;
}

async function main() {
  fs.mkdirSync(SAIDA, { recursive: true });
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage();
  for (const p of PERFIS) {
    const dir = path.join(SAIDA, p.id);
    fs.mkdirSync(dir, { recursive: true });
    const html = path.join(dir, "_manual.html");
    fs.writeFileSync(html, paginaHtml(p));
    await pagina.goto("file://" + html, { waitUntil: "load" });
    const pdf = path.join(dir, `Manual - ${p.nome} - Treino Livre.pdf`);
    await pagina.pdf({
      path: pdf, format: "A4", printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: '<div></div>',
      footerTemplate: `<div style="width:100%;font-size:7.5pt;color:#9aa0ad;
        font-family:sans-serif;padding:0 18mm;display:flex;justify-content:space-between">
        <span>Treino Livre · ${esc(p.titulo)}</span>
        <span class="pageNumber"></span></div>`,
    });
    fs.unlinkSync(html);
    console.log("PDF", p.id, Math.round(fs.statSync(pdf).size / 1024) + " KB");
  }
  await navegador.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
