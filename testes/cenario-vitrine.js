// A vitrine aberta no cenário do profissional (2026-12-23b): a Paula com um
// anúncio no ar, a comissão em 10% e a chave Pix do dono. Vem DEPOIS do
// cenario-profissional.js (precisa do fb-falso que ele grava):
//   node testes/navegador.js --antes testes/firebase-falso.js --antes quem.js \
//     --antes testes/cenario-profissional.js --antes testes/cenario-vitrine.js ...
// window.__pedidos = true já põe um pedido da Bia esperando a Paula.
(function () {
  const agora = Date.now();
  const e = JSON.parse(localStorage.getItem("fb-falso"));
  if (!e.vitrine) {
    e.vitrine = true;
    Object.assign(e.config, { vitrine: true, comissao: 10, pixChave: "dono@pix.com", pixNome: "Carlos Jr", pixCidade: "Sao Paulo" });
    e.col.anuncios = e.col.anuncios || {};
    if (!window.__semAnuncio) e.col.anuncios.uprof = { nome: "Paula Lima", tipo: "treino", titulo: "Treino de força para iniciantes, online e presencial", descricao: "Formada há 8 anos. Monto o seu treino no app e acompanho cada semana.",
      cidade: "São Paulo", uf: "SP", modo: "ambos", registro: "CREF 012345-G/SP", ativo: true, em: agora - 864e5, condicoes: "2026-12-23",
      servicos: JSON.stringify([{ n: "Consultoria online", p: 150, per: "mês", d: "Treino no app e recados toda semana" }, { n: "Aula presencial", p: 80, per: "aula", d: "" }]) };
    e.col.pedidos = e.col.pedidos || {};
    if (window.__pedidos) e.col.pedidos["unovo_uprof_" + (agora - 3600e3)] = { aluno: "unovo", prof: "uprof", alunoNome: "Bia Costa", alunoEmail: "bia@x.com", profNome: "Paula Lima", servico: "Consultoria online", valor: 150, periodo: "mês", msg: "Quero começar a treinar", status: "pedido", em: agora - 3600e3 };
    localStorage.setItem("fb-falso", JSON.stringify(e));
  }
  localStorage.setItem("treinolivre:vitrine", "1");
})();
