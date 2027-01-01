// A saúde que vem do Health Connect (o app Android). O pacote chega por link,
// então tudo é dado de fora: o teste cobra que lixo não entra, que um erro não
// apaga o que já estava na tela, e que o mesmo treino não vai duas vezes.
const html = require("./app").lerApp();
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f);
}
const PACOTE_ANDROID = "br.com.treinolivre.app", LINK_APK = "https://github.com/carlosjr81/Treino-Livre/releases/latest/download/treino-livre.apk";
eval(pedaco("// ---- SAÚDE: o que vem do Health Connect", "// ---- fim da saúde").replace(/^const (LINK_APK|PACOTE_ANDROID) .*$/gm, "") +
  "\nglobalThis.H = { semRepetir, lerPacoteSaude, juntarSaude, resumoSaude, treinosParaSaude, batimentoNosTreinos, b64UrlParaPadrao, padraoParaB64Url, diaLocal, analiseCoracao, resumoCurvaFc, textoRecuperacao, notaDisposicao, resolverComRelogio, registroDoRelogio, intervaloDoRegistro, pedacosTrocadosPeloRelogio };");

let ok = 0, mal = 0;
function teste(nome, esperado, obtido) {
  if (JSON.stringify(obtido) === JSON.stringify(esperado)) { ok++; console.log("  ok   " + nome.padEnd(62) + JSON.stringify(obtido)); }
  else { mal++; console.log("  X    " + nome.padEnd(62) + JSON.stringify(obtido) + ", esperava " + JSON.stringify(esperado)); }
}
// o mesmo par que o app usa (UTF-8 em base64)
const cod = (s) => Buffer.from(s, "utf8").toString("base64");
const dec = (s) => Buffer.from(s, "base64").toString("utf8");
const link = (obj) => H.padraoParaB64Url(cod(JSON.stringify(obj)));

const AGORA = new Date(2026, 9, 21, 15, 0).getTime();   // quarta, 21/10/2026, 15h
const DIA = 86400000;
const d = (i) => H.diaLocal(AGORA - i * DIA);

console.log("--- o link ---");
const bruto = cod(JSON.stringify({ v: 1, x: "çã??>>" }));
teste("base64url volta ao padrão", bruto, H.b64UrlParaPadrao(H.padraoParaB64Url(bruto)));
teste("base64url não tem + / =", false, /[+/=]/.test(H.padraoParaB64Url(bruto)));

console.log("\n--- o pacote ---");
teste("lixo não é pacote", null, H.lerPacoteSaude("%%%", dec));
teste("versão desconhecida não é pacote", null, H.lerPacoteSaude(link({ v: 2 }), dec));
const pac = H.lerPacoteSaude(link({
  v: 1, em: AGORA,
  dias: [
    { d: d(1), passos: 9500, m: 7100, kcal: 380, fc: 72, fcMin: 51, fcMax: 141 },
    { d: d(0), passos: 4200, m: 3000, kcal: 150, fc: 70, fcMin: 55, fcMax: 120 },
    { d: "ontem", passos: 1 },
    { d: d(2), passos: -5, fc: 900 },
  ],
  sono: [{ ini: AGORA - 15 * 3600000, fim: AGORA - 8 * 3600000 }, { ini: AGORA, fim: AGORA - 1 }],
  peso: [{ t: AGORA - 40 * DIA, kg: 84 }, { t: AGORA - DIA, kg: 81.5 }, { t: AGORA, kg: 5000 }],
  repouso: [{ t: AGORA - DIA, bpm: 58 }],
  spo2: [{ t: AGORA - 2 * DIA, pct: 95 }, { t: AGORA - DIA, pct: 97 }, { t: AGORA, pct: 40 }],
  vfc: [{ t: AGORA - 20 * DIA, ms: 90 }, { t: AGORA - 2 * DIA, ms: 60 }, { t: AGORA - DIA, ms: 40 }],
  atividades: [{ ini: AGORA - 5 * 3600000, fim: AGORA - 4 * 3600000, tipo: "corrida", nome: "Corrida", app: "com.sec.android.app.shealth", lixo: "<script>" }],
  enviados: ["t1"],
  fcTreinos: [{ id: "t2", medio: 128, max: 166, amostras: 300 }, { id: "t3", medio: 0, max: 0 }],
  codigo: "alert(1)",
}), dec);
teste("dia com data torta fica de fora", [d(1), d(0), d(2)], pac.dias.map((x) => x.d));
teste("número impossível vira vazio", [null, null], [pac.dias[2].passos, pac.dias[2].fc]);
teste("sono ao contrário fica de fora", 1, pac.sono.length);
teste("peso impossível fica de fora", 2, pac.peso.length);
teste("atividade: só os campos conhecidos", ["ini", "fim", "tipo", "nome", "app"], Object.keys(pac.atividades[0]));
teste("campo desconhecido não entra", undefined, pac.codigo);
teste("batimento do treino sem número fica de fora", ["t2"], pac.fcTreinos.map((x) => x.id));

