// Testa a análise do movimento do Eyes Scan (2026-12-27a): as fases de cada
// repetição, a perda de velocidade, a régua de tremor, as checagens de lado
// (com os três resultados e a margem), o resumo da série, a comparação com a
// própria pessoa e a passada na esteira. Corpo simulado, fora do navegador,
// recortado do próprio index.html (o mesmo bloco do teste do contador).
const html = require("./app").lerApp();
const ini = html.indexOf("// ---------------- JARVIS EYES SCAN");
const fim = html.indexOf("// ---------------- JARVIS: O ASSISTENTE DE VOZ");
if (ini < 0 || fim < 0) { console.error("nao achei o bloco do Eyes Scan no index.html"); process.exit(1); }
let src = html.slice(ini, fim).replace(/\r\n/g, "\n");
src = src.replace(/let eyesDetector[\s\S]*?^}/m, "");
src = src.replace(/const EYES_LIB[\s\S]*?pose_landmarker_lite\.task";/, "");
globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = String(v); } };
eval(src + "\nglobalThis.API = { criarContador, fasesDaRepeticao, idaEhExcentrica, minAmpComRuido, tipoChecagem, criarChecagens, resumoSerie, compararAnalises, analiseCompacta, guardarAnaliseEyes, lerAnalisesEyes, criarAnalisePassada, faixaChecagem, CHECAGENS_MOV };");
const A = globalThis.API;

let ok = 0, falhou = 0;
function teste(nome, cond, extra) {
  if (cond) { ok++; console.log("  ok  " + nome); }
  else { falhou++; console.log("  X   " + nome + (extra !== undefined ? "  → " + JSON.stringify(extra) : "")); }
}

console.log("\n1. As fases da repetição");
{
  // descanso 0,5 s, ida de 2 s (até p=1), volta de 1 s
  const traj = [];
  for (let t = 0; t <= 500; t += 40) traj.push([t, 0.05]);
  for (let t = 540; t <= 2500; t += 40) traj.push([t, 0.05 + 0.95 * (t - 500) / 2000]);
  for (let t = 2540; t <= 3500; t += 40) traj.push([t, 1 - 0.95 * (t - 2500) / 1000]);
  const f = A.fasesDaRepeticao(traj);
  teste("ida perto de 1,6 s (sai da faixa de descanso em 0,28)", f.ida > 1400 && f.ida < 1800, f);
  teste("volta perto de 0,8 s", f.volta > 650 && f.volta < 1000, f);
  teste("sem travar", !f.travouIda && !f.travouVolta, f);
  // a volta (subida) recua no meio e retoma: a barra que desce na subida
  const t2 = traj.map((x) => x.slice());
  t2.forEach((x) => { if (x[0] > 2900 && x[0] < 3100) x[1] += 0.25; });
  const f2 = A.fasesDaRepeticao(t2);
  teste("subida que volta no meio vira 'travou'", f2.travouVolta, f2);
  teste("caminho curto não quebra", A.fasesDaRepeticao([[0, 0]]).ida === 0);
}

console.log("\n2. Em qual fase está o esforço");
[["Agachamento livre", true], ["Supino reto com barra", true], ["Leg press 45", true], ["Levantamento terra", true],
 ["Flexão de braço", true], ["Rosca direta", false], ["Puxada alta", false], ["Remada baixa", false],
 ["Cadeira extensora", false], ["Panturrilha em pé", false], ["Elevação lateral", false]].forEach(([n, e]) => {
  teste(n + (e ? ": a ida é a descida" : ": a ida é a subida"), A.idaEhExcentrica({ nome: n, id: "" }) === e);
});

console.log("\n3. A régua de tremor");
teste("sem tremor medido, a régua fixa", A.minAmpComRuido(22, 0) === 22);
teste("tremor pequeno não baixa a régua", A.minAmpComRuido(22, 4) === 22);
teste("tremor de 10° sobe a régua para 30°", A.minAmpComRuido(22, 10) === 30);
teste("teto de 1,8 vez a régua", Math.abs(A.minAmpComRuido(22, 30) - 39.6) < 1e-9);

console.log("\n4. Qual checagem vale em qual exercício");
[["Agachamento livre", "agachamento"], ["Agachamento no hack", "agachamento"], ["Leg press 45", null],
 ["Supino reto com barra", "supino"], ["Supino máquina", null], ["Levantamento terra", "terra"],
 ["Stiff", null], ["Terra romeno", null], ["Rosca direta", null]].forEach(([n, e]) => {
  teste(n + " → " + e, A.tipoChecagem({ nome: n, id: "" }) === e);
});
teste("movimento funcional fica de fora", A.tipoChecagem({ nome: "Agachamento com salto", func: "agachamento-salto" }) === null);
teste("faixa: certo, em dúvida, fora, sem leitura",
  A.faixaChecagem(-3, A.CHECAGENS_MOV.profundidade) === "certo" && A.faixaChecagem(6, A.CHECAGENS_MOV.profundidade) === "duvida" &&
  A.faixaChecagem(25, A.CHECAGENS_MOV.profundidade) === "errou" && A.faixaChecagem(null, A.CHECAGENS_MOV.profundidade) === "sem");

