// O profissional de Educação Física e os alunos (2026-11-28za).
//
// O que este teste cobra:
//   1. O CREF é lido de vários jeitos e recusado sem número ou sem estado.
//   2. O código de convite não tem letra que se confunde, e o link também serve.
//   3. O treino que vai ao aluno leva observação, descanso, bi-set e drops, e
//      o que chega é conferido campo a campo (é dado vindo de fora).
//   4. O resumo do aluno conta os treinos certos e nunca leva a localização.
//   5. A situação do aluno e os números da carteira são a mesma régua.
//   6. O aluno só entra pelo profissional com a chave do dono e o profissional aprovado.
//   7. O resumo para a IA leva só o primeiro nome e a inicial.
//   8. As regras versão 8 e o texto: nada de "personal" nem de "prescrição" no que o app diz.
const fs = require("fs");
const path = require("path");
const html = require("./app").lerApp();
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f);
}
eval(pedaco("const CONDICOES_PROFISSIONAL = {", "const GUIA_CONECTAR = [") +
  pedaco("// ---------------- PROFISSIONAL E ALUNOS: AS CONTAS", "// ---------------- FIM DE PROFISSIONAL E ALUNOS") +
  "\nglobalThis.P = { CONDICOES_PROFISSIONAL, CONSENTIMENTO_ALUNO, UFS_BR, normalizarCref, novoCodigoConvite, lerCodigoConvite, LETRAS_CONVITE, pacoteParaAluno, lerPacoteAluno," +
  " resumoProgressoAluno, situacaoAluno, resumoCarteira, filtroAluno, textoCarteiraParaIA, csvAlunos, alunoLiberadoPorProf, profissionalEntra, permissoesDoProf, quemMontaAluno, alunosAtivosPorProf, limiteAlunosDoProf, resumoProfissionais, nomeCurto, PLANOS_PROF_PADRAO, lerPlanosProf, planoProfDoProf, textoPedidoPlanoProf, RETORNO_TREINO, retornoValido, atencaoHoje, novosRecados, recadoValido, normalizarCrn, areaDoProf, metasParaPacote, lerPacoteMetas, resumoNutriAluno, aderenciaMetas, CONDICOES_NUTRI, CONSENTIMENTO_NUTRI, AREAS_PROF };");
eval(pedaco("function metasNutriNoDia(", "function metaDoDia(") + "\nglobalThis.MN = metasNutriNoDia;");
eval(pedaco("// O código de barras (2026-11-28zc)", "// FIM DO CÓDIGO DE BARRAS") + "\nglobalThis.CB = { rotuloDoOpenFood, codigoBarrasValido };");
const CB = globalThis.CB;
const P = globalThis.P;
let ok = 0, mal = 0;
function teste(nome, esperado, obtido) {
  const a = String(JSON.stringify(esperado)), b = String(JSON.stringify(obtido));
  if (a === b) { ok++; console.log("  ok   " + nome.padEnd(66) + b.slice(0, 70)); }
  else { mal++; console.log("  X    " + nome.padEnd(66) + b + "\n         esperava " + a); }
}
const DIA = 864e5, agora = new Date("2026-11-28T12:00:00").getTime();

console.log("--- o CREF ---");
teste("123456-G/SP", "123456-G/SP", (P.normalizarCref("123456-G/SP") || {}).texto);
teste("cref 12345 p rj (completa com zero, lê a letra e o estado)", "012345-P/RJ", (P.normalizarCref("cref 12345 p rj") || {}).texto);
teste("só o número, com o estado do campo", "001234-G/MG", (P.normalizarCref("1234", "mg") || {}).texto);
teste("sem número: recusa", null, P.normalizarCref("CREF", "SP"));
teste("estado que não existe: recusa", null, P.normalizarCref("123456", "XX"));

console.log("--- o convite ---");
let seq = 0;
const cod = P.novoCodigoConvite(() => (seq++ % 7) / 7);
teste("6 letras, todas do alfabeto sem as que se confundem", true, cod.length === 6 && cod.split("").every((c) => P.LETRAS_CONVITE.indexOf(c) >= 0));
teste("sem O, 0, I e 1 no alfabeto", true, !/[O0I1]/.test(P.LETRAS_CONVITE));
teste("o código minúsculo e com espaço vale", "K7MP4Q", P.lerCodigoConvite(" k7mp4q "));
teste("o link inteiro vale", "K7MP4Q", P.lerCodigoConvite("https://carlosjr81.github.io/Treino-Livre/#aluno=K7MP4Q"));
teste("com letra que não existe: recusa", null, P.lerCodigoConvite("K7MP4O"));
teste("curto: recusa", null, P.lerCodigoConvite("ABC"));

console.log("--- o treino que vai ao aluno ---");
const fichas = [{ nome: "A", itens: [{ exercicioId: "supino", series: 4, reps: "8-10", obs: "desce controlando", descanso: 120, conjunto: "c1", drops: 1 }, { exercicioId: "custom-x", series: 3, reps: 12 }] }, { nome: "vazia", itens: [] }];
const pac = P.pacoteParaAluno("Hipertrofia", fichas, [{ id: "custom-x", nome: "Remada da academia", foto: true }, { id: "custom-y", nome: "outro" }]);
teste("só as fichas com exercícios", 1, pac.fs.length);
teste("leva obs, descanso, bi-set e drops", { e: "supino", s: 4, r: "8-10", o: "desce controlando", d: 120, c: "c1", dr: 1 }, pac.fs[0].i[0]);
teste("leva só o exercício próprio usado, sem a foto", [{ id: "custom-x", nome: "Remada da academia" }], pac.x);
const lido = P.lerPacoteAluno(JSON.stringify(pac));
teste("o que chega é lido igual", pac.fs[0].i[0], lido.fs[0].i[0]);
teste("JSON quebrado: nada", null, P.lerPacoteAluno("{xx"));
teste("sem fichas: nada", null, P.lerPacoteAluno({ pn: "x", fs: [] }));
const torto = P.lerPacoteAluno({ pn: "x", fs: [{ n: "A", i: [{ e: "supino", s: 999, d: 99999, dr: 9 }, { e: 5 }] }] });
teste("números absurdos viram o teto, item sem exercício sai", [20, 600, 3, 1], [torto.fs[0].i[0].s, torto.fs[0].i[0].d, torto.fs[0].i[0].dr, torto.fs[0].i.length]);

