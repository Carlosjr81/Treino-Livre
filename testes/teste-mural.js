// O mural da galera (2026-12-23h): as contas puras, as regras v19 e o que a
// tela promete (nada sem tocar em Postar, sem localização, denunciar e esconder).
const html = require("./app").lerApp();
const fs = require("fs"), path = require("path");
const regras = fs.readFileSync(path.join(__dirname, "..", "firebase", "firestore.rules"), "utf8");
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f);
}
// o que o bloco usa de fora
globalThis.statsTreino = (h) => ({ volume: h.vol || 0, series: h.ser || 0, cardioKm: h.km || 0, cardioMin: h.cmin || 0, exercicios: (h.itens || []).length });
globalThis.contarRecordesNovos = (hist, h) => h.rec || 0;
globalThis.sequenciaComFolga = (hist, ag) => ({ dias: hist.length >= 3 ? hist.length : 0 });
eval(pedaco("// ---------------- O MURAL DA GALERA ----------------", "// ---------------- FIM DO MURAL (contas)") +
  "\nglobalThis.M = { REACOES_MURAL, limparTextoMural, resumoParaMural, lerResumoMural, linhasResumoMural, contarReacoes, textoTempoMural, intercalarAnuncios, filtrarMural, novidadesMeusPosts, textoNovidadesMural, placarSemanaMural, perfilDoMural, novosDeQuemSigo, textoNovosDeQuemSigo, compactarFichaMural, lerFichaMural, pacoteFichaMural, sugestoesParaSeguir, resumoSemanaPessoal, desafioSemanaMural, MURAL_META_SEMANA };");
