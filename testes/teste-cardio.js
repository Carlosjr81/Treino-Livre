// A esteira: a conta de distancia, ritmo e gasto, a meta da semana e o que
// a ficha sugere. Os numeros esperados foram feitos a mao pela equacao do ACSM.
const html = require("./app").lerApp();

function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f).replace(/\r\n/g, "\n");
}
const ini = html.indexOf("const EXERCICIOS = [");
const EXERCICIOS = eval(html.slice(ini + "const EXERCICIOS = ".length, html.indexOf("\n];", ini) + 2));
const exPorId = (id) => EXERCICIOS.find((e) => e.id === id);
const leitores = pedaco("const ehAquecimento", "// ---------- ESTATÍSTICAS DE UM TREINO");
const sugestao = pedaco("function ultimaExecucao", "// ---------- RECUPERAÇÃO POR GRUPO MUSCULAR");
const duracao = pedaco("function textoDuracao", "function narrarVoz");
eval(leitores + sugestao + duracao +
  "\nglobalThis.API = { lerPerfilEsteira, compactarPerfil, mediasDoPerfil, juntarSeriesCardio, itemComCardioJunto, boletimCardio, boletimSeg, boletimRegra, criarBoletim, falaRitmo, relatoCardio, medirCardio, resumoCardio, cardioDaSemana, fmtRitmo, textoCardio, falaCardio, ehCardio, montarSeries, sugerirCarga, copiaCardio, moldeCardio, destaquesCardio };");
const A = globalThis.API;

let ok = 0, mal = 0;
function teste(nome, esperado, obtido) {
  const a = JSON.stringify(esperado), b = JSON.stringify(obtido);
  if (a === b) { ok++; console.log("  ok   " + nome.padEnd(46) + b); }
  else { mal++; console.log("  X    " + nome.padEnd(46) + b + ", esperava " + a); }
}
const r1 = (n) => Math.round(n * 10) / 10;

console.log("--- o perfil da esteira (2026-12-23a) ---");
{
  const pf = "600:5:0,600:6:5,600:5:10";
  teste("perfil: lido em 3 trechos", 3, A.lerPerfilEsteira(pf).length);
  teste("perfil: lixo fica de fora", 1, A.lerPerfilEsteira("abc,60:5:0,10:99:0,::").length);
  teste("perfil: vizinhos iguais juntam", [[120, 5, 0]], A.compactarPerfil([[60, 5, 0], [60, 5, 0]]));
  const muitos = []; for (let i = 0; i < 200; i++) muitos.push([10, 4 + (i % 7) / 2, i % 3]);
  teste("perfil: nunca passa de 60 trechos", true, A.compactarPerfil(muitos).length <= 60);
  teste("perfil: compactar não perde tempo", 2000, Math.round(A.compactarPerfil(muitos).reduce((a, x) => a + x[0], 0)));
  teste("perfil: inclinação média pelo tempo", 5, r1(A.mediasDoPerfil(A.lerPerfilEsteira(pf)).incl));
  // o gasto trecho a trecho: igual à soma de três séries separadas
  const tres = [["600", "5", "0"], ["600", "6", "5"], ["600", "5", "10"]].map((x) => A.medirCardio({ segundos: x[0], mod: "caminhada", vel: x[1], incl: x[2] }, 80).kcal).reduce((a, b) => a + b, 0);
  const uma = A.medirCardio({ segundos: "1800", mod: "caminhada", vel: "5.3", incl: "5", pf }, 80).kcal;
  teste("perfil: o gasto é a soma dos trechos", Math.round(tres), Math.round(uma));
  teste("perfil: a faixa aparece no texto", true, /variou 5–6 km\/h, 0–10%/.test(A.textoCardio({ segundos: "1800", mod: "caminhada", vel: "5.3", incl: "5", pf })));
  teste("perfil: não vai para a série seguinte", undefined, A.moldeCardio({ segundos: "1800", mod: "caminhada", vel: "5", pf }).pf);
  const j = A.juntarSeriesCardio([{ segundos: "600", mod: "caminhada", vel: "5", incl: "0", feito: true, pf: "600:5:0" }, { segundos: "600", mod: "caminhada", vel: "6", incl: "8", feito: true }]);
  teste("perfil: juntar emenda os trechos", "600:5:0,600:6:8", j.pf);
}

