// O roteiro do perfil da caminhada (relato do dono, 2026-12-23a): ele variou a
// velocidade e a inclinação, saiu do app, o Android reiniciou a página, e a
// série voltou sem o que ele tinha variado. Aqui: 10 min a 5 km/h no plano e
// 10 min a 6 km/h com 8%, conferindo o rascunho salvo (o que sobrevive ao
// reinício) e a série anotada. O relógio é de mentira: um pacote por segundo.
//
//   node testes/navegador.js --dados <ficha de esteira>.json \
//     --antes testes/firebase-falso.js --antes testes/entrar-dono.js \
//     --antes testes/esteira-falsa.js --mostrar "$(cat testes/roteiro-esteira-perfil.js)"
(async () => {
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  const achar = (txt) => Array.from(document.querySelectorAll("button")).find((b) => (b.innerText || "").indexOf(txt) >= 0);
  const real = Date.now.bind(Date), base = real();
  let falso = 0;
  Date.now = () => base + falso;
  await window.__treinoNaEsteira();
  let m = 0;
  const trecho = async (de, ate, vel, incl) => {
    for (let s = de; s <= ate; s++) {
      falso += 1000; m += vel / 3.6;
      window.__esteira.notificar({ seg: s, m: Math.round(m), vel: vel, incl: incl });
      if (s % 30 === 0) await esperar(20);
    }
  };
  await trecho(2, 600, 5, 0);
  await trecho(601, 1200, 6, 8);
  await esperar(500);
  const d = () => JSON.parse(localStorage.getItem("treinolivre:v1"));
  const rasc = d().sessao.esteiraParcial || {};
  const b = achar("Anotar a série");
  if (b) { b.click(); await esperar(800); }
  const serie = d().sessao.itens[0].series.find((x) => x.feito) || {};
  return JSON.stringify({ rascunho: { seg: rasc.seg, pf: rasc.pf, incl: rasc.incl, vel: rasc.vel }, serie: { segundos: serie.segundos, vel: serie.vel, incl: serie.incl, pf: serie.pf } });
})()