console.log("--- o resumo do aluno ---");
const hist = [
  { nome: "A", data: agora - 1 * DIA, duracaoMin: 60, itens: [{ exercicioId: "supino", series: [{ peso: 40, reps: 10, aquec: true }, { peso: 80, reps: 10 }, { peso: 80, reps: 8 }] }] },
  { nome: "Corrida", data: agora - 3 * DIA, duracaoMin: 30, itens: [{ exercicioId: "corrida", series: [{ segundos: 1800, km: 5 }] }], rota: { km: 0, lat: -23, pontos: "xx" } },
  { nome: "B", data: new Date(agora - 20 * DIA).toISOString(), duracaoMin: 50, itens: [] },
];
const med = [{ data: new Date(agora - 40 * DIA).toISOString(), peso: 84 }, { data: new Date(agora - 2 * DIA).toISOString(), peso: 82.5 }];
const r = P.resumoProgressoAluno(hist, med, agora);
teste("treinos em 7 e em 30 dias", [2, 3], [r.t7, r.t30]);
teste("o último treino", agora - DIA, r.ult);
teste("séries sem o aquecimento, volume sem o aquecimento", [2, 1440], [r.ultimos[0].s, r.ultimos[0].v]);
teste("km da corrida", 5, r.ultimos[1].km);
teste("a maior carga do exercício", 80, r.ultimos[0].exs[0].top);
teste("peso e a variação em 30 dias", { kg: 82.5, dif30: -1.5 }, { kg: r.peso.kg, dif30: r.peso.dif30 });
teste("semanas (da mais antiga para a de agora)", [0, 1, 0, 2], r.semanas);
teste("nunca leva a localização", false, /lat|lng|pontos/.test(JSON.stringify(r)));

console.log("--- a situação do aluno e a carteira ---");
const v = (o) => Object.assign({ status: "ativo", consente: true, alunoNome: "Ana Paula Souza" }, o);
const pr = (dias) => ({ ult: agora - dias * DIA, t7: 2, t30: 8 });
const ent = (validadeDias, o) => Object.assign({ nome: "Treino A", em: agora - 10 * DIA, validade: validadeDias === null ? 0 : agora + validadeDias * DIA }, o || {});
const alunos = [
  { vinculo: v(), entregas: [ent(20)], progresso: pr(1) },                     // em dia
  { vinculo: v(), entregas: [ent(-2)], progresso: pr(1) },                     // vencido
  { vinculo: v(), entregas: [ent(3)], progresso: pr(10) },                     // vence + sumido
  { vinculo: v(), entregas: [], progresso: pr(1) },                            // sem treino
  { vinculo: v({ consente: false }), entregas: [ent(20)], progresso: null },   // sem dados
  { vinculo: v({ ate: agora + 3 * DIA }), entregas: [ent(20)], progresso: pr(1) }, // plano vence
  { vinculo: v({ status: "saiu" }), entregas: [ent(20)], progresso: pr(1) },   // fora
];
teste("situações", ["emDia", "vencido", "sumido", "semTreino", "semDados", "planoVence", "inativo"], alunos.map((a) => P.situacaoAluno(a, agora).id));
teste("vence e sumido juntos aparecem os dois", ["vence", "sumido"], P.situacaoAluno(alunos[2], agora).flags);
teste("o treino arquivado não conta", "semTreino", P.situacaoAluno({ vinculo: v(), entregas: [ent(20, { arquivada: true })], progresso: pr(1) }, agora).id);
const rc = P.resumoCarteira(alunos, agora);
teste("a carteira", { total: 7, ativos: 6, emDia: 1, vencido: 1, vence: 1, semTreino: 1, sumido: 1, planoVence: 1, semDados: 1 },
  { total: rc.total, ativos: rc.ativos, emDia: rc.emDia, vencido: rc.vencido, vence: rc.vence, semTreino: rc.semTreino, sumido: rc.sumido, planoVence: rc.planoVence, semDados: rc.semDados });
teste("cada número bate com o filtro dele", true, ["ativos", "emDia", "vencido", "vence", "semTreino", "sumido", "planoVence", "semDados"].every((f) => alunos.filter((a) => P.filtroAluno(a, f, agora)).length === rc[f]));

