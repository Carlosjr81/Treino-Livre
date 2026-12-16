// O estúdio dos vídeos de passo a passo: abre o app de verdade (o index.html
// do repositório, com o Firebase de mentira dos testes), segue um roteiro de
// toques como uma pessoa faria e guarda, de cada passo, a foto da tela, onde o
// dedo vai tocar e o que a narração diz. Quem monta o vídeo é o
// gravar-passos.js. Nada aqui é carregado pelo app (como a pasta testes/).
//
// Uso:  node material/estudio.js roteiro.js pasta-de-saida [--explorar]
//   O roteiro é um módulo que exporta { cenario, passos }.
//   --explorar só segue os passos e imprime o texto da tela, sem guardar nada.
const fs = require("fs");
const path = require("path");
const os = require("os");
const zlib = require("zlib");

const RAIZ = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(RAIZ, "index.html"), "utf8");
const versao = (re) => (html.match(re) || [])[1];
const LIBS = [
  { nome: "react.production.min.js", pacote: "react", versao: versao(/react\/([\d.]+)\/umd\/react\.production/), dentro: "package/umd/react.production.min.js" },
  { nome: "react-dom.production.min.js", pacote: "react-dom", versao: versao(/react-dom\/([\d.]+)\/umd/), dentro: "package/umd/react-dom.production.min.js" },
  { nome: "babel.min.js", pacote: "@babel/standalone", versao: versao(/babel-standalone\/([\d.]+)\//), dentro: "package/babel.min.js" },
];
async function doNpm(lib) {
  const cache = path.join(os.tmpdir(), "treinolivre-" + lib.pacote.replace(/\W/g, "_") + "-" + lib.versao + ".js");
  if (fs.existsSync(cache)) return fs.readFileSync(cache);
  const base = lib.pacote.split("/").pop();
  const r = await fetch("https://registry.npmjs.org/" + lib.pacote + "/-/" + base + "-" + lib.versao + ".tgz");
  const tar = zlib.gunzipSync(Buffer.from(await r.arrayBuffer()));
  let off = 0;
  while (off + 512 <= tar.length) {
    const nome = tar.toString("utf8", off, off + 100).replace(/\0.*$/, "");
    if (!nome) break;
    const tam = parseInt(tar.toString("utf8", off + 124, off + 136).replace(/\0.*$/, "").trim(), 8) || 0;
    if (nome === lib.dentro) { const d = tar.subarray(off + 512, off + 512 + tam); fs.writeFileSync(cache, d); return d; }
    off = off + 512 + Math.ceil(tam / 512) * 512;
  }
  throw new Error("sem " + lib.dentro);
}

const ENDERECO = "http://localhost:8765/";
async function abrirNavegador(libs) {
  const playwright = require("playwright");
  const nav = await playwright.chromium.launch();
  const ctx = await nav.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, serviceWorkers: "block", locale: "pt-BR" });
  await ctx.route("**/*", (r) => {
    const u = r.request().url();
    const sem = u.split("?")[0].split("#")[0];
    if (sem === ENDERECO) return r.fulfill({ status: 200, contentType: "text/html", body: html });
    const k = Object.keys(libs).find((n) => u.includes(n));
    if (k) return r.fulfill({ status: 200, contentType: "text/javascript", body: libs[k] });
    const local = u.indexOf(ENDERECO) === 0 && /\.(webp|png|jpe?g|svg|woff2)$/.test(sem) ? path.join(RAIZ, sem.slice(ENDERECO.length)) : null;
    if (local && fs.existsSync(local)) return r.fulfill({ status: 200, contentType: /woff2$/.test(local) ? "font/woff2" : "image/" + (/png$/.test(local) ? "png" : /webp$/.test(local) ? "webp" : /svg$/.test(local) ? "svg+xml" : "jpeg"), body: fs.readFileSync(local) });
    return r.abort();
  });
  return { nav, ctx };
}

// acha o elemento pelo texto visível (botão, link, rótulo), o mais específico
async function achar(p, texto, n) {
  const h = await p.evaluateHandle(([t, n]) => {
    const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
    const norm = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cands = Array.from(document.querySelectorAll("button, a, label, [role=button], summary, input[type=checkbox], select, h1, h2, h3, div, span"))
      .filter((el) => vis(el) && norm(el.innerText || el.value || el.getAttribute("aria-label")).indexOf(t) >= 0);
    // o menor que contém o texto (o botão, e não o cartão inteiro), preferindo os clicáveis
    const peso = (el) => (/^(BUTTON|A|LABEL|SUMMARY|SELECT)$/.test(el.tagName) || el.getAttribute("role") === "button" ? 0 : 1e7) + norm(el.innerText).length;
    cands.sort((a, b) => peso(a) - peso(b));
    return cands[n || 0] || null;
  }, [texto, n]);
  const el = h.asElement();
  if (!el) throw new Error("não achei na tela: " + texto);
  return el;
}
async function campo(p, rotulo) {
  const l = p.getByLabel(rotulo, { exact: false }).first();
  if (await l.count()) return l;
  const ph = p.getByPlaceholder(rotulo).first();
  if (await ph.count()) return ph;
  throw new Error("campo não achado: " + rotulo);
}

