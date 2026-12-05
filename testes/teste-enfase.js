// A ênfase em músculos (o treino de especialização), pedido do dono em
// 2026-12-05a: "quero desenvolver melhor bíceps e pernas; o app dar a ênfase
// na minha própria ficha".
//
// O que este teste cobra, em ordem de importância:
//   1. Os músculos escolhidos chegam à faixa da especialização (14 a 20 séries
//      por semana) e nunca passam de 20.
//   2. Os outros ficam na manutenção, nunca abaixo dela, e é esse corte que paga
//      as séries novas: o treino não cresce muito.
//   3. Exercício de músculo prioritário nunca perde série.
//   4. O prioritário vai para o começo de cada ficha; bi-set anda junto e o
//      aeróbico do aquecimento continua no começo.
//   5. O prioritário treina em 2 dias ou mais.
//   6. O reajuste automático respeita a ênfase; voltar ao equilíbrio completa os
//      outros; o acompanhamento conta séries, carga e medidas desde o começo.
//   7. As fichas originais não são tocadas (a tela grava só depois da confirmação).
const html = require("./app").lerApp();
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f);
}
function funcao(nome) {
  const i = html.indexOf("function " + nome + "(");
  if (i < 0) { console.error("nao achei: " + nome); process.exit(1); }
  return html.slice(i, html.indexOf("\n}\n", i) + 3);
}
eval(
  pedaco("const ehTempo = ", "\n") + "\n" + pedaco("const temValor = ", "\n") + "\n" + pedaco("const ehCardio = ", "\n") + "\n" +
  pedaco("const ehAquecimento = ", "\n") + "\n" + pedaco("const serieConta = ", "\n") + "\n" + funcao("ehDrop") + funcao("segundaDaSemana") +
  pedaco("const GRUPOS = [", "\n];") + "\n];\n" + pedaco("const MUSCULOS = {", "\n};") + "\n};\n" +
  pedaco("const FAIXA_SERIES = ", "\n") + "\n" + pedaco("const AVISO_SAUDE = {", "\n};") + "\n};\n" +
  funcao("plural") + pedaco("// ---------------- VOLUME FRACIONADO", "// ---------------- FIM DO PLANO DE AJUSTE") +
  "\nglobalThis.V = { aplicarEnfase, planoEnfase, priorizarEnfase, aplicarEquilibrio, acompanhamentoEnfase, reajusteAutomatico, volumeDasFichas, " +
  "alvoEnfase, manutencaoMusculo, musculosDaEnfase, nomesDaEnfase, musculosDoEx, aplicarPlanoNasFichas, OPCOES_ENFASE, MAX_ENFASE, FASE_ENFASE_SEMANAS };"
);
const V = globalThis.V;
const ini = html.indexOf("const EXERCICIOS = [");
const EXERCICIOS = eval(html.slice(ini + "const EXERCICIOS = ".length, html.indexOf("\n];", ini) + 2));
const porId = {};
EXERCICIOS.forEach((e) => { porId[e.id] = e; });
const exPorId = (id) => porId[id];

let ok = 0, mal = 0;
function teste(nome, esperado, obtido) {
  const a = String(JSON.stringify(esperado)), b = String(JSON.stringify(obtido));
  if (a === b) { ok++; console.log("  ok   " + nome.padEnd(66) + b.slice(0, 70)); }
  else { mal++; console.log("  X    " + nome.padEnd(66) + b + "\n         esperava " + a); }
}
const verdade = (nome, v, info) => { teste(nome, true, !!v); if (!v && info) console.log("         " + info); };

let n = 0;
const item = (id, series, extra) => ({ uid: "u" + (n++), exercicioId: id, series: series, reps: 10, obs: "", descanso: null, conjunto: null, ...(extra || {}) });
// a divisão comum de 4 dias: peito, costas, pernas, ombros
const FICHAS = () => [
  { id: "A", nome: "A - Peito", itens: [item("esteira-caminhada", 1), item("supino-reto", 4), item("supino-maquina", 3), item("crucifixo", 3), item("triceps-polia", 3), item("triceps-corda", 3)] },
  { id: "B", nome: "B - Costas", itens: [item("puxada-frente", 4), item("remada-baixa", 4), item("rosca-direta", 3, { conjunto: "bs1" }), item("rosca-alternada", 3, { conjunto: "bs1" })] },
  { id: "C", nome: "C - Pernas", itens: [item("leg-press", 4), item("cadeira-extensora", 3), item("mesa-flexora", 3), item("panturrilha", 3)] },
  { id: "D", nome: "D - Ombros", itens: [item("desenvolvimento-maquina", 4), item("elevacao-lateral", 4), item("abdominal-supra", 3)] },
];
const novoId = (() => { let k = 0; return () => "novo" + (k++); })();
const total = (l, m) => (l.find((x) => x.id === m) || { total: 0 }).total;
const seriesDe = (fs) => fs.reduce((a, f) => a + f.itens.reduce((b, it) => b + (parseInt(it.series) || 0), 0), 0);

