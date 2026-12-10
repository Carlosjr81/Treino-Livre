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
  pedaco("const ERROS_FOTO_IA = {", "\n// O App Check do Firebase"),
].join("\n") + "\nglobalThis.A = { APARELHO_IA, listaExerciciosIA, pedidoAparelhoIA, lerRespostaAparelhoIA, GRUPOS, MUSCULOS, ERROS_FOTO_IA, textoErroIA };");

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
  { id: "peck-deck", nome: "Voador (peck deck)", grupo: "peito", equip: "Máquina", musc: { p: ["peito"], s: ["ombros"] } },
  { id: "peck-deck-inverso", nome: "Voador invertido (peck deck inverso)", grupo: "ombros", equip: "Máquina", musc: { p: ["ombros"], s: ["trapezio"] } },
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
teste("id que não existe sai da lista", ["extensora"], ler({ aparelho: "x", itens: [{ id: "cadeira-magica" }, { id: "extensora" }] }).itens.map((x) => x.ex.id));
teste("só ids que não existem: nada para pôr na ficha", null, ler({ aparelho: "x", itens: [{ id: "cadeira-magica" }] }));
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
  ler({ aparelho: "x", itens: [], novo: Object.assign({}, nv, { p: ["core"], s: [] }) }));
teste("sem nome, não cria exercício", null, ler({ aparelho: "x", itens: [], novo: Object.assign({}, nv, { nome: "" }) }));
teste("o músculo ajudante não repete o principal", [],
  ler({ aparelho: "x", itens: [], novo: Object.assign({}, nv, { s: ["adutores"] }) }).novo.musc.s);
teste("músculo com acento e caixa é entendido", ["biceps"],
  ler({ aparelho: "x", itens: [], novo: Object.assign({}, nv, { p: ["Bíceps"] }) }).novo.musc.p);
teste("o nome do novo é cortado em 40 letras", 40, ler({ aparelho: "x", itens: [], novo: Object.assign({}, nv, { nome: "c".repeat(90) }) }).novo.nome.length);
teste("no máximo 6 passos", 6, ler({ aparelho: "x", itens: [], novo: Object.assign({}, nv, { passos: Array(12).fill("passo") }) }).novo.passos.length);
teste("foto que não é de academia: nada para pôr na ficha", [true, null],
  (function () { const r = ler({ aparelho: "", certeza: "baixa", itens: [] }); return [r === null, r]; })());

// ---- a IA errou o aparelho (2026-12-10c): o que está escrito na máquina e a
// saída manual. Relato do dono: um pec deck fotografado de trás e de cima
// virou "graviton", e nenhum dos candidatos tinha a ver com a máquina.
teste("o pedido manda ler o que está escrito no aparelho", true,
  /leia tudo o que estiver escrito/i.test(ped.texto) && /adesivo/i.test(ped.texto));
teste("o que está escrito vale mais que o formato", true, /vale MAIS que o formato/.test(ped.texto));
teste("o pedido avisa da foto de trás, de cima ou de lado", true, /de trás, de cima ou de lado/i.test(ped.texto));
teste("o pedido manda listar o mesmo aparelho usado ao contrário", true,
  /sentando ao contrário/i.test(ped.texto) && /voador invertido/i.test(ped.texto));
teste("o campo escrito está no esquema", "STRING", ped.config.responseSchema.properties.escrito.type);
const comEscrito = ler({ aparelho: "Voador (peck deck)", escrito: "PEITORAL", itens: [{ id: "peck-deck" }] });
teste("o texto da máquina volta para a tela", "PEITORAL", comEscrito.escrito);
teste("sem texto legível, vem vazio", "", ler({ aparelho: "x", itens: [{ id: "extensora" }] }).escrito);
teste("o escrito é cortado em 80 letras", 80, ler({ aparelho: "x", escrito: "d".repeat(300), itens: [{ id: "extensora" }] }).escrito.length);
teste("marcação não passa no escrito", true, !/[<>]/.test(ler({ aparelho: "x", escrito: "<b>PEITORAL</b>", itens: [{ id: "extensora" }] }).escrito));
teste("o mesmo aparelho pode dar os dois exercícios", ["peck-deck", "peck-deck-inverso"],
  ler({ aparelho: "Voador", escrito: "PEITORAL", itens: [{ id: "peck-deck" }, { id: "peck-deck-inverso" }] }).itens.map((x) => x.ex.id));