console.log("--- o acesso do aluno pelo profissional ---");
const vs = [{ prof: "p1", status: "ativo" }];
teste("com o profissional aprovado e com plano: o aluno entra sem pagar (o padrão)", true, P.alunoLiberadoPorProf(vs, { p1: { status: "aprovado", plano: "start" } }, {}));
teste("o dono desliga (alunoViaProf2 false): não", false, P.alunoLiberadoPorProf(vs, { p1: { status: "aprovado", plano: "start" } }, { alunoViaProf2: false }));
teste("o alunoViaProf antigo não vale mais", true, P.alunoLiberadoPorProf(vs, { p1: { status: "aprovado", plano: "start" } }, { alunoViaProf: false }));
teste("sem plano marcado, ou com o plano vencido: o aluno paga", [false, false, true], [P.alunoLiberadoPorProf(vs, { p1: { status: "aprovado" } }, {}), P.alunoLiberadoPorProf(vs, { p1: { status: "aprovado", plano: "pro", planoAte: Date.now() - 1000 } }, {}), P.alunoLiberadoPorProf(vs, { p1: { status: "aprovado", plano: "pro", planoAte: Date.now() + 864e5 } }, {})]);
// o profissional aprovado entra sem passar pela tela de planos (2026-12-16a), só com a parte dele aberta
teste("profissional aprovado com a parte aberta: entra", [true, true, true], [[{ status: "aprovado" }, { modoProf: true, profTreino: true }], [{ status: "aprovado", tipo: "nutri" }, { modoProf: true, profNutri: true }], [{ status: "aprovado", tipo: "academia" }, { modoProf: true, profAcad: true }]].map(([p, c]) => P.profissionalEntra(p, c)));
teste("pendente, parte fechada ou porta fechada: não", [false, false, false, false], [[{ status: "pendente" }, { modoProf: true, profTreino: true }], [{ status: "aprovado" }, { modoProf: true, profNutri: true }], [{ status: "aprovado" }, { modoProf: false, profTreino: true }], [null, { modoProf: true, profTreino: true }]].map(([p, c]) => P.profissionalEntra(p, c)));
teste("profissional pendente ou bloqueado: não", [false, false], ["pendente", "bloqueado"].map((s) => P.alunoLiberadoPorProf(vs, { p1: { status: s, plano: "start" } }, {})));
teste("a ficha do profissional vence o padrão: alunos dele entram, os do outro pagam", [true, false],
  [P.alunoLiberadoPorProf(vs, { p1: { status: "aprovado", plano: "start", alunoGratis: true } }, { alunoViaProf2: false }), P.alunoLiberadoPorProf(vs, { p1: { status: "aprovado", plano: "start", alunoGratis: false } }, {})]);
teste("sem ficha, segue o padrão do dono (o Jarvis nasce desligado)", [{ jarvis: true, gratis: true, marca: false }, { jarvis: false, gratis: false, marca: true }],
  [P.permissoesDoProf({}, { jarvisProf: true, marcaProf: false }), P.permissoesDoProf({ tipo: "nutri" }, { quemTreino: "jarvis", alunoViaProf2: false })].map((x) => ({ jarvis: x.jarvis, gratis: x.gratis, marca: x.marca })));
teste("o dono libera o Jarvis para um e não para o outro", [true, false], [P.permissoesDoProf({ jarvis: true }, {}).jarvis, P.permissoesDoProf({ jarvis: false }, { jarvisProf: true }).jarvis]);
teste("o monta jarvis antigo conta como liberado", true, P.permissoesDoProf({ monta: "jarvis" }, {}).jarvis);
teste("quem monta é sempre o profissional", "prof", P.permissoesDoProf({ monta: "jarvis" }, {}).monta);
teste("o que é dele e o que é padrão", { jarvis: true, gratis: false, marca: true }, P.permissoesDoProf({ monta: "jarvis", alunoGratis: null, podeMarca: false }, {}).proprio);
teste("por aluno: o Jarvis só com ele liberado e ligado no aluno", ["jarvis", "prof", "prof", "prof"],
  [P.quemMontaAluno(true, { monta: "jarvis" }), P.quemMontaAluno(false, { monta: "jarvis" }), P.quemMontaAluno(true, { monta: "prof" }), P.quemMontaAluno(true, {})]);
teste("vínculo pausado: não", false, P.alunoLiberadoPorProf([{ prof: "p1", status: "pausado" }], { p1: { status: "aprovado" } }, { alunoViaProf: true }));
teste("o limite: o do profissional vence o padrão; 0 é sem limite", [15, 30, 0], [P.limiteAlunosDoProf({ limite: 15 }, { limiteAlunos: 30 }), P.limiteAlunosDoProf({}, { limiteAlunos: 30 }), P.limiteAlunosDoProf({}, {})]);
teste("alunos ativos por profissional", { p1: 2 }, P.alunosAtivosPorProf([{ prof: "p1", status: "ativo" }, { prof: "p1", status: "ativo" }, { prof: "p2", status: "encerrado" }]));
teste("o resumo do dono", { total: 3, pendente: 1, aprovado: 1, bloqueado: 1, recusado: 0, alunos: 2 },
  P.resumoProfissionais([{ status: "pendente" }, { status: "aprovado" }, { status: "bloqueado" }], [{ prof: "a", status: "ativo" }, { prof: "a", status: "ativo" }]));

console.log("--- o resumo para a IA e a planilha ---");
const ia = P.textoCarteiraParaIA(alunos, agora);
teste("só o primeiro nome e a inicial", true, /Ana S\./.test(ia) && !/Paula|Souza/.test(ia));
teste("quem saiu não vai", 6, ia.split("\n").filter((l) => l.indexOf("- ") === 0).length);
teste("nome curto de uma palavra", "Bia", P.nomeCurto("Bia"));
const csv = P.csvAlunos(alunos, agora);
teste("a planilha com ponto e vírgula e o BOM", true, csv.charCodeAt(0) === 0xFEFF && csv.split("\r\n")[0].indexOf("Nome;E-mail;Situação") === 1);

console.log("--- as regras e o texto ---");
const regras = fs.readFileSync(path.join(__dirname, "..", "firebase", "firestore.rules"), "utf8");
teste("regras v8: as cinco coleções", true, ["profissionais", "convites", "vinculos", "entregas", "progresso"].every((c) => regras.indexOf("match /" + c + "/") >= 0));
teste("o status do profissional só o dono muda", true, /match \/profissionais[\s\S]*?affectedKeys\(\)\.hasOnly\(\['nome', 'cref', 'crn', 'uf', 'whats', 'marca', 'marcaLogo', 'marcaEm', 'marcaCores'[^\]]*\]\)/.test(regras) && !/match \/profissionais[\s\S]*?affectedKeys\(\)\.hasOnly\(\[[^\]]*'status'/.test(regras.slice(regras.indexOf("match /profissionais"), regras.indexOf("match /convites"))));
teste("o progresso exige o consentimento", true, /match \/progresso[\s\S]*?consente == true/.test(regras));
teste("o profissional não reativa quem saiu", true, /resource\.data\.status != 'saiu'/.test(regras));
const textos = JSON.stringify(P.CONDICOES_PROFISSIONAL) + JSON.stringify(P.CONSENTIMENTO_ALUNO) + pedaco("// ================= O PROFISSIONAL E OS ALUNOS: AS TELAS", "function TelaPainelUsuarios(");
teste("nada de \"personal\" nem de \"prescrição\" no que o app diz", false, /personal|prescri/i.test(textos));
teste("as condições citam a lei do profissional", true, /9\.696/.test(JSON.stringify(P.CONDICOES_PROFISSIONAL)));
const falso = fs.readFileSync(path.join(__dirname, "firebase-falso.js"), "utf8");
teste("o Firebase de mentira conhece as cinco coleções", true, /"profissionais", "convites", "vinculos", "entregas", "progresso"/.test(falso));