const M = globalThis.M;
let ok = 0, mal = 0;
function teste(nome, esperado, obtido) {
  const a = JSON.stringify(esperado), b = JSON.stringify(obtido);
  if (a === b) { ok++; console.log("  ok   " + nome.padEnd(58) + b); }
  else { mal++; console.log("  X    " + nome.padEnd(58) + b + ", esperava " + a); }
}
console.log("--- o resumo do treino no post ---");
const h = { id: "t1", nome: "Treino A", duracaoMin: 62, data: 1000, itens: [{}, {}], vol: 8420, ser: 18, rec: 2 };
const r = M.resumoParaMural(h, []);
teste("nome, tempo, volume, séries, recordes", ["Treino A", 62, 8420, 18, 2], [r.n, r.min, r.vol, r.ser, r.rec]);
teste("as linhas", ["⏱ 1 h 02", "🏋 8,4 t", "18 séries", "🏆 2 recordes"], M.linhasResumoMural(r));
teste("uma série no singular", true, M.linhasResumoMural({ ser: 1 }).indexOf("1 série") >= 0);
teste("corrida mostra os km", ["⏱ 35 min", "1 série", "🏃 5,2 km"], M.linhasResumoMural({ min: 35, ser: 1, km: 5.2 }));
teste("nada de localização no resumo", false, /lat|lng|rota|local/i.test(JSON.stringify(r)));
console.log("--- a sequência no post ---");
const hs = [{ id: "a", data: 10 }, { id: "b", data: 20 }, { id: "c", data: 30 }, { id: "d", data: 40 }];
teste("a sequência até o dia do treino", 3, M.resumoParaMural(hs[2], hs).seq);
teste("sequência aparece de 2 dias para cima", ["🔥 5 dias de sequência"], M.linhasResumoMural({ seq: 5 }));
teste("1 dia não vira sequência", [], M.linhasResumoMural({ seq: 1 }));
teste("sequência absurda tem teto", 3650, M.lerResumoMural({ seq: 99999 }).seq);
console.log("--- o resumo lido de fora (pode vir adulterado) ---");
teste("texto torto vira nada", null, M.lerResumoMural("{x"));
teste("número negativo vira zero", 0, M.lerResumoMural({ min: -5 }).min);
teste("número absurdo tem teto", 600, M.lerResumoMural({ min: 99999 }).min);
teste("tira < e > do nome", "bx/b", M.lerResumoMural({ n: "<b>x</b>" }).n);
console.log("--- as reações ---");
const p = { r_a: "fogo", r_b: "fogo", r_c: "amor", r_d: "hack", r_e: "", texto: "x" };
const c = M.contarReacoes(p, "c");
teste("conta cada uma", [2, 1, 0], [c.fogo, c.amor, c.forca]);
teste("ignora valor que não existe e o vazio", 3, c.total);
teste("a minha", "amor", c.minha);
teste("são as quatro do app (as regras aceitam as mesmas)", ["fogo", "forca", "palmas", "amor"], M.REACOES_MURAL.map((x) => x.id));
console.log("--- o tempo ---");
const ag = 1e12;
teste("agora", "agora", M.textoTempoMural(ag - 20e3, ag));
teste("minutos", "há 5 min", M.textoTempoMural(ag - 300e3, ag));
teste("horas", "há 2 h", M.textoTempoMural(ag - 7200e3, ag));
teste("ontem", "ontem", M.textoTempoMural(ag - 90000e3, ag));
console.log("--- os anúncios no meio ---");
const posts = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => ({ uid: "p" + i }));
const l = M.intercalarAnuncios(posts, [{ uid: "a1" }, { uid: "a2" }], 4);
teste("um a cada 4 posts, girando", ["post", "post", "post", "post", "anuncio", "post", "post", "post", "post", "anuncio", "post"], l.map((x) => x.tipo));
teste("girando os anúncios", ["a1", "a2"], l.filter((x) => x.tipo === "anuncio").map((x) => x.a.uid));
teste("sem anúncio, só posts", 9, M.intercalarAnuncios(posts, [], 4).length);
teste("mural curto ainda mostra um anúncio no fim", "anuncio", M.intercalarAnuncios(posts.slice(0, 2), [{ uid: "a1" }], 4).pop().tipo);
console.log("--- esconder e filtrar ---");
const pf = [{ uid: "1", autor: "x", em: 1 }, { uid: "2", autor: "y", em: 3, prof: true }, { uid: "3", autor: "z", em: 2 }];
teste("esconde quem a pessoa escondeu, do mais novo ao mais velho", ["2", "1"], M.filtrarMural(pf, { ocultos: ["z"] }).map((x) => x.uid));
teste("só profissionais", ["2"], M.filtrarMural(pf, { filtro: "prof" }).map((x) => x.uid));
teste("texto do post com teto e sem < >", 500, M.limparTextoMural("a".repeat(900)).length);
console.log("--- as novidades nos meus posts ---");
const meusPosts = [{ uid: "p1", autor: "eu", r_eu: "fogo", r_x: "amor", nc: 1 }, { uid: "p2", autor: "eu", nc: 0 }, { uid: "p3", autor: "outro", r_y: "fogo", nc: 9 }];
const n1 = M.novidadesMeusPosts(meusPosts, null, "eu");
teste("na primeira vez só guarda, sem avisar", [true, 0, 0], [n1.primeira, n1.reacoes, n1.comentarios]);
teste("a minha reação no meu post não conta", 1, n1.visto.p1.r);
teste("post de outra pessoa fica de fora", false, "p3" in n1.visto);
const mais = [{ uid: "p1", autor: "eu", r_eu: "fogo", r_x: "amor", r_z: "forca", r_w: "palmas", nc: 3 }, { uid: "p2", autor: "eu", nc: 0 }];
const n2 = M.novidadesMeusPosts(mais, n1.visto, "eu");
teste("conta as reações e os comentários novos", [2, 2, 1], [n2.reacoes, n2.comentarios, n2.posts]);
teste("o texto do aviso", "🔥 2 reações novas e 2 comentários novos no seu post", M.textoNovidadesMural(n2));
teste("sem novidade, sem aviso", "", M.textoNovidadesMural(M.novidadesMeusPosts(mais, n2.visto, "eu")));
teste("reação tirada não vira número negativo", 0, M.novidadesMeusPosts([{ uid: "p1", autor: "eu", nc: 3 }], n2.visto, "eu").reacoes);
teste("singular", "🔥 1 reação nova no seu post", M.textoNovidadesMural({ reacoes: 1, comentarios: 0, posts: 1 }));
console.log("--- o placar da semana ---");
const qua = new Date(2026, 11, 23, 15, 0).getTime(), seg = new Date(2026, 11, 21, 8, 0).getTime(), dom = new Date(2026, 11, 20, 20, 0).getTime();
const rs = (min) => JSON.stringify({ n: "T", min: min });
const pl = M.placarSemanaMural([
  { autor: "a", nome: "Ana Souza", em: seg, resumo: rs(40) }, { autor: "a", nome: "Ana Souza", em: qua, resumo: rs(30) },
  { autor: "b", nome: "Bia", em: qua, resumo: rs(90) }, { autor: "c", nome: "Caio", em: qua, resumo: "" },
  { autor: "d", nome: "Duda", em: dom, resumo: rs(60) }, { autor: "e", nome: "Edu", em: qua, resumo: rs(200) }], qua, ["e"]);
