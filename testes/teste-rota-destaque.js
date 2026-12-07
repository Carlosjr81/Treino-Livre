// O percurso em destaque (2026-12-07e): o desenho sem mapa, o ritmo ao longo
// do caminho, as parciais com a subida, o traçado do relógio e os troféus.
const html = require("./app").lerApp();
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f).replace(/\r\n/g, "\n");
}
const ini = html.indexOf("const EXERCICIOS = [");
const EXERCICIOS = eval(html.slice(ini + "const EXERCICIOS = ".length, html.indexOf("\n];", ini) + 2));
const exPorId = (id) => EXERCICIOS.find((e) => e.id === id);
globalThis.num1 = (n) => (Math.round(n * 10) / 10).toFixed(1).replace(".", ",").replace(",0", "");
eval(pedaco("const ehAquecimento", "// ---------- ESTATÍSTICAS DE UM TREINO") +
  pedaco("function segundaDaSemana", "\n}\n") + "\n}\n" +
  pedaco("// ---------------- PERCURSO NA RUA (GPS)", "// ---------------- FIM DAS CONTAS DO CORREDOR") +
  "\nglobalThis.A = { enquadrarMapa, pedacosDoMapa, mercatorPx, projetarRota, ritmoAoLongo, parciaisComSubida, rotaComTraco, mesmoPercurso, destaquesDoPercurso, pontasDaRota, pontoNoTempo, compactarRota, expandirRota, resumoRota };");

let ok = 0, mal = 0;
function confere(c, msg) { if (c) ok++; else { mal++; console.log("  ✗ " + msg); } }

// Uma caminhada de N km para o norte, 1 ponto a cada 5 s, subindo 10 m por km;
// o 2º km mais rápido.
function caminhada(km, t0, lat0, minKm) {
  const pts = []; let t = t0, lat = lat0 || -23.56, alt = 800, m = 0;
  while (m <= km * 1000) {
    const kmAgora = Math.floor(m / 1000);
    const vel = (1000 / ((kmAgora === 1 ? (minKm || 10) - 2 : (minKm || 10)) * 60));   // m/s
    pts.push({ lat: lat, lng: -46.65, t: t, alt: alt, acc: 5, seg: 0 });
    const d = vel * 5; m += d; lat += d / 111320; alt += d / 100; t += 5000;
  }
  return pts;
}
const T = Date.UTC(2026, 11, 1, 10);
const pts = caminhada(3.2, T);

