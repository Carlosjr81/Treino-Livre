// O percurso na rua: distancia, tempo em movimento, parciais, subida e o
// filtro do GPS, com corridas simuladas em coordenadas de verdade.
const html = require("./app").lerApp();
const ini = html.indexOf("// ---------------- PERCURSO NA RUA (GPS)");
const fim = html.indexOf("// ---------------- FIM DAS CONTAS DO PERCURSO");
if (ini < 0 || fim < 0) { console.error("nao achei as contas do percurso no index.html"); process.exit(1); }
eval(html.slice(ini, fim).replace(/\r\n/g, "\n") +
  "\nglobalThis.A = { distanciaM, aceitarPonto, tempoEntre, resumoRota, ritmoRecente, fmtTempoRota, enderecoDe, compactarRota, expandirRota, trechosRota, MODALIDADES_ROTA, estadoPercursoVivo, lerEstadoPercursoVivo, filtrarPontoRota, rotaComSeries };");

let ok = 0, mal = 0;
function teste(nome, esperado, obtido, tol) {
  const bate = tol !== undefined ? Math.abs(obtido - esperado) <= tol : JSON.stringify(obtido) === JSON.stringify(esperado);
  if (bate) { ok++; console.log("  ok   " + nome.padEnd(52) + JSON.stringify(obtido)); }
  else { mal++; console.log("  X    " + nome.padEnd(52) + JSON.stringify(obtido) + ", esperava " + JSON.stringify(esperado) + (tol !== undefined ? " ±" + tol : "")); }
}

// ---- GPS de mentira, sempre o mesmo sorteio ----
let semente = 7;
const sorte = () => { semente = (semente * 1103515245 + 12345) & 0x7fffffff; return semente / 0x7fffffff; };
const LAT0 = -23.5614, LNG0 = -46.6559;                 // Avenida Paulista
const M_LAT = 111320, M_LNG = 111320 * Math.cos(LAT0 * Math.PI / 180);
const ponto = (lesteM, norteM, t, o) => {
  const ruido = (o && o.ruido) || 3;
  return {
    lat: LAT0 + (norteM + (sorte() - 0.5) * 2 * ruido) / M_LAT,
    lng: LNG0 + (lesteM + (sorte() - 0.5) * 2 * ruido) / M_LNG,
    t: t, acc: (o && o.acc) || 8, alt: o && o.alt !== undefined ? o.alt : null,
  };
};
// O mesmo caminho do componente: filtro, trecho e reancoragem depois de 8 saltos
function gravar(leituras, velMax) {
  const lista = [];
  let seg = 0, saltos = 0;
  leituras.forEach((l) => {
    if (l.pausa) { seg++; return; }
    const p = Object.assign({ seg: seg }, l);
    const ult = lista.length && lista[lista.length - 1].seg === seg ? lista[lista.length - 1] : null;
    const v = A.aceitarPonto(ult, p, velMax || 30);
    if (v === "substitui") lista.pop();
    else if (v === "salto") { if (++saltos < 8) return; seg++; p.seg = seg; }
    else if (v !== "ok") return;
    saltos = 0;
    lista.push(p);
  });
  return lista;
}
// corrida em linha reta para o leste: kmh, segundos, uma leitura por segundo
function correr(kmh, seg, t0, x0, o) {
  const r = [];
  for (let s = 0; s < seg; s++) r.push(ponto(x0 + (kmh / 3.6) * s, 0, t0 + s * 1000, o));
  return r;
}

console.log("--- a conta da distancia ---");
teste("1000 m para o norte", 1000, A.distanciaM({ lat: LAT0, lng: LNG0 }, { lat: LAT0 + 1000 / M_LAT, lng: LNG0 }), 2);