console.log("--- a conta de uma serie ---");
// 6 km/h plano, caminhando, pela LCDA (Looney 2019): S = 1,667 m/s ->
// 1,44 + 1,94 x 1,246 + 0,24 x 7,716 = 5,71 W/kg / 1,2208 = 4,68 MET
// (o ACSM dava 3,9: a reta dele subestima a caminhada rapida)
const cam = A.medirCardio({ segundos: "1800", vel: "6", incl: "0" }, 75, false);
teste("caminhada 30 min a 6 km/h: distancia", 3, r1(cam.km));
teste("caminhada: MET", 4.7, r1(cam.met));
teste("caminhada: kcal com 75 kg", 184, Math.round(cam.kcal));
teste("caminhada: ritmo", "10:00 /km", A.fmtRitmo(cam.ritmo));
// 10 km/h com 1%: v = 166,7, VO2 = 33,3 + 1,5 + 3,5 = 38,3 -> 10,95 MET
const cor = A.medirCardio({ segundos: "1200", vel: "10", incl: "1" }, 80, true);
teste("corrida 20 min a 10 km/h, 1%: MET", 11, r1(cor.met));
teste("corrida: distancia", 3.3, r1(cor.km));
teste("corrida: ritmo", "6:00 /km", A.fmtRitmo(cor.ritmo));
// 5 km/h com 10%, LCDA: 1,44 + 2,235 + 0,893 + 0,34 x 1,389 x 10 x 0,927 =
// 8,95 W/kg -> 7,3 MET (o ACSM dava 7,7): a inclinacao
// faz da caminhada um treino vigoroso
const inc = A.medirCardio({ segundos: "1200", vel: "5", incl: "10" }, 75, false);
teste("caminhada inclinada 10%: MET", 7.3, r1(inc.met));
// acima de 7 km/h e corrida, mesmo no exercicio de caminhada
teste("8 km/h na caminhada conta como corrida", true, A.medirCardio({ segundos: "60", vel: "8" }, 75, false).corre);
teste("6,5 km/h na corrida conta como corrida", true, A.medirCardio({ segundos: "60", vel: "6.5" }, 75, true).corre);
teste("6,5 km/h na caminhada conta como caminhada", false, A.medirCardio({ segundos: "60", vel: "6.5" }, 75, false).corre);
teste("velocidade com virgula", 6.5, A.medirCardio({ segundos: "60", vel: "6,5" }).vel);
teste("sem peso usa 75 kg", Math.round(cam.kcal), Math.round(A.medirCardio({ segundos: "1800", vel: "6", incl: "0" }, null, false).kcal));
teste("ritmo de 9 km/h", "6:40 /km", A.fmtRitmo(60 / 9));
// A ESTEIRA SEM O PAINEL PREENCHIDO (2026-12-06): o ▶ de uma série de tempo e
// o Monster Run guiado gravam só os segundos. Era MET 1 (gente parada) e a
// sessão inteira somava ZERO no gasto do dia; hoje vale a média do Compendium,
// como já valia na rua, na bicicleta, no remo e na escada.
const semP = A.medirCardio({ segundos: "1800", mod: "caminhada" }, 100);
teste("esteira sem velocidade: a média da caminhada, marcada como estimada", [3.5, true], [semP.met, semP.estimado]);
teste("esteira sem velocidade não conta como gente parada", true, semP.kcal > 100);
teste("esteira em corrida sem velocidade: a média da corrida", 9.8, A.medirCardio({ segundos: "1800", mod: "corrida" }, 100).met);
teste("com velocidade, a equação do ACSM continua mandando", false, A.medirCardio({ segundos: "1800", mod: "caminhada", vel: "6" }, 100).estimado);
teste("texto da serie", "30 min a 6 km/h, 5% (3 km)", A.textoCardio({ segundos: "1800", vel: "6", incl: "5" }));

