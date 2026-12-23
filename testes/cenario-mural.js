// O mural da galera ligado no cenário do profissional (2026-12-23h), com dois
// posts: um da Ana (aluna) com reação da Paula e um comentário, e um da Paula
// (profissional). Vem DEPOIS do cenario-profissional.js e do cenario-vitrine.js.
// window.__muralVazio = true deixa o mural sem posts.
(function () {
  const agora = Date.now();
  const e = JSON.parse(localStorage.getItem("fb-falso"));
  if (!e.muralFeito) {
    e.muralFeito = true;
    e.config = Object.assign({}, e.config || {}, { mural: true });
    e.col = e.col || {};
    e.col.mural = e.col.mural || {}; e.col.comentarios = e.col.comentarios || {}; e.col.denuncias = e.col.denuncias || {};
    if (!window.__muralVazio) {
      const t1 = agora - 2 * 3600e3, t2 = agora - 26 * 3600e3;
      e.col.mural["ualuno_" + t1] = { autor: "ualuno", nome: "Ana Souza", prof: false, texto: "Primeira semana completa! Pernas tremendo 😅", foto: "",
        resumo: JSON.stringify({ n: "Treino A - Pernas", min: 62, vol: 8420, ser: 18, km: 0, cmin: 0, ex: 6, rec: 2, d: t1, fi: [["agachamento", 4, 8], ["leg-press", 3, 12], ["cadeira-extensora", 3, 15]] }), em: t1, nc: 1, r_uprof: "fogo" };
      e.col.mural["uprof_" + t2] = { autor: "uprof", nome: "Paula Lima", prof: true, texto: "Dica de hoje: a última série vale mais quando a técnica fica igual à primeira.", foto: "",
        resumo: JSON.stringify({ n: "Corrida leve", min: 35, vol: 0, ser: 1, km: 5.2, cmin: 35, ex: 1, rec: 0, d: t2 }), em: t2, nc: 0 };
      e.col.comentarios["ualuno_" + t1 + "__uprof_" + (t1 + 600e3)] = { post: "ualuno_" + t1, autor: "uprof", nome: "Paula Lima", texto: "Isso aí, Ana! 💪", em: t1 + 600e3 };
    }
    localStorage.setItem("fb-falso", JSON.stringify(e));
  }
  localStorage.setItem("treinolivre:mural", "1");
})();
