// O login com aprovação: o formato do Firestore, quem entra sem rede, a ordem
// do painel e as mensagens de erro. A conversa de verdade com o Firebase é
// conferida no navegador, com um Firebase de mentira (ver o LEIA-ME).
const html = require("./app").lerApp();
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f);
}
const plural = (n, s, p) => (n === 1 ? s : p);
eval(pedaco("const semAcento = (s) =>", ";\n") + ";\nglobalThis.semAcento = semAcento;");
eval(pedaco("const PRECO_MINIMO", "// O plano negociado") + "\nglobalThis.comMinimo = comMinimo; globalThis.PRECO_MINIMO = PRECO_MINIMO;");
eval(pedaco("// ---------------- ACESSO: AS CONTAS", "// ---------------- FIM DAS CONTAS") +
  "\nglobalThis.A = { paraFirestore, deFirestore, aparelhoDe, liberadoSemRede, ordenarContas, resumoContas, filtrarContas, erroDeConta, ehEmailDono, sugerirEmail, FIREBASE_ACESSO, EMAIL_DONO, situacaoConta, prazoAte, recadoNovo, csvContas, filtroConta, entrouAutomatico, autoNovos, csvAceites, ordenarAceites, lerCobranca, planoDaConta, acessoPago, pixCopiaECola, crc16Pix, txidPagamento, planosAtivos, planoPorId, resumoPagamentos, csvPagamentos, ordenarPagamentos, fimDoDia, textoPlanoConta, precoTexto, tempoDePlano, avisoDeVencimento, DIAS_AVISO_VENCE, tipoDaConta, resumoPlanos, TIPOS_PLANO, filtroConta, conferirComprovante, dadosComprovanteValidos, linkDmInstagram, textoDmComprovante, COMPROVANTE_MAX_CHARS, origemOficial, esperaLogin, falhaLogin, LOGIN_LIVRES, textoEspera, pendenteSemPagar, pendentesParaAvisar, liberaAoPagar, cadastrosNovosSemPagar, pagoValendo, diasForaDoComum, fimDoDiaDeTexto, textoDeData };");

let ok = 0, mal = 0;
function teste(nome, esperado, obtido) {
  if (JSON.stringify(obtido) === JSON.stringify(esperado)) { ok++; console.log("  ok   " + nome.padEnd(62) + JSON.stringify(obtido)); }
  else { mal++; console.log("  X    " + nome.padEnd(62) + JSON.stringify(obtido) + ", esperava " + JSON.stringify(esperado)); }
}

console.log("--- o porteiro só liga com o projeto configurado ---");
teste("o login está ligado no projeto do dono", ["treino-livre", true], [A.FIREBASE_ACESSO.projectId, /^AIza/.test(A.FIREBASE_ACESSO.apiKey)]);
teste("o dono é o e-mail do Carlos", "carlos.jr.81@hotmail.com", A.EMAIL_DONO);
teste("maiúscula e espaço não mudam quem é o dono", true, A.ehEmailDono("  Carlos.Jr.81@Hotmail.com "));
teste("outro e-mail não é dono", false, A.ehEmailDono("carlos.jr.81@hotmail.com.br"));

console.log("\n--- o formato do Firestore ---");
const doc = A.paraFirestore({ email: "a@b.com", acessos: 3, status: "pendente", nada: null });
teste("número inteiro vai como integerValue (texto)", { integerValue: "3" }, doc.fields.acessos);
teste("ida e volta", { email: "a@b.com", acessos: 3, status: "pendente", nada: null, uid: "u1" },
  A.deFirestore(Object.assign({ name: "projects/p/databases/(default)/documents/usuarios/u1" }, doc)));
teste("documento vazio não é conta", null, A.deFirestore({}));

console.log("\n--- sem internet ---");
const agora = Date.parse("2026-10-28T12:00:00Z");
teste("liberado conferido ontem: entra", true, A.liberadoSemRede({ status: "liberado", conferidoEm: agora - 864e5 }, agora));
teste("liberado conferido há 8 dias: precisa conferir", false, A.liberadoSemRede({ status: "liberado", conferidoEm: agora - 8 * 864e5 }, agora));
teste("aguardando nunca entra sem conferir", false, A.liberadoSemRede({ status: "pendente", conferidoEm: agora }, agora));
teste("bloqueado nunca entra", false, A.liberadoSemRede({ status: "bloqueado", conferidoEm: agora }, agora));
teste("sem nada guardado, não entra", false, A.liberadoSemRede(null, agora));

console.log("\n--- o painel ---");
const contas = [
  { uid: "a", nome: "Ana", email: "ana@x.com", status: "liberado", ultimoAcesso: agora - 3600000, criadoEm: agora - 9e8 },
  { uid: "b", nome: "Bia", email: "bia@x.com", status: "pendente", criadoEm: agora - 1000 },
  { uid: "c", nome: "Caio", email: "caio@x.com", status: "bloqueado", ultimoAcesso: agora - 100 },
  { uid: "d", nome: "Duda", email: "duda@x.com", status: "liberado", ultimoAcesso: agora - 60000, criadoEm: agora - 9e8 },
  { uid: "e", nome: "Edu", email: "edu@x.com", status: "pendente", criadoEm: agora - 5000 },
];
teste("quem espera em cima (o mais novo primeiro), bloqueados no fim", ["b", "e", "d", "a", "c"], A.ordenarContas(contas).map((c) => c.uid));
const r = A.resumoContas(contas, agora);
teste("as contas do topo do painel", [5, 2, 2, 1], [r.total, r.pendente, r.liberado, r.bloqueado]);
teste("filtro: só quem espera", ["b", "e"], A.filtrarContas(contas, "pendente", "").map((c) => c.uid));
teste("cada número do painel bate com a lista dele", true, ["online", "hoje", "ativos7", "sumidos", "pendente", "bloqueado", "vencendo"].every((f) =>
  A.filtrarContas(contas, f, "", agora).length === r[f]));