console.log("\n--- juntar ---");
const antes = { em: 1, dias: [{ d: d(5), passos: 1 }], enviados: ["t0"] };
const junto = H.juntarSaude(antes, pac);
teste("a lista do que já foi enviado só cresce", ["t0", "t1"], junto.enviados);
teste("as leituras se somam: o dia antigo fica e os novos entram", 4, junto.dias.length);
teste("o mesmo dia lido de novo vale o número novo", 99, H.juntarSaude(junto, Object.assign({}, pac, { dias: [{ d: d(5), passos: 99 }] })).dias.find((x) => x.d === d(5)).passos);
teste("as pesagens de antes ficam", 2, H.juntarSaude({ peso: [{ t: 1, kg: 90 }] }, Object.assign({}, pac, { peso: [{ t: 2, kg: 89 }] })).peso.length);
const comErro = H.juntarSaude(junto, { em: 2, erro: "sem-permissao", enviados: [] });
teste("um erro não apaga o que estava na tela", [4, "sem-permissao", ["t0", "t1"]], [comErro.dias.length, comErro.erro, comErro.enviados]);
teste("a próxima leitura boa limpa o erro", null, H.juntarSaude(comErro, pac).erro);

console.log("\n--- o resumo ---");
const r = H.resumoSaude(H.juntarSaude({}, pac), AGORA);
teste("passos e km de hoje", [4200, 3], [r.passosHoje, r.kmHoje]);
teste("sete dias, o último é hoje", [7, d(0), 4200], [r.semana.length, r.semana[6].d, r.semana[6].passos]);
teste("média só dos dias com passos", 6850, r.mediaPassos);
teste("a noite conta no dia em que a pessoa acordou: 7 h", 420, r.ultimaNoite);
teste("peso: o último, e a diferença de um mês atrás", { kg: 81.5, dif: -2.5 }, { kg: r.peso.kg, dif: r.peso.dif });
teste("batimento de hoje", { med: 70, min: 55, max: 120 }, r.fcHoje);
teste("repouso", 58, r.repouso);
teste("oxigenação impossível fica de fora; a última e a média", { ultima: 97, t: AGORA - DIA, media: 96 }, r.spo2);
teste("VFC: a média é só da semana", { ultima: 40, t: AGORA - DIA, media: 50 }, r.vfc);
teste("sem leitura nenhuma, sem resumo", null, H.resumoSaude(null, AGORA));
const soPeso = H.resumoSaude({ dias: [], peso: [{ t: AGORA, kg: 80 }] }, AGORA);
teste("um peso só: sem diferença inventada", null, soPeso.peso.dif);

const M = 60000;
const dup = H.semRepetir([
  { ini: AGORA - 60 * M, fim: AGORA - 49 * M, app: "com.sec.android.app.shealth" },
  { ini: AGORA - 59 * M, fim: AGORA - 48 * M, app: "com.google.android.apps.fitness" },
  { ini: AGORA - 300 * M, fim: AGORA - 278 * M, app: "com.sec.android.app.shealth" },
  { ini: AGORA - 301 * M, fim: AGORA - 245 * M, app: "com.google.android.apps.fitness" },
]);
teste("a mesma caminhada em dois apps vira uma; durações bem diferentes ficam", 3, dup.length);