// ---- o fluxo no app
const comp = pedaco("function ExercicioPorFoto(", "// A conferência: a lista vinda da foto");
teste("a tela mostra o que está escrito na máquina", true, /Na máquina está escrito/.test(comp));
teste("a tela tem a busca pelo nome quando a IA erra", true,
  /Não é nenhum desses\? Procure pelo nome/.test(comp) && /buscarExercicios\(exercicios \|\| \[\], busca\)/.test(comp));
teste("sem nada achado, a busca já nasce aberta", true, /aberto=\{!lido\.itens\.length && !novo\}/.test(comp));
teste("o escolhido à mão segue o mesmo caminho (séries e descanso)", true,
  /escolha === "manual" \? manual/.test(comp) && /padraoDe\(ex\)/.test(comp));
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

// ---- a varredura preventiva (2026-12-10b): o que pode dar errado de verdade
const SAIDA = "ou procure pelo nome na busca abaixo";
// os erros que a tela do aparelho pode receber: os do chamarIA, o do
// lerAparelhoIA e o da imagem que o navegador não abre
const ERROS_DO_APARELHO = ["desligada", "semConta", "rede", "lento", "limite", "appcheck", "falhou", "aparelho", "imagem"];
teste("os erros da tela do aparelho existem todos", [], ERROS_DO_APARELHO.filter((k) => !A.ERROS_FOTO_IA[k]));
teste("nenhuma mensagem de erro da tela do aparelho manda marcar o prato", [],
  ERROS_DO_APARELHO.filter((k) => /prato/i.test(A.textoErroIA(new Error(k), SAIDA))));
teste("toda mensagem termina com a saída daquela tela", true,
  ERROS_DO_APARELHO.every((k) => A.textoErroIA(new Error(k), SAIDA).indexOf("Ou procure pelo nome na busca abaixo.") > 0));
teste("sem saída, a mensagem fica como está (a foto do prato não muda)", A.ERROS_FOTO_IA.rede, A.textoErroIA(new Error("rede")));
teste("erro que não existe cai no genérico", true, A.textoErroIA(new Error("xyz"), SAIDA).indexOf("A leitura falhou") === 0);
teste("nenhuma mensagem fica com vírgula solta ou espaço duplo", [],
  ERROS_DO_APARELHO.filter((k) => /\s[,.]|\s\s/.test(A.textoErroIA(new Error(k), SAIDA))));
teste("a imagem que o navegador não abre tem mensagem própria", true, /não consegui abrir essa imagem/i.test(A.ERROS_FOTO_IA.imagem));
// a saída vem do parâmetro: repetida no texto base, o aviso diria duas vezes
// "procure pelo nome na busca" (visto no navegador em 2026-12-10b)
teste("nenhuma mensagem repete a saída que a tela acrescenta", [],
  ERROS_DO_APARELHO.filter((k) => /procure pelo nome|na busca/i.test(A.ERROS_FOTO_IA[k])));
// a IA alucinando: foto que não é de academia
teste("sem aparelho, os exercícios que ela listou não valem", null, ler({ aparelho: "", itens: [{ id: "extensora" }] }));
teste("sem aparelho, nem o exercício novo vale", null, ler({ aparelho: "", itens: [], novo: nv }));
teste("o novo com nome de exercício que já existe vira esse exercício", ["supino-reto"],
  ler({ aparelho: "Banco", itens: [], novo: Object.assign({}, nv, { nome: "Supino reto" }) }).itens.map((x) => x.ex.id));
teste("e nesse caso não cria exercício nenhum", null,
  ler({ aparelho: "Banco", itens: [], novo: Object.assign({}, nv, { nome: "Supino reto" }) }).novo);
teste("o pedido manda não inventar exercício fora da academia", true, /não invente exercício/i.test(ped.texto));
teste("o pedido lista os grupos e os músculos que o app conhece", true,
  A.GRUPOS.every((g) => ped.texto.indexOf(g.id) >= 0) && Object.keys(A.MUSCULOS).every((m) => ped.texto.indexOf(m) >= 0));
