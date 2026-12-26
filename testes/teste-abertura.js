// A abertura rápida (2026-12-23g): o app compilado uma vez por versão e
// guardado no Cache Storage. Aqui o carregador do fim do primeiro bloco roda
// num navegador de mentira: a primeira vez compila (e baixa o Babel), a segunda
// lê o guardado sem baixar nada, e mudar o app compila de novo.
const html = require("./app").lerApp();
const fs = require("fs"), path = require("path");
let ok = 0, mal = 0;
function teste(nome, esperado, obtido) {
  const a = JSON.stringify(esperado), b = JSON.stringify(obtido);
  if (a === b) { ok++; console.log("  ok   " + nome.padEnd(58) + b); }
  else { mal++; console.log("  X    " + nome.padEnd(58) + b + ", esperava " + a); }
}
const i = html.indexOf("/* ---------------- O APP COMPILADO UMA VEZ POR VERSÃO");
const f = html.indexOf("})();", i) + 5;
if (i < 0 || f < 5) { console.error("não achei o carregador"); process.exit(1); }
const carregador = html.slice(i, f);

// os caches ficam entre as aberturas, como no aparelho
const lojas = {};
const caches = {
  open: async (n) => {
    const m = lojas[n] = lojas[n] || new Map();
    return {
      match: async (u) => (m.has(u) ? { text: async () => m.get(u) } : undefined),
      put: async (u, r) => { m.set(u, await r.text()); },
      keys: async () => [...m.keys()].map((u) => ({ url: u })),
      delete: async (q) => m.delete(q.url),
    };
  },
};
async function abrir(jsx) {
  const log = { babel: 0, rodou: [] };
  const win = { isSecureContext: true, crypto: globalThis.crypto, TextEncoder };
  const head = { appendChild(el) {
    if (el.src) { log.babel++; win.Babel = { disableScriptTags() {}, transform: (s) => ({ code: "COMPILADO(" + s + ")" }) }; setTimeout(() => el.onload(), 0); }
    else log.rodou.push(el.textContent);
  } };
  const doc = {
    readyState: "complete", head,
    getElementById: (id) => id === "app-jsx" ? { textContent: jsx }
      : id === "babel-sob-demanda" ? { content: { querySelector: () => ({ getAttribute: (a) => a }) } } : null,
    createElement: () => ({}),
    addEventListener() {},
  };
  new Function("window", "document", "caches", "location", "crypto", "TextEncoder", "Babel", "console", carregador.replace(/Babel\./g, "window.Babel."))(win, doc, caches, { origin: "https://exemplo" }, globalThis.crypto, TextEncoder, undefined, { error() {} });
  for (let k = 0; k < 50 && !log.rodou.length; k++) await new Promise((r) => setTimeout(r, 10));
  await new Promise((r) => setTimeout(r, 30));
  return { ...log, de: win.__appCompilado };
}
(async () => {
  console.log("--- a primeira abertura compila ---");
  const a = await abrir("<App />");
  teste("baixou o Babel", 1, a.babel);
  teste("rodou o compilado", ["COMPILADO(<App />)"], a.rodou);
  teste("de onde", "babel", a.de);
  teste("guardou um", 1, lojas["treinolivre-compilado"].size);
  console.log("--- a segunda lê o guardado ---");
  const b = await abrir("<App />");
  teste("nem baixou o Babel", 0, b.babel);
  teste("rodou o mesmo código", ["COMPILADO(<App />)"], b.rodou);
  teste("de onde", "cache", b.de);
  console.log("--- mudou o app: compila de novo e troca o guardado ---");
  const c = await abrir("<App novo />");
  teste("baixou o Babel", 1, c.babel);
  teste("rodou o novo", ["COMPILADO(<App novo />)"], c.rodou);
  teste("continua um só guardado", 1, lojas["treinolivre-compilado"].size);
  console.log("--- o resto do arquivo ---");
  teste("o Babel fica num <template> (não roda sozinho)", true, /<template id="babel-sob-demanda"><script src="https:\/\/cdnjs[^"]+babel-standalone/.test(html));
  teste("o app tem o id que o carregador procura", true, /<script type="text\/babel" data-presets="react" id="app-jsx">/.test(html));
  const sw = fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8");
  teste("o sw.js preserva o compilado", true, /k !== "treinolivre-compilado"/.test(sw));
  teste("o sw.js guarda o Babel para a primeira abertura sem rede", true, /babel-standalone\/[\d.]+\/babel\.min\.js/.test(sw));
  console.log("--- a versão nova compilada antes de recarregar (2026-12-26a) ---");
  teste("o carregador compila a versão nova num trabalhador, com o SRI do Babel", true,
    /window\.__precompilarVersaoNova = function/.test(html) && /new Worker\(u\)/.test(html) && /fetch\(d\.babel,\{integrity:d\.sri/.test(html));
  teste("a marca do app no index novo não acha a própria linha do carregador", false, /var marca = 'id="app-jsx">'/.test(html));
  teste("a atualização sozinha espera a versão nova compilada", true, /preProntaV === versaoNova && !sessao/.test(html));
  teste("atualizar não apaga o compilado", true, /"treinolivre-falas", "treinolivre-compilado"\]/.test(html));
  console.log("--- a vinheta uma vez por dia ---");
  const ini = html.indexOf("const CHAVE_ABERTURA_DIA"), fimA = html.indexOf("\n}\n", ini) + 3;
  const mem = {};
  const ctx = { localStorage: { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } }, Date };
  const aberturaDoDia = new Function("localStorage", html.slice(ini, fimA) + "; return aberturaDoDia;")(ctx.localStorage);
  const dia = new Date(2026, 11, 26, 8, 0).getTime();
  teste("a primeira abertura do dia mostra", true, aberturaDoDia(dia));
  teste("a segunda, no mesmo dia, não", false, aberturaDoDia(dia + 5 * 3600000));
  teste("no dia seguinte mostra de novo", true, aberturaDoDia(dia + 24 * 3600000));
  teste("o raiz usa a regra do dia", true, /if \(!aberturaDoDia\(\)\) return false;/.test(html));
  console.log("--- o aviso do pagamento leva ao cartão dele (2026-12-26b) ---");
  teste("o aviso rola até os pagamentos para confirmar", true, /if \(contaPagamentos > 0\) rolarAte\("painel-pagar"\)/.test(html) && /id="painel-pagar"/.test(html));
  teste("o cartão diz que o app não vê o banco", true, /O app não vê o seu banco: se o Pix não está no extrato/.test(html));
  console.log("\n" + ok + " passou / " + mal + " falhou");
  process.exit(mal ? 1 : 0);
})();
