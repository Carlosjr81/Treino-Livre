// A tela de planos de quem acabou de chegar (2026-12-17d): a atendente, e as
// travas do teste. window.__caso: "email" (e-mail sem confirmar), "repetido"
// (o aparelho já usou o teste com outra conta) ou "ok" (no teste).
const ag = Date.now(), dia = 864e5, caso = window.__caso || "email";
const contas = {
  "dono@x.com": { uid: "dono", email: "carlos.jr.81@hotmail.com", senha: "123456", verificado: true },
  "nova@x.com": { uid: "nova", email: "nova@x.com", senha: "123456", verificado: caso !== "email" },
};
const docs = {
  nova: { email: "nova@x.com", nome: "Nina Nova", status: "pendente", criadoEm: ag - 3600000, ultimoAcesso: ag - 3600000 },
};
const col = { testes: {} };
localStorage.setItem("treinolivre:aparelhoId", "aparelhodeteste0001");
if (caso === "repetido") col.testes["a_aparelhodeteste0001"] = { conta: "outra", em: ag - 30 * dia };
const config = { auto: false, cobranca: true, cobrancaDesde: ag - 90 * dia, testeDias2: 7 };
window.__fbInicial = { contas: contas, docs: docs, config: config, col: col };
localStorage.setItem("fb-falso", JSON.stringify(window.__fbInicial));
localStorage.setItem("treinolivre:conta", JSON.stringify({
  uid: "nova", email: "nova@x.com", nome: "Nina Nova", status: "pendente", conferidoEm: ag - 99e6,
  idToken: "tok:nova", refresh: "ref:nova", expira: ag + 36e5,
}));
localStorage.setItem("treinolivre:prontidao", JSON.stringify({ v: "2026-11-02", em: ag, r: "nao", reg: 1 }));
