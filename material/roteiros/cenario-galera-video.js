// O cenário do reel da Galera (2026-12-24): o da vitrine, mais o mural ligado com
// posts do Rafael (treinador) e da Nina (nutricionista), reações e um comentário.
(function () {
  const agora = Date.now();
  const e = JSON.parse(localStorage.getItem("fb-falso"));
  if (!e || e.muralFeito) return;
  e.muralFeito = true;
  e.config = Object.assign({}, e.config || {}, { mural: true });
  e.col.mural = {}; e.col.comentarios = {}; e.col.denuncias = {};
  const t1 = agora - 3 * 3600e3, t2 = agora - 20 * 3600e3, t3 = agora - 30 * 3600e3;
  e.col.mural["urafa_" + t1] = { autor: "urafa", nome: "Rafael Costa", prof: true, texto: "Treino de pernas da turma hoje. Quem vem amanhã? 🔥", foto: "",
    resumo: JSON.stringify({ n: "Pernas e glúteos", min: 58, vol: 9650, ser: 20, km: 0, cmin: 0, ex: 6, rec: 1, d: t1, seq: 6, fi: [["agachamento", 4, 8], ["leg-press", 3, 12], ["cadeira-extensora", 3, 15]] }), em: t1, nc: 1, r_unina: "fogo", r_upaula: "forca" };
  e.col.mural["unina_" + t2] = { autor: "unina", nome: "Nina Alves", prof: true, texto: "Proteína em todas as refeições faz diferença no fim da semana. Bora anotar no Balance!", foto: "",
    resumo: JSON.stringify({ n: "Caminhada", min: 40, vol: 0, ser: 1, km: 4.1, cmin: 40, ex: 1, rec: 0, d: t2, seq: 3 }), em: t2, nc: 0, r_urafa: "palmas" };
  e.col.mural["upaula_" + t3] = { autor: "upaula", nome: "Paula Reis", prof: true, texto: "Semana fechada: 3 de 3! 🏅", foto: "",
    resumo: JSON.stringify({ n: "Treino B - Costas", min: 52, vol: 7200, ser: 17, km: 0, cmin: 0, ex: 5, rec: 0, d: t3, seq: 4 }), em: t3, nc: 0, r_urafa: "amor" };
  e.col.comentarios["urafa_" + t1 + "__unina_" + (t1 + 900e3)] = { post: "urafa_" + t1, autor: "unina", nome: "Nina Alves", texto: "Que treino! 💪", em: t1 + 900e3 };
  localStorage.setItem("fb-falso", JSON.stringify(e));
  localStorage.setItem("treinolivre:mural", "1");
})();