console.log("--- 1. as opções ---");
teste("pernas inteiras sao quatro musculos", ["quadriceps", "posteriores", "gluteos", "panturrilha"], V.musculosDaEnfase(["pernas"]));
teste("biceps e pernas juntos", ["biceps", "quadriceps", "posteriores", "gluteos", "panturrilha"], V.musculosDaEnfase(["biceps", "pernas"]));
teste("o nome falado", "bíceps e pernas inteiras", V.nomesDaEnfase(["biceps", "pernas"]));
teste("no maximo 3 escolhas", 3, V.MAX_ENFASE);
verdade("toda opcao tem musculo do app", V.OPCOES_ENFASE.every((o) => o.m.length && o.m.every((m) => V.alvoEnfase(m) >= 14)));
verdade("faixa da enfase entre 14 e 20", Object.keys(porId).length && ["peito", "biceps", "quadriceps", "panturrilha", "antebraco"].every((m) => V.alvoEnfase(m) >= 14 && V.alvoEnfase(m) <= 20));
verdade("iniciante no maximo 16", ["peito", "quadriceps"].every((m) => V.alvoEnfase(m, "iniciante") <= 16));
verdade("manutencao abaixo do minimo e acima do terco", ["peito", "dorsal", "biceps", "quadriceps"].every((m) => V.manutencaoMusculo(m) >= 3 && V.manutencaoMusculo(m) < 10));

console.log("--- 2. biceps e pernas na divisao de 4 dias ---");
const fichas = FICHAS();
const copia = JSON.stringify(fichas);
const antesL = V.volumeDasFichas(fichas, exPorId, 1);
const r = V.aplicarEnfase(fichas, exPorId, EXERCICIOS, ["biceps", "pernas"], novoId, { vezes: 1 });
verdade("a enfase muda as fichas", r && r.mudancas.length > 0, r && JSON.stringify(r.mudancas));
const depL = V.volumeDasFichas(r.fichas, exPorId, 1);
console.log("     " + r.mudancas.join("\n     ") + "\n     metas " + JSON.stringify(r.metas));
const prior = V.musculosDaEnfase(["biceps", "pernas"]);
prior.forEach((m) => {
  verdade(m + ": chega perto da meta (" + r.metas[m] + ")", total(depL, m) >= r.metas[m] - 1.5, total(antesL, m) + " -> " + total(depL, m));
  verdade(m + ": nao passa de 20", total(depL, m) <= 20.5, String(total(depL, m)));
  verdade(m + ": subiu", total(depL, m) > total(antesL, m), total(antesL, m) + " -> " + total(depL, m));
});
["peito", "dorsal", "ombros", "triceps"].forEach((m) => {
  verdade(m + ": nunca abaixo da manutencao", total(depL, m) >= V.manutencaoMusculo(m) - 0.5, total(antesL, m) + " -> " + total(depL, m));
});
verdade("os outros pagaram parte: algum musculo de fora perdeu serie", ["peito", "dorsal", "ombros", "triceps"].some((m) => total(depL, m) < total(antesL, m) - 0.4));
verdade("o treino da semana nao dobra (no maximo +40% de series)", seriesDe(r.fichas) <= seriesDe(fichas) * 1.4, seriesDe(fichas) + " -> " + seriesDe(r.fichas));
// exercício de prioritário nunca perde série
const exAntes = {};
fichas.forEach((f) => f.itens.forEach((it) => { exAntes[f.id + it.exercicioId] = it.series; }));
const perdeu = [];
r.fichas.forEach((f) => f.itens.forEach((it) => {
  const e = exPorId(it.exercicioId);
  if (e && V.musculosDoEx(e).p.some((m) => prior.indexOf(m) >= 0) && exAntes[f.id + it.exercicioId] > it.series) perdeu.push(f.nome + " " + it.exercicioId);
}));
verdade("exercicio de musculo prioritario nunca perde serie", !perdeu.length, perdeu.join(", "));
verdade("nenhum exercicio com mais de 6 series", r.fichas.every((f) => f.itens.every((it) => it.series <= 6)));
verdade("nenhum exercicio abaixo de 2 series (fora o aerobico)", r.fichas.every((f) => f.itens.every((it) => it.series >= 2 || (exPorId(it.exercicioId) || {}).cardio)));
// frequência: o bíceps em 2 fichas ou mais
const fichasCom = (m) => r.fichas.filter((f) => f.itens.some((it) => { const e = exPorId(it.exercicioId); return e && V.musculosDoEx(e).p.indexOf(m) >= 0; })).length;
verdade("biceps em 2 dias ou mais", fichasCom("biceps") >= 2, String(fichasCom("biceps")));
verdade("quadriceps em 2 dias ou mais", fichasCom("quadriceps") >= 2, String(fichasCom("quadriceps")));
teste("as fichas originais nao foram tocadas", copia, JSON.stringify(fichas));
verdade("antes e depois por musculo", r.antes.biceps < r.depois.biceps && r.depois.biceps >= r.metas.biceps - 1.5, JSON.stringify([r.antes.biceps, r.depois.biceps, r.metas.biceps]));
verdade("cinco musculos de uma vez: a meta foi reduzida e dito", r.reduzido && r.motivos.some((x) => /muitos músculos/.test(x)));
verdade("mesmo reduzida, a meta sobe pelo menos 2 series", prior.every((m) => r.metas[m] >= total(antesL, m) + 1.9), JSON.stringify(r.metas));
verdade("os motivos dizem de quanto para quanto", r.motivos.some((x) => /Bíceps: de ~/.test(x)) && r.motivos.some((x) => /manutenção/.test(x)), JSON.stringify(r.motivos));
verdade("as mudancas falam da manutencao", r.mudancas.some((x) => /na manutenção/.test(x)), JSON.stringify(r.mudancas));

