// Reel: indique e ganhe 1 mês (quem já usa o app)
const base = require("./sozinho.js");
const P = (titulo, fala, toque, extra) => Object.assign({ titulo, fala, toque }, extra || {});
const iC = base.passos.findIndex((p) => p.titulo === "Como você vai usar");
module.exports = {
  cenario: base.cenario,
  titulo: "Indique e ganhe 1 mês",
  subtitulo: "Para quem já usa o Treino Livre",
  fecho: ["O seu link fica nos Ajustes", "O amigo assina pelo link", "Você ganha 30 dias de acesso"],
  passos: base.passos.slice(0, iC + 1).map((p) => Object.assign({}, p, { oculto: true, fala: "" })).concat([
    P("Os Ajustes", "Já usa o Treino Livre e gosta? Dá para ganhar tempo de acesso indicando. Toque na engrenagem, nos Ajustes.", { clicar: "Abrir os ajustes", pausa: 1500 }),
    P("Indique e ganhe 1 mês", "Logo abaixo da sua conta está o Indique e ganhe um mês. O seu link é só seu.", null, { ver: "Mande o seu link para quem treina" }),
    P("Compartilhe o link", "Um toque compartilha o link com a mensagem pronta, por onde você quiser. Quando o amigo criar a conta pelo seu link e assinar um plano, você ganha trinta dias, somados ao seu plano.", null, { ver: "Compartilhar o meu link" }),
    P("Sem limite", "Vale uma vez por pessoa indicada, e não tem limite de pessoas. Bora indicar!", null, { ver: "sem limite de pessoas" }),
  ]),
};