console.log("--- os planos do profissional ---");
teste("a sugestão: nove planos, de 5 a 1.000 alunos, sem plano sem limite", [5, 20, 50, 100, 200, 400, 600, 800, 1000], P.lerPlanosProf({}).map((p) => p.alunos));
teste("o preço por aluno cai em toda a escada", true, P.PLANOS_PROF_PADRAO.every((p, i, a) => !i || p.mes / p.alunos < a[i - 1].mes / a[i - 1].alunos));
teste("os preços salvos antes (planosProf2) não valem mais", 29.99, P.lerPlanosProf({ planosProf2: JSON.stringify([{ id: "start", mes: 19.9 }]) })[0].mes);
teste("regra do dono: nenhum preço abaixo de R$ 29,99, nem o Duo", true, P.lerPlanosProf({}).concat(P.lerPlanosProf({}, "duo")).every((p) => p.mes >= 29.99 && p.ano >= 29.99) && P.lerPlanosProf({ planosProf3: JSON.stringify([{ id: "start", mes: 9.9 }]) })[0].mes === 29.99);
teste("o anual sai mais barato que 12 mensalidades", true, P.PLANOS_PROF_PADRAO.every((p) => p.ano < p.mes * 12));
teste("o preço por aluno cai com o plano maior", true, P.PLANOS_PROF_PADRAO[0].mes / 5 > P.PLANOS_PROF_PADRAO[1].mes / 20 && P.PLANOS_PROF_PADRAO[1].mes / 20 > P.PLANOS_PROF_PADRAO[2].mes / 50);
const cfgP = { planosProf3: JSON.stringify([{ id: "pro", mes: 44.9, alunos: 25 }, { id: "start", mes: -3 }, { id: "x", mes: 1 }]) };
teste("o dono muda o preço; valor torto volta à sugestão; plano que não existe não entra", [44.9, 25, 29.99, 9], [P.lerPlanosProf(cfgP)[1].mes, P.lerPlanosProf(cfgP)[1].alunos, P.lerPlanosProf(cfgP)[0].mes, P.lerPlanosProf(cfgP).length]);
teste("texto torto na config: vale a sugestão", 59.99, P.lerPlanosProf({ planosProf3: "{" })[1].mes);
teste("o limite sai do plano; o posto à mão vence; o antigo sem limite virou o Sucesso (100)", [20, 12, 100], [P.limiteAlunosDoProf({ plano: "pro" }, {}), P.limiteAlunosDoProf({ plano: "pro", limite: 12 }, {}), P.limiteAlunosDoProf({ plano: "livre" }, { limiteAlunos: 30 })]);
teste("o plano negociado: nome, alunos e preços do profissional", ["Academia X", 35, 149, 1200], (() => { const p = P.planoProfDoProf({ plano: "pers", planoNome: "Academia X", limite: 35, precoMes: 149, precoAno: 1200 }, {}); return [p.nome, p.alunos, p.mes, p.ano]; })());
teste("e o limite dele vale", 35, P.limiteAlunosDoProf({ plano: "pers", limite: 35 }, { limiteAlunos: 10 }));
const ped = P.textoPedidoPlanoProf(P.lerPlanosProf({})[1], { nome: "Paula", cref: "012345-G/SP", email: "p@x.com" });
teste("o pedido pela DM leva o plano, o preço e o CREF", true, /plano Pro/.test(ped) && /R\$ 59,99/.test(ped) && /012345-G\/SP/.test(ped));
teste("nada de grátis nem gratuito nos planos", false, /gr[áa]tis|gratuit|de gra[çc]a/i.test(JSON.stringify(P.PLANOS_PROF_PADRAO) + ped));

console.log("--- o retorno do treino, a atenção de hoje e os recados (2026-11-28zc) ---");
teste("retorno: só os quatro jeitos, comentário limpo e curto", [null, "dor", 140, false],
  [P.retornoValido({ n: "xx" }), P.retornoValido({ n: "dor", c: "joelho" }).n, P.retornoValido({ n: "bom", c: "a".repeat(300) }).c.length, /</.test(P.retornoValido({ n: "bom", c: "<b>oi" }).c)]);
