// A Prova Híbrida (corrida + 8 estações): o plano, os modos, o resultado e o registro.
//
// O que este teste cobra, em ordem de importância:
//   1. O plano fecha exatamente no tempo alvo, em segundos inteiros.
//   2. A corrida fica perto de 57% do tempo, e cada modo tem os trechos certos.
//   3. O registro vai ao histórico como aeróbico comum, e estação não vira
//      "recorde" de tempo (mais tempo numa estação é pior).
//   4. Os dados fecham: 8 estações com exercício do catálogo, as 4 categorias
//      com o peso de cada estação, e o programa só com exercícios que existem.
//   5. Nada de nome de marca, "personal", "prescrição" nem promessa na tela.
const html = require("./app").lerApp();
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f);
}
const iniEx = html.indexOf("const EXERCICIOS = [");
const EXERCICIOS = eval(html.slice(iniEx + "const EXERCICIOS = ".length, html.indexOf("\n];", iniEx) + 2));
const dados = pedaco("// ---------------- PROVA HÍBRIDA: OS DADOS", "</script>");
const contas = pedaco("// ---------------- PROVA HÍBRIDA: AS CONTAS", "// ---------------- FIM DA PROVA HÍBRIDA: AS CONTAS");
eval(dados + "\n" + contas + "\nglobalThis.H = { NOME_HIBRIDO, ESTACOES_HIBRIDO, CATEGORIAS_HIBRIDO, MODOS_HIBRIDO, PROGRAMA_HIBRIDO, FONTES_HIBRIDO, DIVISAO_HIBRIDO, planoProvaHibrida, roteiroHibrido, resultadoHibrido, registroHibrido, melhorHibrido, mmssHibrido };");
const H = globalThis.H;

let ok = 0, mal = 0;
function confere(cond, msg) { if (cond) ok++; else { mal++; console.log("  ✗ " + msg); } }
const soma = (l) => l.reduce((a, s) => a + s.seg, 0);

// 1. O plano fecha no alvo
[45, 60, 75, 90, 97, 120, 180].forEach((m) => {
  const p = H.planoProvaHibrida(m);
  confere(p.length === 16, m + " min: 16 trechos");
  confere(soma(p) === m * 60, m + " min: a soma fecha no alvo (" + soma(p) + ")");
  confere(p.every((s) => Number.isInteger(s.seg) && s.seg > 0), m + " min: segundos inteiros e positivos");
  const corr = p.filter((s) => s.tipo === "corrida").reduce((a, s) => a + s.seg, 0) / (m * 60);
  confere(corr > 0.54 && corr < 0.6, m + " min: corrida perto de 57% (" + corr.toFixed(3) + ")");
});
const p90 = H.planoProvaHibrida(90);
confere(p90[0].tipo === "corrida" && p90[1].tipo === "estacao", "começa na corrida, depois a estação");
confere(p90[15].id === "wallball", "termina no arremesso na parede");
confere(p90[14].seg > p90[0].seg, "o último km é mais lento que o primeiro");
confere(soma(H.planoProvaHibrida(-5)) === 30 * 60 && soma(H.planoProvaHibrida(9999)) === 240 * 60, "o alvo fica entre 30 min e 4 h");

// 2. Os modos
const m1 = H.roteiroHibrido("metade1", 90), m2 = H.roteiroHibrido("metade2", 90), mc = H.roteiroHibrido("comprometida", 90), mt = H.roteiroHibrido("completa", 90);
confere(m1.length === 8 && m1[1].id === "ski" && m1[7].id === "burpee", "primeira metade: até o burpee");
confere(m2.length === 8 && m2[1].id === "remo" && m2[7].id === "wallball", "segunda metade: remo até o arremesso");
confere(mt[15].ate === 90 * 60, "a prova inteira acaba no alvo");
confere(mc.length === 16 && mc.filter((s) => s.meia).length === 8, "comprometida: as 8 estações pela metade");
confere(mc[1].alvoTxt === "500 m" && mc[15].alvoTxt === "50 repetições", "comprometida: as metades ditas");
confere(mc[1].seg === Math.round(p90[1].seg / 2), "comprometida: a meta da estação pela metade");
confere(mt.every((s, i) => i === 0 || s.ate > mt[i - 1].ate), "o acumulado sempre sobe");