teste("busca por nome ou e-mail, sem caixa", ["d"], A.filtrarContas(contas, "todos", "DUDA").map((c) => c.uid));
{
  const ag = agora;
  const l = [
    { uid: "m", email: "m@x.com", status: "liberado", criadoEm: ag - 9e5, decididoEm: ag - 8e5 },   // liberado à mão
    { uid: "a1", email: "a1@x.com", status: "liberado", criadoEm: ag - 5e5 },                        // entrou sozinho
    { uid: "a2", email: "a2@x.com", status: "bloqueado", criadoEm: ag - 7e5, decididoEm: ag - 1e5, entrouAuto: true }, // sozinho, depois bloqueado
    { uid: "p", email: "p@x.com", status: "pendente", criadoEm: ag - 3e5 },
    { uid: "d", email: "carlos.jr.81@hotmail.com", status: "liberado", criadoEm: ag - 9e6 },
  ];
  teste("aprovação automática: quem entrou sozinho (o carimbo vale depois da decisão)", ["a1", "a2"], A.filtrarContas(l, "auto", "", ag).map((c) => c.uid));
  teste("aprovação automática: o dono e quem espera não contam", [false, false], [A.entrouAutomatico(l[4]), A.entrouAutomatico(l[3])]);
  teste("aprovação automática: os novos desde a última visita", ["a1"], A.autoNovos(l, ag - 6e5).map((c) => c.uid));
  teste("aprovação automática: o número do painel bate com a lista", 2, A.resumoContas(l, ag).auto);
}

console.log("\n--- o aparelho e os erros ---");
teste("Android pelo app", "Android · app", A.aparelhoDe("Mozilla/5.0 (Linux; Android 14)", true));
teste("iPhone pelo navegador", "iPhone · navegador", A.aparelhoDe("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)", false));
teste("computador", "Computador · navegador", A.aparelhoDe("Mozilla/5.0 (Windows NT 10.0)", false));
teste("e-mail já cadastrado", "Já existe uma conta com este e-mail. Toque em Entrar.", A.erroDeConta("EMAIL_EXISTS"));
teste("senha fraca (o Firebase manda com explicação)", "A senha precisa de pelo menos 6 caracteres.", A.erroDeConta("WEAK_PASSWORD : Password should be at least 6 characters"));
teste("erro desconhecido diz o código", true, /XPTO/.test(A.erroDeConta("XPTO")));

console.log("\n--- o e-mail digitado errado ---");
teste("gmial vira gmail", "ana@gmail.com", A.sugerirEmail("ana@gmial.com"));
teste("hotmal.com vira hotmail.com", "ana@hotmail.com", A.sugerirEmail("Ana@Hotmal.com"));
teste("gmail.co vira gmail.com", "ana@gmail.com", A.sugerirEmail("ana@gmail.co"));
teste("e-mail certo: nada a sugerir", null, A.sugerirEmail("ana@gmail.com"));
teste("domínio da empresa: não inventa", null, A.sugerirEmail("ana@globalpack.com.br"));
teste("ainda digitando: não sugere", null, A.sugerirEmail("ana@gm"));

console.log("\n--- prazo, recado, filtros e a planilha ---");
{
  const ag = Date.parse("2026-10-28T12:00:00");
  teste("liberado sem prazo é liberado", "liberado", A.situacaoConta({ status: "liberado" }, ag));
  teste("liberado com prazo vencido é vencido", "vencido", A.situacaoConta({ status: "liberado", ate: ag - 1 }, ag));
  teste("prazo manual vencido com plano pago valendo continua liberado", "liberado", A.situacaoConta({ status: "liberado", ate: ag - 1, pagoAte: ag + 30 * 864e5 }, ag));
  teste("prazo manual vencido com vitalício continua liberado", "liberado", A.situacaoConta({ status: "liberado", ate: ag - 1, vitalicio: true }, ag));
  teste("pagar com prazo manual tira o prazo", 0, A.liberaAoPagar({ status: "liberado", ate: ag + 30 * 864e5 }, ag).ate);
  teste("pagar sem prazo manual não mexe em nada", "{}", JSON.stringify(A.liberaAoPagar({ status: "liberado" }, ag)));
  teste("mensal de 30 dias é comum", false, A.diasForaDoComum({ id: "mensal", dias: 30 }));
  teste("mensal de 395 dias é fora do comum", true, A.diasForaDoComum({ id: "mensal", dias: 395 }));
  teste("anual de 365 é comum", false, A.diasForaDoComum({ id: "anual", dias: 365 }));
  { const d = new Date(A.fimDoDiaDeTexto("2027-01-13")); teste("a data digitada é o fim do dia local", "13/0/2027 23", d.getDate() + "/" + d.getMonth() + "/" + d.getFullYear() + " " + d.getHours()); }
  teste("data e texto vão e voltam", "2027-01-13", A.textoDeData(A.fimDoDiaDeTexto("2027-01-13")));
  teste("data torta não vale", 0, A.fimDoDiaDeTexto("13/01/2027"));
  teste("bloqueado continua bloqueado mesmo com prazo", "bloqueado", A.situacaoConta({ status: "bloqueado", ate: ag + 864e5 }, ag));
  teste("sem prazo: zero", 0, A.prazoAte(0, ag));
  teste("30 dias vale até o fim do dia", "27/11/2026 23:59", new Date(A.prazoAte(30, ag)).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).replace(",", ""));
  teste("sem rede: liberado com prazo vencido não entra", false, A.liberadoSemRede({ status: "liberado", conferidoEm: ag, ate: ag - 1 }, ag));
  teste("recado novo aparece", true, A.recadoNovo({ aviso: "Oi", avisoEm: 10, avisoVisto: 5 }));
  teste("recado visto não volta", false, A.recadoNovo({ aviso: "Oi", avisoEm: 10, avisoVisto: 10 }));
  const cs = [
    { uid: "on", status: "liberado", ultimoAcesso: ag - 60000 },
    { uid: "sumido", status: "liberado", ultimoAcesso: ag - 40 * 864e5 },
    { uid: "nunca", status: "liberado" },
    { uid: "vence", status: "liberado", ultimoAcesso: ag - 864e5, ate: ag + 3 * 864e5 },
    { uid: "venceu", status: "liberado", ultimoAcesso: ag - 864e5, ate: ag - 864e5 },
  ];
  teste("online: abriu o app nos últimos 15 min", ["on"], cs.filter((c) => A.filtroConta(c, "online", ag)).map((c) => c.uid));
  teste("sumidos: 30 dias sem abrir, ou nunca abriu", ["sumido", "nunca"], cs.filter((c) => A.filtroConta(c, "sumidos", ag)).map((c) => c.uid));
  teste("prazo: vence em 7 dias ou já venceu", ["vence", "venceu"], cs.filter((c) => A.filtroConta(c, "vencendo", ag)).map((c) => c.uid));
  teste("o vencido sobe na lista, logo depois de quem espera", ["venceu"], A.ordenarContas(cs, ag).slice(0, 1).map((c) => c.uid));
  const csv = A.csvContas([{ nome: "Ana; Souza", email: "ana@x.com", status: "liberado", criadoEm: ag, acessos: 3, nota: 'diz "oi"' }], ag);
  teste("planilha: cabeçalho com ponto e vírgula", true, csv.indexOf("Nome;E-mail;Situação") >= 0);
  teste("planilha: texto com ; e aspas não quebra a coluna", true, csv.indexOf('"Ana; Souza";ana@x.com;Liberado;28/10/2026') >= 0 && csv.indexOf('"diz ""oi"""') >= 0);
}

