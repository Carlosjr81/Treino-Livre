// Os desafios de 21 dias: os programas, o dia a dia, o andamento e o teste.
//
// O que este teste cobra, em ordem de importância:
//   1. Todo exercício dos programas existe no catálogo (um id errado vira
//      "exercício removido" no meio do desafio de alguém).
//   2. Cada um dos 21 dias de cada programa monta um dia válido: treino com
//      itens, ou descanso; o dia 1 e o 21 têm o teste quando o programa tem.
//   3. A progressão sobe e nunca desce de uma fase para a outra.
//   4. Um dia por dia de calendário, sem castigo por faltar, e o teste do dia 1
//      contra o do dia 21 sai do histórico da rodada certa.
//   5. Nada de nome de marca, "personal", "prescrição" nem promessa.
const html = require("./app").lerApp();
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f);
}
const iniEx = html.indexOf("const EXERCICIOS = [");
const EXERCICIOS = eval(html.slice(iniEx + "const EXERCICIOS = ".length, html.indexOf("\n];", iniEx) + 2));
const exPorId = (id) => EXERCICIOS.find((e) => e.id === id) || null;
const diaLocal = eval("(" + pedaco("function diaLocal(ms)", "\n}\n") + "\n})");
const dados = pedaco("// ---------------- DESAFIO DE 21 DIAS: OS DADOS", "// ---------------- FIM DO DESAFIO DE 21 DIAS: OS DADOS");
const contas = pedaco("// ---------------- DESAFIO DE 21 DIAS: AS CONTAS", "// ---------------- FIM DO DESAFIO DE 21 DIAS: AS CONTAS");
eval(dados + "\n" + contas + "\nglobalThis.X = { FASES_21, PROGRAMAS_21, DIAS_LIVRES_21, programa21, diaDoDesafio21, lerDesafio21, estadoDesafio21, marcarDia21, resultadoTeste21, resumoDesafio21, fmtTeste21, idOnde21 };");
const X = globalThis.X;

let ok = 0, mal = 0;
function confere(cond, msg) { if (cond) ok++; else { mal++; console.log("  ✗ " + msg); } }

// 1. Os exercícios existem
X.PROGRAMAS_21.forEach((p) => {
  Object.keys(p.treinos).forEach((k) => p.treinos[k].itens.forEach((l) => confere(exPorId(l[0]), p.id + "/" + k + ": " + l[0] + " existe no catálogo")));
  (p.teste || []).forEach((t) => confere(exPorId(t[0]), p.id + " teste: " + t[0] + " existe"));
  p.semana.forEach((c) => confere(p.treinos[c] || X.DIAS_LIVRES_21[c] || p.corrida, p.id + ": o dia " + c + " existe"));
  confere(p.semana.length === 7, p.id + ": a semana tem 7 dias");
  confere(p.semana.filter((c) => X.DIAS_LIVRES_21[c]).length >= 1, p.id + ": tem pelo menos 1 descanso por semana");
});
confere(X.PROGRAMAS_21.length >= 6, "seis programas ou mais");
confere(new Set(X.PROGRAMAS_21.map((p) => p.id)).size === X.PROGRAMAS_21.length, "ids sem repetir");

// 2. Os 21 dias de cada programa
X.PROGRAMAS_21.forEach((p) => ["rua", "esteira"].forEach((onde) => {
  for (let n = 1; n <= 21; n++) {
    const d = X.diaDoDesafio21(p, n, exPorId, onde);
    confere(d && d.n === n, p.id + " dia " + n + ": monta");
    if (!d) continue;
    if (d.tipo === "treino") {
      confere(d.itens.length > 0, p.id + " dia " + n + ": treino com itens");
      d.itens.forEach((it) => {
        confere(exPorId(it.exercicioId), p.id + " dia " + n + ": " + it.exercicioId + " existe");
        confere(it.series >= 1, p.id + " dia " + n + ": séries ≥ 1");
        const ex = exPorId(it.exercicioId);
        if (ex && ex.tempo && !ex.cardio && !it.teste) confere(it.seg >= 15, p.id + " dia " + n + ": isometria com segundos");
      });
    } else confere(d.itens.length === 0 && d.diz, p.id + " dia " + n + ": descanso com a explicação");
    if ((n === 1 || n === 21) && p.teste.length) confere(d.tipo === "treino" && d.itens.filter((x) => x.teste).length === p.teste.length, p.id + " dia " + n + ": tem o teste");
    if (onde === "esteira" && p.corrida && d.tipo === "treino") confere(d.itens.every((it) => /^esteira-/.test(it.exercicioId)), "corrida na esteira usa a esteira");
  }
}));
confere(X.diaDoDesafio21(X.programa21("casa"), 0, exPorId) === null && X.diaDoDesafio21(X.programa21("casa"), 22, exPorId) === null, "fora de 1 a 21 não há dia");

