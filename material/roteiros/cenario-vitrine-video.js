// O cenário dos reels da vitrine (2026-12-23): a vitrine aberta, a treinadora
// Paula aprovada e com o plano em dia (ainda sem anúncio: ela monta no vídeo),
// a nutricionista Nina e o treinador Rafael já anunciando, e a Bia, que treina
// sozinha e procura um profissional. As fotos são ilustrações (nenhum rosto real).
(function () {
  if (localStorage.getItem("fb-falso")) return;
  const agora = Date.now(), DIA = 864e5;
  const planos = JSON.stringify([
    { id: "mensal", nome: "Mensal", preco: 29.99, dias: 30, ativo: true },
    { id: "anual", nome: "Anual", preco: 224.99, dias: 365, ativo: true },
    { id: "unico", nome: "Pagamento único (3 meses)", preco: 74.99, dias: 90, ativo: true },
  ]);
  const conta = (uid, email) => ({ uid, email, senha: "treino123", verificado: true });
  const doc = (email, nome) => ({ email, nome, status: "liberado", criadoEm: agora - 60 * DIA, cortesia: true });
  const prof = (nome, email, tipo, reg) => ({ nome, email, cref: reg, uf: "SP", tipo, status: "aprovado", em: agora - 50 * DIA, condicoes: "2026-11-28", plano: "pro", planoAte: agora + 300 * DIA, decididoEm: agora - 49 * DIA });
  const sv = (l) => JSON.stringify(l);
  localStorage.setItem("fb-falso", JSON.stringify({
    contas: {
      "carlos.jr.81@hotmail.com": conta("udono", "carlos.jr.81@hotmail.com"),
      "paula@exemplo.com": conta("upaula", "paula@exemplo.com"),
      "nina@exemplo.com": conta("unina", "nina@exemplo.com"),
      "rafael@exemplo.com": conta("urafa", "rafael@exemplo.com"),
      "bia@exemplo.com": conta("ubia", "bia@exemplo.com"),
    },
    docs: {
      udono: { email: "carlos.jr.81@hotmail.com", nome: "Carlos", status: "liberado", criadoEm: agora - 300 * DIA },
      upaula: doc("paula@exemplo.com", "Paula Reis"), unina: doc("nina@exemplo.com", "Nina Alves"),
      urafa: doc("rafael@exemplo.com", "Rafael Costa"), ubia: doc("bia@exemplo.com", "Bia Martins"),
    },
    col: {
      profissionais: { upaula: prof("Paula Reis", "paula@exemplo.com", "treino", "012345-G/SP"), unina: prof("Nina Alves", "nina@exemplo.com", "nutri", "12345/3-SP"), urafa: prof("Rafael Costa", "rafael@exemplo.com", "treino", "054321-G/SP") },
      convites: { K7MP4Q: { prof: "upaula", profNome: "Paula Reis", em: agora - 40 * DIA }, N8TR4X: { prof: "unina", profNome: "Nina Alves", em: agora - 40 * DIA }, R4F4EL: { prof: "urafa", profNome: "Rafael Costa", em: agora - 40 * DIA } },
      anuncios: {
        unina: { nome: "Nina Alves", tipo: "nutri", titulo: "Metas de alimentação para quem treina", descricao: "Monto as suas metas de calorias, proteína e água, que entram direto no seu Body Balance.", cidade: "Campinas", uf: "SP", modo: "online", registro: "CRN 12345/3-SP", ativo: true, em: agora - 3 * DIA, condicoes: "2026-12-23",
          servicos: sv([{ n: "Acompanhamento mensal", p: 180, per: "mês", d: "Metas no app e ajuste a cada 15 dias" }]) },
        urafa: { nome: "Rafael Costa", tipo: "treino", titulo: "Hipertrofia e força, presencial na zona sul", descricao: "Treinos montados no app, com a carga ajustada a cada semana.", cidade: "São Paulo", uf: "SP", modo: "ambos", registro: "CREF 054321-G/SP", ativo: true, em: agora - 5 * DIA, condicoes: "2026-12-23",
          servicos: sv([{ n: "Consultoria online", p: 129, per: "mês", d: "Treino no app e recados" }, { n: "Aula presencial", p: 90, per: "aula", d: "" }]) },
      },
      pedidos: {}, vinculos: {},
    },
    config: { auto: false, cobranca: true, cobrancaDesde: agora - 90 * DIA, testeDias2: 7, planos2: planos, pixChave: "carlos@exemplo.com", pixNome: "Carlos Jr", pixCidade: "Sao Paulo",
      modoProf: true, profTreino: true, profNutri: true, profAcad: true, alunoViaProf2: true, limiteAlunos: 0, vitrine: true, comissao: 10 },
  }));
})();