console.log("--- o que e serie de esteira ---");
teste("com velocidade e esteira", true, A.ehCardio({ segundos: "600", vel: "6" }));
teste("prancha nao e esteira", false, A.ehCardio({ segundos: "60" }));
teste("musculacao nao e esteira", false, A.ehCardio({ peso: "80", reps: "10" }));

console.log("--- intervalado e intensidade ---");
// 10 min a 5 km/h + 5 min a 10 km/h: o MET e a media pesada pelo tempo
const iv = A.resumoCardio([
  { segundos: "600", vel: "5", incl: "0", feito: true },
  { segundos: "300", vel: "10", incl: "0", feito: true },
  { segundos: "300", vel: "10", incl: "0", feito: true, aquec: true },
], 75, false);
teste("intervalado: aquecimento fica de fora", 15, Math.round(iv.min));
teste("intervalado: distancia", 1.7, r1(iv.km));
teste("intervalado: velocidade media", 6.7, r1(iv.vel));
// (3,9 x 10 + 10,95 x 5) / 15 = 6,25 MET: vigoroso pela OMS
teste("intervalado: intensidade", "vigorosa", iv.intensidade);
teste("3 km/h e leve", "leve", A.resumoCardio([{ segundos: "1200", vel: "3", incl: "0" }], 75).intensidade);
teste("caminhada inclinada e vigorosa", "vigorosa", A.resumoCardio([{ segundos: "1200", vel: "5", incl: "10" }], 75).intensidade);

console.log("--- a meta da semana (OMS: 150 min, vigoroso vale dobro) ---");
const agora = Date.now();
const hist = [
  { data: new Date(agora - 3600e3).toISOString(), itens: [
    { exercicioId: "esteira-caminhada", series: [{ segundos: "1800", vel: "6", incl: "0" }] },   // moderado 30
    { exercicioId: "esteira-corrida", series: [{ segundos: "1200", vel: "10", incl: "1" }] },    // vigoroso 20
    { exercicioId: "esteira-caminhada", series: [{ segundos: "1200", vel: "3", incl: "0" }] },   // leve: nao conta
    { exercicioId: "supino-reto", series: [{ peso: "80", reps: "10" }] },
  ] },
  { data: new Date(agora - 20 * 86400e3).toISOString(), itens: [
    { exercicioId: "esteira-corrida", series: [{ segundos: "3600", vel: "10", incl: "1" }] },    // fora da semana
  ] },
];
const sem = A.cardioDaSemana(hist, exPorId, agora - 7 * 86400e3, 75);
teste("moderado", 30, Math.round(sem.moderado));
teste("vigoroso", 20, Math.round(sem.vigoroso));
teste("equivalente (30 + 2x20)", 70, Math.round(sem.equivalente));

console.log("--- a ficha e a ultima vez ---");
const est = exPorId("esteira-caminhada");
teste("sem historico: padrao do exercicio", [{ segundos: "1800", mod: "caminhada", vel: "5.5", incl: "1", feito: false }], A.montarSeries(est, 1, null, null));
teste("minutos da ficha mandam no tempo", "1200", A.montarSeries(est, 1, 20, null)[0].segundos);
const histEst = [{ data: new Date().toISOString(), itens: [{ exercicioId: "esteira-caminhada", series: [{ segundos: "2400", vel: "6.2", incl: "3" }] }] }];
const sug = A.sugerirCarga(histEst, "esteira-caminhada", 12);
teste("sugestao repete velocidade e inclinacao", [true, "6.2", "3", false], [sug.cardio, sug.vel, sug.incl, sug.subiu]);
const mont = A.montarSeries(est, 1, null, sug)[0];
teste("sem minutos na ficha, repete o tempo", ["2400", "6.2", "3"], [mont.segundos, mont.vel, mont.incl]);
teste("dois blocos de intervalado", 2, A.montarSeries(est, 2, 5, sug).length);
teste("prancha continua igual", [{ segundos: "30", feito: false }], A.montarSeries(exPorId("prancha"), 1, 12, null));