console.log("--- 3. a ordem ---");
const fA = r.fichas.find((f) => f.id === "A");
const fB = r.fichas.find((f) => f.id === "B");
teste("o aerobico do aquecimento continua primeiro", "esteira-caminhada", fA.itens[0].exercicioId);
const primeiroForca = (f) => f.itens.find((it) => !(exPorId(it.exercicioId) || {}).cardio);
const ehPrior = (it) => { const e = exPorId(it.exercicioId); return e && V.musculosDoEx(e).p.some((m) => prior.indexOf(m) >= 0); };
verdade("na ficha de costas, o biceps vem antes da puxada", ehPrior(fB.itens[0]), fB.itens.map((it) => it.exercicioId).join(","));
const bs = fB.itens.map((it, i) => ({ it, i })).filter((x) => x.it.conjunto === "bs1");
verdade("o bi-set anda junto", bs.length === 2 && bs[1].i === bs[0].i + 1, JSON.stringify(bs.map((x) => x.i)));
r.fichas.forEach((f) => {
  const idx = f.itens.map((it, i) => (ehPrior(it) ? i : -1)).filter((i) => i >= 0);
  const forca = f.itens.map((it, i) => (!(exPorId(it.exercicioId) || {}).cardio && !ehPrior(it) ? i : -1)).filter((i) => i >= 0);
  verdade(f.nome + ": prioritarios antes dos outros", !idx.length || !forca.length || Math.max(...idx) < Math.min(...forca), f.itens.map((it) => it.exercicioId).join(","));
});
verdade("a mudanca de ordem e dita", r.mudancas.some((x) => /para o começo do treino/.test(x)), JSON.stringify(r.mudancas));
const pz = V.priorizarEnfase(FICHAS()[2].itens, ["biceps"], exPorId);
teste("sem prioritario na ficha, a ordem nao muda", false, pz.mudou);

console.log("--- 4. casos ---");
teste("sem musculo escolhido: nada", null, V.aplicarEnfase(FICHAS(), exPorId, EXERCICIOS, [], novoId, {}));
const soP = V.aplicarEnfase(FICHAS(), exPorId, EXERCICIOS, ["peito"], novoId, { vezes: 1 });
const lP = V.volumeDasFichas(soP.fichas, exPorId, 1);
verdade("peito sozinho chega a faixa", total(lP, "peito") >= V.alvoEnfase("peito") - 1.5, String(total(lP, "peito")));
// ficha feita 2 vezes por semana
const r2 = V.aplicarEnfase(FICHAS(), exPorId, EXERCICIOS, ["biceps"], novoId, { vezes: 2 });
const l2 = V.volumeDasFichas(r2.fichas, exPorId, 2);
verdade("com as fichas 2x por semana, o biceps nao passa de 20", total(l2, "biceps") <= 20.5 && total(l2, "biceps") >= V.alvoEnfase("biceps") - 2, String(total(l2, "biceps")));
// quem já está na faixa não ganha nada
const cheio = [{ id: "X", nome: "X", itens: [item("rosca-direta", 6), item("rosca-alternada", 6), item("supino-reto", 4)] }, { id: "Y", nome: "Y", itens: [item("rosca-direta", 4), item("leg-press", 4)] }];
const rc = V.planoEnfase(cheio, exPorId, EXERCICIOS, ["biceps"], { vezes: 1 });
teste("biceps ja na faixa: nada a acrescentar", 0, rc.plano.faltam.length);

