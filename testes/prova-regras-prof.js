// Prova as regras da área dos profissionais (firebase/firestore.rules, v8 a v12)
// no Firebase DE VERDADE, com uma conta descartável apagada no fim. Rode depois de
// publicar regras novas:   node testes/prova-regras-prof.js
// O que depende de um profissional aprovado (convite, vínculo, entrega) só dá para
// provar pelo lado da recusa: a conta descartável nunca é aprovada.
const KEY = "AIzaSyAVDR8x4atODWVJdUoHIO3cm3VKovCD0Wo", P = "treino-livre";
const DOCS = "https://firestore.googleapis.com/v1/projects/" + P + "/databases/(default)/documents";
const j = async (url, op) => { const o = Object.assign({}, op || {}); o.headers = Object.assign({ Referer: "https://carlosjr81.github.io/" }, o.headers || {}); const r = await fetch(url, o); let b = null; try { b = await r.json(); } catch (e) {} return { s: r.status, b }; };
const auth = (fn, corpo) => j("https://identitytoolkit.googleapis.com/v1/accounts:" + fn + "?key=" + KEY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
const campos = (o) => { const f = {}; for (const k in o) f[k] = typeof o[k] === "number" ? { integerValue: String(o[k]) } : typeof o[k] === "boolean" ? { booleanValue: o[k] } : { stringValue: o[k] }; return f; };
(async () => {
  const email = "teste-regras-" + Date.now() + "@exemplo-treinolivre.com";
  const c = await auth("signUp", { email, password: "Teste12345!", returnSecureToken: true });
  if (c.s !== 200) { console.log("criar conta falhou", c.s, JSON.stringify(c.b)); return; }
  const tok = c.b.idToken, uid = c.b.localId, H = { Authorization: "Bearer " + tok, "Content-Type": "application/json" };
  const res = [];
  const prova = (nome, esperado, s) => res.push((esperado === (s === 200) ? "OK  " : "FALHOU ") + nome + " (HTTP " + s + ")");
  const criar = (cam, dados) => j(DOCS + "/" + cam + "?currentDocument.exists=false", { method: "PATCH", headers: H, body: JSON.stringify({ fields: campos(dados) }) });
  const em = Date.now();
  const pedido = { nome: "Teste regras", email, cref: "CRN-3 12345/SP", uf: "SP", whats: "", status: "pendente", em, condicoes: "2026-11-28" };
  try {
    prova("v10: pedido de nutricionista (tipo nutri) é aceito", true, (await criar("profissionais/" + uid, Object.assign({ tipo: "nutri" }, pedido))).s);
    await j(DOCS + "/profissionais/" + uid, { method: "DELETE", headers: H });
    prova("tipo que não existe é recusado", false, (await criar("profissionais/" + uid, Object.assign({ tipo: "xx" }, pedido))).s);
    prova("pedir já aprovado é recusado", false, (await criar("profissionais/" + uid, Object.assign({}, pedido, { tipo: "treino", status: "aprovado" }))).s);
    prova("pedido em nome de outra conta é recusado", false, (await criar("profissionais/outro" + em, Object.assign({ tipo: "treino" }, pedido))).s);
    prova("pedido de profissional de treino é aceito", true, (await criar("profissionais/" + uid, Object.assign({ tipo: "treino" }, pedido))).s);
    prova("a pessoa NÃO se aprova sozinha", false, (await j(DOCS + "/profissionais/" + uid + "?updateMask.fieldPaths=status", { method: "PATCH", headers: H, body: JSON.stringify({ fields: campos({ status: "aprovado" }) }) })).s);
    prova("a pessoa lê o próprio pedido", true, (await j(DOCS + "/profissionais/" + uid, { headers: H })).s);
    prova("a pessoa NÃO lista os profissionais", false, (await j(DOCS + "/profissionais", { headers: H })).s);
    prova("sem aprovação, NÃO cria convite", false, (await criar("convites/ZZ" + String(em).slice(-4), { prof: uid, profNome: "Teste", em })).s);
    prova("sem aprovação, NÃO manda treino", false, (await criar("entregas/" + uid + "_x_" + em, { prof: uid, aluno: "x", profNome: "T", nome: "T", pacote: "{}", em, validade: 0, recado: "", fichas: 1, area: "treino" })).s);
    prova("NÃO cria vínculo com convite que não existe", false, (await criar("vinculos/semprof_" + uid, { prof: "semprof", aluno: uid, codigo: "QQQQQQ", alunoNome: "T", alunoEmail: email, profNome: "X", status: "ativo", em, consente: true, consenteEm: em, area: "nutri" })).s);
    prova("NÃO manda recado sem vínculo", false, (await criar("recados/semprof_" + uid + "_" + em, { prof: "semprof", aluno: uid, de: uid, txt: "oi", em })).s);
    prova("NÃO lista os vínculos de todos", false, (await j(DOCS + "/vinculos", { headers: H })).s);
    prova("a regra das contas (config) continua legível", true, (await j(DOCS + "/config/acesso", { headers: H })).s);
    prova("NÃO muda a config do dono", false, (await j(DOCS + "/config/acesso?updateMask.fieldPaths=quemTreino", { method: "PATCH", headers: H, body: JSON.stringify({ fields: campos({ quemTreino: "jarvis" }) }) })).s);
    const muda = (o) => j(DOCS + "/profissionais/" + uid + "?" + Object.keys(o).map((k) => "updateMask.fieldPaths=" + k).join("&"), { method: "PATCH", headers: H, body: JSON.stringify({ fields: campos(o) }) });
    prova("v11/v12: grava a própria marca com logo e 3 cores", true, (await muda({ marca: "Studio Teste", marcaLogo: "data:image/png;base64,iVBORw0KGgo=", marcaCores: "#1E88E5,#00ACC1,#43A047", marcaEm: em })).s);
    prova("v12: 5 cores são aceitas", true, (await muda({ marcaCores: "#111111,#222222,#333333,#444444,#555555" })).s);
    prova("v12: 6 cores são recusadas", false, (await muda({ marcaCores: "#111111,#222222,#333333,#444444,#555555,#666666" })).s);
    prova("v12: cor que não é código é recusada", false, (await muda({ marcaCores: "azul" })).s);
    prova("v11: logo que não é imagem é recusado", false, (await muda({ marcaLogo: "javascript:alert(1)" })).s);
    prova("v12: tirar as cores (vazio) é aceito", true, (await muda({ marcaCores: "" })).s);
    prova("a pessoa apaga o próprio pedido", true, (await j(DOCS + "/profissionais/" + uid, { method: "DELETE", headers: H })).s);
  } finally {
    await j(DOCS + "/profissionais/" + uid, { method: "DELETE", headers: H });
    const d = await auth("delete", { idToken: tok });
    res.push("conta descartável apagada: " + (d.s === 200 ? "sim" : "NÃO (" + d.s + ")"));
    console.log(res.join("\n"));
  }
})();