console.log("--- os outros aparelhos ---");
const med = (s, perfil, kg) => A.medirCardio(s, kg || 75, perfil);
// bicicleta, ACSM do cicloergometro: 100 W, 75 kg -> (1,8 x 612 / 75 + 7) / 3,5 = 6,2 MET
teste("bike 100 W, 75 kg: MET", 6.2, r1(med({ segundos: "1800", mod: "bike", watts: "100" }).met));
teste("bike sem watts: media do Compendium", [6.8, true], [med({ segundos: "1800", mod: "bike", nivel: "5" }).met, med({ segundos: "1800", mod: "bike" }).estimado]);
// bicicleta de braco: (3 x 50 x 6,12 / 75 + 3,5) / 3,5 = 4,5 MET
teste("bike de braco 50 W: MET", 4.5, r1(med({ segundos: "900", mod: "bike-braco", watts: "50" }).met));
// escada, ACSM do step com degrau de 20 cm: 60/min -> (12 + 28,7 + 3,5) / 3,5 = 12,6 MET
teste("escada 60 degraus/min: MET", 12.6, r1(med({ segundos: "900", mod: "escada", cad: "60" }).met));
teste("remo 100 W: MET", 7, r1(med({ segundos: "1200", mod: "remo", watts: "100" }).met));
teste("remo 125 W: entre os pontos", 7.8, r1(med({ segundos: "1200", mod: "remo", watts: "125" }).met));
teste("remo 250 W: continua subindo", 15.5, r1(med({ segundos: "1200", mod: "remo", watts: "250" }).met));
teste("corda: 90, 110 e 130 saltos/min", [8.8, 11.8, 12.3], [90, 110, 130].map((c) => med({ segundos: "600", mod: "corda", cad: String(c) }).met));
teste("natacao 1000 m em 25 min (2:30/100 m)", 8.3, med({ segundos: "1500", mod: "natacao", m: "1000" }).met);
teste("natacao 1000 m em 30 min (3:00/100 m)", 5.8, med({ segundos: "1800", mod: "natacao", m: "1000" }).met);
teste("natacao: distancia em km", 1, med({ segundos: "1800", mod: "natacao", m: "1000" }).km);
// rua: 5 km em 25 min = 12 km/h, correndo: VO2 = 0,2 x 200 + 3,5 = 43,5 -> 12,4 MET
const rua = med({ segundos: "1500", mod: "rua-corrida", km: "5" });
teste("corrida na rua 5 km em 25 min: velocidade", 12, r1(rua.vel));
teste("corrida na rua: MET", 12.4, r1(rua.met));
teste("bike na rua 20 km em 1 h: faixa de 19 a 22 km/h", 8, med({ segundos: "3600", mod: "bike-rua", km: "20" }).met);
teste("eliptico: media do Compendium, avisada", [5, true], [med({ segundos: "1800", mod: "eliptico", nivel: "8" }).met, med({ segundos: "1800", mod: "eliptico" }).estimado]);
teste("serie de eliptico so com o tempo continua aerobica", true, A.ehCardio({ segundos: "1800", mod: "eliptico" }));
teste("copia leva todos os campos", { mod: "remo", watts: "120", cad: "24" }, A.copiaCardio({ segundos: "600", mod: "remo", watts: "120", cad: "24", feito: true }));
teste("texto da bike", "30 min · 120 W · nível 5", A.textoCardio({ segundos: "1800", mod: "bike", watts: "120", nivel: "5" }));
teste("fala da natacao", "30 minutos, 1000 metros", A.falaCardio({ segundos: "1800", mod: "natacao", m: "1000" }));
// 500 x cbrt(2,8 / 120) = 142,9 s
teste("ritmo do remo pelos watts (Concept2): 120 W", ["2:23 /500 m"], A.destaquesCardio("remo", A.resumoCardio([{ segundos: "1200", mod: "remo", watts: "120" }], 75, "remo")).slice(0, 1));
teste("ritmo da natacao por 100 m", ["1000 m", "2:30 /100 m"], A.destaquesCardio("natacao", A.resumoCardio([{ segundos: "1500", mod: "natacao", m: "1000" }], 75, "natacao")));
const bike = exPorId("bike-vertical");
teste("ficha da bike: padrao com watts e nivel", [{ segundos: "1800", mod: "bike", watts: "100", nivel: "5", feito: false }], A.montarSeries(bike, 1, null, null));
const hb = [{ data: new Date().toISOString(), itens: [{ exercicioId: "bike-vertical", series: [{ segundos: "2400", mod: "bike", watts: "140", nivel: "7" }] }] }];
teste("bike repete os watts da ultima vez", ["140", "7"], ((s) => [s.watts, s.nivel])(A.montarSeries(bike, 1, null, A.sugerirCarga(hb, "bike-vertical", 12))[0]));

