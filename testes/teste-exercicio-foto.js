// O aparelho pela foto (2026-12-10a): a IA só identifica a máquina e aponta no
// catálogo do app. O que o exercício é — grupo, músculo, descanso — sai do
// cadastro daqui, e nada que a IA invente atravessa a conferência.
const html = require("./app").lerApp();
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f);
}
// os pedaços vão juntados com quebra de linha: vários terminam em comentário
// "//", e colados comentariam a primeira linha do seguinte
eval([
  pedaco("const GRUPOS = [", "\n// Tema atual"),
  pedaco("const MUSCULOS = {", "\n\n"),
  pedaco("function jsonDaIA(", "function listaCatalogoIA("),
  pedaco("// ---------------- O APARELHO PELA FOTO", "// FIM DO APARELHO PELA FOTO"),
].join("\n") + "\nglobalThis.A = { APARELHO_IA, listaExerciciosIA, pedidoAparelhoIA, lerRespostaAparelhoIA, GRUPOS, MUSCULOS };");

let ok = 0, mal = 0;
function teste(nome, esperado, obtido) {
  if (JSON.stringify(obtido) === JSON.stringify(esperado)) { ok++; console.log("  ok   " + nome.padEnd(62) + JSON.stringify(obtido)); }
  else { mal++; console.log("  X    " + nome.padEnd(62) + JSON.stringify(obtido) + ", esperava " + JSON.stringify(esperado)); }
}

// um catálogo pequeno, no mesmo formato do app
const CAT = [
  { id: "extensora", nome: "Cadeira extensora", grupo: "pernas", equip: "Máquina", musc: { p: ["quadriceps"], s: [] } },
  { id: "flexora", nome: "Mesa flexora", grupo: "pernas", equip: "Máquina", musc: { p: ["posteriores"], s: [] } },
  { id: "supino-reto", nome: "Supino reto", grupo: "peito", equip: "Barra", musc: { p: ["peito"], s: ["triceps", "ombros"] } },
  { id: "esteira-caminhada", nome: "Caminhada na esteira", grupo: "pernas", equip: "Esteira", cardio: "caminhada", padrao: { min: 30 } },
  { id: "custom-1", nome: "Remada da academia", grupo: "costas", equip: "Máquina", custom: true, musc: { p: ["dorsal"], s: [] } },
];
const ler = (o) => A.lerRespostaAparelhoIA(typeof o === "string" ? o : JSON.stringify(o), CAT);

// ---- o pedido
const ped = A.pedidoAparelhoIA(CAT);
teste("o catálogo inteiro vai no pedido", true, CAT.every((e) => ped.texto.indexOf(e.id + " = " + e.nome) >= 0));
teste("o pedido leva o grupo e o aparelho de cada um", true, ped.texto.indexOf("extensora = Cadeira extensora (Pernas, Máquina)") >= 0);
teste("o pedido manda separar as máquinas parecidas", true, /extensora e flexora/i.test(ped.texto));
teste("o pedido pede só o JSON", true, /Responda só o JSON/.test(ped.texto));
teste("o esquema é JSON com temperatura baixa", ["application/json", 0.1], [ped.config.responseMimeType, ped.config.temperature]);
teste("o pedido não manda a IA prescrever treino", false,
  /(prescri|personal|quantas séries você deve|monte o treino|avaliação física)/i.test(ped.texto));
teste("o pedido não pede o músculo de exercício do catálogo", false, /diga o músculo trabalhado/i.test(ped.texto));

// ---- a leitura: o caminho feliz
const bom = ler({ aparelho: "Cadeira extensora", certeza: "alta", itens: [{ id: "extensora", motivo: "rolo nos tornozelos" }, { id: "flexora" }] });
teste("o aparelho lido", "Cadeira extensora", bom.aparelho);
teste("os dois exercícios, na ordem da IA", ["extensora", "flexora"], bom.itens.map((x) => x.ex.id));
teste("o exercício vem do catálogo, com o músculo do app", ["quadriceps"], bom.itens[0].ex.musc.p);
teste("o motivo é guardado", "rolo nos tornozelos", bom.itens[0].motivo);
teste("a certeza vale", "alta", bom.certeza);

