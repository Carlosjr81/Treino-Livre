// Publica o `firebase/firestore.rules` no Firestore do projeto, sem console.
//
// **Por que isto existe** (pedido do dono, 30/11/2026: "publique a versão atual
// do firebase automaticamente por mim"). Até aqui, toda versão nova das regras
// pedia o mesmo ritual à mão: abrir o console, apagar tudo, colar o arquivo,
// Publicar. E regra que fica para depois é regra que o app espera sem ter: o
// painel passa a dizer "publique as regras versão N" e a função nova não grava.
// Da v13 em diante o GitHub publica sozinho, a cada push que mexe no arquivo.
//
// **Isto NÃO é etapa de build do app** (ver *Restrições que moldam tudo* no
// CLAUDE.md): não compila, não gera arquivo e não toca no `index.html`. O
// GitHub Pages continua servindo os arquivos como estão. Se este script for
// apagado, o app publica igual — só volta o passo à mão no console.
//
// Roda no GitHub Actions (`.github/workflows/firebase-regras.yml`) e também na
// máquina do dono:
//     FIREBASE_SERVICE_ACCOUNT="$(cat chave.json)" node firebase/publicar-regras.js
// Com `--conferir`, só diz se o que está publicado é igual ao arquivo, sem
// publicar nada.
//
// **A chave da conta de serviço nunca entra no repositório.** Ela mora no
// segredo `FIREBASE_SERVICE_ACCOUNT` do GitHub, como o `ANDROID_KEYSTORE_B64`.
// O passo a passo de criá-la está em `firebase/LEIA-ME.md`.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PROJETO = "treino-livre";
const ARQUIVO = path.join(__dirname, "firestore.rules");
// O nome do arquivo dentro do ruleset: é o que o console mostra na aba Regras.
const NOME_NO_FIREBASE = "firestore.rules";
const API = "https://firebaserules.googleapis.com/v1/projects/" + PROJETO;
// O release do Firestore. O Storage seria "firebase.storage/<bucket>", e o
// projeto não usa Storage: as fotos ficam no aparelho (ver CLAUDE.md).
const RELEASE = "cloud.firestore";

const base64url = (b) => Buffer.from(b).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

// A versão que o próprio arquivo declara, para o aviso dizer o que subiu.
function versaoDasRegras(texto) {
  const vs = texto.match(/^\/\/ Versão (\d+)/gm) || [];
  const n = vs.map((l) => parseInt(l.replace(/\D/g, ""), 10)).filter((x) => x > 0);
  return n.length ? Math.max.apply(null, n) : 0;
}

function lerChave() {
  const bruto = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!bruto || !bruto.trim()) return null;
  let j;
  // O segredo pode estar guardado como JSON ou em base64 (o GitHub aceita os
  // dois, e colar JSON com quebras de linha na interface web falha calado).
  try {
    j = JSON.parse(bruto.trim().charAt(0) === "{" ? bruto : Buffer.from(bruto, "base64").toString("utf8"));
  } catch (e) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT nao e um JSON de conta de servico (nem em base64)");
  }
  if (!j.client_email || !j.private_key) throw new Error("a chave nao tem client_email e private_key");
  return j;
}

// JWT assinado trocado por um token de acesso de 1 hora. Sem SDK: são 15 linhas
// de `crypto`, contra uma dependência a mais para instalar em toda execução.
async function token(chave) {
  const agora = Math.floor(Date.now() / 1000);
  const cab = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const corpo = base64url(JSON.stringify({
    iss: chave.client_email,
    scope: "https://www.googleapis.com/auth/firebase",
    aud: "https://oauth2.googleapis.com/token",
    iat: agora,
    exp: agora + 3600,
  }));
  const assinatura = base64url(crypto.createSign("RSA-SHA256").update(cab + "." + corpo).sign(chave.private_key));
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=" + cab + "." + corpo + "." + assinatura,
  });
  const b = await r.json().catch(() => ({}));
  if (!r.ok || !b.access_token) throw new Error("o Google recusou a chave (HTTP " + r.status + "): " + JSON.stringify(b).slice(0, 300));
  return b.access_token;
}

