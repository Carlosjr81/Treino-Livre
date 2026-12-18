// Vídeo 2: o aluno do treinador, do link no WhatsApp ao primeiro treino
const c = require("./comum.js");
const treinador = require("./treinador.js").passos;
const oc = (l) => l.map((x) => Object.assign({}, x, { oculto: true, fala: "", titulo: "" }));
const P = (titulo, fala, toque, extra) => Object.assign({ titulo, fala, toque }, extra || {});
// o treinador se cadastra, é aprovado e abre a área dele (cria o código)
// e o dono marca o plano dele (desde 2026-12-17c o aluno só entra sem pagar
// com o plano do treinador em dia)
const preparo = oc(treinador.slice(0, 19)).concat([
  P("", "", { js: `(() => { const e = JSON.parse(localStorage.getItem("fb-falso")); const uid = e.contas["marcos@exemplo.com"].uid; e.col.profissionais[uid].plano = "start"; e.col.profissionais[uid].planoEm = Date.now(); e.col.profissionais[uid].planoAte = Date.now() + 30 * 864e5; localStorage.setItem("fb-falso", JSON.stringify(e)); })()` }, { oculto: true })]);
module.exports = {
  cenario: c.cenario,
  titulo: "Aluno do treinador",
  subtitulo: "Do convite no WhatsApp ao primeiro treino",
  fecho: ["Abriu o link do convite", "Criou a conta: o código já estava lá", "Sem plano: o acesso vem pelo treinador", "Entrou com o código do treinador", "Recebeu o treino e começou"],
  passos: preparo.concat([
    P("O link do convite", "O seu treinador mandou um convite no WhatsApp. Toque no link: o app abre já com o código dele guardado. Comece criando a sua conta.", null, { antes: [{ conviteDe: "marcos@exemplo.com", espera: 6500 }], ver: "Você veio pelo convite" }),
    P("Crie a sua conta", "Veja a mensagem em cima: o código do treinador já está guardado. Escreva o seu nome.", { preencher: "Seu nome", valor: "Ana Souza" }),
    P("Seu e-mail", "O seu e-mail.", { preencher: "E-mail", valor: "ana@exemplo.com" }),
    P("Uma senha", "E uma senha.", { preencher: "Crie uma senha", valor: "treino123" }),
    P("Os termos", "Marque a caixa dos termos.", { marcar: "Li e aceito os Termos" }),
    P("O aviso de saúde", "E a do aviso de saúde.", { marcar: "Entendo que o app é uma ferramenta" }),
    P("Criar minha conta", "Toque em Criar minha conta.", { clicar: "Criar minha conta", pausa: 2500 }),
    P("A tela dos planos", "Conta criada! Esta é a tela dos planos: quem treina sozinho escolhe e paga aqui. Toque em Ver os planos.", { clicar: "Ver os planos ↓", pausa: 1500 }),
    P("Você não precisa de plano", "Mensal, três meses ou anual. Mas você veio pelo convite do seu treinador: o seu acesso vem pelo plano dele, e você não precisa escolher nenhum.", null, { ver: "○ Mensal" }),
    P("Entre com o código", "Lá em cima, o código do treinador já está preenchido. Toque em Entrar com o código.", { clicar: "Entrar com o código", pausa: 4000 }),
    P("Perguntas de saúde", "Antes do primeiro treino, sete perguntas rápidas de saúde. Responda com sinceridade.", { clicar: "Não", pausa: 400 }),
  ], [2, 3, 4, 5, 6].map((n) => P("", "", { clicar: "Não", pausa: 400 }, { oculto: true })), [
    P("Última pergunta", "Última.", { clicar: "Não", pausa: 1200 }),
    P("A declaração", "Marque a declaração e toque em Continuar.", { marcar: "Respondi com sinceridade" }),
    P("Continuar", "", { clicar: "Continuar", pausa: 3000 }),
    P("Você entrou", "Pronto, você está no app! O Comece por aqui mostra os seus passos: o primeiro já está feito. Agora é esperar o treino do seu treinador.", null, { ver: "Entre com o código do seu profissional" }),
    // o treinador manda o treino aos alunos
    P("", "", { conta: "marcos@exemplo.com", espera: 3000 }, { oculto: true, depois: [c.alunosEntram("marcos@exemplo.com")] }),
    P("", "", { clicar: "Mandar o convite ›", pausa: 2500 }, { oculto: true }),
    P("", "", { clicar: "Mandar o primeiro treino para os 5", pausa: 1500 }, { oculto: true }),
    P("", "", { clicar: "Revisar o envio", pausa: 800 }, { oculto: true }),
    P("", "", { clicar: "Enviar para 5", pausa: 2500 }, { oculto: true }),
    P("", "", { conta: "ana@exemplo.com", espera: 5000 }, { oculto: true }),
    P("Chegou o treino", "O treinador mandou o treino! Quando você abre o app, aparece o aviso: Treino novo do seu treinador. Toque em Receber o treino.", { clicar: "📥 Receber o treino", pausa: 1500 }, { ver: "Receber o treino" }),
    P("Treino recebido", "Pronto, o treino entrou no seu app. Toque em OK.", { clicar: "OK", pausa: 1200 }),
    P("O seu treino", "O treino dele está nas suas fichas, com a validade. É ele que ajusta o treino. Toque em Treinar na ficha do dia.", { clicar: "Treinar", n: 2, pausa: 2500 }),
    P("Bora treinar", "O treino começou! Faça a série, digite o peso e toque no certo: o descanso começa sozinho. O seu treinador acompanha tudo o que você registrar. Bom treino!", null),
  ]),
};