console.log("\n--- os termos de uso ---");
{
  eval(pedaco("const AVISO_SAUDE = {", "\nconst GUIA_CONECTAR = [") + "\nglobalThis.T = TERMOS_USO; globalThis.AVISO_SAUDE = AVISO_SAUDE;");
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const pagina = require("fs").readFileSync(require("path").join(__dirname, "..", "termos.html"), "utf8");
  const paragrafos = [].concat.apply([], T.secoes.map((s) => s[1]));
  const faltam = paragrafos.concat(T.secoes.map((s) => s[0]), T.resumo.map((r) => r[2])).filter((p) => pagina.indexOf(esc(p)) < 0);
  teste("o termos.html tem o mesmo texto do app", [], faltam.map((p) => p.slice(0, 40)));
  const [a, m, d] = T.versao.slice(0, 10).split("-");
  teste("o termos.html diz a versão de agora", true, pagina.indexOf("Versão de " + d + "/" + m + "/" + a) >= 0);
  teste("a saúde dos termos é o aviso de saúde do app", true, AVISO_SAUDE.completo.every((p) => paragrafos.indexOf(p) >= 0));
  teste("duas caixas de aceite: termos e saúde", [true, true], [/Termos de Uso/.test(T.caixas[0]) && /18 anos/.test(T.caixas[0]), /médico/.test(T.caixas[1])]);
  teste("o cadastro só cria a conta com as duas caixas marcadas", true, /!\(marcas\[0\] && marcas\[1\]\)/.test(html));
  teste("o app não abre sem o aceite", true, html.indexOf('if (fase === "dentro" && !aceito)') >= 0);
  teste("as regras deixam a pessoa gravar o aceite", true, /'termos', 'termosEm'/.test(require("fs").readFileSync(require("path").join(__dirname, "..", "firebase", "firestore.rules"), "utf8")));
  teste("nenhum parágrafo fala em prescrever pelo app", [], paragrafos.filter((p) => /o app prescreve|prescrição do app/i.test(p)));
  // as defesas de 2026-11-02 (ver juridico/BASE-LEGAL.md)
  eval(pedaco("const PRONTIDAO = {", "\n// Os Termos de Uso") + "\nglobalThis.PQ = PRONTIDAO; globalThis.EMG = EMERGENCIA;");
  const todo = paragrafos.join(" ");
  teste("os termos dizem que o app é ferramenta e não oferece atendimento de médico nem de profissional de Educação Física", true, /não oferece atendimento de médico nem de profissional de Educação Física/.test(todo) && /Lei 9\.696\/1998/.test(todo) && /Lei 12\.842\/2013/.test(todo));
  teste("nenhum texto fala da formação do criador (pedido do dono)", false, /criador (do app|dele) não é/.test(todo + " " + T.caixas.join(" ") + " " + T.resumo.map((r) => r[2]).join(" ")));
  teste("só maiores de 18 (sem a brecha dos 13 a 17 anos)", [false, true], [/13 e 17/.test(todo), /só para maiores de 18 anos/.test(todo)]);
  teste("a caixa de aceite não abre exceção para menor", false, /responsável/.test(T.caixas[0]));
  teste("o questionário de prontidão: as 7 perguntas do PAR-Q e duas saídas para quem disse sim", [7, 2], [PQ.perguntas.length, PQ.declaracaoSim.length]);
  teste("quem disse sim é mandado ao médico", true, /médico/.test(PQ.conselhoSim) && PQ.declaracaoSim.every((d) => /médico/.test(d)));
  teste("o app não abre sem o questionário de saúde", true, html.indexOf("if (fase === \"dentro\" && !prontoSaude)") >= 0 && /!prontoSaude \? <TelaProntidao/.test(html));
  teste("o registro do questionário leva a declaração, não as respostas", true, /de: "prontidao",\s*caixas: declaracaoProntidao\(p\)/.test(html) && !/resp(ostas)?: resp/.test(html));
  teste("as regras aceitam o registro do questionário (os mesmos campos do aceite)", true, /hasOnly\(\['conta', 'email', 'nome', 'termos', 'em', 'de', 'caixas', 'hash'/.test(require("fs").readFileSync(require("path").join(__dirname, "..", "firebase", "firestore.rules"), "utf8")));
  teste("o socorro liga para o SAMU 192", [ "192", true ], [EMG.numero, html.indexOf("\"tel:\" + EMERGENCIA.numero") >= 0]);
  teste("o treino tem o botão de socorro", true, html.indexOf("🆘 Passando mal? Toque aqui") >= 0);

  // a cópia exata da versão de agora: mudou o texto, tem de subir a versão
  const arq = require("path").join(__dirname, "..", "termos-versoes", T.versao + ".txt");
  const guardado = require("fs").existsSync(arq) ? require("fs").readFileSync(arq, "utf8") : "";
  teste("o texto de agora é o guardado em termos-versoes/<versão>.txt (mudou? suba a versão)", true, guardado === JSON.stringify(T));
}

console.log("\n--- o histórico de aceites (só o dono) ---");
{
  const regras = require("fs").readFileSync(require("path").join(__dirname, "..", "firebase", "firestore.rules"), "utf8");
  const bloco = regras.slice(regras.indexOf("match /aceites/{id}"), regras.indexOf("// qualquer outra coisa"));
  teste("só o dono lê o histórico", true, /allow get, list: if dono\(\);/.test(bloco));
  teste("ninguém altera nem apaga um aceite", true, /allow update, delete: if false;/.test(bloco));
  teste("a pessoa só registra o próprio aceite, com a hora do servidor", true,
    /conta == request\.auth\.uid/.test(bloco) && /email == request\.auth\.token\.email/.test(bloco) && /servidorEm == request\.time/.test(bloco));
  teste("o app manda a hora do servidor (REQUEST_TIME)", true, /setToServerValue: "REQUEST_TIME"/.test(html));
  const l = [
    { nome: "Ana", email: "ana@x.com", conta: "u1", termos: "2026-10-29", em: Date.parse("2026-10-29T10:00:00"), servidorEm: Date.parse("2026-10-29T10:00:02"), de: "cadastro", caixas: "a | b", hash: "abc" },
    { nome: "Bia; Souza", email: "bia@x.com", conta: "u2", termos: "2026-10-29", em: Date.parse("2026-10-29T11:00:00"), de: "novos" },
  ];
  teste("o mais novo primeiro", ["bia@x.com", "ana@x.com"], A.ordenarAceites(l).map((a) => a.email));
  const csv = A.csvAceites(l);
  teste("planilha: cabeçalho com a hora do servidor e a impressão digital", true, csv.indexOf("Registrado pelo servidor em") > 0 && csv.indexOf("SHA-256") > 0);
  teste("planilha: onde aceitou em palavras, e o ; não quebra a coluna", true, csv.indexOf('"Bia; Souza";bia@x.com;u2') > 0 && csv.indexOf("No cadastro") > 0 && csv.indexOf("Na tela de aceite (termos novos)") > 0);
}

console.log("\n--- a cobrança (o app pago) ---");
{
  const ag = Date.parse("2026-10-30T12:00:00");
  const dia = 864e5;
  const desl = A.lerCobranca({ planos: "lixo" });
  teste("sem configuração: cobrança desligada, 4 planos, 7 dias de teste", [false, 4, 7], [desl.ligada, desl.planos.length, desl.testeDias]);
  teste("preços de quem treina sozinho: 29,99 o mensal, 74,99 os 3 meses, 224,99 o anual", [29.99, 224.99, 74.99], A.lerCobranca({}).planos.slice(0, 3).map((p) => p.preco));
  teste("o preço salvo antes (planos) não vale mais; o nome, os dias e o link continuam", [29.99, "Mês", 31, "https://mpago.la/x"], (() => { const p = A.lerCobranca({ planos: JSON.stringify([{ id: "mensal", nome: "Mês", preco: 19.9, dias: 31, link: "https://mpago.la/x" }]) }).planos[0]; return [p.preco, p.nome, p.dias, p.link]; })());
  teste("planos guardados como texto voltam (preço e dias)", [39.9, 30], (() => { const c = A.lerCobranca({ planos2: JSON.stringify([{ id: "mensal", preco: 39.9, dias: 30, ativo: true }]) }); return [c.planos[0].preco, c.planos[0].dias]; })());
  teste("regra do dono: o vitalício nunca é oferecido, nem ligado na config", [false, false], [A.lerCobranca({}).planos[3].ativo, A.lerCobranca({ planos: JSON.stringify([{ id: "vitalicio", ativo: true }]) }).planos[3].ativo]);
  teste("o vitalício nunca tem dias", 0, A.lerCobranca({ planos: JSON.stringify([{ id: "vitalicio", dias: 99 }]) }).planos[3].dias);
  teste("link de pagamento só https", ["", "https://mpago.la/x"], (() => { const c = A.lerCobranca({ planos: JSON.stringify([{ id: "mensal", link: "javascript:alert(1)" }, { id: "anual", link: "https://mpago.la/x" }]) }); return [c.planos[0].link, c.planos[1].link]; })());
  const conta = { status: "liberado", email: "ana@x.com", criadoEm: ag - 400 * dia };
  // a chave desligada: nada muda para ninguém (o pedido do dono: hoje ninguém é afetado)
  teste("desligada: quem está liberado continua liberado", "liberado", A.situacaoConta(conta, ag, desl));
  teste("desligada: igual a não passar a cobrança", A.situacaoConta(conta, ag), A.situacaoConta(conta, ag, desl));
  const lig = Object.assign({}, desl, { ligada: true, desde: ag, testeDias: 7 });
  teste("ligada hoje: quem já usava ganha 7 dias de teste a partir de hoje", ["liberado", "teste"], [A.situacaoConta(conta, ag, lig), A.planoDaConta(conta, ag, lig).tipo]);
  teste("passado o teste, precisa pagar", "pagar", A.situacaoConta(conta, ag + 8 * dia, lig));
  teste("o teste vale até o fim do dia", "liberado", A.situacaoConta(conta, A.fimDoDia(ag + 7 * dia) - 1, lig));
  teste("cadastro novo depois de ligar: o teste conta do cadastro", "teste", A.planoDaConta(Object.assign({}, conta, { criadoEm: ag + 20 * dia }), ag + 25 * dia, lig).tipo);
  teste("pago até depois de hoje: entra", "liberado", A.situacaoConta(Object.assign({}, conta, { pagoAte: ag + 40 * dia }), ag + 30 * dia, lig));
  teste("pagamento vencido: precisa pagar", "pagar", A.situacaoConta(Object.assign({}, conta, { pagoAte: ag + 10 * dia }), ag + 30 * dia, lig));
  teste("vitalício: entra sempre", "liberado", A.situacaoConta(Object.assign({}, conta, { vitalicio: true }), ag + 900 * dia, lig));
  teste("cortesia sem prazo: entra", "liberado", A.situacaoConta(Object.assign({}, conta, { cortesia: true }), ag + 900 * dia, lig));
  teste("cortesia vencida: precisa pagar", "pagar", A.situacaoConta(Object.assign({}, conta, { cortesia: true, cortesiaAte: ag + 20 * dia }), ag + 30 * dia, lig));
  teste("o dono nunca paga", ["liberado", "dono"], [A.situacaoConta({ status: "liberado", email: "carlos.jr.81@hotmail.com", criadoEm: 1 }, ag + 99 * dia, lig), A.planoDaConta({ email: "carlos.jr.81@hotmail.com" }, ag, lig).tipo]);
  teste("bloqueado continua bloqueado (não vira 'pagar')", "bloqueado", A.situacaoConta(Object.assign({}, conta, { status: "bloqueado" }), ag + 30 * dia, lig));
  teste("aguardando aprovação continua aguardando", "pendente", A.situacaoConta(Object.assign({}, conta, { status: "pendente" }), ag + 30 * dia, lig));
  // Zero dias de teste (2026-11-26d, o dono: "não quero que ninguém acesse
  // sem plano pago ou com minha cortesia concedida"). O zero tem de
  // atravessar inteiro: lerCobranca não pode trocá-lo pelo padrão de 7.
  const zero = A.lerCobranca({ cobranca: true, cobrancaDesde: ag, testeDias2: 0 });
  teste("zero dias de teste fica zero (não vira o padrão de 7)", [true, 0], [zero.ligada, zero.testeDias]);
  teste("o zero salvo antes (testeDias) não vale mais: 7 dias de teste", 7, A.lerCobranca({ cobranca: true, testeDias: 0 }).testeDias);
  teste("sem teste: quem já usava é barrado na hora", "pagar", A.situacaoConta(conta, ag, zero));
  teste("sem teste: cadastro novo nasce barrado", "pagar", A.situacaoConta(Object.assign({}, conta, { criadoEm: ag }), ag + 60000, zero));
  teste("sem teste: a aprovação automática não abre a porta", "pagar", A.situacaoConta(Object.assign({}, conta, { criadoEm: ag, decididoEm: 0 }), ag + 60000, zero));
  teste("sem teste: cortesia e pago continuam entrando", ["liberado", "liberado", "liberado"],
    [A.situacaoConta(Object.assign({}, conta, { cortesia: true }), ag, zero),
     A.situacaoConta(Object.assign({}, conta, { pagoAte: ag + 30 * dia }), ag, zero),
     A.situacaoConta(Object.assign({}, conta, { vitalicio: true }), ag, zero)]);
  teste("sem teste e sem rede: não entra", false, A.liberadoSemRede({ status: "liberado", conferidoEm: ag, cob: zero, conta: conta }, ag + 60000));
  // sem rede: o plano que venceu também barra
  const cache = { status: "liberado", conferidoEm: ag + 9 * dia, cob: lig, conta: Object.assign({}, conta, { pagoAte: ag + 10 * dia }) };
  teste("sem rede: com plano valendo, entra", true, A.liberadoSemRede(cache, ag + 9.5 * dia));
  teste("sem rede: o plano venceu, não entra", false, A.liberadoSemRede(cache, ag + 11 * dia));
  teste("sem rede: com a cobrança desligada, como antes", true, A.liberadoSemRede(Object.assign({}, cache, { cob: desl }), ag + 11 * dia));
  // pagar e renovar
  const mensal = A.planoPorId(desl, "mensal");
  const p1 = A.acessoPago({ pagoAte: 0 }, mensal, ag);
  teste("mensal: 30 dias a partir da confirmação, até o fim do dia", A.fimDoDia(ag + 30 * dia), p1.pagoAte);
  teste("renovar antes de vencer soma os dias que faltavam", A.fimDoDia(p1.pagoAte + 30 * dia), A.acessoPago(p1, mensal, ag + 20 * dia).pagoAte);
  teste("renovar depois de vencido conta de hoje", A.fimDoDia(ag + 60 * dia + 30 * dia), A.acessoPago(p1, mensal, ag + 60 * dia).pagoAte);
  teste("vitalício grava vitalicio, não data", { vitalicio: true, plano: "vitalicio" }, A.acessoPago({}, A.planoPorId(desl, "vitalicio"), ag));
  teste("plano desativado e de preço zero saem da tela", ["unico"], A.planosAtivos(A.lerCobranca({ planos2: JSON.stringify([{ id: "mensal", ativo: false }, { id: "anual", preco: 0 }]) })).map((p) => p.id));
  // o Pix copia e cola (o exemplo do manual do Banco Central)
  teste("CRC do Pix bate com o exemplo do Banco Central", "1D3D", A.crc16Pix("00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***6304"));
  const pix = A.pixCopiaECola({ chave: "carlos@exemplo.com", nome: "Carlos Jr Ávila", cidade: "São Paulo", valor: 19.9, txid: "TLABC123" });
  teste("Pix: começa pelo formato e tem a chave", true, pix.indexOf("000201") === 0 && pix.indexOf("0014br.gov.bcb.pix0118carlos@exemplo.com") > 0);
  teste("Pix: valor com ponto e duas casas", true, pix.indexOf("540519.90") > 0);
  teste("Pix: nome e cidade sem acento, em maiúsculas", true, pix.indexOf("5915CARLOS JR AVILA") > 0 && pix.indexOf("6009SAO PAULO") > 0);
  teste("Pix: o código do pagamento vai dentro", true, pix.indexOf("62120508TLABC123") > 0);
  teste("Pix: termina com o CRC certo", A.crc16Pix(pix.slice(0, -4)), pix.slice(-4));
  const tx = A.txidPagamento("u-1_abcDEF9999xyz", ag);
  teste("código do pagamento: só letras e números, até 25", true, /^[A-Z0-9]{1,25}$/.test(tx));
  // o livro-caixa
  const pags = [
    { uid: "a", status: "confirmado", valor: 19.9, confirmadoEm: ag, em: ag, nome: "Ana; S" },
    { uid: "b", status: "confirmado", valor: 149.9, confirmadoEm: ag - 400 * dia, em: ag - 400 * dia },
    { uid: "c", status: "informado", valor: 19.9, em: ag },
    { uid: "d", status: "recusado", valor: 19.9, em: ag },
  ];
  const rp = A.resumoPagamentos(pags, ag);
  teste("recebido no mês e a confirmar", [19.9, 1, 2, 169.8], [rp.mes, rp.aConfirmar, rp.confirmados, rp.total]);
  teste("os que esperam confirmação vêm primeiro", "c", A.ordenarPagamentos(pags)[0].uid);
  const csv = A.csvPagamentos(pags);
  teste("planilha de pagamentos: cabeçalho, vírgula no valor e ; protegido", true, csv.indexOf("Código do Pix (txid)") > 0 && csv.indexOf("19,90") > 0 && csv.indexOf('"Ana; S"') > 0);
  teste("painel: 'precisa pagar' filtra e conta", [1, 1], (() => {
    const l = [conta, Object.assign({}, conta, { email: "b@x.com", vitalicio: true })];
    return [A.resumoContas(l, ag + 30 * dia, lig).pagar, A.resumoContas(l, ag + 30 * dia, lig).pagantes];
  })());
  teste("texto do plano para o painel", "💳 Mensal até " + new Date(p1.pagoAte).toLocaleDateString("pt-BR"), A.textoPlanoConta({ tipo: "pago", ate: p1.pagoAte, plano: "mensal" }, desl));
  const regras = require("fs").readFileSync(require("path").join(__dirname, "..", "firebase", "firestore.rules"), "utf8");
  const bloco = regras.slice(regras.indexOf("match /pagamentos/{id}"), regras.indexOf("// qualquer outra coisa"));
  teste("regras: a pessoa só avisa (informado), com a hora do servidor; só o dono confirma", true,
    /status == 'informado'/.test(bloco) && /servidorEm == request\.time/.test(bloco) && /allow update: if dono\(\);/.test(bloco) && /allow delete: if false;/.test(bloco));
  teste("regras v17: quem está bloqueado não apaga a própria conta para voltar", true, /allow delete: if dono\(\) \|\| \(eu\(uid\) && resource\.data\.get\('status', ''\) != 'bloqueado'\)/.test(regras));
  teste("regras: a pessoa não grava o próprio acesso pago", false, /pagoAte|vitalicio|cortesia/.test(regras.slice(regras.indexOf("allow update: if dono() || (eu(uid)"), regras.indexOf("allow delete: if dono() || (eu(uid) && resource"))));
}

// ---- o comprovante do pagamento (2026-11-27n) ----
{
  console.log("\n--- o comprovante do pagamento ---");
  teste("foto e print valem", true, A.conferirComprovante("image/jpeg", 5e6).ok && A.conferirComprovante("image/png", 1).ok);
  teste("PDF pequeno vale", "pdf", A.conferirComprovante("application/pdf", 300 * 1024).tipo);
  teste("PDF grande não vale, e manda para a DM", true, !A.conferirComprovante("application/pdf", 900 * 1024).ok && /DM do Instagram/.test(A.conferirComprovante("application/pdf", 900 * 1024).motivo));
  teste("outro arquivo não vale", false, A.conferirComprovante("text/plain", 10).ok);
  teste("dados de imagem valem", true, A.dadosComprovanteValidos("data:image/jpeg;base64,/9j/AAA="));
  teste("dados com outra coisa não valem", false, A.dadosComprovanteValidos("data:text/html;base64,PGI+"));
  teste("dados grandes demais não valem", false, A.dadosComprovanteValidos("data:image/jpeg;base64," + "A".repeat(A.COMPROVANTE_MAX_CHARS)));
  teste("o atalho abre a DM", "https://ig.me/m/carlos.jr.81", A.linkDmInstagram("@carlos.jr.81"));
  const t = A.textoDmComprovante({ planoNome: "Mensal", txid: "TLABC", email: "ana@x.com" }, "R$ 19,90");
  teste("a mensagem da DM leva plano, valor, código e conta", true, /Mensal/.test(t) && /R\$ 19,90/.test(t) && /TLABC/.test(t) && /ana@x\.com/.test(t));
  const regras = require("fs").readFileSync(require("path").join(__dirname, "..", "firebase", "firestore.rules"), "utf8");
  const bloco = regras.slice(regras.indexOf("match /comprovantes/{id}"), regras.indexOf("// qualquer outra coisa"));
  teste("regras: o comprovante é da própria pessoa, do pagamento dela, com a hora do servidor", true,
    /conta == request\.auth\.uid/.test(bloco) && /pagamento == id/.test(bloco) && /servidorEm == request\.time/.test(bloco) && /size\(\) <= 900000/.test(bloco));
  teste("regras: ninguém altera o comprovante, e só o dono lista", true, /allow update: if false;/.test(bloco) && /allow list: if dono\(\);/.test(bloco));
  teste("o comprovante vai num documento à parte do pagamento (as regras antigas continuam aceitando o aviso)", false,
    /'dados'/.test(regras.slice(regras.indexOf("match /pagamentos/{id}"), regras.indexOf("match /comprovantes/{id}"))));
}

// ---- a segurança (2026-11-27o) ----
{
  console.log("\n--- a segurança ---");
  teste("o endereço oficial abre", true, A.origemOficial("carlosjr81.github.io") && A.origemOficial("CarlosJr81.GitHub.io"));
  teste("o computador de quem desenvolve abre", true, A.origemOficial("localhost") && A.origemOficial("127.0.0.1"));
  teste("cópia em outro endereço não abre", false, A.origemOficial("treinolivre-gratis.netlify.app") || A.origemOficial("carlosjr81.github.io.golpe.com") || A.origemOficial(""));
  const ag = 1e12;
  let t = null;
  for (let i = 0; i < A.LOGIN_LIVRES - 1; i++) t = A.falhaLogin(t, ag);
  teste("até 4 senhas erradas, sem espera", 0, A.esperaLogin(t, ag));
  t = A.falhaLogin(t, ag);
  teste("a 5ª senha errada pede 30 s", 30, A.esperaLogin(t, ag));
  t = A.falhaLogin(t, ag);
  teste("a 6ª dobra", 60, A.esperaLogin(t, ag));
  for (let i = 0; i < 10; i++) t = A.falhaLogin(t, ag);
  teste("e nunca passa de 15 min", 900, A.esperaLogin(t, ag));
  teste("passado o tempo, libera", 0, A.esperaLogin(t, ag + 16 * 60000));
  teste("o texto da espera", ["30 s", "2 min"], [A.textoEspera(30), A.textoEspera(90)]);
  const html2 = require("fs").readFileSync(require("path").join(__dirname, "..", "index.html"), "utf8");
  teste("a página só roda script dos endereços conhecidos, e sem plugin", true,
    /Content-Security-Policy" content="script-src 'self'[^"]*https:\/\/cdnjs\.cloudflare\.com[^"]*object-src 'none'; base-uri 'self'/.test(html2));
  teste("o app não abre dentro de moldura nem fora do oficial", true, /NUMA_MOLDURA \|\| FORA_DO_OFICIAL \? <CopiaNaoOficial/.test(html2));
  const regras = require("fs").readFileSync(require("path").join(__dirname, "..", "firebase", "firestore.rules"), "utf8");
  teste("regras v7: tipo e tamanho na conta, no aceite e no pagamento", true,
    (regras.match(/&& contaValida\(request\.resource\.data\)/g) || []).length === 2 && /&& aceiteValido\(request\.resource\.data\)/.test(regras) && /&& pagamentoValido\(request\.resource\.data\)/.test(regras));
  teste("regras v7: o que o app grava cabe nos limites", true, /txt\(d, 'navegador', 400\)/.test(regras) && /txt\(d, 'nota', 200\)/.test(regras) && /txt\(d, 'nome', 120\)/.test(regras));
}

// ---- a vitrine de quem ainda não tem acesso (2026-11-26d) ----
{
  eval(pedaco("const VITRINE_APP = {", "\n// O que o relógio oferece") + "\nglobalThis.VIT = VITRINE_APP;");
  const V = globalThis.VIT;
  const txt = [V.chamada, V.linha].concat(V.blocos.map((b) => b.titulo + " " + b.linha + " " + b.itens.join(" "))).join(" ");
  teste("a vitrine tem os cinco assuntos que o dono pediu", true,
    /Body Balance/.test(txt) && /[Tt]reino/.test(txt) && /Jarvis/.test(txt) && /[Aa]eróbico/.test(txt) && /relógio/.test(txt));
  // propaganda é onde mais importa não mentir: nada de resultado prometido,
  // número de gente inventado, depoimento nem pressa falsa (CDC, art. 37)
  teste("a vitrine não promete resultado", [],
    ["garantimos", "garantido", "resultado garantido", "emagreça", "emagrecer em", "perca ", "ganhe músculo", "em 30 dias", "comprovadamente"].filter((p) => txt.toLowerCase().indexOf(p) >= 0));
  teste("a vitrine não inventa gente nem pressa", [],
    ["mil pessoas", "milhares", "usuários já", "últimas vagas", "só hoje", "oferta expira", "corra", "aproveite agora"].filter((p) => txt.toLowerCase().indexOf(p) >= 0));
  teste("a vitrine não vira profissional de saúde", [],
    ["personal", "prescriç", "prescrev", "avaliação física", "liberado para treinar", "plano alimentar", "dieta person", "nutricionista virtual"].filter((p) => semAcento(txt).indexOf(semAcento(p)) >= 0));
  teste("a vitrine não diz que o app é sem cadastro", -1, txt.toLowerCase().indexOf("sem cadastro"));
  teste("a vitrine nao esconde que o app roda no celular da pessoa", true, /celular/.test(txt));
  // a tela do barrado: a vitrine, os planos e o backup no mesmo lugar
  teste("a tela de quem está barrado mostra a vitrine (menos a quem volta, que já conhece o app)", true, /\{barrado && !volta && <VitrineApp/.test(html));
  teste("quem está barrado continua podendo baixar os treinos", true, /Baixar meus treinos \(backup\)/.test(html));
  teste("a vitrine leva o aviso de saúde", true, /<AvisoSaude \/>\s*\n\s*<\/div>\s*\n\s*\);\s*\n\}\s*\n(\/\/[^\n]*\n)*function EntrarPeloProfissional/.test(html));
}

// ---- o lembrete de vencimento (2026-11-26f) ----
{
  const dia = 864e5;
  const ag = Date.UTC(2026, 10, 26, 15, 0, 0);
  const plano = (d) => ({ tipo: "pago", ate: A.fimDoDia(ag + d * dia), plano: "mensal" });

  teste("vitalicio e dono nao tem tempo que resta", [null, null], [A.tempoDePlano({ tipo: "vitalicio", ate: 0 }, ag), A.tempoDePlano(null, ag)]);
  teste("o dia de hoje conta inteiro: vence hoje, nao venceu", ["vence hoje", "amanha"], [A.tempoDePlano(plano(0), ag).texto, A.tempoDePlano(plano(0), ag).urg]);
  teste("amanha", "vence amanhã", A.tempoDePlano(plano(1), ag).texto);
  teste("faltam 12 dias", ["faltam 12 dias", "atencao"], [A.tempoDePlano(plano(12), ag).texto, A.tempoDePlano(plano(12), ag).urg]);
  teste("longe do fim fica calmo", "ok", A.tempoDePlano(plano(40), ag).urg);
  teste("perto do fim", "perto", A.tempoDePlano(plano(4), ag).urg);
  teste("vencido", ["o seu acesso venceu", "venceu"], [A.tempoDePlano({ tipo: "pago", ate: ag - dia }, ag).texto, A.tempoDePlano({ tipo: "pago", ate: ag - dia }, ag).urg]);

  teste("longe demais nao avisa", null, A.avisoDeVencimento(plano(40), ag, ""));
  teste("avisa nos dias marcados", [true, true, true], A.DIAS_AVISO_VENCE.map((d) => !!A.avisoDeVencimento(plano(d), ag, "")));
  teste("entre os marcados, fica quieto", [null, null], [A.avisoDeVencimento(plano(12), ag, ""), A.avisoDeVencimento(plano(8), ag, "")]);
  teste("nos 5 ultimos dias avisa todo dia", [true, true, true, true, true, true], [5, 4, 3, 2, 1, 0].map((d) => !!A.avisoDeVencimento(plano(d), ag, "")));
  teste("ja vencido nao e lembrete, e a tela de vencido", null, A.avisoDeVencimento({ tipo: "pago", ate: ag - dia }, ag, ""));
  teste("um aviso por dia", null, A.avisoDeVencimento(plano(3), ag, new Date(ag).toDateString()));
  teste("no dia seguinte avisa de novo", true, !!A.avisoDeVencimento(plano(2), ag + dia, new Date(ag).toDateString()));
  teste("o aviso leva a marca do dia e quanto falta", [new Date(ag).toDateString(), 3], [A.avisoDeVencimento(plano(3), ag, "").marca, A.avisoDeVencimento(plano(3), ag, "").dias]);
  teste("o teste e a cortesia tambem avisam", [true, true], [!!A.avisoDeVencimento({ tipo: "teste", ate: A.fimDoDia(ag + 2 * dia) }, ag, ""), !!A.avisoDeVencimento({ tipo: "cortesia", ate: A.fimDoDia(ag + 7 * dia) }, ag, "")]);

  const fonte = require("fs").readFileSync(require("path").join(__dirname, "..", "index.html"), "utf8");
  teste("o lembrete diz que a renovacao nao e automatica", true, /A renovação não é automática/.test(fonte));
  teste("a faixa do vencimento so aparece quando falta pouco", true, /\["perto", "amanha"\]\.indexOf\(t\.urg\) < 0/.test(fonte));
}
// ---- os tipos de usuário no painel (2026-11-26h) ----
{
  const dia = 864e5;
  const ag = Date.UTC(2026, 10, 26, 15, 0, 0);
  const lig = A.lerCobranca({ cobranca: true, cobrancaDesde: ag - 90 * dia, testeDias2: 7, planos: "[]" });
  const desl = A.lerCobranca({});
  const base = (x) => Object.assign({ uid: "u", email: "a@x.com", status: "liberado", criadoEm: ag - 90 * dia }, x);
  const lista = [
    base({ uid: "dono", email: "carlos.jr.81@hotmail.com" }),
    base({ uid: "p1", pagoAte: ag + 30 * dia, plano: "mensal" }),
    base({ uid: "p2", pagoAte: ag + 3 * dia, plano: "mensal" }),
    base({ uid: "vit", vitalicio: true }),
    base({ uid: "cor", cortesia: true, cortesiaAte: 0 }),
    base({ uid: "tes", criadoEm: ag - 2 * dia }),
    base({ uid: "sem" }),
    base({ uid: "velho", pagoAte: ag - 10 * dia }),
    base({ uid: "esp", status: "pendente" }),
    base({ uid: "blo", status: "bloqueado" }),
    base({ uid: "venc", ate: ag - dia }),
  ];
  const rp = A.resumoPlanos(lista, ag, lig);

  teste("cada conta entra num tipo so, e a soma fecha com a lista", lista.length, rp.dentro + rp.fora);
  teste("os pagos", [2, 1, 3], [rp.pago, rp.vitalicio, rp.pagantes]);
  teste("cortesia e teste nao se misturam com os pagos", [1, 1], [rp.cortesia, rp.teste]);
  teste("quem precisa pagar", 2, rp.pagar);
  teste("aguardando e bloqueado contam por fora do plano", [1, 1, 1], [rp.pendente, rp.bloqueado, rp.vencido]);
  teste("quem vence nos proximos 7 dias (o teste que acaba tambem)", 2, rp.vencendo7);
  teste("ja pagou antes x nunca pagou", [1, 1], [rp.jaPagaram, rp.nunca]);

  teste("o tipo do dono vence tudo", "dono", A.tipoDaConta(lista[0], ag, lig));
  // pagar antes de pedir (2026-12-14b)
  const zero = A.lerCobranca({ cobranca: true, cobrancaDesde: ag - 30 * dia, testeDias2: 0 });
  const novo = base({ uid: "nv", status: "pendente", criadoEm: ag - dia });
  teste("pendente sem plano, cobranca ligada: paga antes", true, A.pendenteSemPagar(novo, ag, zero));
  teste("pendente com cortesia nao precisa pagar", false, A.pendenteSemPagar(Object.assign({}, novo, { cortesia: true }), ag, zero));
  teste("pendente que ja pagou espera a liberacao", false, A.pendenteSemPagar(Object.assign({}, novo, { pagoAte: ag + 30 * dia }), ag, zero));
  teste("pendente dentro do teste espera a liberacao", false, A.pendenteSemPagar(novo, ag, A.lerCobranca({ cobranca: true, cobrancaDesde: ag - dia, testeDias2: 7 })));
  teste("cobranca desligada: espera como sempre", false, A.pendenteSemPagar(novo, ag, desl));
  teste("o dono so e avisado de quem nao precisa pagar antes", ["cp"],
    A.pendentesParaAvisar([novo, Object.assign({}, novo, { uid: "cp", cortesia: true }), base({ uid: "lib", status: "liberado" })], ag, zero).map((c) => c.uid));
  teste("o dono ve o cadastro novo sem pagar (depois da ultima visita)", ["nv"], A.cadastrosNovosSemPagar([novo, Object.assign({}, novo, { uid: "velho", criadoEm: ag - 9 * dia })], ag - 3 * dia, ag, zero).map((c) => c.uid));
  teste("o cadastro com cortesia nao entra nos novos sem pagar", 0, A.cadastrosNovosSemPagar([Object.assign({}, novo, { cortesia: true })], 0, ag, zero).length);
  teste("confirmar o pagamento libera quem esperava", "liberado", A.liberaAoPagar(novo, ag).status);
  teste("confirmar o pagamento nao desbloqueia", undefined, A.liberaAoPagar(base({ status: "bloqueado" }), ag).status);
  teste("confirmar o pagamento de quem ja estava liberado nao mexe no status", undefined, A.liberaAoPagar(base({ status: "liberado" }), ag).status);
  teste("bloqueado nao aparece como pagante mesmo com plano", "bloqueado",
    A.tipoDaConta(base({ status: "bloqueado", pagoAte: ag + 30 * dia }), ag, lig));
  teste("com a cobranca desligada todo liberado e gratis", [lista.length - 3, 0],
    [A.resumoPlanos(lista, ag, desl).gratis + A.resumoPlanos(lista, ag, desl).dono + A.resumoPlanos(lista, ag, desl).cortesia + A.resumoPlanos(lista, ag, desl).vitalicio + A.resumoPlanos(lista, ag, desl).pago, A.resumoPlanos(lista, ag, desl).pagar]);

  const filtrar = (f) => lista.filter((c) => A.filtroConta(c, f, ag, lig)).map((c) => c.uid);
  teste("o filtro de cada tipo bate com a contagem", [2, 1, 1, 1], [filtrar("pago").length, filtrar("vitalicio").length, filtrar("cortesia").length, filtrar("teste").length]);
  teste("o filtro dos que vencem em 7 dias", ["p2", "tes"], filtrar("vencendo7"));
  teste("o filtro de quem ja pagou antes", ["velho"], filtrar("jaPagaram"));
  teste("o filtro de quem nunca pagou", ["sem"], filtrar("nunca"));
  teste("o filtro antigo de pagantes continua igual", 3, filtrar("pagantes").length);
}
// 2026-12-23k: quem está no teste entra sem liberação, e é barrado no fim dele
{
  const dia = 864e5, agora = Date.UTC(2026, 11, 23, 15);
  const cob = lerCobranca({ cobranca: true, cobrancaDesde: agora - 30 * dia, testeDias2: 7 });
  const nova = { status: "pendente", email: "dani@x.com", criadoEm: agora - dia };
  teste("pendente no teste entra (liberado)", true, situacaoConta(nova, agora, cob) === "liberado");
  teste("pendente no teste não avisa o dono", true, pendentesParaAvisar([nova], agora, cob).length === 0);
  const depois = agora + 8 * dia;
  teste("acabou o teste: volta a pendente", true, situacaoConta(nova, depois, cob) === "pendente");
  teste("acabou o teste: vai aos planos", true, pendenteSemPagar(nova, depois, cob));
  teste("sem teste (e-mail repetido) não entra", true, situacaoConta({ ...nova, semTeste: "repetido" }, agora, cob) === "pendente");
  teste("bloqueado continua bloqueado", true, situacaoConta({ ...nova, status: "bloqueado" }, agora, cob) === "bloqueado");
  teste("cobrança desligada: nada muda", true, situacaoConta(nova, agora, lerCobranca({})) === "pendente");
  const mao = { ...nova, status: "liberado", ate: agora + 7 * dia };
  teste("liberado à mão no teste: entra", true, situacaoConta(mao, agora, cob) === "liberado");
  teste("liberado à mão, prazo e teste vencidos: vencido, plano a pagar", true, situacaoConta(mao, depois, cob) === "vencido" && planoDaConta(mao, depois, cob).tipo === "pagar");
  teste("sem cobrança, prazo vencido: vencido", true, situacaoConta(mao, depois, null) === "vencido");
  teste("sem rede, no teste: entra", true, liberadoSemRede({ status: "pendente", conferidoEm: agora - 1000, cob, conta: nova }, agora));
}

console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