console.log("\n--- o que vai para o Health Connect ---");
const ex = { esteira: { cardio: "corrida" }, bike: { cardio: "bike" }, supino: {} };
const hist = [
  { id: "a", nome: "Peito", data: new Date(AGORA - 2 * 3600000).toISOString(), duracaoMin: 60, itens: [{ exercicioId: "supino" }, { exercicioId: "esteira" }] },
  { id: "b", nome: "Corrida", data: new Date(AGORA - DIA).toISOString(), duracaoMin: 30, itens: [{ exercicioId: "esteira" }] },
  { id: "c", nome: "Bike", data: new Date(AGORA - 2 * DIA).toISOString(), duracaoMin: 40, itens: [{ exercicioId: "bike" }], bpm: { medio: 130, max: 160 } },
  { id: "velho", nome: "X", data: new Date(AGORA - 40 * DIA).toISOString(), duracaoMin: 40, itens: [] },
];
const vai = H.treinosParaSaude(hist, ["b", "c"], (id) => ex[id], AGORA);
teste("mais de 30 dias fica de fora; o de 2 dias com cinta ainda busca a curva do relógio", ["a", "b", "c"], vai.map((x) => x.id));
teste("enviado, com batimento e com mais de 3 dias, sem curva: não vai mais", [], H.treinosParaSaude([{ ...hist[2], data: new Date(AGORA - 5 * DIA).toISOString() }], ["c"], (id) => ex[id], AGORA).map((x) => x.id));
teste("com a curva já guardada: não vai mais", [], H.treinosParaSaude([{ ...hist[2], fcRelogio: { ini: 1, p: 15, v: [1] } }], ["c"], (id) => ex[id], AGORA).map((x) => x.id));
teste("musculação com esteira no fim é musculação", "musculacao", vai[0].tipo);
teste("só esteira é corrida", "corrida", vai[1].tipo);
teste("o já enviado vai só buscar batimento (não grava de novo)", [true, false, false], vai.map((x) => x.g));
teste("o começo é o fim menos a duração", 60 * 60000, vai[0].fim - vai[0].ini);

console.log("\n--- o batimento do relógio nos treinos ---");
const b = H.batimentoNosTreinos(hist, [{ id: "a", medio: 121.4, max: 150, amostras: 200 }, { id: "c", medio: 90, max: 100 }]);
teste("o treino sem batimento ganha o do relógio", { medio: 121, max: 150, amostras: 200, fonte: "relogio" }, b.historico[0].bpm);
teste("o treino que já tinha batimento fica com o dele", 130, b.historico[2].bpm.medio);
teste("conta quantos mudaram", 1, b.mudou);
teste("nada a mudar: a mesma lista (sem regravar)", true, H.batimentoNosTreinos(hist, []).historico === hist);

