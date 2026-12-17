// Reel: a atendente da tela de planos responde na hora
const c = require("./comum.js");
const P = (titulo, fala, toque, extra) => Object.assign({ titulo, fala, toque }, extra || {});
const oc = (x) => Object.assign({ fala: "", oculto: true }, x);
module.exports = {
  cenario: c.cenario,
  titulo: "Dúvida? Responde na hora",
  subtitulo: "A atendente do Treino Livre",
  fecho: ["Pergunte o que quiser na tela de planos", "Os preços de verdade, na hora", "E o Carlos no direct quando precisar"],
  passos: c.criarConta("Paula Reis", "paula@exemplo.com").map(oc).concat([
    P("A tela de planos", "Criou a conta e ficou com dúvida antes de assinar? Não precisa esperar resposta no direct.", null, { ver: "Quanto custa?" }),
    P("Pergunte aqui", "Logo na tela de planos tem a atendente do Treino Livre. Toque numa pergunta pronta: Quanto custa?", { clicar: "Quanto custa?", pausa: 1500 }),
    P("Resposta na hora", "A resposta vem na hora, com os preços de verdade: os planos de quem treina sozinho e os dos profissionais.", null, { ver: "Para quem treina sozinho" }),
    P("Escreva do seu jeito", "Também dá para escrever do seu jeito. Por exemplo: sou treinador, meus alunos pagam?", { preencher: "Sua pergunta", valor: "Sou treinador, meus alunos pagam?" }),
    P("Enviar", "Toque em Enviar.", { clicar: "Enviar", pausa: 1500 }),
    P("Os alunos não pagam", "Ela explica: o treinador assina o plano dele, e os alunos usam o app sem pagar nada. E leva direto para o pedido de acesso de profissional.", null, { ver: "não pagam nada" }),
    P("Falar com uma pessoa", "E se a dúvida for diferente, um toque abre o direct do Instagram do Carlos, o criador do app, com a sua pergunta copiada. Link na bio!", null, { ver: "Chame o Carlos no direct" }),
  ]),
};
