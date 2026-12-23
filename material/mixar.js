// A REGRA DO SOM (2026-12-23p): a narração manda, a música fica por baixo.
//
// Relato do dono: num reel da campanha a música ficou tão alta que cobriu a
// narração. Medido depois: no reel da segunda-feira a batida entrou só 1,6 LU
// abaixo da voz, e o abaixar sob a fala (ratio 6) não bastava; nos da vitrine a
// música voltava ao volume da voz entre uma frase e outra.
//
// Daqui em diante todo vídeo com música passa por aqui:
//   1. a voz é normalizada em VOZ_LUFS (-14, o nível dos reels);
//   2. a música é normalizada em MUSICA_LUFS (-30: 16 LU abaixo da voz),
//      seja qual for a faixa (uma batida alta e uma suave saem iguais);
//   3. sob a voz ela abaixa mais (sidechain), e
//   4. a CONFERÊNCIA mede, em janelas de 0,4 s, a voz contra a música. Sob a
//      fala a voz tem de ficar pelo menos MIN_SOB_FALA dB acima (na mediana) e
//      MIN_PIOR dB nas piores janelas; entre as frases a música não passa de
//      MAX_ENTRE dB abaixo da fala. Não passou, a música desce 4 dB e mede de
//      novo; depois de 4 tentativas, o vídeo NÃO sai (erro).
//
// Uso solto: node material/mixar.js remixar video-sem-musica.mp4 musica.wav saida.mp4
//            node material/mixar.js medir video.mp4   (só mostra o nível)
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const VOZ_LUFS = -14;
const MUSICA_LUFS = -30;
const MIN_SOB_FALA = 18;   // dB: a voz acima da música sob a fala (mediana)
const MIN_PIOR = 12;       // dB: nas 10% piores janelas com fala
const MAX_ENTRE = 10;      // dB: entre as frases, a música pelo menos isto abaixo da fala

function ff(args) { execFileSync("ffmpeg", ["-y", "-v", "error"].concat(args), { maxBuffer: 1 << 28 }); }

function pcm(arq) {
  const b = execFileSync("ffmpeg", ["-v", "quiet", "-i", arq, "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], { maxBuffer: 1 << 30 });
  const n = b.length >> 1, o = new Float64Array(n);
  for (let i = 0; i < n; i++) o[i] = b.readInt16LE(i * 2) / 32768;
  return o;
}

function janelasDb(x, w) {
  const r = [];
  for (let k = 0; k + w <= x.length; k += w) {
    let s = 0;
    for (let i = k; i < k + w; i++) s += x[i] * x[i];
    r.push(10 * Math.log10(s / w + 1e-12));
  }
  return r;
}
const mediana = (a) => { const s = a.slice().sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : -99; };
const quantil = (a, q) => { const s = a.slice().sort((p, q2) => p - q2); return s.length ? s[Math.floor(s.length * q)] : -99; };

// Mede a voz (só ela) contra a música (já abaixada), arquivos alinhados.
function medirStems(vozArq, musArq) {
  const v = janelasDb(pcm(vozArq), 3200), m = janelasDb(pcm(musArq), 3200);
  const n = Math.min(v.length, m.length);
  const sob = [], entre = [], falas = [];
  for (let i = 0; i < n; i++) {
    if (v[i] > -38) { sob.push(v[i] - m[i]); falas.push(v[i]); }
    else entre.push(m[i]);
  }
  const fala = mediana(falas);
  return {
    sobFala: mediana(sob),
    pior: quantil(sob, 0.1),
    entre: entre.length ? fala - quantil(entre, 0.9) : 99,
    fala,
  };
}

function aprovado(r) { return r.sobFala >= MIN_SOB_FALA && r.pior >= MIN_PIOR && r.entre >= MAX_ENTRE; }

// voz: um arquivo de áudio só com a narração (do tamanho do vídeo).
// Devolve o .m4a final, já conferido.
function mixarComMusica(vozArq, trilha, total, saidaM4a, opc) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tl-mix-"));
  const voz = path.join(dir, "voz.wav");
  ff(["-i", vozArq, "-af", "aresample=44100,loudnorm=I=" + VOZ_LUFS + ":TP=-1.5:LRA=11,apad,atrim=0:" + total.toFixed(2), "-ar", "44100", "-ac", "2", voz]);
  const musBase = path.join(dir, "mus.wav");
  ff(["-stream_loop", "-1", "-i", trilha, "-af", "aresample=44100,atrim=0:" + total.toFixed(2) + ",loudnorm=I=" + MUSICA_LUFS + ":TP=-6:LRA=11,afade=t=in:d=1.2,afade=t=out:st=" + Math.max(0, total - 2.5).toFixed(2) + ":d=2.5", "-ar", "44100", "-ac", "2", musBase]);
  let ganho = 0, r = null;
  const musb = path.join(dir, "musb.wav");
  for (let tent = 0; tent < 4; tent++) {
    ff(["-i", musBase, "-i", voz, "-filter_complex", "[0:a]volume=" + ganho + "dB[m];[m][1:a]sidechaincompress=threshold=0.012:ratio=8:attack=15:release=600[o]", "-map", "[o]", musb]);
    r = medirStems(voz, musb);
    if (aprovado(r)) break;
    ganho -= 4;
  }
  if (!aprovado(r)) throw new Error("a música continua alta demais: " + JSON.stringify(r));
  ff(["-i", voz, "-i", musb, "-filter_complex", "[0:a][1:a]amix=inputs=2:normalize=0,alimiter=limit=0.95[o]", "-map", "[o]", "-c:a", "aac", "-b:a", (opc && opc.kbps) || "128k", "-t", total.toFixed(2), saidaM4a]);
  fs.rmSync(dir, { recursive: true, force: true });
  if (!(opc && opc.calado)) console.log("som conferido: voz " + r.sobFala.toFixed(1) + " dB acima da música sob a fala (pior " + r.pior.toFixed(1) + "), música " + r.entre.toFixed(1) + " dB abaixo da fala entre as frases" + (ganho ? " (música abaixada mais " + (-ganho) + " dB)" : ""));
  return r;
}

function duracao(arq) {
  return parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq]).toString());
}

// Um vídeo só com a narração vira o vídeo com a música, conferido.
function remixar(videoSem, trilha, saida) {
  const total = duracao(videoSem);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tl-rmx-"));
  const voz = path.join(dir, "voz.wav");
  ff(["-i", videoSem, "-vn", "-ac", "2", "-ar", "44100", voz]);
  const som = path.join(dir, "som.m4a");
  mixarComMusica(voz, trilha, total, som);
  ff(["-i", videoSem, "-i", som, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "copy", "-shortest", "-movflags", "+faststart", saida]);
  fs.rmSync(dir, { recursive: true, force: true });
}

module.exports = { mixarComMusica, medirStems, remixar, aprovado, VOZ_LUFS, MUSICA_LUFS, MIN_SOB_FALA, MIN_PIOR, MAX_ENTRE };

if (require.main === module) {
  const [cmd, a, b, c] = process.argv.slice(2);
  if (cmd === "remixar" && a && b && c) { remixar(a, b, c); console.log("pronto: " + c); }
  else console.log("uso: node material/mixar.js remixar video-sem-musica.mp4 musica saida.mp4");
}
