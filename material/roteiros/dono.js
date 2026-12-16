// Vídeo 3: o dono do sistema aprova o treinador e acompanha os alunos dele
const c = require("./comum.js");
const treinador = require("./treinador.js").passos;
const oc = (l) => l.map((x) => Object.assign({}, x, { oculto: true, fala: "", titulo: "" }));
const P = (titulo, fala, toque, extra) => Object.assign({ titulo, fala, toque }, extra || {});
module.exports = {
  cenario: c.cenario,
  titulo: "Dono do sistema",
  subtitulo: "Aprovar o treinador e ver os alunos dele",
  fecho: ["O aviso chega ao abrir o app", "Conferir o CREF e aprovar", "Marcar o plano quando ele pagar", "Pastas: cada treinador e os alunos dele"],
  passos: oc(treinador.slice(0, 13)).concat([
    P("O aviso no topo", "Um treinador se cadastrou e pediu o acesso. Ao abrir o app, o aviso aparece no topo da tela inicial. Toque nele.", { clicar: "profissional pedindo acesso", pausa: 2500 }, { antes: [{ conta: "carlos.jr.81@hotmail.com", espera: 4000 }] }),
    P("Faça isto agora", "O painel abre direto no pedido. Primeiro toque em Conferir: abre o site do conselho e o CREF já vai copiado, é só colar na busca.", { clicar: "🔎 Conferir", pausa: 600 }),
    P("Aprovar", "Achou o nome dele lá? Volte e toque em Aprovar.", { clicar: "✅ Aprovar", pausa: 1200 }),
    P("Confirme", "Confirme.", { clicar: "Aprovar", n: 0, pausa: 2000 }),
    P("Aprovado", "Pronto, aprovado! Ele já entra no app como treinador, e os alunos dele entram pelo convite, sem precisar pagar o plano individual. Quando ele pagar o plano de profissional, marque aqui.", { escolher: "Plano de Marcos Andrade", opcao: "Pro" }),
    P("O plano marcado", "Plano marcado. É o plano que diz quantos alunos cabem na carteira dele.", null, { ver: "Plano marcado" }),
    // o treinador convida e os alunos entram
    P("", "", { conta: "marcos@exemplo.com", espera: 3000 }, { oculto: true, depois: [c.alunosEntram("marcos@exemplo.com")] }),
    P("", "", { conta: "carlos.jr.81@hotmail.com", espera: 4000 }, { oculto: true }),
    P("O seu painel", "Dias depois, os alunos dele já entraram. Para ver, abra os Ajustes, na engrenagem lá em cima.", { clicar: "Abrir os ajustes", pausa: 1500 }),
    P("Painel de usuários", "Toque em Painel de usuários.", { clicar: "👥 Painel de usuários", pausa: 2500 }),
    P("As pastas", "Nas pastas, cada treinador aparece com os alunos dele. Toque em Treinadores.", { clicar: "Treinadores (1)", pausa: 1200 }),
    P("O treinador", "Toque no treinador.", { clicar: "Marcos Andrade", pausa: 1200 }),
    P("Os alunos dele", "Aqui estão os cinco alunos dele. Toque em qualquer um para abrir a conta da pessoa. Você controla tudo daqui, e o treinador cuida do treino.", null),
  ]),
};
