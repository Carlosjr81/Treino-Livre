// Reel: indique e ganhe 1 mês (quem já usa o app)
const base = require("./sozinho.js");
const P = (titulo, fala, toque, extra) => Object.assign({ titulo, fala, toque }, extra || {});
const iC = base.passos.findIndex((p) => p.titulo === "Como você vai usar");
module.exports = {
  cenario: base.cenario,
  titulo: "Indique e ganhe 1 mês",
  subtitulo: "Para quem é assinante do Treino Livre",
  fecho: ["O seu link fica nos Ajustes", "O amigo assina pelo link", "Com o seu plano ativo, você ganha 30 dias"],
  passos: base.passos.slice(0, iC + 1).map((p) => Object.assign({}, p, { oculto: true, fala: "" })).concat([
    P("Os Ajustes", "É assinante do Treino Livre? Dá para ganhar tempo de acesso indicando. Toque na engrenagem, nos Ajustes.", { clicar: "Abrir os ajustes", pausa: 1500 }),
    P("Indique e ganhe 1 mês", "Logo abaixo da sua conta está o Indique e ganhe um mês. O seu link é só seu.", null, { ver: "Mande o seu link para quem treina" }),
    P("Compartilhe o link", "Um toque compartilha o link com a mensagem pronta, por onde você quiser. Quando o amigo criar a conta pelo seu link e assinar um plano, você ganha trinta dias, somados ao seu plano. Só precisa estar com o seu plano pago ativo nessa hora.", null, { ver: "Compartilhar o meu link" }),
    P("Sem limite", "Vale uma vez por pessoa indicada, e não tem limite de pessoas. Bora indicar!", null, { ver: "sem limite de pessoas" }),
  ]),
};