console.log("\n--- a curva do relógio e o coração no treino ---");
{
  // um treino de 30 min que acabou em FIM; a curva vai 3 min além, em blocos de 15 s
  const FIM = AGORA - DIA, INI = FIM - 30 * 60000, P = 15;
  const n = Math.floor((FIM + 180000 - INI) / 1000 / P) + 1;
  const v = [];
  for (let k = 0; k < n; k++) {
    const t = INI + k * P * 1000;
    let b = t <= FIM ? 100 + Math.round(60 * (t - INI) / (FIM - INI)) : 160 - Math.round((t - FIM) / 1000 / 2);
    if (k % 7 === 3 && t < FIM) b = 0;          // buracos de medida
    v.push(b);
  }
  const pacote = Buffer.from(JSON.stringify({ v: 1, em: AGORA, fcTreinos: [
    { id: "z", c: { ini: INI, p: P, v: v.join(",") } },
    { id: "lixo", c: { ini: INI, p: P, v: "999,abc,10" } },
    { id: "pouco", medio: 120, max: 140, c: { ini: INI, p: P, v: "0,0,120" } },
  ] })).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const lido = H.lerPacoteSaude(pacote, (x) => Buffer.from(x, "base64").toString("utf8"));
  teste("a curva chega (só os números de batimento possíveis)", [true, n], [!!lido.fcTreinos[0].curva, lido.fcTreinos[0].curva.v.length]);
  teste("curva de lixo sem média não entra; com média, entra sem a curva curta", ["z", "pouco"], lido.fcTreinos.map((x) => x.id));
  teste("menos de 3 medidas não vira curva", null, lido.fcTreinos[1].curva);
  const reg = { id: "z", nome: "Pernas", data: new Date(FIM).toISOString(), duracaoMin: 30, itens: [
    { exercicioId: "agacho", series: [{ peso: 80, reps: 10, t: FIM - 3 * 60000 }, { peso: 80, reps: 10, t: FIM - 60000 }] },
    { exercicioId: "rosca", series: [{ peso: 10, reps: 12, t: INI + 5 * 60000 }] },
  ] };
  const b2 = H.batimentoNosTreinos([reg, { ...reg, id: "cinta", bpm: { medio: 99, max: 120 } }], [{ id: "z", curva: lido.fcTreinos[0].curva }, { id: "cinta", curva: lido.fcTreinos[0].curva }]);
  teste("sem média do relógio, a média sai da curva (só o tempo do treino)", true, b2.historico[0].bpm.medio > 120 && b2.historico[0].bpm.medio < 140 && b2.historico[0].bpm.fonte === "relogio");
  teste("com a cinta, o batimento dela fica e a curva entra junto", [99, true], [b2.historico[1].bpm.medio, !!b2.historico[1].fcRelogio]);
  const zonas = [{ de: 0.5 }, { de: 0.6 }, { de: 0.7 }, { de: 0.8 }, { de: 0.9 }];
  const an = H.analiseCoracao(b2.historico[0], 180, 60, zonas, (id) => id);
  teste("médio, pico e mínimo do tempo do treino", [true, 160, true], [an.medio > 120 && an.medio < 140, an.max, an.min <= 101]);
  teste("o tempo nas zonas soma o que foi medido", true, Math.abs(an.zonas.reduce((a, b) => a + b, 0) - Math.round(an.pontos.length * 15 / 60)) <= 2);
  teste("a cobertura conta os buracos", true, an.cobertura > 0.8 && an.cobertura < 0.9);
  teste("a recuperação: do pico do fim ao 1 minuto depois", true, !!an.recuperacao && an.recuperacao.queda >= 20 && an.recuperacao.queda <= 40);
  teste("o exercício do fim puxou mais o coração que o do começo", ["agacho", "rosca"], an.exercicios.map((e) => e.id));
  teste("a deriva do treino de 30 min sobe", true, an.deriva > 5);
  teste("TRIMP positivo", true, an.trimp > 0);
  teste("sem a idade, FC máxima estimada e nunca abaixo do pico", [true, true], (() => { const a = H.analiseCoracao(b2.historico[0], 0, 0, zonas); return [a.estimada, a.fcMax >= 160]; })());
  teste("treino sem curva: nada a analisar", null, H.analiseCoracao(reg, 180, 60, zonas));
  const pv = Buffer.from(JSON.stringify({ v: 1, em: AGORA, resp: [{ t: AGORA - DIA, rpm: 14.2 }, { t: AGORA, rpm: 900 }], vo2: [{ t: AGORA - DIA, ml: 44.6 }],
    fcTreinos: [{ id: "so-vitais", x: { resp: 27.4, respMax: 36, spo2: 96.5, spo2Min: 140, passos: 1830, kcal: 412, lixo: 5 } }] })).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const lv = H.lerPacoteSaude(pv, (x) => Buffer.from(x, "base64").toString("utf8"));
  teste("a respiração e o VO2máx do dia a dia (sem número impossível)", [[14.2], [44.6]], [lv.resp.map((x) => x.rpm), lv.vo2.map((x) => x.ml)]);
  teste("o treino só com o que o relógio mediu (respiração, oxigênio...) entra", { resp: 27.4, respMax: 36, spo2: 96.5, passos: 1830, kcal: 412 }, lv.fcTreinos[0].extras);
  const bv = H.batimentoNosTreinos([{ id: "so-vitais", data: new Date(AGORA).toISOString(), itens: [] }], lv.fcTreinos);
  teste("e vai para o registro, sem inventar batimento", [true, false], [!!bv.historico[0].vitaisRelogio, !!bv.historico[0].bpm]);
  teste("a frase da recuperação", "desceu 25 bpm em 1 minuto: uma recuperação rápida", H.textoRecuperacao({ queda: 25 }));
}

