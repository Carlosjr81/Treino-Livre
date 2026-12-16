// Vídeo 1: o treinador, do cadastro aos 5 alunos com o primeiro treino
const c = require("./comum.js");
const P = (titulo, fala, toque, extra) => Object.assign({ titulo, fala, toque }, extra || {});
const cadastro = [
  P("Abra o link do app", "Você é treinador e quer usar o Treino Livre com os seus alunos? Abra o link do app no celular. A primeira tela já é o cadastro, e serve para treinador também.", null),
  P("Seu nome", "Escreva o seu nome completo, como está no CREF.", { preencher: "Seu nome", valor: "Marcos Andrade" }),
  P("Seu e-mail", "Agora o seu e-mail.", { preencher: "E-mail", valor: "marcos@exemplo.com" }),
  P("Crie uma senha", "Crie uma senha. Toque em Mostrar se quiser conferir.", { preencher: "Crie uma senha", valor: "treino123" }),
  P("Aceite os termos", "Marque a caixa dos termos de uso.", { marcar: "Li e aceito os Termos" }),
  P("E o aviso de saúde", "E a caixa do aviso de saúde.", { marcar: "Entendo que o app é uma ferramenta" }),
  P("Criar minha conta", "Pronto: toque em Criar minha conta.", { clicar: "Criar minha conta", pausa: 2500 }),
];
module.exports = {
  cenario: c.cenario,
  titulo: "Treinador",
  subtitulo: "Do cadastro aos seus 5 alunos treinando",
  fecho: ["Conta criada e CREF conferido", "Convite mandado aos 5 alunos", "Primeiro treino enviado para todos", "Plano escolhido e pago pelo Pix", "Na área: quem treinou, quem sumiu, recados"],
  passos: cadastro.concat([
    P("Sou treinador", "Sua conta está criada. Como você vai usar o app com alunos, toque em: Sou treinador, nutricionista ou academia.", { clicar: "Sou treinador, nutricionista ou academia", pausa: 1500 }),
    P("O seu CREF", "O formulário já vem aberto, com o seu nome. Digite o número do seu CREF e escolha o estado.", { preencher: "Número do CREF", valor: "123456-G" }),
    P("WhatsApp", "O WhatsApp é opcional: serve para o criador do app falar com você.", { preencher: "WhatsApp", valor: "11988887777" }),
    P("As condições", "Leia as condições do profissional e marque a caixa.", { marcar: "Li e aceito as condições" }),
    P("Pedir o acesso", "Agora é só tocar em Pedir o acesso.", { clicar: "Pedir o acesso", pausa: 1500 }),
    P("Pedido enviado", "Pedido enviado! O criador do app confere o seu CREF no site do conselho e aprova. Pode deixar esta tela aberta: quando ele aprovar, o app abre sozinho.", null, { ver: "Pedido enviado em" }),
    // o dono aprova (é o vídeo dele que mostra isso)
    P("", "", { conta: "carlos.jr.81@hotmail.com", espera: 4000 }, { oculto: true }),
    P("", "", { clicar: "profissional pedindo acesso", pausa: 2500 }, { oculto: true }),
    P("", "", { clicar: "✅ Aprovar", pausa: 1200 }, { oculto: true }),
    P("", "", { clicar: "Aprovar", n: 0, pausa: 2000 }, { oculto: true }),
    P("", "", { conta: "marcos@exemplo.com", espera: 4000 }, { oculto: true }),
    P("Aprovado: você entrou", "Aprovado! O app abriu, e no topo apareceu o Comece por aqui, com o seu passo a passo. Os dois primeiros já estão feitos. O próximo é convidar os seus alunos: toque em Mandar o convite.", { clicar: "Mandar o convite ›", pausa: 2500 }),
    P("A sua área", "Esta é a sua área de profissional. Lá em cima, o seu código de convite. Para mandar a um aluno só, é o botão Mandar o convite. Para os cinco de uma vez, toque em Convidar vários alunos.", { clicar: "Convidar vários alunos de uma vez", pausa: 1000 }),
    P("A lista dos alunos", "Escreva um aluno por linha: o nome e o telefone. Também dá para colar a lista, ou escolher uma planilha.", { preencher: "Ana Souza", valor: c.listaAlunos }),
    P("Um convite para cada um", "Saiu um convite pronto para cada aluno, com o link e o seu código. Toque em WhatsApp em cada nome, e a mensagem já vai escrita.", { clicar: "WhatsApp", pausa: 400 }, { depois: [c.alunosEntram("marcos@exemplo.com"), { recarregar: true, espera: 4000 }] }),
    P("Os alunos entraram", "Cada aluno abre o link, cria a conta e entra com o seu código. Pronto: eles já aparecem para você. Toque na sua área para ver.", { clicar: "Área do profissional: os seus alunos", pausa: 2500 }),
    P("A sua carteira", "Aqui estão os seus cinco alunos ativos. O app avisa o que precisa de atenção hoje: todos estão sem treino. Toque em Mandar o primeiro treino para os cinco.", { clicar: "Mandar o primeiro treino para os 5", pausa: 1500 }),
    P("Qual treino e por quanto tempo", "Escolha o treino das suas fichas, por quanto tempo ele vale, e se quiser, um recado. Os cinco já vêm marcados. Toque em Revisar o envio.", { clicar: "Revisar o envio", pausa: 800 }),
    P("Confira e envie", "Confira cada aluno e toque em Enviar para cinco.", { clicar: "Enviar para 5", pausa: 2500 }),
    P("O seu plano de profissional", "Enviado! Falta o seu plano. Os seus alunos usam o app pelo seu plano, sem pagar nada a mais. Desça até Seu plano de profissional e toque em Ver os planos e os preços.", { clicar: "Ver os planos e os preços", pausa: 1000 }, { antes: [{ clicar: "OK", pausa: 800 }] }),
    P("Escolha pelo número de alunos", "Cada plano tem um número de alunos: Start até cinco, Pro até vinte, Equipe até cinquenta, e Sem limite. Para os seus cinco alunos, o Start basta. Toque em Quero este plano.", { clicar: "Quero este plano", n: 0, pausa: 900 }),
    P("Mensal ou anual", "Escolha mensal ou anual: o anual sai mais em conta. Depois, toque em Copiar o código Pix e pague no app do seu banco.", { clicar: "Copiar o código Pix", pausa: 900 }),
    P("Avise que pagou", "Pagou? Toque em Já paguei. A mensagem vai pronta para o criador do app, com o código do pagamento: mande junto o comprovante.", { clicar: "Já paguei: avisar o criador do app", pausa: 1500 }, { antes: [{ clicar: "OK", pausa: 600 }] }),
    // o dono confere e marca o plano (o vídeo dele mostra o painel)
    P("", "", { js: `(() => { const e = JSON.parse(localStorage.getItem("fb-falso")); const uid = e.contas["marcos@exemplo.com"].uid; e.col.profissionais[uid].plano = "start"; e.col.profissionais[uid].planoEm = Date.now(); localStorage.setItem("fb-falso", JSON.stringify(e)); })()` }, { oculto: true }),
    P("", "", { recarregar: true, espera: 4000 }, { oculto: true }),
    P("", "", { clicar: "Área do profissional: os seus alunos", pausa: 2500 }, { oculto: true }),
    P("", "", { clicar: "Ver os planos e os preços", pausa: 1000 }, { oculto: true }),
    P("Plano ativo", "Conferido o pagamento, o plano aparece marcado na sua área: É o seu plano. O que você cobra dos seus alunos é com você.", null, { ver: "É o seu plano" }),
    P("Tudo em dia", "Daqui para a frente, é nesta área que você vê quem treinou, quem sumiu, os recados e quando o treino vence. Bom trabalho!", null, { ver: "Ninguém com pendência" }),
  ]),
};