const hFb = [{ id: "1", nome: "A - Peito", data: agora - DIA, itens: [], fb: { n: "dor", c: "ombro no supino" } }];
teste("o retorno vai no resumo do aluno", "dor", P.resumoProgressoAluno(hFb, [], agora).ultimos[0].fb.n);
teste("treino sem retorno não leva o campo", false, "fb" in JSON.parse(JSON.stringify(P.resumoProgressoAluno([{ id: "2", nome: "B", data: agora - DIA, itens: [] }], [], agora).ultimos[0])));
const al = (id, v, ents, pr) => ({ id: id, vinculo: Object.assign({ status: "ativo", prof: "p1", aluno: id.split("_")[1], consente: true, em: agora - 60 * DIA, alunoNome: id }, v), entregas: ents || [], progresso: pr || null });
const entOk = [{ uid: "e1", em: agora - 5 * DIA, validade: agora + 20 * DIA, recebidaEm: agora - 4 * DIA, nome: "T" }];
const prOk = { ult: agora - DIA, ultimos: [] };
const at = P.atencaoHoje([
  al("p1_tranquilo", {}, entOk, prOk),
  al("p1_dor", {}, entOk, { ult: agora - DIA, ultimos: [{ d: agora - DIA, n: "Pernas", fb: { n: "dor", c: "joelho" } }] }),
  al("p1_vencido", {}, [{ uid: "e2", em: agora - 40 * DIA, validade: agora - 3 * DIA, recebidaEm: agora - 39 * DIA, nome: "T" }], prOk),
  al("p1_sumido", {}, entOk, { ult: agora - 10 * DIA, ultimos: [] }),
  al("p1_pausado", { status: "pausado" }, [], null),
  al("p1_recado", {}, entOk, prOk),
], agora, [{ v: "p1_recado", de: "recado", txt: "oi", em: agora - 3600e3 }, { v: "p1_recado", de: "p1", txt: "meu", em: agora - 1800e3 }], {});
teste("quem está tranquilo e quem está pausado ficam de fora", false, at.some((x) => x.id === "p1_tranquilo" || x.id === "p1_pausado"));
teste("a dor relatada vem primeiro, com o comentário", ["p1_dor", true], [at[0].id, /joelho/.test(at[0].motivos[0].t)]);
teste("treino vencido, sumido e recado novo aparecem com o motivo", [true, true, true],
  [/venceu há 3 dias/.test(JSON.stringify(at)), /Não treina há 10 dias/.test(JSON.stringify(at)), /1 recado novo/.test(JSON.stringify(at))]);
teste("recado lido não conta como novo", 0, P.novosRecados([{ v: "x", de: "a", txt: "oi", em: 100 }], "x", "b", 200));
teste("o próprio recado não conta como novo", 0, P.novosRecados([{ v: "x", de: "b", txt: "oi", em: 300 }], "x", "b", 0));
teste("recado vazio ou gigante não vale", [false, false], [P.recadoValido({ v: "x", de: "a", txt: "  ", em: 1 }), P.recadoValido({ v: "x", de: "a", txt: "a".repeat(1001), em: 1 })]);
const regras9 = fs.readFileSync(path.join(__dirname, "..", "firebase", "firestore.rules"), "utf8");
teste("regras v9: os recados só com o vínculo ativo e no próprio nome; ninguém altera", [true, true, true],
  (() => { const r = regras9.slice(regras9.indexOf("match /recados/")); return [r.indexOf("data.status == 'ativo'") > 0, r.indexOf("request.resource.data.de == request.auth.uid") > 0, r.indexOf("allow update: if false") > 0]; })());
teste("o Firebase de mentira conhece os recados", true, /"progresso", "recados"/.test(fs.readFileSync(path.join(__dirname, "firebase-falso.js"), "utf8")));
const textosNovos = JSON.stringify(P.RETORNO_TREINO) + JSON.stringify(at);
teste("nada de \"personal\" nem de \"prescrição\" nos textos novos", false, /personal|prescri/i.test(textosNovos));

console.log("--- a parte de nutrição (2026-11-28zd) ---");
teste("CRN com região, número e estado", ["CRN-3 12345/SP", "CRN-10 4567/SC", null, null],
  [(P.normalizarCrn("12345", "3", "SP") || {}).texto, (P.normalizarCrn("CRN-10 4567", "", "SC") || {}).texto, P.normalizarCrn("12345", "12", "SP"), P.normalizarCrn("abc", "3", "SP")]);
teste("o tipo do profissional: sem tipo é treino", ["treino", "nutri"], [P.areaDoProf({}), P.areaDoProf({ tipo: "nutri" })]);
const pm = P.metasParaPacote({ k: "1800", p: 130, c: -5, g: 99999, agua: 2800, texto: "<b>ovos</b>" });
teste("as metas: número fora da faixa vira vazio, texto sem tag", [1800, 130, 0, 0, 2800, false], [pm.k, pm.p, pm.c, pm.g, pm.agua, /</.test(pm.texto)]);
teste("o pacote de metas lido de volta; outro pacote não", [1800, null, null], [P.lerPacoteMetas(JSON.stringify(pm)).k, P.lerPacoteMetas(JSON.stringify({ v: 3, pn: "x" })), P.lerPacoteMetas("{")]);
const totF = (d) => ({ k: d.k, p: d.p, c: 0, g: 0, agua: d.agua || 0, itens: (d.itens || []).length });
const nutF = { perfil: { objetivo: "perder", metasNutri: { k: 1800, p: 130, agua: 2800 } }, dias: {
  "2026-11-27": { itens: [1, 2], k: 1750, p: 120, agua: 2500 }, "2026-11-26": { itens: [1], k: 2300, p: 90 }, "2026-11-25": { itens: [], agua: 0 }, "lixo": { itens: [1] } } };
const rn = P.resumoNutriAluno(nutF, [{ data: "2026-11-20", peso: 80 }], agora, totF);
teste("o resumo da nutrição: só dias anotados, o mais novo primeiro, com as metas", ["nutri", 2, "2026-11-27", 1800], [rn.area, rn.dias.length, rn.dias[0].d, rn.metas.k]);
teste("o resumo da nutrição nunca leva os nomes dos alimentos nem a localização", false, /lat|lng|nome/.test(JSON.stringify(rn.dias)));
teste("perto da meta: até 10% das kcal", { dias: 2, perto: 1, k: 2025, p: 105, agua: 1250 }, P.aderenciaMetas(rn.dias, rn.metas));
const atN = P.atencaoHoje([{ id: "n_x", vinculo: { status: "ativo", prof: "n", aluno: "x", consente: true, em: agora - 60 * DIA, alunoNome: "X" }, entregas: [], progresso: { area: "nutri", ult: agora - 5 * DIA, dias: [], metas: null } }], agora, [], {}, true);
teste("na nutrição a atenção fala de metas e de anotar a comida", [true, true], [/Sem metas enviadas/.test(JSON.stringify(atN)), /Não anota a comida há 5 dias/.test(JSON.stringify(atN))]);
teste("as metas valem de quando chegaram até a validade", [null, true, true, null],
  [MN({ metasNutri: { k: 1800, desde: "2026-11-20", ate: "2026-12-20" } }, "2026-11-19"), !!MN({ metasNutri: { k: 1800, desde: "2026-11-20", ate: "2026-12-20" } }, "2026-11-20"), !!MN({ metasNutri: { k: 1800, desde: "2026-11-20", ate: "" } }, "2027-05-01"), MN({}, "2026-11-20")]);