console.log("--- o que a voz diz no fim da serie ---");
teste("ritmo falado", "10 minutos e 30 por quilômetro", A.falaRitmo(10.5));
teste("ritmo redondo", "6 minutos por quilômetro", A.falaRitmo(6));
teste("esteira 30 min a 6 km/h",
  "3 quilômetros em 30 minutos, ritmo de 10 minutos por quilômetro, cerca de 184 calorias, intensidade moderada",
  A.relatoCardio({ segundos: "1800", vel: "6", incl: "0", mod: "caminhada" }, 75, "caminhada"));
teste("bike na rua fala a media, nao o ritmo", true,
  /media de 25 por hora|média de 25 por hora/.test(A.relatoCardio({ segundos: "3600", km: "25", mod: "bike-rua" }, 75, "bike-rua")));

console.log("\n--- o que a esteira mediu: grava, soma, e nao se copia ---");
const medida = { segundos: "1200", mod: "corrida", vel: "9", incl: "1", km: "3.05", kcal: "260", bpm: "150", bpmMax: "171", subida: "30", feito: true };
teste("a serie terminada leva tudo o que a esteira mediu", ["vel", "incl", "km", "kcal", "bpm", "bpmMax", "subida"],
  Object.keys(A.copiaCardio(medida)).filter((k) => k !== "mod"));
teste("a serie nova copia so o molde (sem km, kcal, bpm, subida)", { mod: "corrida", vel: "9", incl: "1" }, A.moldeCardio(medida));
teste("na rua o km e o que a pessoa digita: o molde mantem", { mod: "rua-corrida", km: "5" }, A.moldeCardio({ segundos: "1800", mod: "rua-corrida", km: "5", bpm: "140" }));
teste("a distancia medida vence a conta de tempo x velocidade", 3.05, r1(A.medirCardio(medida, 75, "corrida").km * 100) / 100);
const duas = A.resumoCardio([medida, { segundos: "600", mod: "caminhada", vel: "5", bpm: "120", bpmMax: "130", kcal: "40", feito: true }], 75, "corrida");
teste("bpm medio pesado pelo tempo (20 min a 150, 10 a 120)", 140, duas.bpm);
teste("bpm maximo do treino", 171, duas.bpmMax);
teste("kcal do painel somadas", 300, duas.kcalEsteira);
teste("subida somada", 30, duas.subida);

console.log("--- o boletim de tempo em tempo ---");
const bol = A.boletimCardio({ seg: 720, km: 1.82, kmh: 9.1, ritmo: 60 / 9.1, incl: 1, kcal: 141.6, bpm: 152, falta: 1080 });
teste("tempo, distancia e velocidade com ritmo", true, /^12 minutos\. 1,8 quilômetros\. Velocidade 9,1 por hora, ritmo de 6 minutos e 36 por quilômetro\./.test(bol));
teste("inclinacao, calorias, coracao e o que falta", true, /Inclinação 1 por cento\. Cerca de 142 calorias\. Coração a 152\. Faltam 18 minutos\.$/.test(bol));
teste("na rua: ritmo e cadencia, sem velocidade", "4 minutos. 730 metros. Ritmo de 5 minutos e 30 por quilômetro. Coração a 160. Cadência 168.",
  A.boletimCardio({ seg: 240, km: 0.73, ritmo: 5.5, bpm: 160, cad: 168 }));
