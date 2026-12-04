// A academia (2026-11-30c): a grade de aulas lida do servidor, as aulas do
// dia, a frequência pelos check-ins e as pastas do dono. Errar aqui é mostrar
// aula no dia errado ou contar o mesmo aluno duas vezes no mesmo dia.
const html = require("./app").lerApp();
function pedaco(de, ate) {
  const i = html.indexOf(de), f = html.indexOf(ate, i);
  if (i < 0 || f < 0) { console.error("nao achei: " + de); process.exit(1); }
  return html.slice(i, f);
}
function diaLocal(t) { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
eval(pedaco("const DIAS_GRADE =", "// ---------------- FIM DA GRADE") + pedaco("function pastasDoDono(pv, contas) {", "const PASTAS_TIPO =") +
  pedaco("function refMes(t) {", "// ---------------- FIM DO FINANCEIRO") +
  "\nglobalThis.A = { lerGrade, textoGrade, aulasDoDia, aulaPassou, frequenciaCheckins, idReserva, pastasDoDono, refMes, lerFin, situacaoFin, resumoFin, lerMedidasProf, textoContrato, MODELO_CONTRATO };");
let ok = 0, mal = 0;
function teste(nome, esperado, obtido) {
  if (JSON.stringify(obtido) === JSON.stringify(esperado)) { ok++; console.log("  ok   " + nome.padEnd(62) + JSON.stringify(obtido)); }
  else { mal++; console.log("  X    " + nome.padEnd(62) + JSON.stringify(obtido) + ", esperava " + JSON.stringify(esperado)); }
}
console.log("--- a grade ---");
const g = [{ id: "a1", n: "Spinning", h: "07:00", dur: 50, d: [1, 3, 5], prof: "Ana", vagas: 20 }, { id: "a2", n: "Yoga", h: "06:30", d: [1] },
  { id: "x", n: "", h: "08:00", d: [1] }, { id: "y", n: "Sem hora", h: "8h", d: [2] }, { id: "z", n: "Sem dia", h: "09:00", d: [9] }];
teste("aula sem nome, sem hora certa ou sem dia sai", ["a1", "a2"], A.lerGrade(g).map((a) => a.id));
teste("texto torto vira grade vazia", [], A.lerGrade("{nao é json"));
teste("o que vem do servidor em texto", 2, A.lerGrade(JSON.stringify(g)).length);
const seg = new Date(2026, 10, 30, 6, 0).getTime(); // segunda-feira
teste("as aulas de segunda, na ordem da hora", ["Yoga", "Spinning"], A.aulasDoDia(g, seg).map((a) => a.n));
teste("na terça, nenhuma", [], A.aulasDoDia(g, seg + 864e5));
teste("a aula das 7h já passou às 7h01", [false, true], [A.aulaPassou({ h: "07:00" }, new Date(2026, 10, 30, 6, 59).getTime()), A.aulaPassou({ h: "07:00" }, new Date(2026, 10, 30, 7, 1).getTime())]);
teste("o texto guardado cabe no limite das regras", true, A.textoGrade(g).length <= 20000);
teste("o id da reserva segue as regras", "ac_a1_2026-11-30_al", A.idReserva("ac", "a1", "2026-11-30", "al"));
console.log("--- a frequência ---");
const ag = new Date(2026, 10, 30, 12).getTime();
const ck = [{ aluno: "b", alunoNome: "Bia", em: ag - 3600e3 }, { aluno: "b", em: ag - 3000e3 }, { aluno: "b", em: ag - 864e5 }, { aluno: "c", alunoNome: "Caio", em: ag - 2 * 864e5 }, { aluno: "d", em: ag - 40 * 864e5 }];
const fq = A.frequenciaCheckins(ck, ag);
teste("dois check-ins no mesmo dia contam um dia", [["b", 2], ["c", 1]], fq.map((x) => [x.aluno, x.dias.length]));
teste("mais de 30 dias fica de fora", false, fq.some((x) => x.aluno === "d"));
console.log("--- as pastas do dono ---");
const pv = { profs: [{ uid: "p1", nome: "Paula", status: "aprovado" }, { uid: "n1", nome: "Nina", tipo: "nutri", status: "aprovado" }, { uid: "ac", nome: "Revolution", tipo: "academia", status: "pendente" }],
  vinculos: [{ prof: "p1", aluno: "a", status: "ativo" }, { prof: "ac", aluno: "a", status: "ativo", area: "academia" }, { prof: "p1", aluno: "b", status: "pausado" }, { prof: "n1", aluno: "c", status: "saiu" }] };
const contas = ["a", "b", "c", "x", "p1"].map((u) => ({ uid: u }));
const pd = A.pastasDoDono(pv, contas);
teste("um profissional em cada pasta", [1, 1, 1], pd.tipos.map((t) => t.profs.length));
teste("os alunos ativos de cada pasta", [1, 0, 1], pd.tipos.map((t) => t.alunos));
teste("sem profissional: quem não está ligado e não é profissional", ["b", "c", "x"], pd.sozinhos.map((c) => c.uid));
teste("os alunos da Paula (quem saiu não entra)", ["a", "b"], pd.alunosDe("p1").map((v) => v.aluno));
teste("a pessoa e todos a que ela está ligada", ["p1", "ac"], pd.vinculosDe("a").map((v) => v.prof));
console.log("--- a mensalidade ---");
{
  const ag = new Date(2026, 10, 30, 12).getTime(); // 30/11
  const ini = new Date(2026, 8, 1).getTime(); // 1/9
  const fin = { valor: 120, dia: 10, inicio: ini, pagos: [{ id: "a", ref: "2026-09", valor: 120, em: ini + 5 * 864e5 }] };
  const s = A.situacaoFin(JSON.stringify(fin), ag, ini);
  teste("outubro e novembro em aberto (venceram dia 10)", ["2026-10", "2026-11"], s.abertos);
  teste("devendo 240", 240, s.devendo);
  const pago = Object.assign({}, fin, { pagos: fin.pagos.concat([{ id: "b", ref: "2026-10", valor: 120, em: ag }, { id: "c", ref: "2026-11", valor: 120, em: ag }]) });
  const s2 = A.situacaoFin(pago, ag, ini);
  teste("pagando os dois, em dia", [false, true], [s2.emAtraso, s2.pagoAgora]);
  teste("sem valor combinado, sem situação", null, A.situacaoFin({ valor: 0 }, ag, ini));
  teste("o dia 31 em fevereiro vence no dia 28", 28, (() => { const f = { valor: 100, dia: 31, inicio: new Date(2026, 1, 1).getTime() }; const x = A.situacaoFin(f, new Date(2026, 1, 15).getTime()); return new Date(x.proximo).getDate(); })());
  const r = A.resumoFin([{ id: "a1", vinculo: { status: "ativo", alunoNome: "Ana", fin: JSON.stringify(fin), em: ini } }, { id: "a2", vinculo: { status: "ativo", alunoNome: "Bia", fin: JSON.stringify(pago), em: ini } }], ag);
  teste("o mês: recebido, em atraso", [240, 1, "Ana"], [r.recebidoMes, r.atrasados.length, r.atrasados[0].nome]);
  teste("lixo no texto não quebra", 0, A.lerFin("{x").valor);
}
console.log("--- as medidas e o contrato ---");
{
  const l = A.lerMedidasProf([{ em: 2, peso: "80,5", cintura: 90 }, { em: 1, peso: 82, lixo: 5 }, { em: 0, peso: 70 }]);
  teste("em ordem, com vírgula, sem o que não é medida", [[1, 82], [2, 80.5]], l.map((m) => [m.em, m.peso]));
  const t = A.textoContrato(A.MODELO_CONTRATO, { aluno: "Ana", profissional: "Revolution CT", valor: 120, dia: 10, data: "30/11/2026" });
  teste("o contrato com os dados", true, /Revolution CT/.test(t) && /Ana/.test(t) && /R\$ 120,00/.test(t) && !/\{/.test(t));
}
console.log("\n" + ok + " passou / " + mal + " falhou");
process.exit(mal ? 1 : 0);
