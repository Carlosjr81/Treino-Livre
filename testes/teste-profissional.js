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
  " resumoProgressoAluno, situacaoAluno, resumoCarteira, filtroAluno, textoCarteiraParaIA, csvAlunos, alunoLiberadoPorProf, alunosAtivosPorProf, limiteAlunosDoProf, resumoProfissionais, nomeCurto, PLANOS_PROF_PADRAO, lerPlanosProf, planoProfDoProf, textoPedidoPlanoProf };");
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
teste("com a chave e o profissional aprovado: entra", true, P.alunoLiberadoPorProf(vs, { p1: { status: "aprovado" } }, { alunoViaProf: true }));
teste("sem a chave do dono: não", false, P.alunoLiberadoPorProf(vs, { p1: { status: "aprovado" } }, {}));
teste("profissional pendente ou bloqueado: não", [false, false], ["pendente", "bloqueado"].map((s) => P.alunoLiberadoPorProf(vs, { p1: { status: s } }, { alunoViaProf: true })));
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
teste("o status do profissional só o dono muda", true, /match \/profissionais[\s\S]*?affectedKeys\(\)\.hasOnly\(\['nome', 'cref', 'uf', 'whats'\]\)/.test(regras));
teste("o progresso exige o consentimento", true, /match \/progresso[\s\S]*?consente == true/.test(regras));
teste("o profissional não reativa quem saiu", true, /resource\.data\.status != 'saiu'/.test(regras));
const textos = JSON.stringify(P.CONDICOES_PROFISSIONAL) + JSON.stringify(P.CONSENTIMENTO_ALUNO) + pedaco("// ================= O PROFISSIONAL E OS ALUNOS: AS TELAS", "function TelaPainelUsuarios(");
teste("nada de \"personal\" nem de \"prescrição\" no que o app diz", false, /personal|prescri/i.test(textos));
teste("as condições citam a lei do profissional", true, /9\.696/.test(JSON.stringify(P.CONDICOES_PROFISSIONAL)));
const falso = fs.readFileSync(path.join(__dirname, "firebase-falso.js"), "utf8");
teste("o Firebase de mentira conhece as cinco coleções", true, /"profissionais", "convites", "vinculos", "entregas", "progresso"/.test(falso));

console.log("--- os planos do profissional ---");
teste("a sugestão: quatro planos, do menor ao sem limite", [5, 20, 50, 0], P.lerPlanosProf({}).map((p) => p.alunos));
teste("o anual sai mais barato que 12 mensalidades", true, P.PLANOS_PROF_PADRAO.every((p) => p.ano < p.mes * 12));
teste("o preço por aluno cai com o plano maior", true, P.PLANOS_PROF_PADRAO[0].mes / 5 > P.PLANOS_PROF_PADRAO[1].mes / 20 && P.PLANOS_PROF_PADRAO[1].mes / 20 > P.PLANOS_PROF_PADRAO[2].mes / 50);
const cfgP = { planosProf: JSON.stringify([{ id: "pro", mes: 44.9, alunos: 25 }, { id: "start", mes: -3 }, { id: "x", mes: 1 }]) };
teste("o dono muda o preço; valor torto volta à sugestão; plano que não existe não entra", [44.9, 25, 19.9, 4], [P.lerPlanosProf(cfgP)[1].mes, P.lerPlanosProf(cfgP)[1].alunos, P.lerPlanosProf(cfgP)[0].mes, P.lerPlanosProf(cfgP).length]);
teste("texto torto na config: vale a sugestão", 39.9, P.lerPlanosProf({ planosProf: "{" })[1].mes);
teste("o limite sai do plano; o posto à mão vence; sem limite é 0", [20, 12, 0], [P.limiteAlunosDoProf({ plano: "pro" }, {}), P.limiteAlunosDoProf({ plano: "pro", limite: 12 }, {}), P.limiteAlunosDoProf({ plano: "livre" }, { limiteAlunos: 30 })]);
const ped = P.textoPedidoPlanoProf(P.lerPlanosProf({})[1], { nome: "Paula", cref: "012345-G/SP", email: "p@x.com" });
teste("o pedido pela DM leva o plano, o preço e o CREF", true, /plano Pro/.test(ped) && /R\$ 39,90/.test(ped) && /012345-G\/SP/.test(ped));
teste("nada de grátis nem gratuito nos planos", false, /gr[áa]tis|gratuit|de gra[çc]a/i.test(JSON.stringify(P.PLANOS_PROF_PADRAO) + ped));

console.log("--- separado do app de quem treina sozinho ---");
const app = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
teste("a chave geral do dono existe e desligada esconde tudo", true, /function areaProfLigada\(\)/.test(app) && /localStorage\.getItem\(CHAVE_MODO_PROF\) === "1"/.test(app));
teste("os Ajustes só mostram a área com a chave ligada", true, /\{areaProfLigada\(\) && \(\s*<div id="aj-treinador"/.test(app));
teste("a tela inicial só mostra o aviso do aluno com a chave ligada", true, /areaProfLigada\(\) && <AvisosAluno/.test(app));
teste("o app só vai ao servidor com a chave ligada", true, /if \(!carregado \|\| !areaProfLigada\(\)\) return undefined;/.test(app));
teste("a entrada pelo aluno no porteiro exige a chave geral", true, /cfg\.modoProf && cfg\.alunoViaProf/.test(app));

console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