// ---- um corpo de lado agachando ----
// tornozelo fixo; canela inclinada φ da vertical; coxa a θ da horizontal
// (positivo = quadril acima do joelho); tronco a λ da vertical.
function corpoLado(theta, phi, lambda, calcSobe) {
  const L = 0.18, T = 0.25, r = (g) => (g * Math.PI) / 180;
  const ax = 0.55, ay = 0.85;
  const jx = ax + L * Math.sin(r(phi)), jy = ay - L * Math.cos(r(phi));
  const qx = jx - L * Math.cos(r(theta)), qy = jy - L * Math.sin(r(theta));
  const ox = qx + T * Math.sin(r(lambda)), oy = qy - T * Math.cos(r(lambda));
  const p = (x, y, v) => ({ x: x, y: y, z: 0, visibility: v === undefined ? 0.95 : v });
  const l = [];
  for (let i = 0; i < 33; i++) l[i] = p(ox, oy - 0.08, 0.95);
  l[0] = p(ox + 0.03, oy - 0.08); l[7] = p(ox - 0.01, oy - 0.08); l[8] = p(ox - 0.01, oy - 0.08, 0.3);
  l[11] = p(ox, oy); l[12] = p(ox + 0.004, oy, 0.6);
  l[13] = p(ox + 0.05, oy + 0.1); l[14] = p(ox + 0.05, oy + 0.1, 0.5);
  l[15] = p(ox + 0.12, oy + 0.08); l[16] = p(ox + 0.12, oy + 0.08, 0.5);
  l[23] = p(qx, qy); l[24] = p(qx + 0.004, qy, 0.6);
  l[25] = p(jx, jy); l[26] = p(jx + 0.004, jy, 0.6);
  l[27] = p(ax, ay); l[28] = p(ax + 0.004, ay, 0.6);
  l[29] = p(ax - 0.03, ay + 0.02 - (calcSobe || 0)); l[30] = p(ax - 0.026, ay + 0.02, 0.6);
  l[31] = p(ax + 0.06, ay + 0.03); l[32] = p(ax + 0.064, ay + 0.03, 0.6);
  l.aspecto = 1;
  return l;
}
// uma repetição: de pé até embaixo e volta, em n quadros
function repeticao(ck, baixo, opc) {
  const o = opc || {};
  for (let i = 0; i <= 30; i++) {
    const k = Math.sin((i / 30) * Math.PI);           // 0 → 1 → 0
    const theta = 85 + (baixo - 85) * k;
    const phi = 5 + ((o.canela || 30) - 5) * k;
    const lambda = 5 + ((o.tronco || 32) - 5) * k;
    ck.medir(corpoLado(theta, phi, lambda, (o.calcanhar || 0) * k));
  }
}

console.log("\n5. As checagens de lado no agachamento");
{
  const ck = A.criarChecagens({ nome: "Agachamento livre", id: "agachamento" });
  teste("ativa no agachamento livre", ck.ativo && ck.tipo === "agachamento");
  repeticao(ck, -5);
  const r1 = ck.fecharRepeticao(1);
  teste("fundo (quadril abaixo do joelho): profundidade certa", r1.estados.profundidade.estado === "certo", r1.estados);
  teste("tronco acompanhando a canela: certo", r1.estados.troncoCanela.estado === "certo", r1.estados);
  teste("calcanhar parado: certo", r1.estados.calcanhar.estado === "certo", r1.estados);
  teste("sem frase quando está tudo certo", r1.frase === null);
  repeticao(ck, 25);
  const r2 = ck.fecharRepeticao(2);
  teste("raso (coxa 25° acima da horizontal): fora", r2.estados.profundidade.estado === "errou", r2.estados);
  teste("uma vez só: ainda não fala", r2.frase === null);
  repeticao(ck, 25);
  const r3 = ck.fecharRepeticao(3);
  teste("duas seguidas: a correção sai", /quadril até a altura do joelho/.test(r3.frase || ""), r3.frase);
  repeticao(ck, 5);
  const r4 = ck.fecharRepeticao(4);
  teste("coxa 5° acima: em dúvida (dentro do erro da câmera)", r4.estados.profundidade.estado === "duvida", r4.estados);
  repeticao(ck, -5, { tronco: 60 });
  const r5 = ck.fecharRepeticao(5);
  teste("tronco muito mais deitado que a canela: fora", r5.estados.troncoCanela.estado === "errou", r5.estados);
  repeticao(ck, -5, { calcanhar: 0.04 });
  const r6 = ck.fecharRepeticao(6);
  teste("calcanhar subindo: fora", r6.estados.calcanhar.estado === "errou", r6.estados);
  const r7 = ck.fecharRepeticao(7);
  teste("sem quadros: sem leitura", r7.estados.profundidade.estado === "sem", r7.estados);
  // de frente, as checagens de lado não medem nada
  const ck2 = A.criarChecagens({ nome: "Agachamento livre", id: "agachamento" });
  for (let i = 0; i < 20; i++) {
    const l = corpoLado(-5, 20, 20);
    l[11] = { x: 0.4, y: 0.3, visibility: 0.95 }; l[12] = { x: 0.6, y: 0.3, visibility: 0.95 };
    l[23] = { x: 0.44, y: 0.55, visibility: 0.95 }; l[24] = { x: 0.56, y: 0.55, visibility: 0.95 };
    ck2.medir(l);
  }
  teste("de frente: sem leitura (a profundidade só se vê de lado)", ck2.fecharRepeticao(1).estados.profundidade.estado === "sem");
  teste("leg press não tem checagem de lado", !A.criarChecagens({ nome: "Leg press 45", id: "leg-press" }).ativo);
}

