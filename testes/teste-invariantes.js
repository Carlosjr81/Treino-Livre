// AS INVARIANTES DO BALANCE: o que NUNCA pode acontecer com o gasto do dia.
//
// Pedido do dono (2026-12-06): "avalie todos os erros possíveis e haja
// preventivamente". Três relatos seguidos foram do mesmo feitio — um número do
// gasto errado, calado, descoberto só por um print. Nenhum deles era pego pelos
// testes de exemplo, que conferem UM caso de cada vez.
//
// Esta suíte não confere exemplos: confere PROPRIEDADES, sobre centenas de
// combinações de peso, objetivo, relógio, médias e treinos. O que ela cobra:
//
//   1. Acrescentar um treino NUNCA pode baixar o gasto do dia.
//   2. O relógio medir MAIS nunca pode baixar o gasto.
//   3. Nada conta duas vezes: o treino entra inteiro, e só uma vez.
//   4. Nenhuma modalidade de exercício soma zero.
//   5. Nenhum perfil de aeróbico cai em "gente parada" (MET 1).
//   6. A projeção do dia típico nunca colapsa a zero com dias medidos.
//   7. A meta fecha: proteína×4 + carbo×4 + gordura×9 = as calorias.
//   8. Gasto maior nunca dá meta menor.
//   9. As partes do painel somam o total que o cartão mostra.
//
// Cada uma dessas linhas é um defeito que já aconteceu, ou o irmão dele.
const html = require("./app").lerApp();
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f);
}
const numB = (v) => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
const temValor = (v) => v !== undefined && v !== null && String(v).trim() !== "";
const diaLocal = (ms) => { const d = new Date(ms); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const semAcento = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const b64UrlParaPadrao = (s) => String(s).replace(/-/g, "+").replace(/_/g, "/");
// os pedaços são juntados com quebra de linha: vários terminam em comentário
// "//", e colados comentariam a primeira linha do seguinte (já aconteceu).
eval([
  pedaco("const ehAquecimento = ", "const exCardio = "),
  pedaco("const numDe = ", "function copiaCardio("),
  pedaco("function interpola(", "\nfunction destaquesCardio"),
  pedaco("// ---------------- JARVIS BODY BALANCE: OS DADOS", "</script>"),
  pedaco("// ---------------- JARVIS BODY BALANCE: AS CONTAS", "// ---------------- FIM DO BODY BALANCE"),
  pedaco("const EXERCICIOS = [", "\nconst FRASES_MAROMBA"),
  pedaco("function intervaloDoRegistro(", "\n// A distância (km)"),
].join("\n") + "\nglobalThis.A = { EXERCICIOS, PERFIS_CARDIO, medirCardio, kcalTreinosDoDia, gastoDoDia, metaDoDia, contasDoBalance, ativasDoDia, TETO_TREINO_NO_DIA };");
const A = globalThis.A;
const porId = {}; A.EXERCICIOS.forEach((e) => { porId[e.id] = e; });
const exPorId = (id) => porId[id] || null;

let ok = 0, mal = 0;
function teste(nome, esperado, obtido) {
  const a = JSON.stringify(esperado), b = JSON.stringify(obtido);
  if (a === b) { ok++; console.log("  ok   " + nome.padEnd(66) + String(b).slice(0, 60)); }
  else { mal++; console.log("  X    " + nome.padEnd(66) + "esperava " + a + ", veio " + b); }
}
// conta quantos casos de uma grade violam a propriedade, e mostra o primeiro
function invariante(nome, casos, vale) {
  let ruins = 0, primeiro = null;
  casos.forEach((c) => { if (!vale(c)) { ruins++; if (!primeiro) primeiro = c; } });
  if (!ruins) { ok++; console.log("  ok   " + nome.padEnd(66) + casos.length + " casos"); }
  else { mal++; console.log("  X    " + nome.padEnd(66) + ruins + " de " + casos.length + " falharam, ex.: " + JSON.stringify(primeiro).slice(0, 150)); }
}

console.log("\n1. O GASTO DO DIA");
// a grade: quem não tem relógio, quem acabou de conectar, quem treina pouco e
// quem treina 2 h por dia; pesos de 50 a 130 kg.
const grade = [];
[1200, 1600, 1885, 2300].forEach((tmb) =>
  [0, 150, 226, 600, 1200].forEach((ativas) =>
    [0, 300, 760, 1400].forEach((media) =>
      [0, 120, 410, 900].forEach((treino) =>
        [true, false].forEach((hoje) =>
          grade.push({ tmb: tmb, ativas: ativas, mediaAtivas: media, mediaSemTreino: Math.round(media * 0.4),
            treino: { kcal: treino, min: Math.round(treino / 7) }, hoje: hoje, rotina: "sentado", kg: 80, comeu: 1800, passos: 6000 }))))));

invariante("o gasto nunca é menor que o repouso", grade, (c) => A.gastoDoDia(c).total >= c.tmb);
invariante("a atividade nunca é negativa", grade, (c) => A.gastoDoDia(c).atividade >= 0);
// 1. acrescentar um treino NUNCA baixa o gasto (o relato de 06k)
invariante("acrescentar um treino nunca baixa o gasto", grade, (c) => {
  const sem = A.gastoDoDia(Object.assign({}, c, { treino: { kcal: 0, min: 0 } }));
  return A.gastoDoDia(c).totalMeta >= sem.totalMeta - 1;
});
// e um treino MAIOR nunca vale menos que um treino menor
invariante("treino maior nunca vale menos que treino menor", grade, (c) => {
  const a = A.gastoDoDia(c), b = A.gastoDoDia(Object.assign({}, c, { treino: { kcal: c.treino.kcal + 200, min: c.treino.min + 30 } }));
  return b.totalMeta >= a.totalMeta;
});
// 2. o relógio medir mais nunca baixa o gasto. Só no dia em andamento: num dia
// FECHADO, medir pouco quer dizer que foi um dia parado mesmo, e aí o medido
// vence a média com razão.
invariante("o relógio medir mais nunca baixa o gasto (hoje)", grade.filter((c) => c.hoje), (c) => {
  const a = A.gastoDoDia(c), b = A.gastoDoDia(Object.assign({}, c, { ativas: c.ativas + 300 }));
  return b.totalMeta >= a.totalMeta;
});
// 3. nada conta duas vezes: o treino não pode ser somado por cima do que o
// relógio já mediu dele
invariante("o treino não conta duas vezes", grade, (c) => {
  const g = A.gastoDoDia(c);
  // o teto inclui o piso da rotina e dos passos, que vale quando o relógio
  // mediu menos do que quem está acordado gasta
  const estimada = Math.round(c.tmb * 0.2) + c.treino.kcal + Math.round(c.passos * 0.04 * (c.kg / 75));
  const teto = Math.max(c.ativas, c.mediaSemTreino + c.treino.kcal, c.mediaAtivas, estimada);
  return g.atividade <= teto + 1;
});
// 6. a projeção do dia típico não colapsa: com média medida, a base nunca é
// menor que uma fração dela (o relato de 06n: ela ia a zero e sobrava o medido)
invariante("a projeção do dia típico nunca colapsa", grade.filter((c) => c.mediaAtivas > 0 && c.hoje), (c) => {
  const g = A.gastoDoDia(c);
  return g.atividade >= Math.min(c.mediaSemTreino, c.mediaAtivas * 0.35);
});

console.log("\n2. A META DO DIA");
const perfis = [];
["perder", "ganhar", "recomposicao", "manter"].forEach((obj) =>
  [0.25, 0.5, 0.6, 1].forEach((ritmo) =>
    ["h", "m"].forEach((sexo) =>
      [50, 70, 90, 107, 130].forEach((kg) =>
        perfis.push({ objetivo: obj, ritmo: ritmo, sexo: sexo, kg: kg, idade: 35, cm: 175 })))));
const gastos = [1400, 2000, 2704, 3300, 4200];
const pares = [];
perfis.forEach((p) => gastos.forEach((g) => pares.push({ p: p, g: g })));

invariante("a meta nunca é negativa nem zero", pares, (x) => A.metaDoDia(x.p, x.g, x.p.kg, 0).k > 0);
// 7. a conta fecha: 4/4/9
invariante("a meta fecha: proteína×4 + carbo×4 + gordura×9 = kcal", pares, (x) => {
  const m = A.metaDoDia(x.p, x.g, x.p.kg, 0);
  return Math.abs(m.p * 4 + m.c * 4 + m.g * 9 - m.k) <= 5;
});
invariante("nenhum macro é negativo", pares, (x) => {
  const m = A.metaDoDia(x.p, x.g, x.p.kg, 0);
  return m.p >= 0 && m.c >= 0 && m.g >= 0;
});
// 8. gasto maior nunca dá meta menor (vale nos quatro objetivos)
invariante("gasto maior nunca dá meta menor", pares, (x) => {
  const a = A.metaDoDia(x.p, x.g, x.p.kg, 0), b = A.metaDoDia(x.p, x.g + 300, x.p.kg, 0);
  return b.k >= a.k;
});
// a gordura nunca abaixo do piso hormonal (0,6 g/kg), que é o risco real
invariante("a gordura nunca fica abaixo de 0,6 g/kg", pares, (x) => {
  const m = A.metaDoDia(x.p, x.g, x.p.kg, 0);
  return m.g >= x.p.kg * 0.6 - 1;
});

console.log("\n3. CADA JEITO DE TREINAR SOMA ALGUMA COISA");
// 4 e 5. a varredura das modalidades: nenhuma pode somar zero, e nenhuma pode
// cair em MET 1 (gente parada) por falta do número do painel
const mods = Object.keys(A.PERFIS_CARDIO);
const semPainel = mods.map((m) => ({ mod: m, s: { segundos: "1800", mod: m } }));
invariante("nenhum perfil de aeróbico vale MET 1 sem o painel", semPainel, (c) => A.medirCardio(c.s, 100).met > 1.5);
invariante("nenhum perfil de aeróbico soma zero sem o painel", semPainel, (c) => {
  const m = A.medirCardio(c.s, 100);
  return m.kcal - (m.min * 100 * 3.5) / 200 > 10;
});
// com o painel preenchido, a equação publicada continua mandando
const comPainel = mods.map((m) => {
  const s = { segundos: "1800", mod: m };
  (A.PERFIS_CARDIO[m].campos || []).forEach((c) => { s[c[0]] = c[2]; });
  return { mod: m, s: s };
});
invariante("com o painel, nenhuma modalidade soma zero", comPainel, (c) => {
  const m = A.medirCardio(c.s, 100);
  return m.kcal - (m.min * 100 * 3.5) / 200 > 10;
});
invariante("com o painel, o número vem da equação (não da média)", comPainel.filter((c) => c.mod !== "eliptico" && c.mod !== "trilha"),
  (c) => !A.medirCardio(c.s, 100).estimado);
// os formatos que as telas gravam de verdade
const umDia = diaLocal(Date.now());
const regs = [
  ["musculação", { duracaoMin: 60, itens: [{ exercicioId: "supino-reto", series: [{ peso: "80", reps: "10" }] }] }],
  ["isometria", { duracaoMin: 10, itens: [{ exercicioId: "prancha", series: [{ segundos: "60" }] }] }],
  ["aula guiada (sem mod)", { duracaoMin: 25, itens: [{ exercicioId: "burpee", series: [{ segundos: "40" }] }] }],
  ["funcional por reps", { duracaoMin: 20, itens: [{ exercicioId: "burpee", series: [{ peso: "", reps: "15" }] }] }],
  ["mini band", { duracaoMin: 25, itens: [{ exercicioId: "band-agachamento", series: [{ peso: "", reps: "15" }] }] }],
  ["registro do relógio", { duracaoMin: 50, relogio: { kcal: 230 }, itens: [{ exercicioId: "caminhada-rua", series: [{ segundos: "3000", mod: "rua-caminhada", km: "4" }] }] }],
  ["importado sem duração", { duracaoMin: 0, itens: [{ exercicioId: "supino-reto", series: [{ peso: "80", reps: "10" }, { peso: "80", reps: "10" }] }] }],
].concat(mods.map((m) => ["aeróbico " + m + " sem painel", { duracaoMin: 30, itens: [{ exercicioId: "esteira-caminhada", series: [{ segundos: "1800", mod: m }] }] }]));
invariante("nenhum jeito de treinar soma zero no gasto do dia", regs, (r) =>
  A.kcalTreinosDoDia([Object.assign({ id: "x", data: new Date().toISOString() }, r[1])], umDia, 100, exPorId).kcal > 0);
// a mesma coleta duas vezes (esteira conectada + relógio, treino repetido)
// nunca soma: duplicar qualquer registro não muda o gasto (2026-12-06v)
invariante("duplicar um registro nunca soma o gasto de novo", regs, (r) => {
  const um = Object.assign({ id: "x", data: new Date().toISOString() }, r[1]);
  const k1 = A.kcalTreinosDoDia([um], umDia, 100, exPorId).kcal;
  return A.kcalTreinosDoDia([um, Object.assign({}, um, { id: "y" })], umDia, 100, exPorId).kcal === k1;
});
// a série medida pela máquina nunca soma com o relógio na mesma janela
invariante("esteira conectada + relógio na mesma hora nunca passam da esteira sozinha", [50, 100, 300, 900], (kr) => {
  const fim = Date.now(), serie = { mod: "caminhada", segundos: "1800", vel: "6", ap: "1", t: fim };
  const m = { id: "m", data: new Date(fim).toISOString(), duracaoMin: 30, itens: [{ exercicioId: "esteira-caminhada", series: [serie] }] };
  const r = { id: "hc", relogio: { kcal: kr }, data: new Date(fim - 1800000).toISOString(), duracaoMin: 30, itens: [{ exercicioId: "esteira-caminhada", series: [{ mod: "caminhada", segundos: "1800" }] }] };
  return A.kcalTreinosDoDia([m, r], umDia, 100, exPorId).kcal === A.kcalTreinosDoDia([m], umDia, 100, exPorId).kcal;
});
// aquecimento fica de fora, sempre
teste("o aquecimento não entra no gasto", true, A.kcalTreinosDoDia([{ id: "a", data: new Date().toISOString(), duracaoMin: 0,
  itens: [{ exercicioId: "esteira-caminhada", series: [{ segundos: "600", mod: "caminhada", vel: "6", aquec: true }] }] }], umDia, 100, exPorId).kcal === 0);

console.log("\n4. O DIA INTEIRO (contasDoBalance)");
// a grade de dias: quem acabou de conectar o relógio (1 dia), quem tem 14, e
// quem treina longo todo dia (o caso que colapsava)
const cenarios = [];
[0, 1, 3, 14].forEach((n) =>
  [0, 226, 600, 900].forEach((kcalDia) =>
    [0, 60, 90].forEach((durTreino) => {
      const dias = [{ d: umDia, kcal: kcalDia, passos: 6000 }], hist = [];
      for (let i = 1; i <= n; i++) {
        dias.push({ d: diaLocal(Date.now() - i * 864e5), kcal: kcalDia, passos: 8000 });
        if (durTreino) hist.push({ id: "t" + i, nome: "T", data: new Date(Date.now() - i * 864e5).toISOString(), duracaoMin: durTreino,
          itens: [{ exercicioId: "supino-reto", series: [{ peso: "80", reps: "10" }] }] });
      }
      cenarios.push({ n: n, kcalDia: kcalDia, durTreino: durTreino, dias: dias, hist: hist });
    })));
const contar = (c, extra) => A.contasDoBalance({
  nutricao: { perfil: { objetivo: "perder", ritmo: 0.6, sexo: "h", idade: 44, cm: 193, kg: 107, rotina: "sentado", inicio: 1 }, dias: {} },
  historico: (c.hist || []).concat(extra || []), exPorId: exPorId,
  saude: { em: Date.now(), dias: c.dias, peso: [], atividades: [] },
  pesoCorporal: 107, medidas: [], corredor: {}, preparo: false, sessao: null });
const hojeDe = (cb) => cb.dias[cb.dias.length - 1];

// 9. as partes do painel somam o total que o cartão mostra
invariante("as partes do gasto somam o total do cartão", cenarios, (c) => {
  const x = hojeDe(contar(c));
  if (!x.gasto) return true;
  const soma = x.gasto.tmb + x.gasto.atividade + x.gasto.tefMeta + (x.ajusteCorpo || 0);
  return Math.abs(Math.round(soma) - Math.round(x.gastoUsado || x.gasto.totalMeta)) <= 2;
});
// 1 (de novo, no dia inteiro): um treino a mais no histórico nunca baixa o gasto
const treinoDeHoje = [{ id: "hoje", nome: "Caminhada", data: new Date().toISOString(), duracaoMin: 58,
  itens: [{ exercicioId: "caminhada-rua", series: [{ segundos: "3480", mod: "rua-caminhada", km: "4.43" }] }] }];
invariante("um treino de hoje nunca baixa o gasto do dia", cenarios, (c) => {
  const sem = hojeDe(contar(c)), com = hojeDe(contar(c, treinoDeHoje));
  if (!sem.gasto || !com.gasto) return true;
  return (com.gastoUsado || com.gasto.totalMeta) >= (sem.gastoUsado || sem.gasto.totalMeta) - 2;
});
// 6 (no dia inteiro): com dias medidos, o movimento nunca despenca abaixo do
// que o próprio relógio mediu nos outros dias
invariante("com 3 dias ou mais medidos, o movimento não colapsa", cenarios.filter((c) => c.n >= 3 && c.kcalDia > 0), (c) => {
  const x = hojeDe(contar(c));
  return x.gasto && x.gasto.atividade >= c.kcalDia * 0.35;
});
// a meta do dia nunca sai do piso para baixo
invariante("a meta do dia nunca fica abaixo do piso seguro", cenarios, (c) => {
  const x = hojeDe(contar(c));
  return !x.meta || x.meta.k >= 1500 - 1;
});

console.log("\n5. O RELÓGIO");
const hj = diaLocal(Date.now());
const atv = { ini: new Date(hj + "T10:00:00").getTime(), fim: new Date(hj + "T10:58:00").getTime(), tipo: "caminhada", nome: "Caminhada", x: { kcal: 410, m: 4430 } };
const saudes = [];
[0, 100, 226, 500, 900].forEach((agregado) =>
  [[], [atv]].forEach((ats) => saudes.push({ dias: [{ d: hj, kcal: agregado }], atividades: ats, agregado: agregado, temAtv: ats.length > 0 })));
invariante("o dia nunca vale menos que o agregado do relógio", saudes, (s) => A.ativasDoDia(s, hj) >= s.agregado);
invariante("o dia nunca vale menos que a atividade que o relógio mediu", saudes.filter((s) => s.temAtv), (s) => A.ativasDoDia(s, hj) >= 410);
invariante("sem atividade, o dia é exatamente o agregado", saudes.filter((s) => !s.temAtv), (s) => A.ativasDoDia(s, hj) === s.agregado);

console.log("\n6. SEM INFLAR (auditoria 2026-12-06r)");
// num dia que acabou, medido pelo relógio, o gasto é o medido: a conta da
// rotina e dos passos nunca entra por cima (só com o relógio na mesa)
const dInteiros = [];
[300, 600, 900, 1400].forEach((ativas) => [0, 150, 410].forEach((tk) => [0, 6000, 15000].forEach((passos) =>
  ["sentado", "pe", "ativo"].forEach((rotina) => dInteiros.push({ ativas, tk, passos, rotina })))));
invariante("dia inteiro medido: o gasto nunca passa do medido", dInteiros.filter((c) => c.tk <= c.ativas), (c) => {
  const g = A.gastoDoDia({ tmb: 1900, comeu: 2000, kg: 90, rotina: c.rotina, ativas: c.ativas, passos: c.passos, treino: { kcal: c.tk, min: 40, passos: 4000 } });
  return g.atividade === c.ativas || (g.conta && g.conta.usouPiso && c.ativas < 0.5 * g.conta.piso);
});
// os passos de dentro do treino nunca somam duas vezes na conta estimada
invariante("os passos da caminhada não somam por cima dela", [1000, 3000, 8000, 14000], (p) => {
  const com = A.gastoDoDia({ tmb: 1900, comeu: 0, kg: 90, rotina: "sentado", passos: p + 6000, treino: { kcal: 400, min: 55, passos: 6000 } });
  const sem = A.gastoDoDia({ tmb: 1900, comeu: 0, kg: 90, rotina: "sentado", passos: p, treino: { kcal: 0, min: 0, passos: 0 } });
  return com.atividade - sem.atividade === 400;
});
console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