async function caixa(p, el) {
  // o alvo vai para o meio da tela: o vídeo mostra também o que está em volta
  await el.evaluate((e) => e.scrollIntoView({ block: "center" })).catch(() => {});
  await p.waitForTimeout(350);
  const b = await el.boundingBox();
  return b ? { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } : null;
}

async function fazer(p, a, ctx, estado) {
  if (a.esperar) return p.waitForTimeout(a.esperar);
  if (a.js) return p.evaluate(a.js);
  if (a.rolar) { const el = await achar(p, a.rolar, a.n); await el.scrollIntoViewIfNeeded(); return p.evaluate(() => window.scrollBy(0, -120)); }
  if (a.topo) return p.evaluate(() => window.scrollTo(0, 0));
  if (a.clicar) { const el = await achar(p, a.clicar, a.n); await el.scrollIntoViewIfNeeded().catch(() => {}); await el.click({ timeout: 5000 }); return p.waitForTimeout(a.pausa || 700); }
  if (a.preencher) { const c = await campo(p, a.preencher); await c.scrollIntoViewIfNeeded().catch(() => {}); await c.fill(a.valor); return p.waitForTimeout(250); }
  if (a.escolher) {
    const sel = p.getByLabel(a.escolher, { exact: false }).first();
    await sel.scrollIntoViewIfNeeded().catch(() => {});
    const op = await sel.evaluate((e, t) => { const o = Array.from(e.options).find((x) => x.text.indexOf(t) >= 0); return o ? o.value : null; }, a.opcao);
    await sel.selectOption(op);
    return p.waitForTimeout(a.pausa || 800);
  }
  if (a.marcar) { const el = await achar(p, a.marcar, a.n); await el.click(); return p.waitForTimeout(300); }
  if (a.conta) {
    // troca de aparelho: outra pessoa, o mesmo "servidor" (o fb-falso)
    await p.evaluate(([email, novo]) => {
      const e = JSON.parse(localStorage.getItem("fb-falso"));
      const c = e.contas[email];
      const nome = (e.docs[c.uid] || {}).nome || "";
      Object.keys(localStorage).filter((k) => k.indexOf("treinolivre:") === 0 && k !== "treinolivre:firebase-teste").forEach((k) => localStorage.removeItem(k));
      localStorage.setItem("treinolivre:v1", JSON.stringify({ entrou: true }));
      if (c) localStorage.setItem("treinolivre:conta", JSON.stringify({ uid: c.uid, email: c.email, idToken: "tok:" + c.uid, refresh: "ref:" + c.uid, expira: Date.now() + 3e6, verificado: true, nome: nome }));
      // quem já usava o app já aceitou os termos e respondeu o questionário
      localStorage.setItem("treinolivre:termos", JSON.stringify({ v: "2026-11-27p", em: Date.now() }));
      if (!novo) localStorage.setItem("treinolivre:prontidao", JSON.stringify({ v: "2026-11-02", em: Date.now(), r: "nao" }));
    }, [a.conta, !!a.novo]);
    return recarregar(p, a);
  }
  if (a.sair) {
    await p.evaluate(() => {
      Object.keys(localStorage).filter((k) => k.indexOf("treinolivre:") === 0 && k !== "treinolivre:firebase-teste").forEach((k) => localStorage.removeItem(k));
      localStorage.setItem("treinolivre:v1", JSON.stringify({ entrou: true }));
    });
    return recarregar(p, a);
  }
  if (a.conviteDe) {
    // outro aparelho, sem conta, abrindo o link de convite do treinador
    const cod = await p.evaluate((email) => {
      const e = JSON.parse(localStorage.getItem("fb-falso"));
      const uid = e.contas[email].uid;
      const cv = Object.entries((e.col || {}).convites || {}).find(([k, v]) => v.prof === uid);
      Object.keys(localStorage).filter((k) => k.indexOf("treinolivre:") === 0 && k !== "treinolivre:firebase-teste").forEach((k) => localStorage.removeItem(k));
      localStorage.setItem("treinolivre:v1", JSON.stringify({ entrou: true }));
      return cv ? cv[0] : "";
    }, a.conviteDe);
    return recarregar(p, Object.assign({}, a, { hash: "#aluno=" + cod }));
  }
  if (a.recarregar) return recarregar(p, a);
  throw new Error("ação desconhecida: " + JSON.stringify(a));
}
async function recarregar(p, a) {
  await p.goto(ENDERECO + "?r=" + Date.now() + (a && a.hash ? a.hash : ""));
  await p.waitForFunction(() => !document.getElementById("carregando"), null, { timeout: 90000 }).catch(() => {});
  await p.waitForTimeout(a && a.espera ? a.espera : 1800);
}