teste("a meta do Balance usa as metas do nutricionista no dia", true, /const mn = metasNutriNoDia\(perfil, dia\);/.test(html) && /deNutri: mn\.nome/.test(html));
teste("as condições do nutricionista citam a lei dele", true, /8\.234/.test(JSON.stringify(P.CONDICOES_NUTRI)));
teste("nada de \"personal\" nem de \"prescrição\" na nutrição", false, /personal|prescri/i.test(JSON.stringify(P.CONDICOES_NUTRI) + JSON.stringify(P.CONSENTIMENTO_NUTRI) + JSON.stringify(P.AREAS_PROF)));
const r10 = fs.readFileSync(path.join(__dirname, "..", "firebase", "firestore.rules"), "utf8");
teste("regras v10: o tipo do profissional e a área do vínculo e da entrega", [true, true, true],
  [r10.indexOf("d.tipo in ['treino', 'nutri', 'academia', 'duo']") > 0, r10.indexOf("'consente', 'consenteEm', 'area'") > 0, r10.indexOf("'recado', 'fichas', 'area'") > 0]);
teste("quem monta: Jarvis ou o profissional, uma chave por parte", [true, true, true, true],
  [/function quemMonta\(area\)/.test(html), /quemTreino/.test(html) && /quemNutri/.test(html), /quemMontaProf\("nutri", m\.prof\) === "jarvis"\) return null/.test(html), /quemMontaProf\(e\.area === "nutri" \? "nutri" : "treino", e\.prof\) === "prof"/.test(html)]);