teste("numero zerado nao e dito", "2 minutos.", A.boletimCardio({ seg: 120, km: 0, kmh: 0, kcal: 0, bpm: 0 }));
teste("na bicicleta: watts", true, /150 watts\./.test(A.boletimCardio({ seg: 300, watts: 150 })));
teste("intervalo padrao: 2 minutos", 120, A.boletimSeg({ falar: true }));
teste("escolhido: 1 minuto", 60, A.boletimSeg({ falar: true, boletim: 60 }));
teste("so o km: desligado", 0, A.boletimSeg({ falar: true, boletim: 0 }));
teste("sem avisos falados: desligado", 0, A.boletimSeg({ falar: true, narrar: false }));
console.log("--- o boletim por distancia ---");
teste("a regra: 500 m", { tipo: "distancia", m: 500 }, A.boletimRegra({ falar: true, boletimPor: "distancia", boletimM: 500 }));
teste("distancia que nao existe vira 1 km", 1000, A.boletimRegra({ falar: true, boletimPor: "distancia", boletimM: 700 }).m);
const bd = A.criarBoletim({ tipo: "distancia", m: 500 }, 0, 0);
teste("antes dos 500 m, nada", null, bd.quando(170, 480, true));
teste("nos 500 m: o trecho e o tempo dele", { trecho: { m: 500, seg: 180, dif: null, marca: 500 } }, bd.quando(180, 505, true));
teste("o segundo 500, 6 s mais rapido", { trecho: { m: 500, seg: 174, dif: -6, marca: 1000 } }, bd.quando(354, 1003, false));
teste("o GPS pulou duas marcas: um trecho de 1 km, sem comparar", { trecho: { m: 1000, seg: 360, dif: null, marca: 2000 } }, bd.quando(714, 2010, true));
const bt = A.criarBoletim({ tipo: "tempo", s: 60 }, 0, 0);
teste("por tempo: espera o silencio de 15 s", null, bt.quando(61, 100, false));
teste("por tempo: e fala quando calado", {}, bt.quando(62, 100, true));
teste("serie retomada nao repete a marca que passou", null, A.criarBoletim({ tipo: "distancia", m: 1000 }, 300, 1200).quando(310, 1250, true));
const fd = A.boletimCardio({ seg: 555, km: 1.5, kmh: 9.7, kcal: 148, trecho: { m: 500, seg: 183, dif: -4 } });
teste("o texto por distancia: marca, trecho, total", true, /^1,5 quilômetros\. Estes 500 metros em 3 minutos e 3 segundos, 4 segundos mais rápido que o anterior\. Tempo total, 9 minutos\./.test(fd));
teste("o quilometro: Este quilometro", true, /Este quilômetro em 6 minutos, no mesmo ritmo do anterior\./.test(A.boletimCardio({ seg: 720, km: 2, trecho: { m: 1000, seg: 360, dif: 1 } })));