console.log("--- corrida de 3 km a 10 km/h (6:00 /km) ---");
semente = 7;
const corrida = gravar(correr(10, 1080, 0, 0));
const r1 = A.resumoRota(corrida);
teste("distancia", 3, r1.km, 0.08);
teste("tempo em movimento (s)", 1080, r1.ms / 1000, 5);
teste("ritmo medio (min/km)", 6, r1.ritmo, 0.2);
teste("tres parciais", 3, r1.splits.length);
teste("cada parcial perto de 6:00", true, r1.splits.every((s) => Math.abs(s.ms / 1000 - 360) < 20));
teste("ritmo dos ultimos 30 s", 6, A.ritmoRecente(corrida), 0.4);

console.log("--- parado no semaforo nao anda nem conta o tempo todo ---");
semente = 7;
const semaforo = [];
for (let s = 0; s < 60; s++) semaforo.push(ponto(500, 0, 180000 + s * 1000, { ruido: 6, acc: 12 }));
const comSemaforo = gravar(correr(10, 180, 0, 0).concat(semaforo, correr(10, 180, 240000, 500)));
const r2 = A.resumoRota(comSemaforo);
teste("60 s parado somam no maximo 15 s", 375, r2.ms / 1000, 12);
teste("e quase nada de distancia", 1, r2.km, 0.04);

console.log("--- o GPS mentindo ---");
semente = 7;
const pulo = correr(10, 60, 0, 0);
pulo[30] = ponto(400, 300, pulo[30].t);          // um quarteirao de distancia, de repente
teste("salto de um quarteirao fica fora", 1, gravar(pulo).filter((p) => p.lat > LAT0 + 200 / M_LAT).length === 0 ? 1 : 0);
teste("e a distancia nao inventa o pulo", 167, A.resumoRota(gravar(pulo)).m, 15);
const ruim = correr(10, 60, 0, 0);
ruim[20].acc = 80;
teste("ponto com precisao de 80 m fica fora", true, gravar(ruim).every((p) => p.acc < 80));
// comeco ruim: o primeiro ponto estava 60 m fora, com precisao de 60 m
semente = 7;
const torto = correr(10, 120, 0, 0);
torto[0] = ponto(-60, 40, 0, { acc: 60 });
// o primeiro ponto bom toma o lugar do ruim, sem ligar os dois
teste("comeco impreciso nao inventa distancia", 0.33, A.resumoRota(gravar([Object.assign(torto[0], { acc: 30 })].concat(torto.slice(1)))).km, 0.04);

console.log("--- pausa e tela apagada ---");
semente = 7;
const pausado = gravar(correr(10, 120, 0, 0).concat([{ pausa: true }], correr(10, 120, 600000, 1000)));
const r3 = A.resumoRota(pausado);
teste("pausa de 8 min nao conta tempo", 240, r3.ms / 1000, 4);
teste("nem liga os trechos em linha reta na distancia", 0.667, r3.km, 0.03);
teste("dois trechos no mapa", 2, A.trechosRota(pausado).length);
semente = 7;
// 3 min sem GPS andando a 10 km/h: o ponto seguinte chega 500 m adiante
const apagou = gravar(correr(10, 120, 0, 0).concat(correr(10, 120, 120000 + 180000, 333 + 500)));
const r4 = A.resumoRota(apagou);
teste("os 3 minutos sem GPS contam (estava andando)", 420, r4.ms / 1000, 5);
teste("e ficam marcados como lacuna", 180, r4.lacunaMs / 1000, 2);

console.log("--- subida ---");
semente = 7;
const morro = correr(8, 300, 0, 0).map((p, i) => Object.assign(p, { alt: 800 + i * 0.1 + (sorte() - 0.5) * 3 }));
teste("subida de 30 m", 30, A.resumoRota(gravar(morro)).ganho, 5);
const plano = correr(8, 300, 0, 0).map((p) => Object.assign(p, { alt: 800 + (sorte() - 0.5) * 4 }));
teste("plano com altitude tremendo nao inventa morro", 0, A.resumoRota(gravar(plano)).ganho, 4);