console.log("\n6. O resumo da série");
{
  const rep = (amp, exc, conc, extra) => Object.assign({ amp: amp, ida: exc, volta: conc, travouIda: false, travouVolta: false, estados: {} }, extra || {});
  const lista = [rep(90, 2000, 900), rep(90, 2000, 1000), rep(90, 2000, 1100), rep(90, 2100, 1250)];
  const r = A.resumoSerie(lista, { excentricaIda: true });
  teste("4 linhas", r.linhas.length === 4);
  teste("descida e subida certas (a ida é a descida no agachamento)", r.linhas[0].exc === 2 && r.linhas[0].conc === 0.9, r.linhas[0]);
  teste("velocidade da subida em graus por segundo", r.linhas[0].vel === 100, r.linhas[0]);
  teste("perda da mais rápida à última: 28%", r.perda === 28, r.perda);
  teste("leitura da perda cita a metade das repetições", /metade/.test(r.leitura || ""), r.leitura);
  teste("razão descida/subida perto de 2", r.razao >= 1.8 && r.razao <= 2.2, r.razao);
  teste("ponto forte: amplitude igual", r.fortes.some((f) => /Amplitude igual/.test(f)), r.fortes);
  teste("no máximo 2 pontos fortes", r.fortes.length <= 2);
  const rosca = A.resumoSerie([rep(100, 800, 2000), rep(100, 800, 2000)], { excentricaIda: false });
  teste("na rosca a ida é a subida", rosca.linhas[0].conc === 0.8 && rosca.linhas[0].exc === 2, rosca.linhas[0]);
  const rapida = A.resumoSerie([rep(90, 800, 800), rep(90, 800, 800), rep(90, 800, 800)], { excentricaIda: true });
  teste("descida tão rápida quanto a subida: a correção é segurar a descida", /Segura a descida/.test(rapida.correcao || ""), rapida.correcao);
  const ck = { profundidade: { estado: "errou", valor: 20 } };
  const comErro = A.resumoSerie([rep(90, 2000, 900, { estados: ck }), rep(90, 2000, 900, { estados: ck }), rep(90, 2000, 900, { estados: { profundidade: { estado: "certo", valor: 0 } } })], { excentricaIda: true });
  teste("checagem que errou vira a correção, com quantas", /2 de 3/.test(comErro.correcao || ""), comErro.correcao);
  teste("acertos em %", comErro.acertos === 33, comErro.acertos);
  teste("nada inventado: sem frases de promessa", !/garant|perca|emagre|avalia[cç][aã]o f[ií]sica/i.test(JSON.stringify([r, rapida, comErro])));
}

console.log("\n7. Você contra você");
{
  const dia = 864e5, agora = Date.parse("2026-12-27T12:00:00Z");
  const antes = [{ d: agora - 20 * dia, n: 8, vp: 35, rz: 1.2, am: 80, ck: 50 }, { d: agora - 7 * dia, n: 8, vp: 30, rz: 1.5, am: 85, ck: 60 }];
  const atual = { d: agora, n: 8, vp: 18, rz: 2.1, am: 88, ck: 80 };
  const c = A.compararAnalises(atual, antes, agora);
  teste("compara com o começo das últimas 6 semanas", c && c.dias === 20, c);
  teste("descida melhorou", c.linhas.some((l) => /Descida/.test(l.nome) && l.sinal === "melhor"), c.linhas);
  teste("perda de velocidade menor é melhor", c.linhas.some((l) => /Perda/.test(l.nome) && l.sinal === "melhor"), c.linhas);
  teste("sem nada antes, sem comparação", A.compararAnalises(atual, [], agora) === null);
  teste("análise de 2 meses atrás não entra", A.compararAnalises(atual, [{ d: agora - 70 * dia, n: 8, vp: 10, rz: 1, ck: 50 }], agora) === null);
  A.guardarAnaliseEyes("supino", A.analiseCompacta({ linhas: [1, 2], perda: 10, razao: 2, ampMedia: 80, acertos: 90 }, agora));
  teste("guarda no aparelho por exercício", (A.lerAnalisesEyes().supino || []).length === 1);
}