console.log("--- juntar a caminhada partida em varias series ---");
const quebrada = [
  { segundos: "780", vel: "4.6", incl: "0", km: "1.0", kcal: "50", feito: true, mod: "caminhada", bpm: "100", bpmCob: "1" },
  { segundos: "180", vel: "5", incl: "0", km: "0.25", kcal: "13", feito: true, mod: "caminhada", bpm: "120", bpmCob: "1" },
  { segundos: "120", vel: "5", incl: "0", km: "0.17", kcal: "9", feito: true, mod: "caminhada", bpmMax: "140" },
];
const j = A.juntarSeriesCardio(quebrada);
teste("o tempo soma", "1080", j.segundos);
teste("a distancia e as kcal somam", ["1.42", "72"], [j.km, j.kcal]);
teste("a velocidade e a media pesada pelo tempo", "4.7", j.vel);
teste("fica marcada como feita e com o perfil", [true, "caminhada"], [j.feito, j.mod]);
teste("o batimento e a media pesada pelo tempo medido", "104", j.bpm);
teste("o pico e o maior de todos", "140", j.bpmMax);
teste("menos de duas series nao junta", [null, null], [A.juntarSeriesCardio([quebrada[0]]), A.juntarSeriesCardio([])]);
teste("serie por fazer nao entra na soma", "1080", A.juntarSeriesCardio(quebrada.concat([{ segundos: "600", vel: "5" }])).segundos);
const itemJ = A.itemComCardioJunto({ exercicioId: "esteira-caminhada", series: quebrada.concat([{ segundos: "600", vel: "5" }]) });
teste("o item fica com uma serie feita e a que falta", [2, true, false], [itemJ.series.length, !!itemJ.series[0].feito, !!itemJ.series[1].feito]);
teste("nada e inventado: campo que ninguem tinha continua sem valor", undefined, j.watts);

// No "Corrigir treino" as series ja gravadas nao tem o campo feito: la toda
// serie ja aconteceu (2026-12-10e, pedido do dono)
const doHist = quebrada.map((s) => { const c = Object.assign({}, s); delete c.feito; return c; });
teste("sem o parametro todas, serie do historico nao junta", null, A.juntarSeriesCardio(doHist));
const jh = A.juntarSeriesCardio(doHist, true);
teste("com todas, o historico junta com os mesmos numeros", ["1080", "1.42", "72", "4.7"], [jh.segundos, jh.km, jh.kcal, jh.vel]);
teste("e nao inventa o campo feito", undefined, jh.feito);
const itemH = A.itemComCardioJunto({ exercicioId: "esteira-caminhada", series: doHist }, true);
teste("o item do historico fica com uma serie so", [1, "1080"], [itemH.series.length, itemH.series[0].segundos]);
const comForca = A.itemComCardioJunto({ exercicioId: "supino", series: [{ peso: "80", reps: "10" }, { peso: "80", reps: "8" }] }, true);
teste("serie de forca nao e juntada", 2, comForca.series.length);

console.log("--- a caminhada pela LCDA (Looney 2019) contra o medido ---");
// Compendium 2011 e Ludlow e Weyand 2016: 3,2 km/h ~2,8 MET, 5 km/h ~3,6-3,8,
// 7,2 km/h ~6-7. A reta do ACSM dava 2,4, 3,4 e 4,4.
teste("3,2 km/h: perto de 2,8 MET", true, Math.abs(A.medirCardio({ segundos: "60", vel: "3.2" }, 75, false).met - 2.8) < 0.3);
teste("5 km/h: entre 3,5 e 4,1 MET", true, ((m) => m > 3.5 && m < 4.1)(A.medirCardio({ segundos: "60", vel: "5" }, 75, false).met));
teste("6,9 km/h: acima de 5,5 MET", true, A.medirCardio({ segundos: "60", vel: "6.9" }, 75, false).met > 5.5);
// o 12-3-30 de Wong e colegas (2025): 4,83 km/h a 12% mediu 10,23 kcal/min
const w = A.medirCardio({ segundos: "60", vel: "4.83", incl: "12" }, 72, false);
teste("12-3-30 com 72 kg: a 5% do medido (10,23 kcal/min)", true, Math.abs(w.kcal - 10.23) / 10.23 < 0.05);
// a caminhada nunca gasta mais quando anda mais devagar
let ant = 0, cresce = true;
for (let v = 2; v <= 6.9; v += 0.1) { const m = A.medirCardio({ segundos: "60", vel: String(v) }, 75, false).met; if (m < ant) cresce = false; ant = m; }
teste("o custo da caminhada sobe com a velocidade", true, cresce);
teste("a passagem para a corrida nao despenca (6,9 andando x 7 correndo)", true,
  A.medirCardio({ segundos: "60", vel: "7" }, 75, false).met >= A.medirCardio({ segundos: "60", vel: "6.9" }, 75, false).met);
console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);