console.log("--- endereco, guardar e formatar ---");
const nom = { name: "", address: { road: "Avenida Paulista", house_number: "1578", suburb: "Bela Vista", city: "São Paulo", state: "São Paulo" } };
const e = A.enderecoDe(nom);
teste("rua e bairro", "Avenida Paulista · Bela Vista", e.curto);
teste("regiao", "Bela Vista, São Paulo", e.regiao);
teste("cidade pequena (town) e bairro de outro nome", "Centro, Holambra",
  A.enderecoDe({ address: { neighbourhood: "Centro", town: "Holambra" } }).regiao);
const volta = A.expandirRota(A.compactarRota(corrida));
teste("guardar e ler devolve a mesma distancia", r1.m, A.resumoRota(volta).m, r1.m * 0.005);
teste("guardado e pequeno (menos de 40 KB por hora)", true, JSON.stringify(A.compactarRota(corrida)).length * (3600 / 1080) < 40000);
teste("tempo formatado", "1:02:05", A.fmtTempoRota(3725000));
teste("tempo curto", "6:00", A.fmtTempoRota(360000));

// ---- O percurso em andamento sobrevive a um reinício (2026-12-06b) ----
{
  const T0 = 1765000000000;
  const corrida2 = corrida.map((p) => Object.assign({}, p, { t: p.t + T0 }));
  const agora = corrida2[corrida2.length - 1].t + 1000;
  const g = A.estadoPercursoVivo({ modo: "caminhada-rua", fase: "rodando", inicio: corrida2[0].t, pts: corrida2, seg: 0, kmFalado: 2,
    passos: 900, lugares: { ruas: ["Av. Paulista"], bairros: ["Bela Vista"] }, gps: { sessao: "abc", canal: "x.y" } });
  const volta = A.lerEstadoPercursoVivo(JSON.parse(JSON.stringify(g)), agora);
  teste("reinicio: volta rodando", "rodando", volta && volta.fase);
  teste("reinicio: mesma modalidade", "caminhada-rua", volta && volta.modo);
  teste("reinicio: mesma distancia", r1.m, volta ? A.resumoRota(volta.pts).m : 0, r1.m * 0.005);
  teste("reinicio: o tempo conta desde o comeco", corrida2[0].t, volta && volta.inicio);
  teste("reinicio: km ja falado, passos e ruas", [2, 900, "Av. Paulista"], volta ? [volta.kmFalado, volta.passos, volta.lugares.ruas[0]] : null);
  teste("reinicio: a sessao do GPS do app", "abc", volta && volta.gps && volta.gps.sessao);
  teste("reinicio: encerrado e nao salvo volta pausado", "pausado", A.lerEstadoPercursoVivo(A.estadoPercursoVivo({ modo: "corrida-rua", fase: "fim", inicio: agora - 60000, pts: [] }), agora).fase);
  teste("reinicio: mais de 8 h nao volta", null, A.lerEstadoPercursoVivo(Object.assign({}, g, { inicio: agora - 9 * 3600000 }), agora));
  teste("reinicio: modalidade que nao existe nao volta", null, A.lerEstadoPercursoVivo(Object.assign({}, g, { modo: "nado" }), agora));
  teste("reinicio: lixo nao volta", null, A.lerEstadoPercursoVivo({ v: 1 }, agora));
}