globalThis.quemMonta = (a) => (a === "nutri" ? "jarvis" : "prof");
globalThis.quemMontaProf = (a, u) => (u === "nina" ? "prof" : globalThis.quemMonta(a));
teste("com o Jarvis montando a nutrição, as metas do nutricionista não valem (ficam guardadas)", null, MN({ metasNutri: { k: 1800, desde: "2026-11-20", ate: "" } }, "2026-11-25"));
teste("com a ficha da nutricionista dizendo que ela manda, as metas dela valem mesmo com o padrão no Jarvis", 1800, (MN({ metasNutri: { k: 1800, desde: "2026-11-20", ate: "", prof: "nina" } }, "2026-11-25") || {}).k);
delete globalThis.quemMontaProf;
delete globalThis.quemMonta;
{
  const fnP = pedaco("function proximoPassoDono(", "const TEXTO_CONVITE_PROF");
  const PP = new Function(fnP + "; return proximoPassoDono;")();
  const MD = new Function(fnP + "; return [modoDoDono, chavesDoModo, MODOS_DONO];")();
  teste("o padrão é como sempre foi (sem profissionais)", ["nenhum", "nenhum", "treino", "nutri", "ambos"],
    [MD[0](undefined), MD[0]({ modoProf: true }), MD[0]({ modoProf: true, profTreino: true }), MD[0]({ modoProf: true, profNutri: true }), MD[0]({ modoProf: true, profTreino: true, profNutri: true })]);
  teste("cada modo vira as chaves certas, e volta", ["nenhum", "treino", "nutri", "ambos"], ["nenhum", "treino", "nutri", "ambos"].map((m) => MD[0](MD[1](m, {}))));
  teste("voltar como sempre foi não perde quem monta", "jarvis", MD[1]("nenhum", { quemTreino: "jarvis" }).quemTreino);
  teste("as quatro opções, a primeira é o padrão", ["nenhum", true], [MD[2][0].id, !!MD[2][0].padrao]);
  const pend = { nome: "Paula", status: "pendente" }, apr = { nome: "João", status: "aprovado" };
  teste("o painel do dono diz um passo de cada vez, o mais importante primeiro", ["desligado", "desligado", "aprovar", "plano", "divulgar", "ok"], [
    PP({}, []).id, PP({ modoProf: true }, []).id, PP({ modoProf: true, profTreino: true }, [apr, pend]).id,
    PP({ modoProf: true, profTreino: true }, [apr]).id, PP({ modoProf: true, profNutri: true }, []).id,
    PP({ modoProf: true, profTreino: true }, [Object.assign({ plano: "start" }, apr)]).id]);
  teste("o convite para profissionais não fala em personal nem em grátis", false, /personal|grátis|gratuito|de graça/i.test(html.slice(html.indexOf("const TEXTO_CONVITE_PROF"), html.indexOf("const TEXTO_CONVITE_PROF") + 700)));
}
{
  const U = new Function(pedaco("const USOS_CONTA = [", "function CartaoUsos(") + "; return [usoDaConta, resumoUsos];")();
  const vv = [{ aluno: "a", prof: "p1", status: "ativo", profNome: "Paula" }, { aluno: "b", prof: "n1", status: "ativo", area: "nutri", profNome: "Nina" },
    { aluno: "c", prof: "p1", status: "ativo" }, { aluno: "c", prof: "n1", status: "ativo", area: "nutri" }, { aluno: "d", prof: "p1", status: "saiu" }];
  const pp = [{ uid: "p1", status: "aprovado" }, { uid: "n1", status: "aprovado", tipo: "nutri" }, { uid: "x", status: "pendente" }];
  teste("cada pessoa num jeito só, pelos vínculos dela", ["treino", "nutri", "ambos", "sempre", "sempre", "prof", "prof", "sempre"],
    ["a", "b", "c", "d", "e", "p1", "n1", "x"].map((u) => U[0](u, vv, pp).id));
  teste("o selo diz com quem a pessoa está", "Paula", U[0]("a", vv, pp).com[0].nome);
  teste("os números somam o total de contas", { sempre: 4, treino: 1, nutri: 1, ambos: 1, academia: 0, prof: 2 }, U[1]("a b c d e p1 n1 x y".split(" ").map((u) => ({ uid: u })), vv, pp));
}
{
  const M = new Function("INSTAGRAM", "localStorage", pedaco("const CHAVE_MARCA", "// ---------------- FIM DA MARCA DO PROFISSIONAL") + "; return { marcaValida, marcaDoProf, vinculosParaMarca, CREDITO_SISTEMA, CREDITO_CURTO };")("carlos.jr.81", { getItem: () => null, setItem() {}, removeItem() {} });
  const LG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAABAElEQVR4nO3SQQ6DMBBDUU7Sc/b2dIuqKArEM/YwtpQlSv4Tx+F5aTu/n3PlsN8J22rwq0BQ0eUwosNlIbLDpSDY8TQEdjAVgh1JRWDHURHYUVQEdgwVgR1BR2AHUAHYj6cibF8csUyE1gCQX08M4BZCawBIvCjAEoIBogGiv90BgMULA0wRDGCAxgDQeHGAIYIBDJAEsDMDGMAABjBAdQD0PSgAOIIwwDDeAAYwABZBFGAabwADABEEAZbiDYBCEAO4FW8ABIIQwKN42J9APlvxBiiOAImvigCNr4YQEl8FITReHSElXhEiPVwJgRp/Xdvw/7UNH61l9Gztgr0C+wFEBNPDr64sBQAAAABJRU5ErkJggg==";
  teste("a marca: nome até 40 letras e logo só imagem pequena", [true, true, false, false, false],
    [M.marcaValida({ nome: "Studio X", logo: LG }), M.marcaValida({ nome: "Studio X" }), M.marcaValida({ nome: "" }), M.marcaValida({ nome: "x".repeat(41) }), M.marcaValida({ nome: "X", logo: "javascript:alert(1)" })]);
  teste("só profissional aprovado e com nome tem marca", [true, null, null], [!!M.marcaDoProf({ uid: "p", status: "aprovado", marca: "Studio X" }), M.marcaDoProf({ status: "pendente", marca: "X" }), M.marcaDoProf({ status: "aprovado", marca: "" })]);
  teste("o treinador vem antes do nutricionista, só ativo e com a parte aberta", ["t1", "n1"],
    M.vinculosParaMarca([{ prof: "n1", area: "nutri", status: "ativo" }, { prof: "t0", status: "saiu" }, { prof: "t1", status: "ativo" }], () => true).map((v) => v.prof));
  teste("parte fechada não dá marca", [], M.vinculosParaMarca([{ prof: "n1", area: "nutri", status: "ativo" }], (a) => a === "treino"));
  teste("o crédito do sistema diz quem desenvolveu", true, /desenvolvido por Carlos Jr\./.test(M.CREDITO_SISTEMA) && /Treino Livre/.test(M.CREDITO_CURTO));
  teste("a vinheta, o topo, o resumo e o vídeo levam o crédito junto da marca", [true, true, true, true],
    [/function AberturaMarca[\s\S]{0,4000}CREDITO_SISTEMA/.test(html), /CREDITO_CURTO\}<\/div>[\s\S]{0,200}<\/div>[\s\S]{0,40}<\/div>/.test(html), /function LogoBrilho[\s\S]{0,1200}CREDITO_CURTO/.test(html), /function videoLogo[\s\S]{0,900}CREDITO_CURTO/.test(html)]);
  const r11 = fs.readFileSync(path.join(__dirname, "..", "firebase", "firestore.rules"), "utf8");
  teste("regras v11: o profissional muda a própria marca, e o logo é imagem pequena", [true, true], [r11.indexOf("'whats', 'marca', 'marcaLogo', 'marcaEm'") > 0, r11.indexOf("d.marcaLogo.size() <= 200000") > 0]);
}
{
  const M = new Function("INSTAGRAM", "localStorage", pedaco("const CHAVE_MARCA", "// ---------------- FIM DA MARCA DO PROFISSIONAL") + "; return { marcaValida, marcaDoProf, coresDoTexto, coresDaMarca, contrasteCores, trocasDeCor, variavelComCores };")("carlos.jr.81", { getItem: () => null, setItem() {}, removeItem() {} });
  teste("as cores: de 1 a 5, só hexadecimal", [["#1E88E5", "#00ACC1"], 5, []], [M.coresDoTexto("#1e88e5, #00ACC1, vermelho"), M.coresDoTexto("#111111,#222222,#333333,#444444,#555555,#666666").length, M.coresDoTexto("")]);
  teste("a marca com cores demais ou cor torta não vale", [true, false, false], [M.marcaValida({ nome: "X", cores: ["#112233"] }), M.marcaValida({ nome: "X", cores: ["azul"] }), M.marcaValida({ nome: "X", cores: Array(6).fill("#112233") })]);
  teste("o pedido do profissional traz as cores", ["#1E88E5", "#43A047"], M.marcaDoProf({ status: "aprovado", marca: "S", marcaCores: "#1E88E5,#43A047" }).cores);
  const um = M.coresDaMarca(["#1E88E5"]);
  teste("uma cor só vira um degradê dela mesma", [3, "#1E88E5"], [um.grad.length, um.grad[1]]);
  const amarelo = M.coresDaMarca(["#FDD835", "#FFFFFF"]);
  teste("cor clara é escurecida: o texto branco do botão continua legível", [true, true, true], [amarelo.ajustou, amarelo.grad.every((c) => M.contrasteCores(c, "#FFFFFF") >= 2.6), M.contrasteCores(amarelo.claro, "#FFFFFF") >= 4]);
  teste("no escuro a cor principal aparece no fundo escuro", true, M.contrasteCores(M.coresDaMarca(["#212121"]).escuro, "#07040C") >= 4.2);
  const tr = M.trocasDeCor(M.coresDaMarca(["#1E88E5", "#43A047"]), "escuro");
  teste("as cores da marca saem das variáveis do tema", "0 0 0 1px #1E88E5, 0 0 0 4px rgba(30,136,229,.2)", M.variavelComCores("0 0 0 1px #E1306C, 0 0 0 4px rgba(225,48,108,.2)", tr));
  teste("o degradê da marca passa pela variável", true, html.indexOf('const GRAD = "var(--grad-marca, linear-gradient(45deg, #F58529, #DD2A7B, #8134AF))"') > 0);
  const r12 = fs.readFileSync(path.join(__dirname, "..", "firebase", "firestore.rules"), "utf8");
  teste("regras v12: o profissional grava as cores, só hexadecimal", [true, true], [r12.indexOf("'marcaEm', 'marcaCores'") > 0, r12.indexOf("#[0-9a-fA-F]{6}(,#[0-9a-fA-F]{6}){0,4}") > 0]);
}
teste("cada parte tem a sua chave do dono", true, /function parteProfLigada\(area\)/.test(html) && /profTreino/.test(html) && /profNutri/.test(html));