// ---- o que a IA inventa não atravessa
teste("id que não existe sai", [], ler({ aparelho: "x", itens: [{ id: "cadeira-magica" }] }).itens.map((x) => x.ex.id));
teste("id inventado casa pelo nome certo", ["supino-reto"], ler({ aparelho: "x", itens: [{ id: "bench_press", nome: "Supino reto" }] }).itens.map((x) => x.ex.id));
teste("o nome casa sem acento e sem caixa", ["flexora"], ler({ aparelho: "x", itens: [{ id: "", nome: "mesa flexora" }] }).itens.map((x) => x.ex.id));
teste("o mesmo exercício duas vezes entra uma", ["extensora"], ler({ aparelho: "x", itens: [{ id: "extensora" }, { id: "extensora" }] }).itens.map((x) => x.ex.id));
teste("no máximo 4 exercícios", 4, ler({ aparelho: "x", itens: ["extensora", "flexora", "supino-reto", "custom-1", "esteira-caminhada"].map((id) => ({ id: id })) }).itens.length);
teste("certeza inventada vira média", "media", ler({ aparelho: "x", certeza: "certíssima", itens: [{ id: "extensora" }] }).certeza);
teste("JSON torto devolve nada", null, ler("isso não é json"));
teste("lista no lugar do objeto devolve nada", null, ler([{ id: "extensora" }]));
teste("resposta vazia devolve nada", null, ler({}));
teste("o JSON embrulhado em cerca de código é lido", ["extensora"], ler("```json\n{\"aparelho\":\"x\",\"itens\":[{\"id\":\"extensora\"}]}\n```").itens.map((x) => x.ex.id));
teste("o aparelho é cortado em 60 letras", 60, ler({ aparelho: "a".repeat(200), itens: [{ id: "extensora" }] }).aparelho.length);
teste("o motivo é cortado em 90 letras", 90, ler({ aparelho: "x", itens: [{ id: "extensora", motivo: "b".repeat(300) }] }).itens[0].motivo.length);
teste("marcação não passa no texto", true, !/[<>]/.test(ler({ aparelho: "<script>alert()</script>", itens: [{ id: "extensora" }] }).aparelho));

// ---- o exercício novo (máquina fora do catálogo)
const nv = { nome: "Máquina de adutores sentado", grupo: "pernas", equip: "Máquina", p: ["adutores"], s: ["gluteos"], passos: ["Sente", "Feche as pernas"], dica: "Volte devagar" };
const comNovo = ler({ aparelho: "Adutora", itens: [], novo: nv });
teste("sem nada no catálogo, vem o exercício novo", "Máquina de adutores sentado", comNovo.novo.nome);
teste("o grupo e os músculos do novo", ["pernas", ["adutores"], ["gluteos"]], [comNovo.novo.grupo, comNovo.novo.musc.p, comNovo.novo.musc.s]);
teste("os passos entram", 2, comNovo.novo.passos.length);
teste("com exercício do catálogo, o novo não é oferecido", null, ler({ aparelho: "x", itens: [{ id: "extensora" }], novo: nv }).novo);
teste("grupo que não existe aqui sai do músculo principal", "pernas",
  ler({ aparelho: "x", itens: [], novo: Object.assign({}, nv, { grupo: "membros inferiores" }) }).novo.grupo);
teste("músculo que não existe aqui é descartado", ["adutores"],
  ler({ aparelho: "x", itens: [], novo: Object.assign({}, nv, { p: ["adutores", "sartorio", "core"] }) }).novo.musc.p);
teste("sem músculo que o app conheça, não cria exercício", null,
  ler({ aparelho: "x", itens: [], novo: Object.assign({}, nv, { p: ["core"], s: [] }) }).novo);
teste("sem nome, não cria exercício", null, ler({ aparelho: "x", itens: [], novo: Object.assign({}, nv, { nome: "" }) }).novo);
teste("o músculo ajudante não repete o principal", [],
  ler({ aparelho: "x", itens: [], novo: Object.assign({}, nv, { s: ["adutores"] }) }).novo.musc.s);
teste("músculo com acento e caixa é entendido", ["biceps"],
  ler({ aparelho: "x", itens: [], novo: Object.assign({}, nv, { p: ["Bíceps"] }) }).novo.musc.p);
teste("o nome do novo é cortado em 40 letras", 40, ler({ aparelho: "x", itens: [], novo: Object.assign({}, nv, { nome: "c".repeat(90) }) }).novo.nome.length);
teste("no máximo 6 passos", 6, ler({ aparelho: "x", itens: [], novo: Object.assign({}, nv, { passos: Array(12).fill("passo") }) }).novo.passos.length);
teste("foto que não é de academia: nada para pôr na ficha", [true, null],
  (function () { const r = ler({ aparelho: "", certeza: "baixa", itens: [] }); return [r === null, r]; })());

// ---- o fluxo no app
const comp = pedaco("function ExercicioPorFoto(", "// A conferência: a lista vinda da foto");
teste("a tela usa a câmera e a galeria", true, /CameraOuGaleria/.test(comp));
teste("a tela mostra o descanso recomendado do app", true, /descansoDoItem\(null, alvo, DESCANSO_GERAL, MODO_DESCANSO\)/.test(comp));
teste("o músculo mostrado é o do cadastro, não o da IA", true, /MUSCULOS\[m\]/.test(comp) && /alvo\.musc/.test(comp));
teste("nada entra sem o toque de confirmar", true, /onClick=\{confirmar\}/.test(comp));
teste("a tela diz que a foto vai para a IA do Google", true, /vai para a IA do Google/.test(comp));
teste("a tela não promete resultado nem prescreve", false, /(prescri|personal|avaliação física|liberado para treinar|garante)/i.test(comp));
const raiz = pedaco("const criarExercicioDaFoto =", "const excluirCustomEx");
teste("a foto é guardada antes de o exercício entrar na lista", true,
  raiz.indexOf("guardarFotoEx") < raiz.indexOf("setCustomEx"));
teste("o exercício criado nasce como exercício da pessoa", true, /custom: true/.test(raiz));
teste("sem a IA ligada, o botão não aparece", 2, (html.match(/onCriarExercicio && FIREBASE_ACESSO\.apiKey/g) || []).length);

console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
