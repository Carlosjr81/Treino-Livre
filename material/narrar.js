// A narração dos vídeos do manual: texto em português → um MP3 por trecho.
//
// **Por que não é o Piper do app.** A narração do resumo animado usa o Piper
// (ver *O resumo vira vídeo para o story* no CLAUDE.md), mas o modelo de voz
// em português que a sessão na nuvem alcança é o `pt-br-edresson-low` de 2023,
// cuja tabela de fonemas **não tem a nasalização** (o til combinante): "não"
// sai "nao" e "bem" sai "be". Para um vídeo que ensina gente a usar o sistema,
// isso soa quebrado em quase toda frase.
//
// Aqui a voz é a do tradutor do Google em pt-BR, que pronuncia o português
// inteiro e soa natural. **Fica registrado o que ela é**: um endereço público
// sem contrato, usado por bibliotecas como a gTTS. Serve para material de
// treinamento; se um dia o vídeo virar peça de venda em escala, o caminho é
// uma voz licenciada (Google Cloud TTS com conta própria, ElevenLabs) — e aí
// só este arquivo muda.
//
// Uso:  node material/narrar.js "texto" saida.mp3
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

// O endereço aceita ~200 letras por vez: a frase é quebrada antes disso, e
// sempre numa fronteira de pontuação ou de palavra, nunca no meio de uma.
const LIMITE = 190;
const ENDERECO = "https://translate.googleapis.com/translate_tts";

function pedacos(texto) {
  const partes = [];
  let resto = String(texto || "").replace(/\s+/g, " ").trim();
  while (resto.length > LIMITE) {
    const janela = resto.slice(0, LIMITE);
    // a melhor quebra: fim de frase, depois vírgula, depois espaço
    let corte = Math.max(janela.lastIndexOf(". "), janela.lastIndexOf("! "), janela.lastIndexOf("? "));
    if (corte < LIMITE * 0.5) corte = janela.lastIndexOf(", ");
    if (corte < LIMITE * 0.4) corte = janela.lastIndexOf(" ");
    if (corte <= 0) corte = LIMITE;
    partes.push(resto.slice(0, corte + 1).trim());
    resto = resto.slice(corte + 1).trim();
  }
  if (resto) partes.push(resto);
  return partes;
}

// O texto é falado, não lido: o que é sigla, símbolo ou atalho de tela vira
// a palavra que uma pessoa diria.
const FALA = [
  [/\bCREF\b/g, "créfi"],
  [/\bCRN\b/g, "cê érre ene"],
  [/\bPDF\b/g, "pê dê éfe"],
  [/\bAPK\b/g, "á pê cá"],
  [/\bPIX\b/gi, "Pix"],
  [/\bPAR-Q\b/g, "par quê"],
  [/\bkcal\b/g, "calorias"],
  [/\bkg\b/g, "quilos"],
  [/\bapp\b/gi, "aplicativo"],
  [/›/g, ","],
  [/·/g, ","],
  [/—/g, ","],
  [/["“”]/g, ""],
  // emoji e sinais de tela não se leem em voz alta
  [/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}]/gu, ""],
];

function paraFala(t) {
  let s = String(t || "");
  FALA.forEach(([de, para]) => { s = s.replace(de, para); });
  return s.replace(/\s+/g, " ").trim();
}

function baixar(texto, destino) {
  const url = ENDERECO + "?ie=UTF-8&client=tw-ob&tl=pt-BR&q=" + encodeURIComponent(texto);
  // curl em vez de fetch: o proxy da sessão já está configurado para ele
  execFileSync("curl", ["-sS", "--retry", "3", "--retry-delay", "2", "-A",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "-o", destino, url], { timeout: 90000 });
  const n = fs.statSync(destino).size;
  if (n < 500) throw new Error("a voz devolveu um arquivo vazio para: " + texto.slice(0, 60));
  return n;
}

// Gera o MP3 de um trecho inteiro (vários pedaços colados, com um respiro
// entre eles para a fala não sair atropelada).
function narrar(texto, saida, pasta) {
  const tmp = pasta || fs.mkdtempSync("/tmp/narra-");
  const partes = pedacos(paraFala(texto));
  const arquivos = partes.map((p, i) => {
    const f = path.join(tmp, "p" + String(i).padStart(3, "0") + ".mp3");
    baixar(p, f);
    return f;
  });
  if (!arquivos.length) throw new Error("texto vazio");
  if (arquivos.length === 1) {
    fs.copyFileSync(arquivos[0], saida);
  } else {
    const lista = path.join(tmp, "lista.txt");
    fs.writeFileSync(lista, arquivos.map((f) => "file '" + f + "'").join("\n"));
    execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lista,
      "-c", "copy", saida]);
  }
  return { partes: partes.length, segundos: duracao(saida) };
}

function duracao(arq) {
  const s = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration",
    "-of", "csv=p=0", arq]).toString().trim();
  return Math.round(parseFloat(s) * 100) / 100;
}

module.exports = { narrar, duracao, pedacos, paraFala };

if (require.main === module) {
  const [texto, saida] = process.argv.slice(2);
  if (!texto || !saida) { console.log("uso: node material/narrar.js \"texto\" saida.mp3"); process.exit(1); }
  console.log(JSON.stringify(narrar(texto, saida)));
}
