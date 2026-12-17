// Como você vai usar o app e o passo a passo de cada público (2026-12-05b),
// pedido do dono: "teremos usuários novos que são instrutores, alunos, donos de
// academia e nutricionistas; que ninguém fique com dúvidas".
//
// O que este teste cobra:
//   1. Só aparecem os públicos das partes que o dono abriu (porta fechada:
//      ninguém vê nada novo).
//   2. O que já aconteceu vence a escolha: quem entrou com um código é aluno,
//      quem pediu o acesso é profissional daquela área.
//   3. Cada passo se marca pelo que aconteceu de verdade, o próximo é o
//      primeiro por fazer, e os passos que dependem da aprovação ficam travados.
//   4. Nenhum texto diz "personal", "prescrição", "grátis" nem "sem cadastro".
const html = require("./app").lerApp();
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f);
}
eval(pedaco("// ---------------- COMO VOCÊ VAI USAR", "// ---------------- FIM DO COMO VOCÊ VAI USAR").replace(/^const /gm, "var "));
let ok = 0, falhou = 0;
function confere(c, msg) { if (c) ok++; else { falhou++; console.log("  FALHOU: " + msg); } }

// 1. os públicos de cada porta
const ids = (p) => perfisDeUso(p).map((x) => x.id).join(",");
confere(ids({}) === "sozinho", "porta fechada: só treino sozinho");
confere(ids({ treino: true }) === "sozinho,aluno,treinador", "só treino: aluno e treinador");
confere(ids({ nutri: true }) === "sozinho,aluno,nutri", "só nutri");
confere(ids({ treino: true, nutri: true, academia: true }) === "sozinho,aluno,treinador,nutri,academia,duo", "tudo aberto (com o Duo)");
confere(ids({ treino: true }).indexOf("duo") < 0, "o Duo só com treino e nutrição abertos");
confere(perfilDeUso("", { souProf: "pendente", souProfTipo: "duo" }, { treino: true, nutri: true }) === "duo", "pediu como Duo");
confere(passosDoPerfil("aluno", { treinos: 0, vinculos: [{ status: "ativo", area: "duo" }] }).passos.some((p) => p.id === "comida") && passosDoPerfil("aluno", { treinos: 0, vinculos: [{ status: "ativo", area: "duo" }] }).passos.some((p) => p.id === "treinar"), "aluno do Duo: treino e comida");
confere(passosDoPerfil("duo", { souProf: "aprovado" }).passos.some((p) => p.id === "enviar" && /metas/.test(p.t)), "o Duo manda treino ou metas");

// 2. o que aconteceu vence a escolha
const tudo = { treino: true, nutri: true, academia: true };
confere(perfilDeUso("", {}, tudo) === null, "sem escolha e sem nada: pergunta");
confere(perfilDeUso("sozinho", { vinculos: [{ status: "ativo", area: "treino" }] }, tudo) === "aluno", "sozinho com vínculo vira aluno");
confere(perfilDeUso("", { vinculos: [{ status: "saiu" }] }, tudo) === null, "vínculo que saiu não conta");
confere(perfilDeUso("", { souProf: "pendente", souProfTipo: "nutri" }, tudo) === "nutri", "pediu como nutricionista");
confere(perfilDeUso("treinador", { vinculos: [{ status: "ativo" }] }, tudo) === "treinador", "a escolha de profissional fica");
confere(perfilDeUso("academia", {}, { treino: true }) === null, "academia com a porta fechada: pergunta de novo");
confere(perfilDeUso("", { souProf: "aprovado", souProfTipo: "academia" }, { treino: true }) === null, "tipo inferido fora da porta não vale");

