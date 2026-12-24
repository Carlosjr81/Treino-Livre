// Reel da Galera: o mural dos treinos, as reações, o placar e o desafio da semana
const fs = require("fs");
const P = (titulo, fala, toque, extra) => Object.assign({ titulo, fala, toque }, extra || {});
const oc = (x) => Object.assign({ fala: "", oculto: true }, x);
module.exports = {
  cenario: fs.readFileSync(__dirname + "/cenario-vitrine-video.js", "utf8") + "\n" + fs.readFileSync(__dirname + "/cenario-galera-video.js", "utf8"),
  titulo: "Treinar junto motiva mais",
  subtitulo: "A Galera do Treino Livre",
  fecho: ["O seu treino vira post", "Reações e comentários da galera", "Placar e desafio da semana", "Teste 7 dias · link na bio"],
  passos: [
    oc({ toque: { conta: "bia@exemplo.com" } }),
    P("Sozinho, a motivação some", "Sabe aquela semana em que a vontade some? Treinar com a galera junto muda tudo. Toque em Galera.", { clicar: "Galera", pausa: 2000 }),
    P("A semana da galera", "Aqui está o placar da semana e o desafio: postar três treinos até domingo.", null, { ver: "Semana da galera" }),
    P("O mural", "E o mural: a galera posta o treino de hoje, com o tempo, as séries e a sequência de dias.", { rolar: "Rafael Costa" }, { ver: "Rafael Costa" }),
    P("Reaja", "Reaja com um toque e incentive quem treinou.", { clicar: "🔥", pausa: 900 }),
    P("Copie a ficha", "Gostou do treino de alguém? Copie a ficha para as suas, num toque.", null, { ver: "Copiar a ficha" }),
    P("Poste o seu", "Agora é a sua vez: toque em Postar o meu treino.", { clicar: "📣 Postar o meu treino", pausa: 1200 }),
    P("Conte como foi", "Conte como foi...", { preencher: "Texto do post", valor: "Primeiro treino da semana feito! Bora, galera 💪" }),
    P("Postar", "e poste. Agora a galera vê, reage e te puxa para o próximo treino. Treinar junto dá resultado. Teste por 7 dias: link na bio!", { clicar: "Postar no mural", pausa: 2000 }),
  ],
};
