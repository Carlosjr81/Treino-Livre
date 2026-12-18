// A atendente de vendas, a indicação e as travas do teste (2026-12-17d).
// O que importa: a atendente responde com os preços reais e nunca diz o que o
// app não diz ("grátis", "personal", prescrição, promessa); o mês da indicação
// sai uma vez e nunca entre contas da mesma pessoa; e o teste de 7 dias vale
// uma vez por e-mail (sem os disfarces do Gmail) e por aparelho.
const html = require("./app").lerApp();
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f);
}
const LINK_APP = "https://carlosjr81.github.io/Treino-Livre/";
eval([
  "const LINK_APP = " + JSON.stringify(LINK_APP) + ";",
  pedaco("// ---------------- A ATENDENTE DE VENDAS E A INDICAÇÃO", "// ---------------- FIM DA ATENDENTE DE VENDAS"),
  pedaco("// ---------------- AS TRAVAS DO TESTE", "// ---------------- FIM DAS TRAVAS DO TESTE"),
  pedaco("const PLANOS_PROF_PADRAO", "\n];\n") + "\n];",
  pedaco("function lerPlanosProf", "// O plano negociado"),
  "globalThis.V = { responderVendas, pedidoAtendenteIA, lerRespostaAtendente, textoWhatsVendas, bonusIndicacao, linkIndicacao, lerIndicacaoHash, textoIndicacao, ASSUNTOS_VENDAS,",
  "  emailCanonico, emailDescartavel, idDoAparelho, textoImpressao, chavesDoTeste, testeRepetido, marcarTestesRepetidos, anotarHoraServidor, agoraConfiavel, lerPlanosProf,",
  "  get desvio() { return DESVIO_SERVIDOR; } };",
].join("\n"));

let ok = 0, mal = 0;
function teste(nome, esperado, obtido) {
  if (JSON.stringify(obtido) === JSON.stringify(esperado)) { ok++; console.log("  ok   " + nome.padEnd(66) + String(JSON.stringify(obtido)).slice(0, 80)); }
  else { mal++; console.log("  X    " + nome.padEnd(66) + String(JSON.stringify(obtido)) + ", esperava " + JSON.stringify(esperado)); }
}
const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const ctx = { sozinho: [{ nome: "Mensal", preco: 29.99, dias: 30 }, { nome: "Anual", preco: 224.99, dias: 365 }, { nome: "Pagamento único (3 meses)", preco: 74.99, dias: 90 }],
  teste: 7, prof: V.lerPlanosProf(null), duo: V.lerPlanosProf(null, "duo") };

console.log("--- a atendente responde com os preços de verdade ---");
const r = (q) => V.responderVendas(q, ctx);
teste("quanto custa? fala dos planos de quem treina sozinho", true, /R\$ 29,99 por mês/.test(r("Quanto custa?").texto) && /R\$ 224,99 por ano/.test(r("Quanto custa?").texto));
teste("quanto custa? leva aos planos", "planos", r("qual o valor do plano").acao);
teste("teste: 7 dias", true, /7 dias/.test(r("tem período de teste?").texto));
teste("é grátis? responde pelo teste, sem dizer grátis", "teste", r("é grátis?").id);
teste("treinador: a escada de 29,99 a 859,99 e os alunos sem pagar", true, /R\$ 29,99/.test(r("Sou personal").texto) && /R\$ 859,99/.test(r("Sou personal").texto) && /não pagam nada/.test(r("Sou personal").texto));
teste("nutricionista fala de pacientes", true, /pacientes/.test(r("sou nutricionista").texto));
teste("duo antes de treinador", "duo", r("sou treinador e nutricionista").id);
teste("duo a 1,5x: o Start Duo a R$ 44,99", true, /R\$ 44,99/.test(r("plano duo").texto));
teste("academia", "academia", r("tenho uma academia com 300 alunos").id);
teste("pix", "pagamento", r("aceita pix?").id);
teste("cancelar: não há renovação automática", true, /Não há renovação automática/.test(r("como cancelo?").texto));
teste("iphone", "aparelho", r("funciona no iphone?").id);
teste("relógio", "relogio", r("conecta no meu relógio garmin?").id);
teste("dor no joelho vai para o Carlos, sem orientar", true, r("posso treinar com dor no joelho?").humano === true && /médico/.test(r("posso treinar com dor no joelho?").texto));
teste("quero falar com alguém vai para o Carlos", true, r("quero falar com uma pessoa").humano);
teste("pergunta sem assunto: null (vai para a IA)", null, V.responderVendas("qual a cor do céu", ctx));
teste("vazio: null", null, V.responderVendas("   ", ctx));