// 3. A progressão
const casa = X.programa21("casa");
const flex = (n) => X.diaDoDesafio21(casa, n, exPorId).itens.find((it) => it.exercicioId === "flexao" && !it.teste);
confere(flex(2).reps <= flex(9).reps && flex(9).reps <= flex(16).reps && flex(16).reps > flex(2).reps, "as repetições sobem de fase em fase");
confere(flex(9).series === flex(2).series + 1, "uma série a mais na semana 2");
const pr = (n) => X.diaDoDesafio21(casa, n, exPorId).itens.find((it) => it.exercicioId === "prancha" && !it.teste);
confere(pr(15).seg > pr(1).seg, "a prancha ganha segundos");
const acad = X.programa21("academia");
const sup = (n) => X.diaDoDesafio21(acad, n, exPorId).itens.find((it) => it.exercicioId === "supino-maquina");
confere(sup(15).reps === sup(1).reps && sup(15).series === sup(1).series + 1, "na academia sobem as séries, as repetições ficam (a carga sobe sozinha)");
const corr = X.programa21("corrida");
const run = (n) => X.diaDoDesafio21(corr, n, exPorId).itens.find((it) => it.exercicioId === "corrida-rua");
confere(run(3).reps < run(17).reps, "a corrida fica mais longa");
confere(run(3).conjunto && run(3).conjunto === X.diaDoDesafio21(corr, 3, exPorId).itens[2].conjunto, "corrida e caminhada alternam (bi-set)");

// 4. O andamento
const D = 864e5, t0 = new Date(2026, 11, 1, 9, 0).getTime();
let e = X.lerDesafio21({ prog: "casa", inicio: t0, feitos: {} });
let s = X.estadoDesafio21(e, t0 + 3600e3);
confere(s.proximo === 1 && s.liberado && s.feitos === 0, "começa no dia 1, aberto");
e = X.marcarDia21(e, 1, t0 + 3600e3, t0);
s = X.estadoDesafio21(e, t0 + 5 * 3600e3);
confere(s.proximo === 2 && !s.liberado && s.fezHoje, "feito hoje: o dia 2 só abre amanhã");
s = X.estadoDesafio21(e, t0 + D);
confere(s.liberado && s.sequencia === 1, "no dia seguinte abre");
s = X.estadoDesafio21(e, t0 + 5 * D);
confere(s.proximo === 2 && s.liberado && s.diasCorridos === 6, "faltou 4 dias: continua no dia 2, sem castigo");
confere(X.marcarDia21(e, 2, t0 + D, t0 + 999) === null || X.marcarDia21(e, 2, t0 + D, t0 + 999).feitos[2] === undefined, "treino de outra rodada não marca");
const e1 = X.marcarDia21(e, 1, t0 + 2 * D, t0);
confere(e1.feitos[1] === e.feitos[1], "marcar de novo não muda a data");
let e21 = e;
for (let n = 2; n <= 21; n++) e21 = X.marcarDia21(e21, n, t0 + n * D);
s = X.estadoDesafio21(e21, t0 + 22 * D);
confere(s.terminou && s.feitos === 21 && s.proximo === null && e21.fim > 0, "os 21 feitos: terminou");
confere(X.lerDesafio21({ prog: "nao-existe", inicio: 1 }) === null && X.lerDesafio21(null) === null, "estado torto não vale");
confere(Object.keys(X.lerDesafio21({ prog: "casa", inicio: 5, feitos: { 0: 1, 22: 1, 3: 9, x: 2 } }).feitos).join() === "3", "dia fora de 1 a 21 é descartado");

// o teste do dia 1 contra o 21
const reg = (dia, r, flexoes, prancha) => ({ data: "x", duracaoMin: 25, d21: { p: "casa", r: r, d: dia }, itens: [
  { exercicioId: "flexao", teste: true, series: [{ peso: "", reps: String(flexoes) }] },
  { exercicioId: "prancha", teste: true, series: [{ segundos: String(prancha) }] },
  { exercicioId: "flexao", series: [{ peso: "", reps: "30" }] }] });
const hist = [reg(21, t0, 18, 95), reg(1, t0, 10, 40), reg(1, 123, 99, 999)];
const res = X.resultadoTeste21(hist, e21);
const fx = res.find((r) => r.exercicioId === "flexao"), pk = res.find((r) => r.exercicioId === "prancha");
confere(fx.antes === 10 && fx.depois === 18 && fx.dif === 8, "flexões: 10 → 18 (só o item do teste, só desta rodada)");
confere(pk.antes === 40 && pk.depois === 95, "prancha: 40 → 95 s");
const ag = res.find((r) => r.exercicioId === "agachamento-parede");
confere(ag.antes === null && ag.dif === null, "teste que não foi feito fica vazio, não zero");
confere(X.fmtTeste21(95, "seg") === "1:35 min" && X.fmtTeste21(18, "reps") === "18 rep." && X.fmtTeste21(null) === "—", "o texto do teste");
const rs = X.resumoDesafio21(hist, e21);
confere(rs.treinos === 2 && rs.min === 50, "o resumo conta só a rodada");

// 5. Sem marca, sem "personal", sem promessa
const texto = dados + contas + pedaco("// ---------------- DESAFIO DE 21 DIAS: A TELA", "// ---------------- FIM DO DESAFIO DE 21 DIAS: A TELA");
const semCom = texto.replace(/\/\/[^\n]*/g, "");
["personal", "prescri", "avaliação física", "grátis", "gratuito", "garantid", "perca ", "emagreça", "21 Day Fix", "Beachbody", "Kayla", "BBG", "Sweat", "Nike", "Freeletics", "Chloe", "dieta"].forEach((w) => confere(semCom.toLowerCase().indexOf(w.toLowerCase()) < 0, "não diz \"" + w + "\""));
confere(/AvisoSaude/.test(texto), "a tela leva o aviso de saúde");

console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