const api = async (caminho, op) => {
  const o = Object.assign({}, op || {});
  o.headers = Object.assign({ Authorization: "Bearer " + o.tok, "Content-Type": "application/json" }, o.headers || {});
  delete o.tok;
  const r = await fetch(API + caminho, o);
  const b = await r.json().catch(() => ({}));
  if (!r.ok) {
    const m = (b.error && b.error.message) || JSON.stringify(b).slice(0, 300);
    throw new Error("HTTP " + r.status + " em " + caminho + ": " + m);
  }
  return b;
};

// O que está publicado agora, em texto — para não criar um ruleset igual ao
// anterior a cada push (o projeto tem um limite de rulesets guardados).
async function publicadoAgora(tok) {
  try {
    const rel = await api("/releases/" + RELEASE, { tok });
    if (!rel.rulesetName) return null;
    const rs = await api("/" + rel.rulesetName.split("/").slice(2).join("/"), { tok });
    const f = ((rs.source || {}).files || [])[0];
    return f ? { texto: f.content, nome: rel.rulesetName, em: rs.createTime } : null;
  } catch (e) {
    // release que ainda não existe (projeto novo) não é erro: é a primeira vez
    if (/HTTP 40[34]/.test(e.message)) return null;
    throw e;
  }
}

(async () => {
  const soConferir = process.argv.includes("--conferir");
  const texto = fs.readFileSync(ARQUIVO, "utf8");
  const v = versaoDasRegras(texto);
  console.log("Regras do arquivo: versao " + v + " (" + texto.length + " letras)");

  let chave;
  try {
    chave = lerChave();
  } catch (e) {
    console.log("❌ " + e.message);
    process.exit(1);
  }
  if (!chave) {
    console.log("⚠ Sem o segredo FIREBASE_SERVICE_ACCOUNT: nada foi publicado.");
    console.log("  Crie a conta de servico uma vez (firebase/LEIA-ME.md) e as regras passam a subir sozinhas.");
    process.exit(soConferir ? 0 : 1);
  }

  const tok = await token(chave);
  const atual = await publicadoAgora(tok);
  if (atual && atual.texto === texto) {
    console.log("✔ O que esta publicado ja e igual ao arquivo (desde " + (atual.em || "?") + "). Nada a fazer.");
    return;
  }
  if (atual) console.log("O publicado e diferente do arquivo (versao " + versaoDasRegras(atual.texto) + " la, " + v + " aqui).");
  else console.log("Nenhuma regra publicada ainda neste projeto.");
  if (soConferir) {
    console.log("⚠ --conferir: nada foi publicado.");
    process.exit(1);
  }

  const rs = await api("/rulesets", {
    tok,
    method: "POST",
    body: JSON.stringify({ source: { files: [{ name: NOME_NO_FIREBASE, content: texto }] } }),
  });
  if (!rs.name) throw new Error("o Firebase nao devolveu o ruleset: " + JSON.stringify(rs).slice(0, 300));
  // PATCH move o release que existe; sem ele (projeto novo), POST cria.
  const corpo = JSON.stringify({ release: { name: "projects/" + PROJETO + "/releases/" + RELEASE, rulesetName: rs.name } });
  try {
    await api("/releases/" + RELEASE, { tok, method: "PATCH", body: corpo });
  } catch (e) {
    if (!/HTTP 404/.test(e.message)) throw e;
    await api("/releases", { tok, method: "POST", body: corpo });
  }
  console.log("✅ Regras versao " + v + " publicadas no projeto " + PROJETO + " (" + rs.name.split("/").pop() + ").");
})().catch((e) => {
  console.log("❌ " + e.message);
  process.exit(1);
});