console.log("--- o código de barras (Open Food Facts) ---");
teste("o código: só números, de 8 a 14", ["7891000100103", "", ""], [CB.codigoBarrasValido("789 1000 100103"), CB.codigoBarrasValido("123"), CB.codigoBarrasValido("1".repeat(15))]);
const off = (n, extra) => ({ status: 1, product: Object.assign({ product_name: "Achocolatado", brands: "Marca X,Outra", nutriments: n }, extra || {}) });
const r100 = CB.rotuloDoOpenFood(off({ "energy-kcal_100g": 400, proteins_100g: 5, carbohydrates_100g: 85, fat_100g: 4 }));
teste("sem porção, vale por 100 g e confere a conta", ["100 g", 400, true, "Achocolatado · Marca X"], [r100.porcao, r100.k, r100.confere, r100.nome]);
const rPor = CB.rotuloDoOpenFood(off({ "energy-kcal_100g": 400, "energy-kcal_serving": 80, proteins_serving: 1, carbohydrates_serving: 17, fat_serving: 0.8 }, { serving_quantity: 20, serving_size: "20 g (2 colheres)" }));
teste("com a porção do rótulo, vale a porção", ["20 g (2 colheres)", 20, 80], [rPor.porcao, rPor.porcaoG, rPor.k]);
teste("só em kJ, vira kcal", 400, CB.rotuloDoOpenFood(off({ energy_100g: 1674, proteins_100g: 5, carbohydrates_100g: 85, fat_100g: 4 })).k);
teste("produto que não existe ou sem números: nada", [null, null], [CB.rotuloDoOpenFood({ status: 0 }), CB.rotuloDoOpenFood(off({}))]);
teste("conta que não fecha é avisada", false, CB.rotuloDoOpenFood(off({ "energy-kcal_100g": 900, proteins_100g: 5, carbohydrates_100g: 10, fat_100g: 1 })).confere);

console.log("--- separado do app de quem treina sozinho ---");
const app = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
teste("a chave geral do dono existe e desligada esconde tudo", true, /function areaProfLigada\(\)/.test(app) && /localStorage\.getItem\(CHAVE_MODO_PROF\) === "1"/.test(app));
teste("os Ajustes só mostram a área com a chave ligada", true, /\{algumaParteProf\(\) && \(\s*<div id="aj-treinador"/.test(app));
teste("a tela inicial só mostra o aviso do aluno com a chave ligada", true, /algumaParteProf\(\) && <AvisosAluno/.test(app));
teste("o app só vai ao servidor com a chave ligada", true, /if \(!carregado \|\| !areaProfLigada\(\)\) return undefined;/.test(app));
teste("a entrada pelo aluno no porteiro exige a chave geral (e a ficha de cada um decide)", true, /cfg && cfg\.modoProf && \(sit0 === "pagar" \|\| sit0 === "pendente"\)/.test(app));

console.log("--- o Duo, treinador e nutricionista (2026-12-17b) ---");
teste("o tipo duo", "duo", P.areaDoProf({ tipo: "duo" }));
const duoPl = P.lerPlanosProf({}, "duo");
teste("o Duo paga a escada a uma vez e meia, terminando em ,99", [44.99, 89.99, "Start Duo", 9], [duoPl[0].mes, duoPl[1].mes, duoPl[0].nome, duoPl.length]);
teste("o anual do Duo é 9 mensalidades", 404.99, duoPl[0].ano);
teste("o plano marcado no Duo sai com o preço do Duo", 89.99, P.planoProfDoProf({ tipo: "duo", plano: "pro" }, {}).mes);
teste("o Duo entra só com treino e nutrição abertos", [false, true], [P.profissionalEntra({ status: "aprovado", tipo: "duo" }, { modoProf: true, profTreino: true }), P.profissionalEntra({ status: "aprovado", tipo: "duo" }, { modoProf: true, profTreino: true, profNutri: true })]);
teste("regras v15: o CRN do Duo e o vínculo duo", [true, true], [/'resp', 'crn'\]\)/.test(regras), /request\.resource\.data\.area in \['treino', 'nutri', 'academia', 'duo'\]/.test(regras)]);
teste("as condições do Duo citam as duas leis", true, /9\.696/.test(html) && /CONDICOES_DUO[\s\S]{0,800}8\.234/.test(html));

console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
