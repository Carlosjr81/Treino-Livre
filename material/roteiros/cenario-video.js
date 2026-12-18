// O ponto de partida dos vídeos de passo a passo: só o dono existe, a cobrança
// está ligada (sem dias de teste), e as áreas de treinador, nutricionista e
// academia estão abertas, com o aluno de treinador aprovado entrando sem pagar.
(function () {
  if (localStorage.getItem("fb-falso")) return;
  const agora = Date.now(), DIA = 864e5;
  const planos = JSON.stringify([
    { id: "mensal", nome: "Mensal", preco: 29.99, dias: 30, ativo: true },
    { id: "anual", nome: "Anual", preco: 224.99, dias: 365, ativo: true },
    { id: "unico", nome: "Pagamento único (3 meses)", preco: 74.99, dias: 90, ativo: true },
  ]);
  localStorage.setItem("fb-falso", JSON.stringify({
    contas: { "carlos.jr.81@hotmail.com": { uid: "udono", email: "carlos.jr.81@hotmail.com", senha: "123456", verificado: true } },
    docs: { udono: { email: "carlos.jr.81@hotmail.com", nome: "Carlos", status: "liberado", criadoEm: agora - 300 * DIA } },
    col: {},
    config: { auto: false, cobranca: true, cobrancaDesde: agora - 90 * DIA, testeDias2: 0, planos2: planos, pixChave: "carlos@exemplo.com", pixNome: "Carlos Jr", pixCidade: "Sao Paulo",
      modoProf: true, profTreino: true, profNutri: true, profAcad: true, alunoViaProf: true, limiteAlunos: 0 },
  }));
})();