console.log("\n8. A passada na esteira");
{
  const p = A.criarAnalisePassada({ altura: 180 });
  const periodo = 700;               // cada perna toca uma vez a cada 0,7 s → 171 passos/min
  for (let t = 0; t < 15000; t += 33) {
    const l = [];
    for (let i = 0; i < 33; i++) l[i] = { x: 0.5, y: 0.3, visibility: 0.95 };
    const sobe = Math.sin((t / 350) * Math.PI) * 0.01;   // o quadril sobe e desce
    l[0] = { x: 0.53, y: 0.18, visibility: 0.95 }; l[7] = { x: 0.5, y: 0.19, visibility: 0.95 }; l[8] = { x: 0.5, y: 0.19, visibility: 0.4 };
    l[11] = { x: 0.52, y: 0.3 + sobe, visibility: 0.95 }; l[12] = { x: 0.524, y: 0.3 + sobe, visibility: 0.6 };
    l[23] = { x: 0.5, y: 0.55 + sobe, visibility: 0.95 }; l[24] = { x: 0.504, y: 0.55 + sobe, visibility: 0.6 };
    [[27, 25, 23, 0], [28, 26, 24, 0.5]].forEach(([it, ij, iq, fase]) => {
      const ph = ((t / periodo) + fase) % 1;
      const ay = 0.9 - (ph < 0.5 ? 0 : Math.sin((ph - 0.5) * 2 * Math.PI) * 0.08);    // apoio na 1ª metade
      const ax = 0.52 - ph * 0.12;                                                     // o pé vai para trás no apoio
      const kx = ax + 0.05, ky = 0.72 + sobe;
      l[it] = { x: ax, y: ay, visibility: 0.95 }; l[ij] = { x: kx, y: ky, visibility: 0.95 };
      l[iq] = { x: 0.5, y: 0.55 + sobe, visibility: 0.95 };
    });
    l.aspecto = 1;
    p.processar(l, t);
  }
  const r = p.resumo();
  teste("cadência perto de 171 passos por minuto", r.cadencia >= 160 && r.cadencia <= 182, r.cadencia);
  teste("10% a mais de cadência", r.cadencia10 === Math.round(r.cadencia * 1.1));
  teste("três itens com estado", r.itens.length === 3 && r.itens.every((x) => ["certo", "duvida", "errou", "sem"].indexOf(x.estado) >= 0), r.itens);
  teste("canela à frente do tornozelo: dentro", r.itens[1].estado === "certo", r.itens[1]);
  teste("passadas contadas", r.passos >= 30, r.passos);
  teste("oscilação do quadril em cm", r.oscilacao > 0 && r.oscilacao < 20, r.oscilacao);
}

console.log("\n9. O contador mede as fases de cada repetição");
{
  const qs = [];
  const c = A.criarContador({ preferidos: ["joelho-e", "joelho-d"], aoContar: (n, q) => qs.push(q) });
  let t = 0;
  const quadro = (theta) => { c.processar(corpoLado(theta, 5 + (85 - theta) * 0.3, 5 + (85 - theta) * 0.35), t); t += 41; };
  for (let i = 0; i < 25; i++) quadro(85);
  for (let rep = 0; rep < 6; rep++) {
    for (let k = 0; k <= 48; k++) quadro(85 - 90 * (k / 48));        // desce em 2 s
    for (let k = 0; k <= 24; k++) quadro(-5 + 90 * (k / 24));        // sobe em 1 s
    for (let k = 0; k < 12; k++) quadro(85);
  }
  teste("contou as 6 repetições", c.estado().total === 6, c.estado().total);
  const q = qs[qs.length - 1] || {};
  teste("a qualidade traz ida e volta", q.ida > 0 && q.volta > 0, q);
  teste("descida (ida) mais longa que a subida (volta)", q.ida > q.volta * 1.4, q);
  teste("o estado traz a régua de tremor", typeof c.estado().minAmp === "number");
}

console.log("\n" + ok + " passou / " + falhou + " falhou");
process.exit(falhou ? 1 : 0);
