// Reel para treinadores e nutricionistas: mais alunos pela vitrine
// (o método: gancho na dor, o resultado que ele quer, a prova na tela real e o chamado)
const fs = require("fs");
const P = (titulo, fala, toque, extra) => Object.assign({ titulo, fala, toque }, extra || {});
const oc = (x) => Object.assign({ fala: "", oculto: true }, x);
const foto = { js: `(async () => {
  const c = document.createElement("canvas"); c.width = 600; c.height = 600; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 600, 600); g.addColorStop(0, "#F58529"); g.addColorStop(1, "#8134AF"); x.fillStyle = g; x.fillRect(0, 0, 600, 600);
  x.fillStyle = "#FFE3D3"; x.beginPath(); x.arc(300, 240, 120, 0, 7); x.fill();
  x.fillStyle = "#2A1B3D"; x.beginPath(); x.arc(300, 200, 128, Math.PI, 0); x.fill(); x.fillRect(172, 200, 30, 150); x.fillRect(398, 200, 30, 150);
  x.fillStyle = "#111"; x.beginPath(); x.arc(300, 640, 230, 0, 7); x.fill();
  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  const inp = document.querySelector("#prof-vitrine input[type=file]");
  const dt = new DataTransfer(); dt.items.add(new File([blob], "eu.png", { type: "image/png" })); inp.files = dt.files; inp.dispatchEvent(new Event("change", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 900));
})()` };
const pedido = { js: `(() => {
  const e = JSON.parse(localStorage.getItem("fb-falso")); const em = Date.now() - 3600e3;
  e.col.pedidos["ubia_upaula_" + em] = { aluno: "ubia", prof: "upaula", alunoNome: "Bia Martins", alunoEmail: "bia@exemplo.com", profNome: "Paula Reis", servico: "Consultoria online", valor: 149, periodo: "mês", msg: "Quero ganhar massa e não sei montar o treino. Treino à noite.", status: "pedido", em: em };
  e.col.pedidos["ucaio_upaula_" + (em - 5e5)] = { aluno: "ucaio", prof: "upaula", alunoNome: "Caio Freitas", alunoEmail: "caio@exemplo.com", profNome: "Paula Reis", servico: "Aula presencial", valor: 90, periodo: "aula", msg: "Tenho horário de manhã.", status: "pedido", em: em - 5e5 };
  localStorage.setItem("fb-falso", JSON.stringify(e));
})()` };
module.exports = {
  cenario: fs.readFileSync(__dirname + "/cenario-vitrine-video.js", "utf8"),
  titulo: "Mais alunos, sem pagar anúncio",
  subtitulo: "A vitrine do Treino Livre",
  fecho: ["Seu anúncio na vitrine do app", "Divulgue no Instagram em um toque", "O aluno te acha e pede pelo app", "Seus alunos não pagam o app", "Teste 7 dias · link na bio"],
  passos: [
    oc({ toque: { conta: "paula@exemplo.com" } }),
    P("Agenda vazia?", "Treinador, nutricionista: a sua agenda podia estar cheia. Tem gente procurando um profissional agora, e o Treino Livre leva essas pessoas até você.", null, { ver: "Área do profissional" }),
    P("A sua área", "Na sua área do profissional, toque em Montar o meu anúncio.", { clicar: "Área do profissional", pausa: 2500 }),
    P("Montar o anúncio", "Leva um minuto.", { clicar: "Montar o meu anúncio", pausa: 800 }),
    P("A sua foto", "Ponha a sua foto: quem procura confia em quem mostra o rosto.", foto, { ver: "A sua foto no anúncio" }),
    P("O que você oferece", "Diga o que você entrega.", { preencher: "Ex.: Treino de força", valor: "Hipertrofia para iniciantes, online e presencial" }),
    P("Cidade", "Sua cidade...", { preencher: "Cidade", valor: "São Paulo" }),
    P("O serviço", "e o seu serviço, com o seu preço. Quem decide o valor é você.", { preencher: "Nome do serviço", valor: "Consultoria online" }),
    P("O preço", "", { preencher: "Preço R$", valor: "149" }),
    P("Aceite", "", { marcar: "Li e aceito as condições da vitrine" }),
    P("No ar", "Guardou, está no ar.", { clicar: "Guardar o anúncio", pausa: 1500 }),
    oc({ toque: { clicar: "OK", pausa: 600 } }),
    P("Divulgue no Instagram", "E um toque publica o seu anúncio no Instagram: o card fica pronto, com a sua foto e os seus preços, e o link abre o app direto no seu anúncio.", { esperar: 1500 }, { ver: "Publicar o meu anúncio no Instagram" }),
    oc({ toque: pedido }),
    oc({ toque: { recarregar: true, espera: 2500 } }),
    oc({ toque: { clicar: "Área do profissional", pausa: 2500 } }),
    P("Pedidos chegando", "Agora os alunos te acham na vitrine e pedem pelo app, já dizendo o objetivo. Olha os pedidos chegando.", { rolar: "Bia Martins" }, { ver: "Bia Martins" }),
    P("Aceitar", "Um toque em Aceitar, e o aluno entra na sua carteira, pronto para receber o seu treino ou as suas metas.", { clicar: "Aceitar", pausa: 1500 }),
    oc({ toque: { clicar: "OK", pausa: 600 } }),
    P("Mais alunos", "Mais alunos, mais renda, sem pagar anúncio. E os seus alunos usam o app sem pagar nada. Teste por 7 dias: link na bio!", null, { ver: "Aceito" }),
  ],
};
