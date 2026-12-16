// Pedaços que os roteiros dos vídeos repetem
const fs = require("fs");
const cenario = fs.readFileSync(__dirname + "/cenario-video.js", "utf8");
const ALUNOS = [["Ana Souza", "11988881111"], ["Bruno Lima", "11988882222"], ["Carla Dias", "11988883333"], ["Diego Rocha", "11988884444"], ["Elisa Moura", "11988885555"]];
const listaAlunos = ALUNOS.map((a) => a[0] + "; (" + a[1].slice(0, 2) + ") " + a[1].slice(2, 7) + "-" + a[1].slice(7)).join("\n");
const criarConta = (nome, email) => [
  { titulo: "nome", toque: { preencher: "Seu nome", valor: nome } },
  { titulo: "email", toque: { preencher: "E-mail", valor: email } },
  { titulo: "senha", toque: { preencher: "Crie uma senha", valor: "treino123" } },
  { titulo: "aceite1", toque: { marcar: "Li e aceito os Termos" } },
  { titulo: "aceite2", toque: { marcar: "Entendo que o app é uma ferramenta" } },
  { titulo: "criar", toque: { clicar: "Criar minha conta", pausa: 2500 } },
];
// os alunos da lista (menos os que já existem) entram com o código do treinador,
// como cada um faria no próprio celular (é o vídeo do aluno que mostra isso)
const alunosEntram = (emailProf, quantos, area) => ({ js: `(() => {
  const e = JSON.parse(localStorage.getItem("fb-falso"));
  const prof = e.contas[${JSON.stringify(emailProf)}].uid;
  const cod = Object.keys(e.col.convites || {}).find((k) => e.col.convites[k].prof === prof);
  const pf = e.col.profissionais[prof];
  e.col.vinculos = e.col.vinculos || {};
  const agora = Date.now();
  ${JSON.stringify(ALUNOS)}.slice(0, ${quantos || 5}).forEach(([nome], i) => {
    const email = nome.split(" ")[0].toLowerCase() + "@exemplo.com";
    if (e.contas[email]) return;
    const uid = "ual" + i;
    e.contas[email] = { uid, email, senha: "treino123", verificado: true };
    e.docs[uid] = { email, nome, status: "pendente", criadoEm: agora - (5 - i) * 6e5 };
    e.col.vinculos[prof + "_" + uid] = { prof, aluno: uid, codigo: cod, alunoNome: nome, alunoEmail: email, profNome: pf.nome, status: "ativo", em: agora - (5 - i) * 6e5, consente: true, consenteEm: agora, area: ${JSON.stringify(area || "treino")} };
  });
  localStorage.setItem("fb-falso", JSON.stringify(e));
})()` });
module.exports = { cenario, ALUNOS, listaAlunos, criarConta, alunosEntram };