// 3. os passos do aluno
let r = passosDoPerfil("aluno", { treinos: 0, vinculos: [] });
confere(r.total === 3 && r.feitos === 0 && r.proximo.id === "codigo" && r.proximo.ir === "codigo", "aluno novo: o código primeiro");
confere(r.passos[1].bloq, "receber fica travado sem vínculo");
r = passosDoPerfil("aluno", { treinos: 0, vinculos: [{ status: "ativo", area: "treino" }] });
confere(r.proximo.id === "receber" && r.feitos === 1, "com vínculo: receber");
r = passosDoPerfil("aluno", { treinos: 2, recebeu: true, vinculos: [{ status: "ativo", area: "nutri" }] });
confere(r.total === 3 && r.proximo.id === "comida" && r.proximo.ir === "balance", "paciente de nutri: anotar a comida");
confere(!r.passos.some((p) => p.id === "treinar"), "paciente só de nutricionista: sem o passo do treino");
confere(/metas/.test(r.passos[1].t), "receber as metas");
r = passosDoPerfil("aluno", { treinos: 0, vinculos: [{ status: "ativo", area: "academia" }] });
confere(r.proximo.id === "academia" && !r.passos.some((p) => p.id === "receber"), "aluno de academia: reservar e fazer o check-in");
r = passosDoPerfil("aluno", { treinos: 0, acadUsou: true, vinculos: [{ status: "ativo", area: "academia" }] });
confere(r.passos.find((p) => p.id === "academia").feito, "o check-in marca o passo da academia");
r = passosDoPerfil("aluno", { treinos: 2, recebeu: true, balanceOk: true, vinculos: [{ status: "ativo", area: "nutri" }] });
confere(r.pronto && r.proximo === null, "aluno com tudo feito: pronto");

// 4. os passos do profissional
r = passosDoPerfil("treinador", {});
confere(r.total === 4 && r.proximo.id === "pedir" && r.proximo.ir === "pedir", "treinador novo: pedir o acesso");
confere(r.passos.slice(1).every((p) => p.bloq), "o resto travado antes de pedir");
confere(/CREF/.test(r.passos[0].diz), "treinador: CREF");
r = passosDoPerfil("nutri", { souProf: "pendente" });
confere(r.proximo.id === "aprovado" && /CRN/.test(r.proximo.t) && !r.proximo.ir, "nutri pendente: esperar o CRN, sem botão");
confere(r.passos[2].bloq && /pacientes/.test(r.passos[2].t), "convite travado e fala de pacientes");
r = passosDoPerfil("treinador", { souProf: "recusado" });
confere(!r.passos[0].feito && r.passos[1].ir === "pedir", "recusado: pedir de novo e ver o motivo");
r = passosDoPerfil("treinador", { souProf: "aprovado", usoProf: { convite: 1 } });
confere(r.proximo.id === "convite" && /Convite enviado/.test(r.proximo.diz) && !r.proximo.bloq, "convite enviado, esperando o aluno");
r = passosDoPerfil("treinador", { souProf: "aprovado", usoProf: { alunos: 2 } });
confere(r.proximo.id === "enviar" && r.proximo.ir === "area", "com aluno: mandar o treino");
r = passosDoPerfil("treinador", { souProf: "aprovado", usoProf: { alunos: 2, envios: 1 } });
confere(r.pronto, "treinador com tudo: pronto");
r = passosDoPerfil("academia", { souProf: "aprovado", usoProf: { alunos: 3, mural: true } });
confere(r.pronto && r.passos[0].t === "Cadastre a academia", "academia: cadastro, mural, pronta");
confere(passosDoPerfil("sozinho", {}).total === 0, "sozinho não tem passo a passo");

// 5. as palavras que não podem
const textos = JSON.stringify(PERFIS_USO) + JSON.stringify(["aluno", "treinador", "nutri", "academia"].map((p) => passosDoPerfil(p, {})))
  + JSON.stringify(passosDoPerfil("aluno", { vinculos: [{ status: "ativo", area: "nutri" }] }));
confere(!/personal|prescri|grátis|gratuito|de graça|sem cadastro/i.test(textos), "nenhuma palavra proibida");

console.log(ok + " passou / " + falhou + " falhou");
process.exit(falhou ? 1 : 0);