teste("só treinos desde segunda, sem post só de texto", [3, 2], [pl.total, pl.pessoas]);
teste("quem postou mais vem primeiro", ["a", "b"], pl.top.map((x) => x.autor));
teste("quem eu escondi não entra", false, pl.top.some((x) => x.autor === "e"));
teste("sem posts, placar zerado", 0, M.placarSemanaMural([], qua).total);
console.log("--- o perfil: os posts de uma pessoa ---");
const fp = M.filtrarMural([{ autor: "a", em: 1 }, { autor: "b", em: 2 }, { autor: "a", em: 3 }], { filtro: "autor:a", ocultos: [] });
teste("só os da pessoa, do mais novo", [3, 1], fp.map((x) => x.em));
console.log("--- as regras v19 ---");
const mural = regras.slice(regras.indexOf("match /mural/{id}"), regras.indexOf("match /comentarios/{id}"));
teste("ler o mural exige conta não bloqueada", true, /allow get, list: if dono\(\) \|\| contaAtiva\(\)/.test(mural) && /data\.get\('status', ''\) != 'bloqueado'/.test(regras));
teste("só posta em nome próprio", true, /request\.resource\.data\.autor == request\.auth\.uid/.test(mural) && /id\.matches\(request\.auth\.uid \+ '_\[0-9\]\+'\)/.test(mural));
teste("o selo de profissional exige aprovação", true, /request\.resource\.data\.prof == true && profAprovado\(request\.auth\.uid\)/.test(mural));
teste("cada um só mexe na própria reação", true, /affectedKeys\(\)\.hasOnly\(\['r_' \+ request\.auth\.uid\]\)/.test(mural) && /\['', 'fogo', 'forca', 'palmas', 'amor'\]/.test(mural));
teste("comentários contam de 1 em 1", true, /nc == resource\.data\.nc \+ 1/.test(mural));
teste("só quem postou e o dono apagam o post", true, /allow delete: if dono\(\) \|\| \(request\.auth != null && resource\.data\.autor == request\.auth\.uid\)/.test(mural));
teste("ninguém altera o texto de outro (só reação e nc)", false, /affectedKeys\(\)\.hasOnly\(\[[^\]]*'texto'/.test(mural));
const den = regras.slice(regras.indexOf("match /denuncias/{id}"), regras.indexOf("match /{tudo=**}"));
teste("só o dono lê as denúncias", true, /allow get, list: if dono\(\);/.test(den));
teste("cada um denuncia uma vez (o id é post + quem)", true, /id == request\.resource\.data\.post \+ '__' \+ request\.auth\.uid/.test(den));
teste("as regras fecham os parênteses", true, regras.split("(").length === regras.split(")").length && regras.split("{").length === regras.split("}").length);
console.log("--- a tela ---");
const telas = pedaco("// ---------------- O MURAL: AS TELAS", "// ---------------- FIM DO MURAL (telas)");
teste("nada vai sem tocar em Postar", true, /onClick=\{postar\}/.test(telas));
teste("diz que a localização nunca vai", true, /A localização nunca vai/.test(telas));
teste("denunciar e esconder no ⋯", true, /Denunciar este post/.test(telas) && /Não ver mais posts de/.test(telas));
teste("a chave do dono, guardada pelo Porteiro", true, /localStorage\.setItem\("treinolivre:mural", cfg && cfg\.mural === true/.test(html));
teste("a aba Galera só com o mural ligado", true, /muralLigado\(\) \? \[\{ id: "galera"/.test(html));
teste("o catálogo de exercícios abre por Fichas", true, /onCatalogo=\{\(\) => setAba\("exercicios"\)\}/.test(html));
teste("o card do post para o Instagram leva o link do app", true, /function BotaoInstagramPost/.test(html) && /compartilharImagem\(blob, "Meu treino no Treino Livre", avisar, linkParaPublicar\(\)\)/.test(html));
teste("o aviso das novidades não aparece no meio do treino", true, /if \(sessaoGrupoRef\.current \|\| abaGrupoRef\.current === "galera" \|\| document\.hidden\) return;/.test(html));
teste("sem palavra proibida", false, /personal|grátis|gratuito|prescri/i.test(telas));
console.log("--- seguir e o perfil (2026-12-23l) ---");
{
  const rs = (o) => JSON.stringify(Object.assign({ n: "T", min: 0, vol: 0, ser: 0, km: 0, cmin: 0, ex: 0, rec: 0, seq: 0, d: 0 }, o));
  const ps = [
    { uid: "a1", autor: "ana", nome: "Ana Lima", em: 500, resumo: rs({ min: 60, km: 3.2, seq: 4, rec: 1 }), r_bia: "fogo" },
    { uid: "a2", autor: "ana", nome: "Ana Lima", em: 900, resumo: rs({ min: 45, seq: 6 }) },
    { uid: "a3", autor: "ana", nome: "Ana Lima", em: 950, texto: "oi" },
    { uid: "b1", autor: "bia", nome: "Bia", em: 1000, resumo: rs({ min: 30 }) },
    { uid: "e1", autor: "eu", nome: "Eu", em: 1200, resumo: rs({ min: 30 }) },
  ];
  const pf = M.perfilDoMural(ps, "ana");
  teste("perfil: posts, treinos, minutos, km, sequência, reações", [3, 2, 105, 3.2, 6, 1, 1, 950], [pf.posts, pf.treinos, pf.min, pf.km, pf.seq, pf.recordes, pf.reacoes, pf.ultimo]);
  teste("filtro seguindo: só de quem sigo", ["b1"], M.filtrarMural(ps, { filtro: "seguindo", seguindo: ["bia"] }).map((p) => p.uid));
  teste("filtro seguindo sem ninguém: vazio", [], M.filtrarMural(ps, { filtro: "seguindo", seguindo: [] }).map((p) => p.uid));
  teste("escondido some também do seguindo", [], M.filtrarMural(ps, { filtro: "seguindo", seguindo: ["bia"], ocultos: ["bia"] }).map((p) => p.uid));
  const nv = M.novosDeQuemSigo(ps, ["ana", "bia", "eu"], 800, "eu");
  teste("novos de quem sigo depois da última olhada (sem os meus)", [3, ["Ana", "Bia"]], [nv.n, nv.nomes]);
  teste("primeira vez (sem marca) não avisa", 0, M.novosDeQuemSigo(ps, ["ana"], 0, "eu").n);
  teste("sem seguir ninguém, nada", 0, M.novosDeQuemSigo(ps, [], 100, "eu").n);
  teste("o texto do aviso", "⭐ 3 posts novos de quem você segue (Ana, Bia)", M.textoNovosDeQuemSigo(nv));
  teste("um só no singular", true, M.textoNovosDeQuemSigo({ n: 1, nomes: ["Ana"] }).indexOf("1 post novo") >= 0);
}

console.log("--- a ficha no post (2026-12-23m) ---");
{
  const itens = [{ exercicioId: "supino-reto", series: 4, reps: 10 }, { exercicioId: "custom-123", series: 3, reps: 12 }, { exercicioId: "remada-curvada", series: 99, reps: 0 }, { exercicioId: "<script>", series: 3, reps: 12 }];
  const fi = M.compactarFichaMural(itens);
  teste("só do catálogo, séries e reps dentro da faixa", [["supino-reto", 4, 10], ["remada-curvada", 10, 12]], fi);
  const muitos = Array.from({ length: 20 }, (_, k) => ({ exercicioId: "ex-" + k, series: 3, reps: 12 }));
  teste("no máximo 12", 12, M.compactarFichaMural(muitos).length);
  const r = M.lerResumoMural(JSON.stringify({ n: "Treino A", min: 50, fi: fi.concat([[1, 2, 3], ["a b", 3, 3]]) }));
  teste("o resumo lido leva a ficha (sem o torto)", fi, r.fi);
  teste("resumo sem ficha não ganha o campo", false, "fi" in M.lerResumoMural(JSON.stringify({ n: "X" })));
  const pf = M.pacoteFichaMural(r, "Ana Lima");
  teste("o pacote é o de uma ficha recebida", { v: 1, n: "Treino A · Ana", i: [{ e: "supino-reto", s: 4, r: 10 }, { e: "remada-curvada", s: 10, r: 12 }], x: [] }, pf);
  teste("sem ficha, sem pacote", null, M.pacoteFichaMural(M.lerResumoMural("{}"), "Ana"));
  const grande = JSON.stringify(Object.assign(M.resumoParaMural({ id: "t", nome: "Treino com nome bem comprido de propósito", duracaoMin: 90, data: 1, itens: [] }, []), { fi: M.compactarFichaMural(muitos.map((x, k) => ({ exercicioId: "exercicio-com-nome-longo-" + k, series: 4, reps: 12 }))) }));
  teste("12 exercícios de nome longo cabem nos 1500 das regras", true, grande.length < 1500);
}

console.log("--- quem seguir e a minha semana (23n) ---");
{
  const AG = new Date(2026, 11, 23, 12).getTime(), D = 864e5;
  const tr = JSON.stringify({ n: "T", min: 40 });
  const ps = [
    { uid: "1", autor: "ana", nome: "Ana Souza", em: AG - D, resumo: tr, r_x: "fogo", r_y: "forca" },
    { uid: "2", autor: "ana", nome: "Ana Souza", em: AG - 2 * D, resumo: tr },
    { uid: "3", autor: "bia", nome: "Bia", em: AG - D, resumo: tr, prof: true },
    { uid: "4", autor: "eu", nome: "Eu", em: AG, resumo: tr },
    { uid: "5", autor: "seg", nome: "Seguida", em: AG, resumo: tr },
    { uid: "6", autor: "velho", nome: "Velho", em: AG - 30 * D, resumo: tr },
    { uid: "7", autor: "texto", nome: "Só texto", em: AG, resumo: "" },
    { uid: "8", autor: "oculto", nome: "Oculto", em: AG, resumo: tr },
  ];
  const sg = M.sugestoesParaSeguir(ps, ["seg"], "eu", ["oculto"], AG);
  teste("sugere quem posta treino, sem eu, seguidos e escondidos", ["ana", "bia"], sg.map((x) => x.autor));
  teste("o profissional leva o selo", true, sg[1].prof);
  teste("post antigo e só texto não sugerem", true, !sg.some((x) => x.autor === "velho" || x.autor === "texto"));
  teste("no máximo 5", 5, M.sugestoesParaSeguir(Array.from({ length: 9 }, (_, k) => ({ autor: "p" + k, em: AG, resumo: tr })), [], "eu", [], AG).length);
  const seg = new Date(2026, 11, 21, 9).getTime(); // segunda
  const hist = [{ data: seg, duracaoMin: 50, vol: 5000, ser: 15 }, { data: seg + 2 * D, duracaoMin: 30, km: 3.24 }, { data: seg - 2 * D, duracaoMin: 60, vol: 9000 }];
  const w = M.resumoSemanaPessoal(hist, AG);
  teste("a semana conta de segunda até agora", [2, 80, 5000, 15, 3.2], [w.treinos, w.min, w.vol, w.ser, w.km]);
  teste("os dias treinados acesos", [true, false, true, false, false, false, false], w.dias);
  teste("sem treino na semana, zero", 0, M.resumoSemanaPessoal([hist[2]], AG).treinos);
}

console.log("--- o desafio da semana (23o) ---");
{
  const AG = new Date(2026, 11, 23, 12).getTime(), D = 864e5, tr = JSON.stringify({ n: "T" });
  const seg = new Date(2026, 11, 21, 9).getTime();
  const ps = [
    { autor: "eu", em: seg, resumo: tr }, { autor: "eu", em: seg + D, resumo: tr },
    { autor: "ana", em: seg, resumo: tr }, { autor: "ana", em: seg + D, resumo: tr }, { autor: "ana", em: seg + 2 * D, resumo: tr },
    { autor: "bia", em: seg - D, resumo: tr }, { autor: "bia", em: seg - 2 * D, resumo: tr }, { autor: "bia", em: seg - 3 * D, resumo: tr },
    { autor: "oc", em: seg, resumo: tr }, { autor: "oc", em: seg + D, resumo: tr }, { autor: "oc", em: seg + D, resumo: tr },
    { autor: "txt", em: seg, resumo: "" },
  ];
  const d = M.desafioSemanaMural(ps, AG, "eu", ["oc"]);
  teste("a meta é 3", 3, M.MURAL_META_SEMANA);
  teste("meu progresso conta só a semana", [2, false], [d.eu, d.feito]);
  teste("quem cumpriu (sem a semana passada nem o escondido)", ["ana"], d.cumpriu);
  teste("participando: eu e a Ana", 2, d.participando);
  teste("faltam dias até domingo", 5, d.diasRestam);
  const d2 = M.desafioSemanaMural(ps.concat([{ autor: "eu", em: seg + 2 * D, resumo: tr }, { autor: "eu", em: seg + 2 * D, resumo: tr }]), AG, "eu", []);
  teste("cumprido não passa da meta na barra", [3, 4, true], [d2.eu, d2.euTotal, d2.feito]);
  teste("sem posts, zero", [0, 0], [M.desafioSemanaMural(null, AG, "eu").eu, M.desafioSemanaMural([], AG, "eu").cumpriram]);
}

console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
