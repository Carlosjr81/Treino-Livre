// Reel: o treino montado em 3 perguntas e a meta do dia (a partir do vídeo de quem treina sozinho)
const base = require("./sozinho.js");
const i0 = base.passos.findIndex((p) => p.titulo === "O Jarvis monta o treino");
const i1 = base.passos.findIndex((p) => p.titulo === "A meta do dia");
const iD = base.passos.findIndex((p) => p.titulo === "Agora a dieta");
const curtas = {
  "O Jarvis monta o treino": "Não sabe o que treinar? No Treino Livre o treino sai em três perguntas. Toque em Montar pra mim.",
  "Montar meu treino": "E toque em Montar meu treino. A cada cinco semanas, o app olha o seu histórico e reajusta sozinho.",
  "O treino pela ciência": "Pronto: o treino da semana, cada músculo duas vezes, com a carga vinda do seu histórico.",
  "Agora a dieta": "E a alimentação fica no mesmo app: toque em Balance.",
  "A meta do dia": "O app calcula a meta do dia: calorias, proteína, carboidrato, gordura e água. Teste por 7 dias: link na bio!",
};
module.exports = {
  cenario: base.cenario,
  titulo: "O treino em 3 perguntas",
  subtitulo: "E a meta do dia no mesmo app",
  fecho: ["Três perguntas e o treino está pronto", "Ajustado sozinho a cada cinco semanas", "A alimentação no mesmo app"],
  passos: base.passos.map((p, i) => {
    if (i < i0) return Object.assign({}, p, { oculto: true, fala: "" });
    if (i > i1) return null;
    if (i > iD && i < i1) return Object.assign({}, p, { oculto: true, fala: "" });
    return curtas[p.titulo] ? Object.assign({}, p, { fala: curtas[p.titulo], toque: p.titulo === "A meta do dia" ? null : p.toque, ver: p.titulo === "A meta do dia" ? "kcal" : p.ver }) : p;
  }).filter(Boolean),
};
