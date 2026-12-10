// Uma IA de mentira para ensaiar o "aparelho pela foto" no navegador, sem o
// Gemini de verdade (com o App Check aplicado, a sessão na nuvem não o alcança).
// Uso: node testes/navegador.js --antes testes/firebase-falso.js --antes testes/entrar-dono.js
//        --antes testes/ia-aparelho-falsa.js ... --mostrar "window.__porFoto()"
// window.__respostaIA troca o que a IA responde (por outro --antes depois deste).
(function () {
  window.__respostaIA = window.__respostaIA || {
    aparelho: "Cadeira extensora", certeza: "alta",
    itens: [{ id: "cadeira-extensora", motivo: "rolo nos tornozelos e placa de carga" }, { id: "extensora-unilateral", motivo: "se o encosto for articulado" }],
  };
  const fetchReal = window.fetch.bind(window);
  window.fetch = function (url, init) {
    const u = String((url && url.url) || url);
    if (u.indexOf("firebasevertexai.googleapis.com") >= 0) {
      window.__pedidoIA = JSON.parse((init && init.body) || "{}");
      return Promise.resolve(new Response(JSON.stringify({
        candidates: [{ content: { parts: [{ text: JSON.stringify(window.__respostaIA) }] } }],
      }), { status: 200, headers: { "Content-Type": "application/json" } }));
    }
    // o crachá do App Check não existe aqui: a chamada vai sem ele, como no app
    if (u.indexOf("firebaseappcheck") >= 0 || u.indexOf("recaptcha") >= 0) return Promise.resolve(new Response("{}", { status: 503 }));
    return fetchReal(url, init);
  };
  // um JPEG de verdade, pequeno: o reduzirImagem precisa de imagem que abra
  const fotoFalsa = () => new Promise((res) => {
    const c = document.createElement("canvas");
    c.width = 60; c.height = 80;
    const x = c.getContext("2d");
    x.fillStyle = "#777"; x.fillRect(0, 0, 60, 80);
    x.fillStyle = "#222"; x.fillRect(10, 20, 40, 10);
    c.toBlob((b) => res(new File([b], "aparelho.jpg", { type: "image/jpeg" })), "image/jpeg", 0.8);
  });
  const esperar = (fn, ms) => new Promise((res, rej) => {
    const ate = Date.now() + (ms || 6000);
    (function volta() {
      let v = null;
      try { v = fn(); } catch (e) { v = null; }
      if (v) return res(v);
      if (Date.now() > ate) return rej(new Error("não apareceu"));
      setTimeout(volta, 60);
    })();
  });
  const porTexto = (sel, txt) => Array.from(document.querySelectorAll(sel)).find((e) => (e.textContent || "").indexOf(txt) >= 0);
  // Abre o editor da última ficha da tela (o "⋯ Mais opções" dela e o Editar)
  window.__abrirEditor = async function () {
    const bs = Array.from(document.querySelectorAll("button")).filter((b) => (b.textContent || "").indexOf("Mais opções") >= 0);
    if (!bs.length) return "sem o ⋯";
    bs[bs.length - 1].click();
    const ed = await esperar(() => porTexto("button", "Editar"), 3000).catch(() => null);
    if (!ed) return "sem o Editar: " + document.body.innerText.slice(0, 300);
    ed.click();
    await esperar(() => porTexto("div", "Adicionar exercício"), 4000).catch(() => null);
    return "editor aberto";
  };
  // Abre a janela, manda a foto, espera a leitura e confirma. Devolve o que a
  // tela mostrou e o que entrou na ficha (ou no treino).
  window.__porFoto = async function (opc) {
    const o = opc || {};
    if (o.resposta) window.__respostaIA = o.resposta;
    const abrir = porTexto("button", "Fotografe o aparelho");
    if (!abrir) return { erro: "não achei o botão de fotografar o aparelho" };
    abrir.click();
    const janela = await esperar(() => porTexto("div[role=dialog]", "Exercício pela foto"));
    const entrada = janela.querySelector("input[type=file]");
    const dt = new DataTransfer();
    // o.arquivo: "ruim" imita o HEIC do iPhone ou o arquivo corrompido, que o
    // navegador aceita escolher e não consegue abrir
    dt.items.add(o.arquivo === "ruim" ? new File([new Uint8Array([1, 2, 3, 4])], "foto.heic", { type: "image/heic" }) : await fotoFalsa());
    Object.defineProperty(entrada, "files", { value: dt.files, configurable: true });
    entrada.dispatchEvent(new Event("change", { bubbles: true }));
    await esperar(() => (janela.textContent.indexOf("A IA reconheceu") >= 0 || janela.textContent.indexOf("\u26a0") >= 0 ? 1 : 0), 15000)
      .catch(() => null);
    if (o.soLer) return { lido: janela.innerText.replace(/\n+/g, " | ").slice(0, 400) };
    const lido = janela.innerText;
    if (o.escolher != null) {
      const bs = Array.from(janela.querySelectorAll("button")).filter((b) => b.getAttribute("aria-pressed") !== null);
      if (bs[o.escolher]) bs[o.escolher].click();
    }
    const confirmar = porTexto("div[role=dialog] button", "✓ Adicionar");
    if (!confirmar) return { lido: lido, erro: "sem botão de confirmar" };
    confirmar.click();
    // dois toques no mesmo instante (dedo que repica, toque duplo sem querer)
    if (o.duploToque) { confirmar.click(); confirmar.click(); }
    await new Promise((r) => setTimeout(r, 800));
    if (o.salvar) {
      const sv = porTexto("button", "Salvar ficha");
      if (sv) sv.click();
      await new Promise((r) => setTimeout(r, 800));
    }
    const reg = JSON.parse(localStorage.getItem("treinolivre:v1") || "{}");
    return {
      lido: lido.replace(/\n+/g, " | ").slice(0, 500),
      pedidoTemCatalogo: /CATÁLOGO \(id = nome \(grupo, aparelho\)\)/.test(JSON.stringify(window.__pedidoIA || {})),
      naTela: (document.body.innerText.match(/entrou na ficha[^|]*/) || [""])[0],
      itensDaFicha: ((reg.treinos || []).find((t) => t.id === o.ficha) || {}).itens || null,
      custom: (reg.customEx || []).map((e) => ({ nome: e.nome, grupo: e.grupo, musc: e.musc, foto: e.foto })),
    };
  };
})();
