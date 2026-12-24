// A vitrine dos profissionais e a comissão do dono (2026-12-23b), os temas de
// cores e as regras versão 17 do Firestore.
const html = require("./app").lerApp();
const fs = require("fs"), path = require("path");
const regras = fs.readFileSync(path.join(__dirname, "..", "firebase", "firestore.rules"), "utf8");
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f);
}
eval(pedaco("// ---------------- A VITRINE DOS PROFISSIONAIS ----------------", "// ---------------- FIM DA VITRINE (contas)") +
  "\nglobalThis.V = { lerComissao, lerServicos, servicosParaTexto, anuncioVisivel, filtrarAnuncios, precoMinimoAnuncio, comissaoDoPedido, devidaDoPedido, resumoPedidos, comissaoDoProf, textoCondicoesVitrine, COMISSAO_PADRAO, resumoAvaliacoes, lerAvaliacao, textoNotaAnuncio, estrelasTexto, AVALIACAO_MIN_MEDIA };");
const V = globalThis.V;
let ok = 0, mal = 0;
function teste(nome, esperado, obtido) {
  const a = JSON.stringify(esperado), b = JSON.stringify(obtido);
  if (a === b) { ok++; console.log("  ok   " + nome.padEnd(58) + b); }
  else { mal++; console.log("  X    " + nome.padEnd(58) + b + ", esperava " + a); }
}
console.log("--- a comissão ---");
teste("sem config, 10%", 10, V.lerComissao(null));
teste("a do dono", 15, V.lerComissao({ comissao: 15 }));
teste("nunca acima de 50%", 50, V.lerComissao({ comissao: 90 }));
teste("nunca negativa", 0, V.lerComissao({ comissao: -5 }));
teste("lixo vira o padrão", 10, V.lerComissao({ comissao: "abc" }));
console.log("--- os serviços ---");
const sv = V.lerServicos(JSON.stringify([{ n: "Online", p: 150, per: "mês" }, { n: "<b>x</b>", p: 80, per: "pizza" }, { n: "", p: 1 }]));
teste("só os com nome", 2, sv.length);
teste("tira < e >", "bx/b", sv[1].n);
teste("período desconhecido vira mês", "mês", sv[1].per);
teste("no máximo 6", 6, V.lerServicos(JSON.stringify(Array.from({ length: 10 }, (_, i) => ({ n: "s" + i, p: i })))).length);
teste("texto torto vira lista vazia", [], V.lerServicos("{oi"));
teste("preço absurdo tem teto", 100000, V.lerServicos(JSON.stringify([{ n: "a", p: 9e9 }]))[0].p);
console.log("--- o que aparece na vitrine ---");
const an = [
  { uid: "a", nome: "Paula", titulo: "Força online", tipo: "treino", modo: "online", cidade: "São Paulo", ativo: true, em: 2, servicos: JSON.stringify([{ n: "Mensal", p: 150 }, { n: "Aula", p: 80, per: "aula" }]) },
  { uid: "b", nome: "Nina", titulo: "Metas de comida", tipo: "nutri", modo: "presencial", cidade: "Campinas", ativo: true, em: 1, servicos: JSON.stringify([{ n: "Consulta", p: 200, per: "consulta" }]) },
  { uid: "c", nome: "Zé", titulo: "x", tipo: "treino", ativo: true, suspenso: true, em: 3, servicos: JSON.stringify([{ n: "y", p: 1 }]) },
  { uid: "d", nome: "Lu", titulo: "x", tipo: "treino", ativo: false, em: 4, servicos: JSON.stringify([{ n: "y", p: 1 }]) },
  { uid: "e", nome: "Sem", titulo: "x", tipo: "treino", ativo: true, em: 5, servicos: "[]" },
];
teste("suspenso, fora do ar e sem serviço não aparecem", ["a", "b"], V.filtrarAnuncios(an, {}).map((a) => a.uid));
teste("filtro por tipo", ["b"], V.filtrarAnuncios(an, { tipo: "nutri" }).map((a) => a.uid));
teste("filtro online", ["a"], V.filtrarAnuncios(an, { modo: "online" }).map((a) => a.uid));
teste("busca sem acento acha a cidade", ["a"], V.filtrarAnuncios(an, { busca: "sao paulo" }).map((a) => a.uid));
teste("busca acha o serviço", ["b"], V.filtrarAnuncios(an, { busca: "consulta" }).map((a) => a.uid));
teste("o preço mínimo", 80, V.precoMinimoAnuncio(an[0]).p);
console.log("--- a comissão dos pedidos ---");
const ag = Date.now(), D = 864e5;
const ped = [
  { uid: "1", prof: "a", profNome: "Paula", aluno: "x", alunoNome: "Bia", status: "pago", valorPago: 150 },
  { uid: "2", prof: "a", profNome: "Paula", aluno: "y", alunoNome: "Ana", status: "pago", valorPago: 300, comissaoPaga: true, comissaoValor: 15 },
  { uid: "3", prof: "a", profNome: "Paula", aluno: "z", alunoNome: "Lia", status: "aceito", respEm: ag - 9 * D },
  { uid: "4", prof: "b", profNome: "Nina", aluno: "w", alunoNome: "Rui", status: "pedido", em: ag - 4 * D, alunoPagou: true, alunoValor: 200 },
  { uid: "5", prof: "b", profNome: "Nina", aluno: "k", alunoNome: "Teo", status: "pago", valorPago: 100, alunoPagou: true, alunoValor: 250, comissaoInformada: true },
  { uid: "6", prof: "b", profNome: "Nina", aluno: "q", alunoNome: "Gil", status: "cancelado" },
];
teste("comissão de 10% do que foi pago", 15, V.comissaoDoPedido(ped[0], 10));
teste("pedido não pago não dá comissão", 0, V.comissaoDoPedido(ped[2], 10));
teste("pagou de novo: deve só a diferença", 15, V.devidaDoPedido(ped[1], 10));
const r = V.resumoPedidos(ped, 10, ag, new Set(["b_w"]));
teste("o total de pedidos", 6, r.total);
teste("o que passou pela vitrine", 550, r.volume);
teste("a receber (15 + 15 + 10)", 40, r.devido);
teste("recebido", 15, r.recebido);
teste("o que o profissional disse que pagou", 10, r.informado);
teste("alerta: aceito há mais de 7 dias sem pagamento", true, r.alertas.some((a) => a.tipo === "semPagar" && a.id === "3"));
teste("alerta: o aluno diz que pagou e o pedido não está pago", true, r.alertas.some((a) => a.tipo === "alunoPagou" && a.id === "4"));
teste("alerta: o aluno diz que pagou mais que o marcado", true, r.alertas.some((a) => a.tipo === "divergente" && a.id === "5"));
teste("alerta: virou aluno pelo app e o pedido não está pago", true, r.alertas.some((a) => a.tipo === "virouAluno" && a.id === "4"));
teste("cancelado não entra na conta", 0, r.lista.find((x) => x.prof === "b").recebido);
teste("a comissão que a Paula deve agora", 30, V.comissaoDoProf(ped.filter((p) => p.prof === "a"), 10).valor);
console.log("--- as condições e as palavras ---");
const tc = V.textoCondicoesVitrine(10);
teste("as condições dizem o percentual", true, /10%/.test(tc));
teste("dizem que o app não recebe o pagamento", true, /não recebe o pagamento/.test(tc));
const telas = pedaco("// ---------------- A VITRINE DOS PROFISSIONAIS ----------------", "// ---------------- FIM DA VITRINE (telas)");
teste("nunca 'personal' na vitrine", false, /personal/i.test(telas));
teste("nem 'prescrição', 'grátis' ou promessa", false, /prescri|gr[aá]tis|gratuito|garantid|resultado garantido/i.test(telas));
teste("o azulejo da tela inicial", true, /nome: "Contratar um profissional"/.test(html));
teste("a chave do dono vai para o aparelho", true, /treinolivre:vitrine", cfg && cfg\.vitrine === true/.test(html));
console.log("--- os temas ---");
teste("doze temas, o padrão primeiro", ["padrao", 12], [(/const PALETAS_APP = \[\s*\{ id: "([a-z]+)"/.exec(html) || [])[1], (html.slice(html.indexOf("const PALETAS_APP"), html.indexOf("const CHAVE_PALETA")).match(/\{ id: "/g) || []).length]);
teste("a marca do profissional vence o tema", true, /CORES_PREVIA \|\| \(m && m\.cores\) \|\| paletaEscolhida\(\)\.cores/.test(html));
teste("o seletor fica nas preferências", true, /<EscolhaPaleta \/>/.test(html));
console.log("--- as regras versão 17 ---");
const anR = regras.slice(regras.indexOf("match /anuncios/{uid}"), regras.indexOf("match /pedidos/{id}"));
const peR = regras.slice(regras.indexOf("match /pedidos/{id}"), regras.indexOf("match /{tudo=**}"));
teste("anúncio: só o profissional aprovado cria o seu", true, /allow create: if eu\(uid\) && profAprovado\(uid\)/.test(anR));
teste("anúncio: suspender é só do dono (fora da lista do profissional)", false, /'suspenso'/.test(anR));
teste("pedido: o aluno não pede a si mesmo", true, /request\.resource\.data\.prof != request\.auth\.uid/.test(peR));
teste("pedido: só a anúncio no ar e não suspenso", true, /data\.get\('ativo', false\) == true/.test(peR) && /data\.get\('suspenso', false\) != true/.test(peR));
teste("pedido: nasce esperando", true, /request\.resource\.data\.status == 'pedido'/.test(peR));
teste("pedido: a comissão confirmada só o dono grava", false, /comissaoPaga|comissaoValor/.test(peR.slice(peR.indexOf("allow update"), peR.indexOf("allow delete")).replace(/dono\(\)/, "")));
teste("pedido: o aluno só cancela o que espera", true, /resource\.data\.status == 'pedido' && request\.resource\.data\.status == 'cancelado'/.test(peR));
teste("pedido: ninguém apaga, só o dono", true, /allow delete: if dono\(\);/.test(peR));
teste("o bloqueado não apaga a própria conta", true, /eu\(uid\) && resource\.data\.get\('status', ''\) != 'bloqueado'/.test(regras));
teste("v18: a foto do profissional no anúncio (só imagem, até 200 mil)", true, /'foto', 'ativo'/.test(anR) && /d\.foto\.matches\('data:image\/\(png\|jpeg\|webp\)/.test(regras));
teste("a foto vem antes do logo na vitrine", true, /a\.foto \|\| a\.logo/.test(html) && /function fotoAnuncio\(arquivo\)/.test(html));
// o servidor recusa a regra que não compila (a v18 subiu com um parêntese a menos)
{
  const sem = regras.replace(/\/\/[^\n]*/g, "").replace(/'[^'\n]*'/g, "''");
  const conta = (c) => sem.split(c).length - 1;
  teste("as regras têm ( ) { } [ ] equilibrados", [0, 0, 0], [conta("(") - conta(")"), conta("{") - conta("}"), conta("[") - conta("]")]);
  const f = sem.slice(sem.indexOf("function anuncioValido"), sem.indexOf("match /convites/"));
  teste("o validador do anúncio fecha os parênteses", 0, f.split("(").length - f.split(")").length);
}
console.log("--- o card, o link e a aba (2026-12-23e) ---");
teste("o link do anúncio abre a vitrine nele", true, /#vitrine=" \+ uid/.test(html) && /CHAVE_ABRIR_ANUNCIO/.test(html));
teste("o card do anúncio para o Instagram", true, /async function desenharCardAnuncio\(a, link\)/.test(html) && /Publicar o meu anúncio no Instagram/.test(html));
teste("o que se publica leva o link de indicação", true, /function linkParaPublicar\(\)[\s\S]{0,200}linkIndicacao\(u\)/.test(html) && /copiarLinkParaStory\(\);\n  const ext/.test(html));
teste("a aba da vitrine na barra, só com a vitrine aberta", true, /vitrineLigada\(\) \? \[\{ id: "vitrine", nome: "Vitrine", icone: "sacola" \}\]/.test(html));
console.log("--- as avaliações (2026-12-24, regras v20) ---");
{
  const av = (prof, aluno, nota, em) => ({ prof, aluno, nota, em, nome: "x", texto: "" });
  const r = V.resumoAvaliacoes([av("p1", "a1", 5, 3), av("p1", "a2", 4, 2), av("p2", "a1", 3, 1), av("p1", "a3", 4, 1), { prof: "p1", aluno: "a9", nota: 9 }, { lixo: 1 }]);
  teste("conta só as válidas, por profissional", [3, 1], [r.p1.n, r.p2.n]);
  teste("a média de verdade, com 3 ou mais", 4.3, r.p1.media);
  teste("com menos de 3, sem média (nunca inventada)", null, r.p2.media);
  teste("a mais nova primeiro", "a1", r.p1.lista[0].aluno);
  teste("texto da nota", ["★ 4,3 (3)", "1 avaliação"], [V.textoNotaAnuncio(r.p1), V.textoNotaAnuncio(r.p2)]);
  teste("nota fora de 1 a 5 é descartada", null, V.lerAvaliacao({ prof: "p", aluno: "a", nota: 0 }));
  teste("tira < e > do texto", "bx/b", V.lerAvaliacao({ prof: "p", aluno: "a", nota: 5, texto: "<b>x</b>" }).texto);
  teste("as estrelas", "★★★★☆", V.estrelasTexto(4));
  const f = regras.slice(regras.indexOf("match /avaliacoes/"), regras.indexOf("match /denuncias/"));
  teste("as regras: só com vínculo, um por aluno, nota inteira 1 a 5", true, /exists\(\/databases\/\$\(banco\)\/documents\/vinculos\//.test(f) && /id == request\.resource\.data\.prof \+ '_' \+ request\.auth\.uid/.test(f) && /d\.nota is int && d\.nota >= 1 && d\.nota <= 5/.test(regras));
  teste("o profissional não se avalia", true, /request\.resource\.data\.prof != request\.auth\.uid/.test(f));
  teste("o cartão mostra a nota e o detalhe deixa avaliar", true, /nota=\{notas\[a\.uid\]\}/.test(html) && /Avaliações dos alunos/.test(html));
}
console.log("--- a primeira semana do teste e a volta de quem venceu (2026-12-24) ---");
{
  eval(pedaco("// ---------------- A PRIMEIRA SEMANA DO TESTE", "function CartaoSemanaTeste(") + "\nglobalThis.T = { passosDoTeste, PASSOS_TESTE };");
  const T = globalThis.T;
  const p0 = T.passosDoTeste({});
  teste("começa pelo primeiro treino", ["treino", 0, false], [p0.proximo.id, p0.feitos, p0.pronto]);
  const p1 = T.passosDoTeste({ treinos: 1, treinosNoTeste: 1, balanceOk: true });
  teste("marca pelo que a pessoa fez", ["comida", 2], [p1.proximo.id, p1.feitos]);
  teste("pronto com tudo feito", true, T.passosDoTeste({ treinos: 3, treinosNoTeste: 3, balanceOk: true, comidaOk: true, viuResumo: true }).pronto);
  teste("nenhum passo promete resultado", false, /emagre|perca|garant|grátis|gratuito/i.test(JSON.stringify(T.PASSOS_TESTE)));
  teste("a volta abre no plano de antes e diz o que está guardado", true, /const volta = !!\(barrado && contaV/.test(html) && /Que bom te ver de volta/.test(html) && /function resumoGuardadoNoAparelho/.test(html));
  teste("o teste continua de 7 dias", true, /const TESTE_DIAS_PADRAO = 7;/.test(html));
}
console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