const chips = eval(html.slice(html.indexOf("const PERGUNTAS_VENDAS = ") + "const PERGUNTAS_VENDAS = ".length, html.indexOf("];", html.indexOf("const PERGUNTAS_VENDAS = ")) + 1));
teste("toda pergunta pronta tem resposta sem chamar o Carlos", [], chips.filter((q) => { const x = r(q); return !x || x.humano; }));
teste("como eu pago? é pagamento", "pagamento", r("Como eu pago?").id);
console.log("--- nenhuma resposta diz o que o app não diz ---");
const proib = /(gratis|gratuit|de graca|personal|prescri|avaliacao fisica|liberado para treinar|garant|\bcoma\b|\bdeve\b|dieta)/;
const ruins = V.ASSUNTOS_VENDAS.map((a) => [a.id, a.r(ctx).texto]).filter(([, t]) => proib.test(norm(t)));
teste("nenhuma das respostas prontas tem palavra proibida", [], ruins.map((x) => x[0]));
const sem = Object.assign({}, ctx, { teste: 0 });
teste("sem teste ligado, não promete dias de teste", false, /dias antes/.test(V.responderVendas("tem teste?", sem).texto));

console.log("--- a IA ---");
const ped = V.pedidoAtendenteIA("dá para parcelar?", [{ de: "eu", t: "oi" }, { de: "bot", t: "Oi!" }], ctx);
teste("o pedido leva os preços", true, /R\$ 859,99/.test(ped.texto) && /R\$ 29,99/.test(ped.texto));
teste("o pedido manda nunca dizer grátis nem personal", true, /Nunca diga que o app é grátis/.test(ped.texto) && /Nunca use a palavra personal/.test(ped.texto));
teste("o pedido leva a conversa", true, /Cliente: oi/.test(ped.texto));
teste("a resposta pede JSON com esquema", "application/json", ped.config.responseMimeType);
teste("lê a resposta boa", { texto: "Não há parcelamento.", humano: false, acao: "planos" }, V.lerRespostaAtendente('{"resposta":"Não há parcelamento.","humano":false,"acao":"planos"}'));
teste("resposta com 'grátis' é descartada", null, V.lerRespostaAtendente('{"resposta":"O app é grátis!","humano":false}'));
teste("resposta com 'personal' é descartada", null, V.lerRespostaAtendente('{"resposta":"Ótimo para personal.","humano":false}'));
teste("resposta torta: null", null, V.lerRespostaAtendente("não é json"));
teste("ação estranha vira vazio", "", V.lerRespostaAtendente('{"resposta":"Ok.","humano":true,"acao":"comprar"}').acao);
teste("a mensagem para o dono leva a dúvida e o nome", true, /Minha dúvida: dá para parcelar\?/.test(V.textoWhatsVendas("dá para parcelar?", { nome: "Ana Souza", email: "ana@x.com" })) && /Ana Souza/.test(V.textoWhatsVendas("x", { nome: "Ana Souza" })));
teste("nenhum número do dono no app (os canais são o app e o Instagram)", false, /WHATSAPP_DONO|linkWhatsApp|wa\.me\/55\d/.test(html));
teste("falar com o dono é pelo direct do Instagram", true, /function falarComDono/.test(html) && /ig\.me\/m\//.test(html));

console.log("--- a indicação ---");
const uidA = "AbCdEfGhIjKlMnOpQrSt12", uidB = "ZyXwVuTsRqPoNmLkJiHg98";
teste("o link leva a conta", LINK_APP + "#indica=" + uidA, V.linkIndicacao(uidA));
teste("lê o hash", uidA, V.lerIndicacaoHash("#indica=" + uidA));
teste("hash curto demais não vale", "", V.lerIndicacaoHash("#indica=abc"));
const ag = 1800000000000;
const indicante = { uid: uidA, nome: "Ana", pagoAte: ag + 10 * 864e5, aparelhoId: "aaaaaaaaaaaaaaaaaaaa", email: "ana@gmail.com" };
const nova = { uid: uidB, nome: "Bia Lima", indicadoPor: uidA, aparelhoId: "bbbbbbbbbbbbbbbbbbbb", email: "bia@gmail.com" };
const b = V.bonusIndicacao(nova, indicante, ag);
teste("quem indicou ganha 30 dias somados ao que tinha", ag + 40 * 864e5, b && b.indicante.pagoAte);
teste("quem indicou sem plano: nada", null, V.bonusIndicacao(nova, Object.assign({}, indicante, { pagoAte: 0 }), ag));
teste("quem indicou com o plano vencido: nada", null, V.bonusIndicacao(nova, Object.assign({}, indicante, { pagoAte: ag - 864e5 }), ag));
teste("quem indicou só na cortesia: nada", null, V.bonusIndicacao(nova, Object.assign({}, indicante, { pagoAte: 0, cortesia: true, cortesiaAte: ag + 30 * 864e5 }), ag));
teste("sem ganhar, a indicação não é gasta (a conta não fica marcada)", null, V.bonusIndicacao(nova, Object.assign({}, indicante, { pagoAte: 0 }), ag));
teste("depois de assinar, o próximo pagamento do indicado dá o mês", ag + 40 * 864e5, V.bonusIndicacao(nova, indicante, ag).indicante.pagoAte);
teste("o recado diz o nome de quem entrou", true, /Bia entrou pela sua indicação/.test(b.indicante.aviso));
teste("a conta indicada fica marcada (uma vez só)", ag, b.conta.indicacaoPaga);
teste("segunda vez: nada", null, V.bonusIndicacao(Object.assign({}, nova, { indicacaoPaga: ag }), indicante, ag));
teste("mesmo aparelho: nada (indicar a si mesmo)", null, V.bonusIndicacao(Object.assign({}, nova, { aparelhoId: indicante.aparelhoId }), indicante, ag));
teste("mesmo e-mail disfarçado: nada", null, V.bonusIndicacao(Object.assign({}, nova, { email: "a.n.a+2@gmail.com" }), indicante, ag));
teste("indicante errado: nada", null, V.bonusIndicacao(nova, Object.assign({}, indicante, { uid: "outro0000000000000000" }), ag));
teste("vitalício ganha só o recado, sem mexer no acesso", undefined, V.bonusIndicacao(nova, Object.assign({}, indicante, { vitalicio: true }), ag).indicante.pagoAte);
teste("o texto de indicação não diz grátis", false, /gr[aá]tis|gratuit/.test(V.textoIndicacao("L", 7)));

console.log("--- as travas do teste ---");
teste("Gmail: pontos e +qualquer são o mesmo e-mail", "carlosjr@gmail.com", V.emailCanonico("Carlos.Jr+teste2@GMAIL.com"));
teste("googlemail vira gmail", "carlosjr@gmail.com", V.emailCanonico("carlos.jr@googlemail.com"));
teste("outros domínios: tira o +, mantém os pontos", "carlos.jr@outlook.com", V.emailCanonico("carlos.jr+1@outlook.com"));
teste("mailinator é descartável", true, V.emailDescartavel("x@mailinator.com"));
teste("subdomínio de descartável também", true, V.emailDescartavel("x@a.yopmail.com"));
teste("gmail não é descartável", false, V.emailDescartavel("x@gmail.com"));
const mem = {}; const ls = { getItem: (k) => mem[k] || null, setItem: (k, v) => { mem[k] = String(v); } };
const doc = { cookie: "" };
const id1 = V.idDoAparelho(ls, doc);
teste("o aparelho ganha um número", true, /^[a-z0-9]{16,40}$/.test(id1));
teste("o mesmo número na segunda vez", id1, V.idDoAparelho(ls, doc));
delete mem["treinolivre:aparelhoId"];
const doc2 = { cookie: "x=1; tlAp=" + id1 };
teste("apagou o armazenamento: o cookie devolve o número", id1, V.idDoAparelho(ls, doc2));
const nav1 = { userAgent: "Mozilla/5.0 (Linux; Android 14) Chrome/131.0.6778.39 Mobile", hardwareConcurrency: 8, language: "pt-BR", platform: "Linux", maxTouchPoints: 5 };
const nav2 = Object.assign({}, nav1, { userAgent: "Mozilla/5.0 (Linux; Android 14) Chrome/132.0.6834.12 Mobile" });
teste("a impressão não muda com a versão do navegador", V.textoImpressao(nav1, { width: 412, height: 915, colorDepth: 24 }, "America/Sao_Paulo"), V.textoImpressao(nav2, { width: 915, height: 412, colorDepth: 24 }, "America/Sao_Paulo"));
teste("as chaves: e_ e a_", ["e_abc123", "a_" + id1], V.chavesDoTeste("abc123", id1));
teste("aparelho torto fica de fora", ["e_abc"], V.chavesDoTeste("abc", "x"));
teste("documento de outra conta: teste repetido", true, V.testeRepetido([{ conta: "u1" }, { conta: "u2" }], "u1"));
teste("só meus: não repetido", false, V.testeRepetido([{ conta: "u1" }], "u1"));
const lista = [
  { uid: "u1", nome: "Ana", email: "ana.paula@gmail.com", aparelhoId: "a1aaaaaaaaaaaaaaaa", criadoEm: 1 },
  { uid: "u2", nome: "Ana 2", email: "anapaula+2@gmail.com", aparelhoId: "a2aaaaaaaaaaaaaaaa", criadoEm: 2 },
  { uid: "u3", nome: "Beto", email: "beto@x.com", aparelhoId: "a1aaaaaaaaaaaaaaaa", criadoEm: 3 },
  { uid: "u4", nome: "Caio", email: "caio@x.com", aparelhoId: "a4aaaaaaaaaaaaaaaa", impressao: "f1", criadoEm: 4 },
  { uid: "u5", nome: "Dani", email: "dani@x.com", aparelhoId: "a5aaaaaaaaaaaaaaaa", impressao: "f1", criadoEm: 5 },
];
const m = V.marcarTestesRepetidos(lista);
teste("a primeira conta fica com o teste", undefined, m[0].semTeste);
teste("o mesmo e-mail disfarçado perde o teste", "repetido", m[1].semTeste);
teste("o mesmo aparelho perde o teste", "repetido", m[2].semTeste);
teste("e diz de quem", "Ana", m[2].repetidoDe);
teste("a impressão igual só avisa (não tira o teste)", [undefined, "Caio"], [m[4].semTeste, m[4].suspeita]);

console.log("--- a hora do servidor ---");
V.anotarHoraServidor({ updateTime: new Date(2000000000000).toISOString() }, 2000000000000 - 3 * 864e5);
teste("relógio do celular 3 dias atrasado: vale o do servidor", 2000000000000, V.agoraConfiavel(2000000000000 - 3 * 864e5));
V.anotarHoraServidor({ commitTime: new Date(2000000000000).toISOString() }, 2000000000000 + 60000);
teste("relógio adiantado: fica o do celular", 2000000000000 + 60000, V.agoraConfiavel(2000000000000 + 60000));

console.log("--- no app e nas regras ---");
teste("o plano não dá teste a quem já usou", true, /c\.testeDias > 0 && !\(d && d\.semTeste\)/.test(html));
teste("o porteiro usa a hora confiável", true, /const agora = agoraConfiavel\(\);/.test(html));
teste("o cadastro recusa e-mail descartável", true, /emailDescartavel\(em\)/.test(html));
teste("o cadastro manda o e-mail de confirmação a todos", true, /if \(modo === "criar"\) \{ try \{ await contaApi\.confirmarEmail/.test(html));
const regras = require("fs").readFileSync(require("path").join(__dirname, "..", "firebase", "firestore.rules"), "utf8");
teste("regras v16: testes/ só cria, ninguém altera", true, /match \/testes\/\{id\}/.test(regras) && /allow update: if false;/.test(regras.split("match /testes/")[1].split("match /")[0]));
teste("regras v16: o cadastro aceita indicadoPor, aparelhoId e impressao", true, /'indicadoPor', 'aparelhoId', 'impressao'\]/.test(regras));
teste("regras v16: criadoEm tem de ser a hora de agora", true, /criadoEm < request\.time\.toMillis\(\) \+ 600000/.test(regras));

console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
