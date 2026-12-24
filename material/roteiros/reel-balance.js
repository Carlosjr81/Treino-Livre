// Reel: o Body Balance para quem treina sozinho (a meta do dia e a comida anotada), a partir do vídeo de quem treina sozinho
const base = require("./sozinho.js");
const iD = base.passos.findIndex((p) => p.titulo === "Agora a dieta");
const curtas = {
  "Agora a dieta": "Treina pesado e o resultado não aparece? Muitas vezes a resposta está no prato. No Treino Livre, toque em Balance.",
  "O seu objetivo": "Diga o seu objetivo: perder gordura, ganhar massa ou manter.",
  "A categoria": "E onde você quer chegar. Por exemplo, o modo praia.",
  "Você": "",
  "Idade": "",
  "Altura": "",
  "Peso": "Altura, peso, e mais nada.",
  "A sua rotina": "A sua rotina conta no gasto do dia.",
  "Confirmar e começar": "Confirmar e começar.",
  "A meta do dia": "Pronto: a sua meta do dia, com calorias, proteína, carboidrato, gordura e água. Comeu? Toque em mais Comida.",
  "Anote a comida": "Busque pelo nome, escreva do seu jeito, ou tire a foto do prato.",
  "Quanto comeu": "Quanto comeu.",
  "Adicionar": "E adicione.",
  "O corpo enche": "O corpo na tela enche com o que você comeu e mostra quanto falta para a meta. Sem planilha, sem chute. Teste por 7 dias: link na bio!",
};
module.exports = {
  cenario: base.cenario,
  titulo: "Seu resultado começa no prato",
  subtitulo: "A meta do dia em 30 segundos",
  fecho: ["A meta do dia calculada para você", "Anote em segundos: nome, texto ou foto", "Treino e alimentação no mesmo app", "Teste 7 dias · link na bio"],
  passos: base.passos.map((p, i) => {
    if (i < iD) return Object.assign({}, p, { oculto: true, fala: "" });
    const f = curtas[p.titulo];
    if (f === undefined) return p;
    if (f === "") return Object.assign({}, p, { oculto: true, fala: "" });
    return Object.assign({}, p, { fala: f });
  }),
};