// 1. o desenho
const pr = A.projetarRota(pts, 340, 180, 20);
confere(pr && pr.linhas.length === 1, "uma linha (sem pausa)");
confere(pr.linhas[0].every((q) => q[0] >= 0 && q[0] <= 340 && q[1] >= 0 && q[1] <= 180), "tudo dentro da caixa");
confere(pr.ini[1] > pr.fim[1], "para o norte: a chegada fica acima da largada");
confere(pr.pedacos.length > 50 && pr.pedacos.every((p) => /^#/.test(p.cor)), "pedaços coloridos pelo ritmo");
confere(A.projetarRota([pts[0]], 340, 180) === null, "um ponto só não desenha");
const pausa = pts.map((p, i) => Object.assign({}, p, { seg: i > 100 ? 1 : 0 }));
confere(A.projetarRota(pausa, 340, 180).linhas.length === 2, "a pausa separa as linhas");

// 2. o ritmo ao longo
const g = A.ritmoAoLongo(pts, 60);
confere(g && g.amostras.length >= 8, "amostras do ritmo");
const noKm2 = g.amostras.filter((a) => a.m > 1200 && a.m < 1800).map((a) => a.ritmo);
const noKm1 = g.amostras.filter((a) => a.m > 200 && a.m < 800).map((a) => a.ritmo);
confere(Math.max.apply(null, noKm2) < Math.min.apply(null, noKm1), "o 2º km aparece mais rápido no gráfico");
confere(Math.abs(g.media - 9.4) < 0.6, "a média perto de 9,4 min/km (" + g.media.toFixed(2) + ")");
confere(A.ritmoAoLongo(caminhada(0.2, T), 60) === null, "menos de 400 m não tem gráfico");

// 3. as parciais
const ps = A.parciaisComSubida(pts);
confere(ps.length === 4 && ps[3].parcial && !ps[0].parcial, "3 km cheios e o pedaço final");
confere(Math.abs(ps[0].ritmo - 10) < 0.5 && Math.abs(ps[1].ritmo - 8) < 0.5, "o ritmo de cada km (" + ps[0].ritmo.toFixed(2) + ", " + ps[1].ritmo.toFixed(2) + ")");
confere(ps[0].sobe >= 7 && ps[0].sobe <= 11 && ps[0].desce === 0, "a subida do km (" + ps[0].sobe + " m)");
confere(ps.slice(0, 3).every((p) => Math.abs(p.m - 1000) <= 1), "cada parcial cheia tem 1000 m");

// 4. o reviver
const tot = A.resumoRota(pts).ms;
const meio = A.pontoNoTempo(pts, tot / 2), fimP = A.pontoNoTempo(pts, tot * 2);
confere(meio.m > 1000 && meio.m < 2200, "no meio do tempo, no meio do caminho (" + Math.round(meio.m) + " m)");
confere(Math.abs(fimP.lat - pts[pts.length - 1].lat) < 1e-6, "depois do fim, fica na chegada");

// 5. o traçado do relógio: os números ficam os do relógio
const rel = { modo: "rua-caminhada", km: 3.4, ms: 31 * 60000, ritmo: 9.1, splits: [], relogio: true, semTraco: true };
const comT = A.rotaComTraco(rel, pts, "relogio");
confere(comT.km === 3.4 && comT.ms === 31 * 60000, "a distância e o tempo continuam os do relógio");
confere(comT.semTraco === false && comT.traco === "relogio" && comT.splits.length === 3 && comT.ganho > 25, "ganha traçado, parciais e subida");
confere(comT.esforcos && comT.esforcos[1000] > 0 && comT.ponta && comT.ponta.length === 4, "melhores esforços e as pontas");
confere(A.rotaComTraco(Object.assign({}, rel, { modo: "bike-rua" }), pts).esforcos === undefined, "pedalada sem esforços de corrida");
// o formato do app Android é o mesmo do site: ida e volta
const volta = A.expandirRota(A.compactarRota(pts));
confere(volta.length === pts.length && Math.abs(volta[100].lat - pts[100].lat) < 1e-5 && volta[100].alt === Math.round(pts[100].alt), "compactar e expandir");

// 6. os troféus
const reg = (id, dias, p, nome) => {
  const r = A.resumoRota(p);
  const a = A.rotaComTraco({ modo: "rua-caminhada", km: Math.round(r.km * 100) / 100, ms: Math.round(r.ms), ritmo: r.ritmo, splits: [] }, p, "celular");
  return { id: id, nome: nome || "Caminhada", data: new Date(T + dias * 864e5).toISOString(),
    itens: [{ exercicioId: "caminhada-rua", series: [{ segundos: String(Math.round(r.ms / 1000)), mod: "rua-caminhada", km: String(Math.round(r.km * 100) / 100) }] }], rota: a };
};
if (!exPorId("caminhada-rua")) console.log("  (sem caminhada-rua no catálogo)");
const h1 = reg("a", 0, caminhada(3.2, T, -23.56, 11));
const h2 = reg("b", 3, caminhada(3.2, T + 3 * 864e5, -23.56, 12));
const h3 = reg("c", 6, caminhada(3.2, T + 6 * 864e5, -23.56, 9));
const hist = [h3, h2, h1];
const d3 = A.destaquesDoPercurso(h3, hist, exPorId);
confere(d3.some((d) => d.icone === "🏆" && /1 km/.test(d.texto)), "recorde do 1 km");
confere(d3.some((d) => d.icone === "🔁" && /mais rápido/.test(d.texto)), "mesmo percurso, mais rápido");
const d2 = A.destaquesDoPercurso(h2, hist, exPorId);
confere(!d2.some((d) => d.icone === "🏆"), "a mais lenta não ganha recorde");
confere(d2.some((d) => d.icone === "🔁" && /mais devagar/.test(d.texto)), "mesmo percurso, mais devagar");
confere(A.destaquesDoPercurso(h1, hist, exPorId).every((d) => d.icone !== "🏆" && d.icone !== "🔁"), "a primeira é estreia: nada de recorde");
const longe = reg("d", 8, caminhada(3.2, T + 8 * 864e5, -22.9, 10));
confere(!A.mesmoPercurso(longe.rota, h1.rota), "outro lugar não é o mesmo percurso");
const he = reg("e", 9, caminhada(5, T + 9 * 864e5, -23.56, 10));
confere(A.destaquesDoPercurso(he, hist.concat([he]), exPorId).some((x) => /mais longa até hoje/.test(x.texto)), "a mais longa até hoje");
confere(A.destaquesDoPercurso({ id: "x", data: new Date(T).toISOString(), itens: [] }, hist, exPorId).length === 0, "sem rota, sem destaque");

// 7. o card: o caminho cabe na caixa, e os pedaços do mapa cobrem a tela
const cx = { x: 60, y: 400, w: 960, h: 860 };
const enq = A.enquadrarMapa(pts, cx), enqC = A.enquadrarMapa(pts, cx, true);
const dentro = (e) => pts.every((p) => { const q = e.P(p.lat, p.lng); return q[0] >= cx.x && q[0] <= cx.x + cx.w && q[1] >= cx.y && q[1] <= cx.y + cx.h; });
confere(enq && Number.isInteger(enq.z) && dentro(enq), "o mapa: zoom inteiro e o caminho dentro da caixa");
confere(dentro(enqC) && enqC.z >= enq.z, "sem mapa, o caminho enche a caixa");
const ped = A.pedacosDoMapa(enq, 1080, 1920);
confere(ped.length > 0 && ped.length <= 63 && ped.every((t) => /^https:\/\/tile\.openstreetmap\.org\/\d+\/\d+\/\d+\.png$/.test(t.url)), "os pedaços do mapa (" + ped.length + ")");
confere(ped.some((t) => t.x <= 0 && t.y <= 0) && ped.some((t) => t.x + 256 >= 1080 && t.y + 256 >= 1920), "os pedaços cobrem a tela toda");

// 8. a tela e o app Android
confere(/function MiniRota\(/.test(html) && /<MiniRota h=\{h\}/.test(html), "o desenho no cartão do histórico");
confere(/Reviver o percurso/.test(html) && /<GraficoRitmo/.test(html) && /<ParciaisRota/.test(html), "o mapa com reviver, ritmo e parciais");
confere(/function CardPercurso\(/.test(html) && /Card do percurso para postar/.test(html) && /© OpenStreetMap/.test(html), "o card do percurso, com o crédito do mapa");
confere(/"&rota=" \+ rotaIni/.test(html), "o pedido do traçado vai ao app");
const kt = require("fs").readFileSync(require("path").join(__dirname, "..", "android/app/src/main/java/br/com/treinolivre/app/LeitorSaude.kt"), "utf8");
confere(/ExerciseRouteResult\.Data/.test(kt) && /fun compactarRota/.test(kt), "o app lê o traçado da Conexão Saúde");
confere(/ExerciseRouteRequestContract/.test(require("fs").readFileSync(require("path").join(__dirname, "..", "android/app/src/main/java/br/com/treinolivre/app/SaudeActivity.kt"), "utf8")), "o app pede para liberar o percurso");

console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
