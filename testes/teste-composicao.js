// A composição de um item do Body Balance (2026-11-30a): os gramas de cada
// macro, a parte das calorias e a conferência 4/4/9. Errar aqui é mostrar
// "conferido" num número torto, ou acusar de errado o que está certo.
const html = require("./app").lerApp();
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f);
}
function numB(v) { const n = Number(String(v == null ? "" : v).replace(",", ".")); return isFinite(n) ? n : 0; }
const CORES_BALANCE = { p: "#1", c: "#2", g: "#3", alc: "#4" };
const ALIMENTOS_BR = [
  { id: "carne", gr: 100, k: 212, p: 26.7, c: 0, g: 10.9, f: null },
  { id: "aveia", gr: 30, k: 117, p: 4.3, c: 20, g: 2.6, f: 2.8 },
  { id: "whey", gr: 30, k: 120, p: 24, c: 3, g: 1.5 },
];
eval(pedaco("function pesoDoItem(it) {", "// Um item anotado: a porção do alimento") +
  pedaco("function alturaEmCm(v) {", "function tmbMifflin(p) {") +
  "\nglobalThis.C = { pesoDoItem, fibraDoItem, composicaoNutrientes, alturaEmCm };");

let ok = 0, mal = 0;
function teste(nome, esperado, obtido) {
  if (JSON.stringify(obtido) === JSON.stringify(esperado)) { ok++; console.log("  ok   " + nome.padEnd(62) + JSON.stringify(obtido)); }
  else { mal++; console.log("  X    " + nome.padEnd(62) + JSON.stringify(obtido) + ", esperava " + JSON.stringify(esperado)); }
}
console.log("--- o peso do item ---");
teste("gramas pesados", 110, C.pesoDoItem({ a: "carne", q: 1.1, gm: 110 }));
teste("porções vezes a porção", 60, C.pesoDoItem({ a: "aveia", q: 2 }));
teste("shake: soma dos ingredientes vezes as vezes", 120, C.pesoDoItem({ rc: [{ a: "whey", g: 30 }, { a: "aveia", g: 30 }], vz: 2 }));
teste("anotado à mão: sem peso", 0, C.pesoDoItem({ k: 300 }));
teste("fibra da aveia em 2 porções", 5.6, C.fibraDoItem({ a: "aveia", q: 2 }));
teste("sem fibra na tabela: nada", null, C.fibraDoItem({ a: "carne", q: 1 }));

console.log("--- a composição ---");
const cp = C.composicaoNutrientes({ k: 233, p: 29.4, c: 0, g: 12 }, 110, null);
teste("três partes", ["p", "c", "g"], cp.partes.map((x) => x.id));
teste("proteína em gramas", 29.4, cp.partes[0].g);
teste("as partes somam 100%", 100, cp.partes.reduce((t, x) => t + x.pct, 0));
teste("confere com as calorias", true, cp.confere);
teste("o resto é água e o que sobra", 68.6, cp.resto);
const torto = C.composicaoNutrientes({ k: 900, p: 10, c: 10, g: 5 }, 100, null);
teste("calorias que não fecham: avisa", false, torto.confere);
teste("e o aviso fala da conta", true, /4\/4\/9/.test(torto.avisos[0]));
const pesado = C.composicaoNutrientes({ k: 600, p: 60, c: 60, g: 13 }, 50, null);
teste("macros mais pesados que o item: avisa", true, pesado.avisos.some((a) => /mais que o peso/.test(a)));
teste("só as calorias: avisa", true, C.composicaoNutrientes({ k: 300, p: 0, c: 0, g: 0 }, 0, null).avisos.some((a) => /só as calorias/.test(a)));
teste("com álcool, a quarta parte", "alc", C.composicaoNutrientes({ k: 150, p: 1, c: 13, g: 0, alc: 14 }, 350, null).partes[3].id);
teste("pequena diferença da tabela não é erro", true, C.composicaoNutrientes({ k: 120, p: 24, c: 3, g: 1.5 }, 30, null).confere);

console.log("--- a altura ---");
teste("1,93 em metros vira 193", 193, C.alturaEmCm("1.93"));
teste("com vírgula", 175, C.alturaEmCm("1,75"));
teste("já em cm fica", 180, C.alturaEmCm(180));
teste("vazio é zero", 0, C.alturaEmCm(""));

console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