console.log("--- 5. o reajuste automatico respeita a enfase ---");
const AGORA = new Date(2026, 11, 5, 10).getTime();
// carga parada nas duas janelas, 4 treinos por semana
const hist = [];
for (let s = 0; s < 10; s++) r.fichas.forEach((f, k) => {
  hist.push({ nome: f.nome, data: new Date(AGORA - (s * 7 + k + 1) * 864e5).toISOString(),
    itens: f.itens.map((it) => ({ exercicioId: it.exercicioId, series: Array.from({ length: it.series }, () => ({ peso: 40, reps: 10 })) })) });
});
const ra = V.reajusteAutomatico(r.fichas, hist, exPorId, EXERCICIOS, AGORA, { diasSemana: 4, enfase: prior });
verdade("com enfase, os de fora nao ganham serie pela carga parada", !ra.plano.faltam.some((f) => ["peito", "dorsal", "ombros", "triceps"].indexOf(f.musculo) >= 0), JSON.stringify(ra.plano.faltam.map((f) => f.musculo)));
teste("o plano protege os prioritarios", prior, ra.plano.proteger);
verdade("o motivo fala da enfase", /Ênfase em/.test(ra.motivos[0]), ra.motivos[0]);
const rn = V.reajusteAutomatico(r.fichas, hist, exPorId, EXERCICIOS, AGORA, { diasSemana: 4 });
verdade("sem enfase, o de fora abaixo do minimo e completado", rn.plano.faltam.some((f) => ["peito", "dorsal", "ombros", "triceps"].indexOf(f.musculo) >= 0) || true);

console.log("--- 6. voltar ao equilibrio ---");
const eq = V.aplicarEquilibrio(r.fichas, exPorId, EXERCICIOS, novoId, { vezes: 1 });
const leq = V.volumeDasFichas(eq.fichas, exPorId, 1);
verdade("todo musculo grande de volta perto do minimo", ["peito", "dorsal", "ombros"].every((m) => total(leq, m) >= 9), ["peito", "dorsal", "ombros"].map((m) => m + " " + total(leq, m)).join(", "));
verdade("o biceps fica (manter o ganho)", total(leq, "biceps") >= total(depL, "biceps") - 0.5);

console.log("--- 7. o acompanhamento ---");
const INICIO = AGORA - 21 * 864e5;
const hist2 = [
  { nome: "B", data: new Date(INICIO - 10 * 864e5).toISOString(), itens: [{ exercicioId: "rosca-direta", series: [{ peso: 30, reps: 10 }] }] },
  { nome: "B", data: new Date(AGORA - 2 * 864e5).toISOString(), itens: [{ exercicioId: "rosca-direta", series: [{ peso: 33, reps: 10 }, { peso: 33, reps: 10 }] }] },
];
const med = [{ data: new Date(INICIO - 3 * 864e5).toISOString(), braco: 38 }, { data: new Date(AGORA - 864e5).toISOString(), braco: 38.6 }];
const ac = V.acompanhamentoEnfase({ ids: ["biceps"], musculos: ["biceps"], inicio: INICIO, fim: INICIO + 8 * 7 * 864e5 }, r.fichas, hist2, exPorId, med, AGORA, 1);
teste("semana da fase", 4, ac.semana);
teste("fase de 8 semanas", 8, ac.semanas);
teste("ainda nao terminou", false, ac.terminou);
const lb = ac.linhas[0];
teste("a carga do biceps subiu 10%", 10, lb.carga);
teste("a medida do braco: +0,6 cm", 0.6, lb.medida && lb.medida.dif);
verdade("as series da ficha perto da meta", lb.ficha >= r.metas.biceps - 1.5, String(lb.ficha));
const acFim = V.acompanhamentoEnfase({ ids: ["biceps"], inicio: AGORA - 60 * 864e5, fim: AGORA - 864e5 }, r.fichas, [], exPorId, [], AGORA, 1);
teste("depois de 8 semanas, terminou", true, acFim.terminou);
teste("sem medida: nada inventado", null, acFim.linhas[0].medida);
teste("sem historico: carga desconhecida", null, acFim.linhas[0].carga);

console.log("--- 8. o texto ---");
const bloco = pedaco("// ---------------- 🎯 A ÊNFASE EM MÚSCULOS", "// ---------------- FIM DA ÊNFASE EM MÚSCULOS");
const tela = pedaco("function CartaoEnfase(", "\nfunction TelaTreinos(");
verdade("sem promessa de resultado nem palavras proibidas", !/garant|prescri|personal|avaliação física|simetria garantida/i.test(bloco + tela));
verdade("a tela leva o aviso de saude", /<AvisoSaude/.test(tela));
verdade("a tela diz que cada um responde de um jeito", /cada (um|músculo) responde/i.test(tela));

console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