async function textoDaTela(p) {
  return p.evaluate((n) => document.body.innerText.replace(/\n+/g, " / ").slice(0, n), +(process.env.TELA_N || 2500));
}

async function rodar(roteiroArq, saida, explorar) {
  const rot = require(path.resolve(roteiroArq));
  const libs = {};
  for (const l of LIBS) libs[l.nome] = await doNpm(l);
  const { nav, ctx } = await abrirNavegador(libs);
  const p = await ctx.newPage();
  const erros = [];
  p.on("pageerror", (e) => erros.push(e.message));
  // o Firebase de mentira e o cenário do roteiro, antes do app
  await p.addInitScript({ content: rot.cenario });
  await p.addInitScript({ content: fs.readFileSync(path.join(RAIZ, "testes", "firebase-falso.js"), "utf8") });
  // a abertura em vídeo não é servida aqui: pula sozinha em 5 s; o roteiro espera
  await recarregar(p, { espera: 6500 });
  fs.mkdirSync(saida, { recursive: true });
  const passos = [];
  for (let i = 0; i < rot.passos.length; i++) {
    const ps = rot.passos[i];
    try {
      for (const a of ps.antes || []) await fazer(p, a, ctx);
      let alvo = null;
      if (ps.toque && (ps.toque.clicar || ps.toque.marcar || ps.toque.preencher || ps.toque.escolher)) {
        const el = ps.toque.preencher ? await (await campo(p, ps.toque.preencher)).elementHandle()
          : ps.toque.escolher ? await p.getByLabel(ps.toque.escolher, { exact: false }).first().elementHandle()
          : await achar(p, ps.toque.clicar || ps.toque.marcar, ps.toque.n);
        alvo = await caixa(p, el);
      }
      if (ps.oculto) {
        if (ps.toque) await fazer(p, ps.toque, ctx);
        for (const a of ps.depois || []) await fazer(p, a, ctx);
        continue;
      }
      // sem toque, o passo pode apontar o que importa na tela (sem o dedo)
      if (!alvo && ps.ver) alvo = await caixa(p, await achar(p, ps.ver, ps.n));
      const img = "passo-" + String(passos.length + 1).padStart(2, "0") + ".jpg";
      if (!explorar) await p.screenshot({ path: path.join(saida, img), type: "jpeg", quality: 90 });
      passos.push({ img, alvo, titulo: ps.titulo || "", fala: ps.fala || "", digita: ps.toque && ps.toque.preencher ? ps.toque.valor : "", escolhe: ps.toque && ps.toque.escolher ? ps.toque.opcao : "", semToque: !ps.toque });
      if (explorar) console.log("\n[" + (i + 1) + "] " + (ps.titulo || "") + "\n" + (await textoDaTela(p)).slice(+(process.env.TELA_DE || 0), +(process.env.TELA_DE || 0) + +(process.env.TELA_N || 900)));
      if (ps.toque) await fazer(p, ps.toque, ctx);
      for (const a of ps.depois || []) await fazer(p, a, ctx);
    } catch (x) {
      console.log("\n✗ passo " + (i + 1) + " (" + (ps.titulo || "") + "): " + x.message + "\nTELA: " + (await textoDaTela(p)).slice(0, 1500));
      await p.screenshot({ path: path.join(saida, "erro.png") }).catch(() => {});
      await nav.close();
      process.exit(1);
    }
  }
  if (!explorar) fs.writeFileSync(path.join(saida, "passos.json"), JSON.stringify(passos, null, 1));
  if (erros.length) console.log("ERROS DA PÁGINA:\n" + erros.join("\n"));
  await nav.close();
  console.log("\nok: " + passos.length + " passos" + (explorar ? "" : " em " + saida));
}

if (require.main === module) {
  const [rot, saida] = process.argv.slice(2);
  rodar(rot, saida || "/tmp/estudio", process.argv.indexOf("--explorar") >= 0).catch((e) => { console.error(e); process.exit(1); });
}
module.exports = { rodar };
