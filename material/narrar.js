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

// A voz neural (2026-12-17, pedido do dono: "nos reels, uma voz que conquiste
// clientes"): com VOZ_NEURAL=pt-BR-ThalitaMultilingualNeural (ou Antonio,
// Francisca), a fala sai pela voz neural de leitura em voz alta da Microsoft
// (biblioteca Python edge-tts: pip install edge-tts), pelo proxy da sessão.
// Precisa do endereço speech.platform.bing.com liberado na rede (o ambiente
// "Treino-Livre" libera). Sem a variável, continua a voz do tradutor.
const SCRIPT_NEURAL = `
import asyncio, os, sys, edge_tts
async def m():
    c = edge_tts.Communicate(sys.argv[1], sys.argv[3], rate=sys.argv[4], pitch=sys.argv[5], proxy=os.environ.get("HTTPS_PROXY"))
    await c.save(sys.argv[2])
asyncio.run(m())
`;
function narrarNeural(texto, saida, voz) {
  const env = Object.assign({}, process.env);
  if (fs.existsSync("/root/.ccr/ca-bundle.crt")) env.SSL_CERT_FILE = "/root/.ccr/ca-bundle.crt";
  let ultimo = null;
  for (let i = 0; i < 3; i++) {
    try {
      execFileSync("python3", ["-c", SCRIPT_NEURAL, paraFala(texto), saida, voz, process.env.VOZ_RITMO || "+6%", process.env.VOZ_TOM || "+0Hz"], { env: env, timeout: 120000 });
      if (fs.statSync(saida).size > 500) return { partes: 1, segundos: duracao(saida) };
    } catch (e) { ultimo = e; }
  }
  throw ultimo || new Error("a voz neural não respondeu");
}
// Gera o MP3 de um trecho inteiro (vários pedaços colados, com um respiro
// entre eles para a fala não sair atropelada).
function narrar(texto, saida, pasta) {
  if (process.env.VOZ_NEURAL) return narrarNeural(texto, saida, process.env.VOZ_NEURAL);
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