console.log("\n--- os óculos Meta ---");
eval(pedaco("// ---- ÓCULOS META", "// ---- fim dos óculos").replace(/^const /gm, "var ") + "\nglobalThis.O = { novaChaveOculos, linkOculos, enderecoOculos, ESTADOS_OCULOS };");
const ch = O.novaChaveOculos();
teste("a chave: 24 letras hexadecimais, sorteada a cada vez", [true, false], [/^[0-9a-f]{24}$/.test(ch), ch === O.novaChaveOculos()]);
teste("o link abre o app pelo esquema treinolivre://oculos, com a chave", true, O.linkOculos(ch).startsWith("intent://oculos?k=" + ch + "#Intent;scheme=treinolivre;package=br.com.treinolivre.app;"));
teste("sem o app, o Chrome baixa o APK", true, O.linkOculos(ch).includes("S.browser_fallback_url=" + encodeURIComponent("https://github.com/carlosjr81/Treino-Livre/releases/latest/download/treino-livre.apk")));
teste("o quadro vem só do próprio aparelho (127.0.0.1)", "http://127.0.0.1:47890/quadro.jpg?k=" + ch, O.enderecoOculos("/quadro.jpg", ch));
teste("todo estado que o app manda tem frase", true, ["iniciando", "registrando", "permissao", "procurando", "conectando", "transmitindo", "sem-oculos", "sem-permissao", "erro"].every((e) => !!O.ESTADOS_OCULOS[e]));