// 3. O resultado
const feitos = mt.map((s) => Object.assign({}, s, { feito: s.seg }));
let r = H.resultadoHibrido(feitos, "completa", 90);
confere(r.total === 5400 && r.dif === 0 && r.completo, "no plano: total 90 min, diferença 0");
confere(r.previsao === 5400, "a previsão da prova inteira é o próprio tempo");
const atraso = feitos.map((s) => (s.id === "wallball" ? Object.assign({}, s, { feito: s.seg * 1.5 }) : s));
r = H.resultadoHibrido(atraso, "completa", 90);
confere(r.pior && r.pior.id === "wallball", "acha a estação que mais atrasou");
confere(r.dif > 0, "com atraso, a diferença é positiva");
const meio = H.roteiroHibrido("metade1", 90).map((s) => Object.assign({}, s, { feito: s.seg }));
r = H.resultadoHibrido(meio, "metade1", 90);
confere(r.previsao > 5400 && r.previsao < 5400 * 1.1, "primeira metade no plano: a previsão inteira fica um pouco acima (" + r.previsao + ")");
r = H.resultadoHibrido(feitos.slice(0, 5).concat(feitos.slice(5).map((s) => Object.assign({}, s, { feito: 0 }))), "completa", 90);
confere(!r.completo && r.previsao === null, "encerrada no meio: sem previsão");

// 4. O registro
const reg = H.registroHibrido({ id: "hib-1", inicio: Date.UTC(2026, 11, 7, 10), modo: "completa", cat: "aberta-h", alvoMin: 90, onde: "rua", feitos: feitos });
const it = (id) => reg.itens.find((x) => x.exercicioId === id);
confere(it("corrida-rua").series.length === 8 && it("corrida-rua").series.every((s) => s.mod === "rua-corrida" && s.km === "1"), "8 corridas de 1 km como aeróbico de rua");
confere(it("ski-erg").series[0].mod === "ski" && it("remo-ergometro").series[0].mod === "remo", "esqui e remo como aeróbico");
confere(it("treno-empurrar").series[0].segundos && !it("treno-empurrar").series[0].mod, "estação como tempo");
confere(reg.duracaoMin === 90 && reg.hibrido.segs.length === 16 && reg.hibrido.total === 5400, "a duração e os 16 trechos guardados");
const regE = H.registroHibrido({ id: "hib-2", inicio: Date.now(), modo: "metade1", cat: "pro-m", alvoMin: 90, onde: "esteira", feitos: meio });
confere(regE.itens.some((x) => x.exercicioId === "esteira-corrida" && x.series[0].mod === "corrida"), "na esteira, a corrida vai como esteira");
confere(H.melhorHibrido([reg, regE].map((x) => x), "completa").total === 5400, "o melhor tempo do modo");
confere(H.melhorHibrido([regE], "completa") === null, "metade não vale como prova inteira");
const ids = new Set(EXERCICIOS.map((e) => e.id));
reg.itens.concat(regE.itens).forEach((x) => confere(ids.has(x.exercicioId), "exercício do registro existe: " + x.exercicioId));
// a trava dos recordes no app
confere(/out\[h\.id\] = \{\};\n    if \(h\.hibrido\) return;/.test(html), "calcularRecordes pula a prova híbrida");
confere(html.includes("if (registro && registro.hibrido) return 0;"), "contarRecordesNovos pula a prova híbrida");

// 5. Os dados
confere(H.ESTACOES_HIBRIDO.length === 8, "8 estações");
H.ESTACOES_HIBRIDO.forEach((e) => {
  confere(ids.has(e.ex), "a estação usa um exercício do catálogo: " + e.ex);
  confere(!!e.meia && !!e.dica, "a estação tem metade e dica: " + e.id);
  H.CATEGORIAS_HIBRIDO.forEach((c) => confere(e.id === "ski" || e.id === "remo" || e.id === "burpee" || !!c.pesos[e.id], c.id + " tem o peso de " + e.id));
});
confere(Math.abs(H.DIVISAO_HIBRIDO.corrida + H.DIVISAO_HIBRIDO.troca + H.DIVISAO_HIBRIDO.estacoes - 1) < 1e-9, "a divisão do tempo soma 100%");
H.PROGRAMA_HIBRIDO.fichas.forEach((f) => f.itens.forEach((x) => confere(ids.has(x.id), "ficha " + f.nome + ": exercício existe")));
["treno-empurrar", "treno-puxar", "burpee-salto", "carregada-fazendeiro", "afundo-saco", "wall-ball"].forEach((id) => {
  const e = EXERCICIOS.find((x) => x.id === id);
  confere(e && e.musc && e.passos && e.passos.length >= 2 && e.dica && e.en, "exercício novo completo: " + id);
});

// 6. As palavras
const tela = pedaco("function TelaHibrido(", "\nfunction TelaIntervalado(") + dados;
const baixa = tela.toLowerCase();
["roxfit", "personal", "prescri", "avaliação física", "grátis", "garant", "você deve", "coma "].forEach((p) =>
  confere(!baixa.includes(p), "a tela não diz: " + p));
confere(tela.includes("<AvisoSaude"), "a tela tem o aviso de saúde");
confere(tela.includes("O Treino Livre não tem ligação com o evento oficial"), "o nome HYROX vem com o aviso de marca de terceiro");
confere(!/NOME_HIBRIDO = "[^"]*hyrox/i.test(html), "o nome da área continua Prova Híbrida");
confere(html.includes('setAba("hibrido")') && html.includes("onHibrido"), "entrada na tela inicial");

console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
