// O roteiro que prova que sair da tela do treino NÃO quebra a caminhada em
// várias séries (relato do dono, 2026-12-10c: 22 min na esteira viraram cinco
// séries de 13, 3, 2, 2 e 2 min). Precisa de uma ficha só com esteira.
//
//   node testes/navegador.js --dados <ficha de esteira>.json \
//     --antes testes/firebase-falso.js --antes testes/entrar-dono.js \
//     --antes testes/esteira-falsa.js --mostrar "$(cat testes/roteiro-esteira.js)"
//
// Espera-se { antes: 0, faixa: true, depois: 0 }: nenhuma série fechada, e a
// faixa "Treino com a esteira em andamento" no Início.
(async () => {
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  const achar = (txt) => Array.from(document.querySelectorAll("button")).find((b) => (b.innerText || "").indexOf(txt) >= 0);
  const serie = () => { try { const d = JSON.parse(localStorage.getItem("treinolivre:v1")); const s = d.sessao; return s ? s.itens[0].series.filter((x) => x.feito).length : -1; } catch (e) { return -2; } };
  await window.__treinoNaEsteira();
  window.__esteira.correr(2, 800, 5);
  await esperar(1200);
  const antes = serie();
  // sai da tela do treino para o Início e volta, como o dono fez
  const inicio = Array.from(document.querySelectorAll("button")).find((b) => (b.innerText || "").trim() === "Início");
  inicio.click(); await esperar(900);
  const faixa = !!achar("Treino com a esteira em andamento");
  window.__esteira.correr(801, 1000, 5);
  await esperar(900);
  if (achar("Treino com a esteira em andamento")) achar("Treino com a esteira em andamento").click();
  await esperar(900);
  window.__esteira.correr(1001, 1120, 5);
  await esperar(1200);
  return JSON.stringify({ antes: antes, faixa: faixa, depois: serie(), texto: (document.body.innerText.match(/\d+ min|anotada/g) || []).slice(0, 4) });
})()