console.log("\n--- como o corpo acordou (a nota do dia) ---");
{
  const ag = 1800000000000, D = 864e5, Hh = 3600e3;
  const base = (vfcHoje, repHoje, sonoH) => {
    const s = { vfc: [], repouso: [], sono: [] };
    for (let d = 1; d <= 10; d++) { s.vfc.push({ t: ag - d * D - 3 * Hh, ms: 45 }); s.repouso.push({ t: ag - d * D - 3 * Hh, bpm: 60 }); }
    if (vfcHoje) s.vfc.push({ t: ag - 3 * Hh, ms: vfcHoje });
    if (repHoje) s.repouso.push({ t: ag - 3 * Hh, bpm: repHoje });
    if (sonoH) s.sono.push({ ini: ag - 3 * Hh - sonoH * Hh, fim: ag - 3 * Hh });
    return s;
  };
  teste("sem saúde, sem nota", null, H.notaDisposicao(null, ag));
  teste("com uma parte só, sem nota (é pouco para dizer algo)", null, H.notaDisposicao(base(50, 0, 0), ag));
  const bom = H.notaDisposicao(base(58, 54, 8), ag);
  teste("VFC acima, repouso abaixo e 8 h de sono: descansado", ["alta", true], [bom.faixa.id, bom.nota >= 70]);
  const ruim = H.notaDisposicao(base(32, 68, 5), ag);
  teste("VFC abaixo, repouso acima e noite curta: pedindo calma", ["baixa", true], [ruim.faixa.id, ruim.nota < 45]);
  const igual = H.notaDisposicao(base(45, 60, 7), ag);
  teste("tudo na média: em ordem", "media", igual.faixa.id);
  teste("a régua é a média da própria pessoa (a de hoje fica fora)", "Variabilidade do coração: 58 ms (sua média: 45)", bom.partes[0].txt);
  teste("medida de ontem à tarde não é a da noite (passou de 20 h)", null,
    H.notaDisposicao({ vfc: [{ t: ag - 30 * Hh, ms: 60 }].concat(base(0, 0, 0).vfc), repouso: base(0, 0, 0).repouso.concat([{ t: ag - 30 * Hh, bpm: 50 }]), sono: [] }, ag));
  teste("nunca 'liberado' nem 'prescrição' nas frases", false, /liberad|prescri|personal/i.test(JSON.stringify([bom, ruim, igual].map((x) => x.faixa))));
  teste("a faixa baixa manda procurar um médico se algo estiver fora do normal", true, /médico/.test(ruim.faixa.frase));
}
// ---- O relógio conserta a corrida (2026-12-06h) ----
{
  globalThis.ehCardio = (s) => !!(s && (s.mod || s.vel));
  const EX = { "caminhada-rua": { id: "caminhada-rua", nome: "Caminhada na rua", cardio: "rua-caminhada" }, "corrida-rua": { id: "corrida-rua", nome: "Corrida na rua", cardio: "rua-corrida" },
    "esteira-caminhada": { id: "esteira-caminhada", nome: "Caminhada na esteira", cardio: "caminhada" }, supino: { id: "supino", nome: "Supino" } };
  const exPorId = (id) => EX[id];
  const T = AGORA - 3 * 3600000;   // a caminhada: 3 h atrás, 60 min, 5,2 km
  const rel = { ini: T, fim: T + 60 * 60000, tipo: "caminhada", nome: "Caminhada", app: "com.sec.android.app.shealth",
    x: { m: 5200, passos: 7100, kcal: 310 }, fc: { medio: 112, max: 138 } };
  // o app: dois pedaços (reiniciou no meio), 1,1 km e 0,4 km
  const p1 = { id: "a1", data: new Date(T + 60000).toISOString(), duracaoMin: 12, itens: [{ exercicioId: "caminhada-rua", series: [{ segundos: "720", mod: "rua-caminhada", km: "1.1" }] }], rota: { km: 1.1, ms: 720000 } };
  const p2 = { id: "a2", data: new Date(T + 40 * 60000).toISOString(), duracaoMin: 5, itens: [{ exercicioId: "caminhada-rua", series: [{ segundos: "300", mod: "rua-caminhada", km: "0.4" }] }], rota: { km: 0.4, ms: 300000 } };
  const outro = { id: "b", data: new Date(T - DIA).toISOString(), duracaoMin: 50, itens: [{ exercicioId: "supino", series: [{ peso: "60", reps: "10" }] }] };
  const R = (h, at, fora) => H.resolverComRelogio(h, at || [rel], exPorId, AGORA, fora || {});
  const ids = (x) => [x.adicionar.map((a) => a.reg.id), x.remover.map((r) => r.reg.id)];
  // 2026-12-14a: o app gravou algo na hora, mesmo pela metade, o app vale
  teste("relogio: pela metade, ficam os pedacos do app", [[], []], ids(R([p1, p2, outro])));
  const c = R([outro]);
  const r = c.adicionar[0].reg;
  teste("relogio: registro com km, tempo, batimento e passos", ["5.2", "3600", 112, 7100, "hc-" + T], [r.itens[0].series[0].km, r.itens[0].series[0].segundos, r.bpm.medio, r.rota.passos, r.id]);
  teste("relogio: a janela do registro novo e a do relogio", [T, T + 3600000], [H.intervaloDoRegistro(r).ini, H.intervaloDoRegistro(r).fim]);
  teste("relogio: depois de aplicado, nada mais a fazer", [[], []], ids(R([r, outro])));
  teste("relogio: a mesma atividade em dois apps entra uma vez", 1, R([outro], [rel, Object.assign({}, rel, { ini: T + 30000, app: "com.google.android.apps.fitness" })]).adicionar.length);
  teste("relogio: apagado pela pessoa nao volta", [[], []], ids(R([outro], null, { ["hc-" + T]: true })));
  const bom = { id: "c", data: new Date(T).toISOString(), duracaoMin: 60, itens: [{ exercicioId: "caminhada-rua", series: [{ segundos: "3540", mod: "rua-caminhada", km: "5.1" }] }], rota: { km: 5.1, ms: 3540000 } };
  teste("relogio: o app gravou bem, fica o do app", [[], []], ids(R([bom])));
  teste("relogio: o app salvou depois do relogio, completo: sai o do relogio", [[], ["hc-" + T]], ids(R([bom, r])));
  teste("relogio: o app salvou depois, pela metade: sai o do relogio", [[], ["hc-" + T]], ids(R([r, p1])));
  // ao ar livre, o app com o mapa vale mais (2026-12-07f): metade ou mais, fica
  const meio = { id: "m", data: new Date(T + 60000).toISOString(), duracaoMin: 35, itens: [{ exercicioId: "caminhada-rua", series: [{ segundos: "2100", mod: "rua-caminhada", km: "2.8" }] }], rota: { km: 2.8, ms: 2100000 } };
  teste("relogio: o app com o mapa cobrindo metade fica", [[], []], ids(R([meio])));
  teste("relogio: sem o mapa, o app ainda vale", [[], []], ids(R([Object.assign({}, meio, { rota: { km: 2.8, ms: 2100000, semTraco: true } })])));
  const gym = { id: "g", data: new Date(T + 70 * 60000).toISOString(), duracaoMin: 80, itens: [{ exercicioId: "supino", series: [{ peso: "60", reps: "10" }] }] };
  teste("relogio: nunca mexe no treino da academia", [[], []], ids(R([gym])));
  teste("relogio: nao gravou, entra sozinho", [["hc-" + T], []], ids(R([outro])));
  const est = { id: "e", data: new Date(T + 30 * 60000).toISOString(), duracaoMin: 30, itens: [{ exercicioId: "esteira-caminhada", series: [{ segundos: "1800", mod: "caminhada", vel: "5" }] }] };
  teste("relogio: a esteira do app (conectada ou pelo ▶) nunca é trocada", [[], []], ids(R([est])));
  teste("relogio: a esteira do app tira o registro do relogio que entrou antes", [[], ["hc-" + T]], ids(R([est, r])));
  const est2 = Object.assign({}, est, { id: "e2", data: new Date(T + 8 * 60000).toISOString(), duracaoMin: 6 });
  teste("relogio: até um pedaço curto da esteira vence o relogio", [[], []], ids(R([est2])));
  const lix = [{ reg: Object.assign({}, est, { trocadoRelogio: true }), em: AGORA }, { reg: Object.assign({}, outro, { trocadoRelogio: true }), em: AGORA }, { reg: Object.assign({}, est2), em: AGORA }];
  teste("relogio: o que o relogio trocou antes volta (só da mesma hora, só o marcado)", ["e"], H.pedacosTrocadosPeloRelogio(r, lix).map((x) => x.id));
  teste("relogio: mais de 7 dias fica fora", 0, R([], [Object.assign({}, rel, { ini: T - 9 * DIA, fim: T - 9 * DIA + 3600000 })]).adicionar.length);
  teste("relogio: menos de 5 min fica fora", 0, R([], [Object.assign({}, rel, { fim: T + 3 * 60000 })]).adicionar.length);
  teste("relogio: yoga fica fora", 0, R([], [Object.assign({}, rel, { tipo: "yoga" })]).adicionar.length);
  // o pacote: lixo na medida nao entra
  const pac = H.lerPacoteSaude(link({ v: 1, atividades: [{ ini: T, fim: T + 3600000, tipo: "caminhada", nome: "Caminhada", app: "x", x: { m: 5200, passos: -3, kcal: "x" }, medio: 112, max: 999 }] }), dec);
  teste("relogio: o pacote aceita a distancia e recusa lixo", [5200, undefined, undefined], [pac.atividades[0].x.m, pac.atividades[0].x.passos, pac.atividades[0].fc]);
}
console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
