// Reel para quem treina: achar o profissional certo no app, e o app com a sua cara
const fs = require("fs");
const P = (titulo, fala, toque, extra) => Object.assign({ titulo, fala, toque }, extra || {});
const oc = (x) => Object.assign({ fala: "", oculto: true }, x);
module.exports = {
  cenario: fs.readFileSync(__dirname + "/cenario-vitrine-video.js", "utf8"),
  titulo: "Seu treinador está no app",
  subtitulo: "E o Treino Livre com a sua cara",
  fecho: ["Ache um treinador ou nutricionista no app", "Peça em um toque, comece no mesmo dia", "12 temas de cores para o seu app", "Teste 7 dias · link na bio"],
  passos: [
    oc({ toque: { conta: "bia@exemplo.com" } }),
    P("Treinando sem direção?", "Treina, treina, e o resultado não aparece? Às vezes falta alguém olhando o seu treino. No Treino Livre, esse alguém está a um toque.", null, { ver: "Contratar um profissional" }),
    P("Contratar um profissional", "Na tela inicial, toque em Contratar um profissional.", { clicar: "Contratar um profissional", pausa: 1800 }),
    P("A vitrine", "Treinadores e nutricionistas que atendem pelo app, com o preço de cada serviço, online ou perto de você.", null, { ver: "Rafael Costa" }),
    P("Nutricionistas", "Quer ajustar a alimentação? Filtre por nutricionista.", { clicar: "Nutricionistas", pausa: 900 }),
    P("Treinadores", "Ou por treinador.", { clicar: "Treinadores", pausa: 900 }),
    P("O perfil", "Toque no perfil para ver tudo: quem é, o registro, os serviços.", { clicar: "Rafael Costa", pausa: 1200 }),
    P("Quero este", "Gostou? Quero este.", { clicar: "Quero este", pausa: 800 }),
    P("O seu objetivo", "Conte o seu objetivo...", { preencher: "Conte o seu objetivo", valor: "Quero ganhar massa, treino à noite" }),
    P("Pedir", "e peça. Ele aceita, e os treinos chegam direto no seu app.", { clicar: "Pedir para contratar", pausa: 1500 }),
    oc({ toque: { clicar: "OK", pausa: 600 } }),
    oc({ toque: { js: "document.querySelector('button[aria-label=\"Abrir os ajustes\"]').click()" } }),
    oc({ toque: { esperar: 1800 } }),
    P("Com a sua cara", "E agora o app tem a sua cara: em Ajustes, escolha entre doze temas de cores.", { rolar: "Cores do app" }, { ver: "Cores do app" }),
    P("Rosa chiclete", "Rosa chiclete...", { clicar: "Rosa chiclete", pausa: 900 }),
    P("Lavanda", "Lavanda...", { clicar: "Lavanda", pausa: 900 }),
    P("Neon azul", "Neon azul. Treino organizado, com quem entende e do seu jeito. Teste por 7 dias: link na bio!", { clicar: "Neon azul", pausa: 900 }),
  ],
};
