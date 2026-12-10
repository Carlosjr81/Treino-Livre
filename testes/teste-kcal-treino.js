// O gasto estimado da ficha, ANTES de começar (pedido do dono, 2026-12-10c).
// O que importa aqui não é acertar a caloria na unidade — nenhuma conta de
// gasto acerta —, é o número ser da mesma régua do Balance (acima do repouso,
// aeróbico pelo ACSM, força pelo MET da densidade) e nunca prometer mais do
// que o gasto que vai aparecer no dia depois do treino.
const html = require("./app").lerApp();
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f).replace(/\r\n/g, "\n");
}
const ini = html.indexOf("const EXERCICIOS = [");
const EXERCICIOS = eval(html.slice(ini + "const EXERCICIOS = ".length, html.indexOf("\n];", ini) + 2));
// os pedaços terminam em comentário: colados sem \n, comentariam a linha seguinte
eval([
  pedaco("const ehAquecimento", "// ---------- ESTATÍSTICAS DE UM TREINO"),
  pedaco("function ultimaExecucao", "// ---------- RECUPERAÇÃO POR GRUPO MUSCULAR"),
  // (o segundo pedaço vai de ultimaExecucao até a recuperação muscular, e leva
  // junto o medirCardio, o metMusculacao e o bloco do tempo estimado)
  "globalThis.K = { estimarKcalFicha, textoKcalFicha, estimarTempoFicha, metMusculacao };",
].join("\n"));

let ok = 0, mal = 0;
function teste(nome, esperado, obtido) {
  if (JSON.stringify(obtido) === JSON.stringify(esperado)) { ok++; console.log("  ok   " + nome.padEnd(60) + JSON.stringify(obtido)); }
  else { mal++; console.log("  X    " + nome.padEnd(60) + JSON.stringify(obtido) + ", esperava " + JSON.stringify(esperado)); }
}
const porId = (id) => EXERCICIOS.find((e) => e.id === id) || null;
const item = (id, series, reps, extra) => Object.assign({ exercicioId: id, series, reps }, extra || {});
const ficha = (nome, itens) => ({ id: "f", nome, itens });

console.log("--- a conta ---");
const musc = ficha("Treino A", [
  item("supino-reto", 4, "8-12"), item("supino-halteres", 3, "10"), item("crucifixo", 3, "12"),
  item("elevacao-lateral", 3, "12"), item("triceps-corda", 3, "12"), item("triceps-frances", 3, "12"),
].filter((it) => porId(it.exercicioId)));
const k60 = K.estimarKcalFicha(musc, porId, 90, 60);
console.log("  (6 exercícios, 60 min, 90 kg: " + k60.kcal + " kcal)");
teste("uma hora de musculação a 90 kg fica entre 150 e 450 kcal", true, k60.kcal >= 150 && k60.kcal <= 450);
teste("o aquecimento não entra na densidade, mas o tempo sim", true, k60.forca === 60 && k60.cardio === 0);
teste("mais tempo, mais gasto", true, K.estimarKcalFicha(musc, porId, 90, 90).kcal > k60.kcal);
teste("mais pesado, mais gasto", true, K.estimarKcalFicha(musc, porId, 120, 60).kcal > k60.kcal);

console.log("--- a régua é a do Balance ---");
// acima do repouso: o MET da musculação vai de 3,5 (-1 = 2,5) a 6 (-1 = 5)
const teto = (met, kg, min) => ((met - 1) * 3.5 * kg / 200) * min;
teste("nunca passa do teto de 6 MET acima do repouso", true, k60.kcal <= teto(6, 90, 60) + 1);
teste("nunca fica abaixo do piso de 3,5 MET", true, k60.kcal >= teto(3.5, 90, 60) - 1);
// as mesmas séries em menos tempo são um treino mais denso: gasta mais por minuto
const denso = K.estimarKcalFicha(musc, porId, 90, 40), folgado = K.estimarKcalFicha(musc, porId, 90, 100);
teste("treino denso gasta mais por minuto que o folgado", true, (denso.kcal / 40) > (folgado.kcal / 100));

console.log("--- o aeróbico ---");
const corrida = ficha("Corrida", [item("esteira-corrida", 1, "30")]);
const kc = K.estimarKcalFicha(corrida, porId, 90, 30);
console.log("  (30 min de corrida, 90 kg: " + kc.kcal + " kcal)");
teste("meia hora de corrida pesa mais que meia hora de musculação", true, kc.kcal > K.estimarKcalFicha(musc, porId, 90, 30).kcal);
teste("os minutos do aeróbico saem da força", [30, 0], [kc.cardio, kc.forca]);
teste("corrida de 30 min a 90 kg fica entre 250 e 600 kcal", true, kc.kcal >= 250 && kc.kcal <= 600);
const caminhada = K.estimarKcalFicha(ficha("C", [item("esteira-caminhada", 1, "30")]), porId, 90, 30);
teste("caminhar gasta menos que correr", true, caminhada.kcal < kc.kcal && caminhada.kcal > 50);
const misto = K.estimarKcalFicha(ficha("M", musc.itens.concat([item("esteira-corrida", 1, "20")])), porId, 90, 80);
teste("o misto separa os minutos de cada parte", [20, 60], [misto.cardio, misto.forca]);

console.log("--- sem peso, e os casos de borda ---");
const semPeso = K.estimarKcalFicha(musc, porId, null, 60);
teste("sem peso anotado, a conta usa 75 kg e avisa", [75, true], [semPeso.kg, semPeso.semPeso]);
teste("com peso, não avisa", [90, false], [k60.kg, k60.semPeso]);
teste("sem minutos não há estimativa", null, K.estimarKcalFicha(musc, porId, 90, 0));
teste("ficha vazia não tem estimativa", null, K.estimarKcalFicha(ficha("X", []), porId, 90, 60));
teste("exercício que não existe não derruba a conta", true, K.estimarKcalFicha(ficha("X", [item("nao-existe", 3, "10")]), porId, 90, 30).kcal > 0);

console.log("--- o texto ---");
teste("acima de 100 kcal, arredonda na dezena", "~980 kcal", K.textoKcalFicha({ kcal: 983 }));
teste("abaixo de 100, de 5 em 5", "~45 kcal", K.textoKcalFicha({ kcal: 44 }));
teste("sem gasto, sem texto", ["", ""], [K.textoKcalFicha(null), K.textoKcalFicha({ kcal: 0 })]);
teste("o texto nunca promete emagrecer", false, /emagrec|perde|queim/i.test(K.textoKcalFicha({ kcal: 500 })));

console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