// ---- O que pode dar errado numa prova (2026-12-06g): filtro do desafio, intervalado e Monster Run ----
{
  const T0 = 1765000000000;
  const anda = (n, o) => { const l = []; for (let i = 0; i < n; i++) l.push(Object.assign(ponto(i * 3, 0, T0 + i * 1000, o), { seg: 0 })); return l; };
  // 1) primeiro ponto errado (300 m fora): sem a regra dos 8 saltos, a distância parava a prova inteira
  {
    const f = {}, lista = [];
    A.filtrarPontoRota(f, lista, Object.assign(ponto(0, 300, T0 - 1000), { seg: 0 }), 30);
    anda(120, {}).forEach((p) => A.filtrarPontoRota(f, lista, p, 30));
    teste("prova: ponto inicial errado nao trava a distancia", 357, A.resumoRota(lista).m, 25);
  }
  // 2) entre predios: tudo com ±50 m. Antes nada entrava; depois de 30 s a folga deixa contar
  {
    const f = {}, lista = [];
    anda(200, { acc: 50, ruido: 4 }).forEach((p) => A.filtrarPontoRota(f, lista, p, 30));
    const m = A.resumoRota(lista).m;
    teste("prova: GPS impreciso volta a contar depois de 30 s", true, m > 400 && m < 640);
  }
  // 3) impreciso por pouco tempo: continua fora (a folga não vale nos primeiros 30 s)
  {
    const f = {}, lista = [];
    anda(20, { acc: 50 }).forEach((p) => A.filtrarPontoRota(f, lista, p, 30));
    teste("prova: imprecisao curta continua fora", 0, lista.length);
  }
  // 4) um salto solto no meio não entra, e não zera a corrida
  {
    const f = {}, lista = [];
    const l = anda(60, {});
    l[30] = Object.assign(ponto(90, 400, T0 + 30000), { seg: 0 });
    l.forEach((p) => A.filtrarPontoRota(f, lista, p, 30));
    teste("prova: salto solto fica de fora", 177, A.resumoRota(lista).m, 12);
  }
  // 5) muito ponto parado (semaforo de 2 min) e a volta: a distancia segue
  {
    const f = {}, lista = [];
    anda(30, {}).forEach((p) => A.filtrarPontoRota(f, lista, p, 30));
    for (let i = 0; i < 120; i++) A.filtrarPontoRota(f, lista, Object.assign(ponto(87, 0, T0 + 30000 + i * 1000), { seg: 0 }), 30);
    for (let i = 0; i < 30; i++) A.filtrarPontoRota(f, lista, Object.assign(ponto(90 + i * 3, 0, T0 + 150000 + i * 1000), { seg: 0 }), 30);
    teste("prova: semaforo e volta", 177, A.resumoRota(lista).m, 15);
  }
  // 6) aceitarPonto: a folga só vale quando pedida
  teste("folga: 50 m recusado sem folga", "impreciso", A.aceitarPonto(null, { lat: 0, lng: 0, acc: 50, t: 1 }, 30));
  teste("folga: 50 m aceito com folga", "ok", A.aceitarPonto(null, { lat: 0, lng: 0, acc: 50, t: 1 }, 30, 65));
  teste("folga: 80 m nunca", "impreciso", A.aceitarPonto(null, { lat: 0, lng: 0, acc: 80, t: 1 }, 30, 65));
}

// ---- O percurso corrigido à mão: a série manda (2026-12-06j) ----
{
  const h = { id: "x", rota: { km: 0.6, ms: 455000, ritmo: 13.4, splits: [], esforcos: [{ m: 400, ms: 300000 }], cadencia: 100 },
    itens: [{ exercicioId: "caminhada-rua", series: [{ segundos: "3420", km: "4.4", kcal: "410", mod: "rua-caminhada" }] }] };
  const n = A.rotaComSeries(h);
  teste("corrigido: a rota fica com a distancia e o tempo da serie", [4.4, 3420000, true], [n.rota.km, n.rota.ms, n.rota.editado]);
  teste("corrigido: o ritmo sai dos numeros novos", 12.95, n.rota.ritmo, 0.01);
  teste("corrigido: o recorde do traçado velho sai", [undefined, undefined], [n.rota.esforcos, n.rota.cadencia]);
  const igual = { rota: { km: 4.4, ms: 3420000 }, itens: h.itens };
  teste("sem correcao: o mesmo objeto (nada muda)", true, A.rotaComSeries(igual) === igual);
  const rel = { rota: { km: 5, ms: 3600000, relogio: true }, itens: h.itens };
  teste("o do relogio nao muda", true, A.rotaComSeries(rel) === rel);
}
console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