teste("o pedido manda o nome em português", true, /português do Brasil/.test(ped.texto) && /sem traduzir do inglês/.test(ped.texto));
teste("o pedido trata aparelho que serve para vários exercícios", true, /vários exercícios/.test(ped.texto));
// a tela
teste("a foto velha é descartada antes de cada leitura", true, /blobRef\.current = null/.test(comp));
teste("imagem que não abre não é culpa da IA", true, /throw new Error\("imagem"\)/.test(comp));
teste("dois toques no confirmar não adicionam duas vezes", true, /indoRef\.current/.test(comp));
teste("fechar espera o exercício ser criado", true, /const fechar = \(\) => \{ if \(!ocupado\) onFechar\(\); \}/.test(comp));
teste("a tela avisa quando o exercício já está na ficha", true, /já está (na ficha|no treino)/.test(comp));
teste("isometria não pede repetições", true, /por tempo \(os segundos você marca no treino\)/.test(comp));
teste("a mensagem de erro usa a saída desta tela", true, /textoErroIA\(e, saida\)/.test(comp));
const raizDup = pedaco("const criarExercicioDaFoto =", "const excluirCustomEx");
teste("a mesma máquina fotografada duas vezes não cria dois exercícios", true, /const igual = customEx\.find/.test(raizDup));
// o catálogo ampliado
const EX = (function () {
  const i = html.indexOf("const EXERCICIOS = ["), f = html.indexOf("\nconst FRASES_MAROMBA", i);
  const g = {}; eval(html.slice(i, f) + "\ng.E = EXERCICIOS;"); return g.E;
})();
const APARELHOS_NOVOS = ["graviton-puxada", "graviton-mergulho", "puxada-nuca", "remada-baixa-barra", "lombar-maquina",
  "peck-deck-inverso", "encolhimento-smith", "corda-naval", "cadeira-flexora-sentada", "leg-press-vertical",
  "panturrilha-smith", "multi-hip-aducao", "box-jump", "rosca-scott-maquina", "rolo-antebraco", "hand-grip", "cadeira-romana"];
teste("os aparelhos novos entraram no catálogo", [], APARELHOS_NOVOS.filter((id) => !EX.some((e) => e.id === id)));
teste("nenhum id repetido no catálogo inteiro", EX.length, new Set(EX.map((e) => e.id)).size);
teste("todo exercício novo tem grupo que o app conhece", [],
  APARELHOS_NOVOS.filter((id) => !A.GRUPOS.some((g) => g.id === EX.find((e) => e.id === id).grupo)));
teste("todo exercício novo tem músculo principal que o app conhece", [],
  APARELHOS_NOVOS.filter((id) => { const e = EX.find((x) => x.id === id); return !e.musc.p.length || e.musc.p.some((m) => !A.MUSCULOS[m]); }));
teste("todo exercício novo tem nome, equipamento, passos e dica", [],
  APARELHOS_NOVOS.filter((id) => { const e = EX.find((x) => x.id === id); return !(e.nome && e.equip && e.en && e.passos.length >= 3 && e.dica); }));
teste("nenhum exercício novo prescreve nem promete", [],
  APARELHOS_NOVOS.filter((id) => { const e = EX.find((x) => x.id === id);
    return /(prescri|personal|avaliação física|garante|cura|em \d+ dias)/i.test(e.dica + " " + e.passos.join(" ")); }));
teste("o catálogo passou de 320 aparelhos e exercícios", true, EX.length >= 320);
// a mensagem chega na tela como uma frase só (base + saída): o dicionário
// precisa da frase inteira, senão em inglês ela fica em português
const EN = require("fs").readFileSync(require("path").join(__dirname, "..", "idioma-en.js"), "utf8");
teste("toda mensagem da tela do aparelho tem tradução", [],
  ERROS_DO_APARELHO.filter((k) => k !== "appcheck" && k !== "desligada")
    .filter((k) => EN.indexOf(JSON.stringify(A.textoErroIA(new Error(k), SAIDA)).slice(1, -1)) < 0));

console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
