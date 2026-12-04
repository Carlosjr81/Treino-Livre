// O cenário do profissional e dos alunos no Firebase de mentira: o dono, uma
// profissional aprovada (Paula), um pedido esperando (João) e uma aluna (Ana)
// vinculada à Paula, com um treino enviado e ainda não recebido.
// Uso: node testes/navegador.js --antes testes/firebase-falso.js --antes quem.js --antes testes/cenario-profissional.js ...
// onde quem.js é uma linha: window.__quem = "dono" | "prof" | "aluno" | "novo".
(function () {
  const agora = Date.now(), DIA = 864e5;
  const pac = { v: 3, pn: "Hipertrofia A/B", fs: [{ n: "A - Peito", i: [{ e: "supino-reto", s: 4, r: "8-10", o: "desce controlando", d: 120 }] }, { n: "B - Costas", i: [{ e: "puxada-frente", s: 4, r: "10" }] }], x: [] };
  const contas = {
    "carlos.jr.81@hotmail.com": { uid: "udono", email: "carlos.jr.81@hotmail.com", senha: "123456", verificado: true },
    "paula@x.com": { uid: "uprof", email: "paula@x.com", senha: "123456", verificado: true },
    "joao@x.com": { uid: "ujoao", email: "joao@x.com", senha: "123456", verificado: true },
    "ana@x.com": { uid: "ualuno", email: "ana@x.com", senha: "123456", verificado: true },
    "bia@x.com": { uid: "unovo", email: "bia@x.com", senha: "123456", verificado: true },
    "nina@x.com": { uid: "unutri", email: "nina@x.com", senha: "123456", verificado: true },
    "rev@x.com": { uid: "uacad", email: "rev@x.com", senha: "123456", verificado: true },
  };
  const docs = {
    udono: { email: "carlos.jr.81@hotmail.com", nome: "Carlos", status: "liberado", criadoEm: agora - 90 * DIA },
    uprof: { email: "paula@x.com", nome: "Paula Lima", status: "liberado", criadoEm: agora - 30 * DIA, cortesia: true },
    ujoao: { email: "joao@x.com", nome: "João Reis", status: "liberado", criadoEm: agora - 5 * DIA },
    ualuno: { email: "ana@x.com", nome: "Ana Paula Souza", status: "liberado", criadoEm: agora - 20 * DIA },
    unovo: { email: "bia@x.com", nome: "Bia Costa", status: "liberado", criadoEm: agora - 2 * DIA },
    unutri: { email: "nina@x.com", nome: "Nina Alves", status: "liberado", criadoEm: agora - 40 * DIA, cortesia: true },
    uacad: { email: "rev@x.com", nome: "Revolution CT", status: "liberado", criadoEm: agora - 40 * DIA, cortesia: true },
  };
  const resumo = { v: 1, em: agora - DIA, ult: agora - 2 * DIA, t7: 3, t30: 11, total: 25, semanas: [2, 3, 3, 3], peso: { kg: 63.4, em: agora - 3 * DIA, dif30: -1.2 },
    ultimos: [{ d: agora - 2 * DIA, n: "A - Peito", min: 58, s: 16, v: 5840, km: 0, ex: 5, exs: [{ e: "supino-reto", s: 4, top: 40 }] }] };
  const col = {
    profissionais: {
      uprof: Object.assign({ nome: "Paula Lima", email: "paula@x.com", cref: "012345-G/SP", uf: "SP", whats: "11999990000", status: "aprovado", em: agora - 25 * DIA, condicoes: "2026-11-28",
        contrato: "Contrato entre {profissional} e {aluno}. Mensalidade de {valor}, vence dia {dia}. Aceito em {data}.", contratoEm: agora - 2 * DIA },
        // window.__marca: a Paula com a marca dela (o logo de teste é um círculo laranja com um P)
        window.__marca ? { marca: "Studio Paula Fit", marcaCores: "#1E88E5,#00ACC1,#43A047", marcaLogo: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAABAElEQVR4nO3SQQ6DMBBDUU7Sc/b2dIuqKArEM/YwtpQlSv4Tx+F5aTu/n3PlsN8J22rwq0BQ0eUwosNlIbLDpSDY8TQEdjAVgh1JRWDHURHYUVQEdgwVgR1BR2AHUAHYj6cibF8csUyE1gCQX08M4BZCawBIvCjAEoIBogGiv90BgMULA0wRDGCAxgDQeHGAIYIBDJAEsDMDGMAABjBAdQD0PSgAOIIwwDDeAAYwABZBFGAabwADABEEAZbiDYBCEAO4FW8ABIIQwKN42J9APlvxBiiOAImvigCNr4YQEl8FITReHSElXhEiPVwJgRp/Xdvw/7UNH61l9Gztgr0C+wFEBNPDr64sBQAAAABJRU5ErkJggg==", marcaEm: agora - DIA } : {}),
      unutri: { nome: "Nina Alves", email: "nina@x.com", cref: "CRN-3 45678/SP", uf: "SP", whats: "", status: "aprovado", em: agora - 30 * DIA, condicoes: "2026-11-28", tipo: "nutri" },
      uacad: { nome: "Revolution CT", email: "rev@x.com", cref: "011111-G/SP", uf: "SP", whats: "", status: "aprovado", em: agora - 30 * DIA, condicoes: "2026-11-30", tipo: "academia", resp: "Rafael Costa",
        mural: "Feriado: abrimos das 8h às 12h.", muralEm: agora - DIA, endereco: "Rua das Flores, 100", horario: "seg a sex 6h–22h",
        grade: JSON.stringify([0, 1, 2, 3, 4, 5, 6].map((d) => ({ id: "s" + d, n: "Spinning", h: "19:00", dur: 45, d: [d], prof: "Ana", vagas: 20 })).concat([{ id: "y", n: "Yoga", h: "07:00", dur: 60, d: [0, 1, 2, 3, 4, 5, 6], prof: "Lia", vagas: 12 }])) },
      ujoao: { nome: "João Reis", email: "joao@x.com", cref: "054321-G/RJ", uf: "RJ", whats: "", status: "pendente", em: agora - DIA, condicoes: "2026-11-28" },
    },
    convites: { K7MP4Q: { prof: "uprof", profNome: "Paula Lima", em: agora - 25 * DIA }, N8TR4X: { prof: "unutri", profNome: "Nina Alves", em: agora - 25 * DIA } },
    vinculos: { uacad_ualuno: { prof: "uacad", aluno: "ualuno", codigo: "R3V0LT", alunoNome: "Ana Paula Souza", alunoEmail: "ana@x.com", profNome: "Revolution CT", status: "ativo", em: agora - 10 * DIA, consente: false, consenteEm: agora - 10 * DIA, area: "academia" },
      unutri_ualuno: { prof: "unutri", aluno: "ualuno", codigo: "N8TR4X", alunoNome: "Ana Paula Souza", alunoEmail: "ana@x.com", profNome: "Nina Alves", status: "ativo", em: agora - 15 * DIA, consente: true, consenteEm: agora - 15 * DIA, area: "nutri" },
      uprof_ualuno: { prof: "uprof", aluno: "ualuno", codigo: "K7MP4Q", alunoNome: "Ana Paula Souza", alunoEmail: "ana@x.com", profNome: "Paula Lima", status: "ativo", em: agora - 20 * DIA, consente: true, consenteEm: agora - 20 * DIA,
        fin: JSON.stringify({ valor: 150, dia: 1, inicio: agora - 60 * DIA, pix: "paula@pix.com", pagos: [] }), medidasProf: JSON.stringify([{ em: agora - 10 * DIA, peso: 64, cintura: 72 }]) } },
    entregas: { ["unutri_ualuno_" + (agora - 2 * DIA)]: { prof: "unutri", aluno: "ualuno", profNome: "Nina Alves", nome: "Metas de 26/11", area: "nutri", fichas: 0, em: agora - 2 * DIA, validade: agora + 28 * DIA, recado: "Capriche na proteína do café da manhã.",
        pacote: JSON.stringify({ v: 1, tipo: "metas", k: 1800, p: 130, c: 190, g: 55, agua: 2800, texto: "Café da manhã com ovos ou iogurte.\n2 frutas por dia." }) },
      ["uprof_ualuno_" + (agora - DIA)]: { prof: "uprof", aluno: "ualuno", profNome: "Paula Lima", nome: "Hipertrofia A/B", pacote: JSON.stringify(pac), em: agora - DIA, validade: agora + 29 * DIA, recado: "Foco na técnica esta semana!", fichas: 2 } },
    checkins: { ["uacad_ualuno_" + (agora - 3 * 3600e3)]: { acad: "uacad", aluno: "ualuno", alunoNome: "Ana Paula Souza", em: agora - 3 * 3600e3 } },
    reservas: {},
    progresso: { uprof_ualuno: { prof: "uprof", aluno: "ualuno", dados: JSON.stringify(resumo), em: agora - DIA } },
  };
  if (!localStorage.getItem("fb-falso")) localStorage.setItem("fb-falso", JSON.stringify({ contas: contas, docs: docs, col: col, config: { cobranca: false, modoProf: window.__modoProf !== false, profTreino: window.__profTreino !== false, profNutri: window.__profNutri !== false, quemTreino: window.__quemTreino || "prof", quemNutri: window.__quemNutri || "prof", profAcad: window.__profAcad !== false } }));
  const quem = { nutri: "nina@x.com", dono: "carlos.jr.81@hotmail.com", prof: "paula@x.com", aluno: "ana@x.com", novo: "bia@x.com", joao: "joao@x.com", acad: "rev@x.com" }[window.__quem || "dono"];
  const c = contas[quem];
  localStorage.setItem("treinolivre:conta", JSON.stringify({ uid: c.uid, email: c.email, idToken: "tok:" + c.uid, refresh: "ref:" + c.uid, expira: agora + 3e6, status: "liberado", verificado: true, conferidoEm: agora, nome: docs[c.uid].nome }));
  localStorage.setItem("treinolivre:modoProf", window.__modoProf === false ? "0" : "1");
  localStorage.setItem("treinolivre:profQuem", (window.__quemTreino === "jarvis" ? "T" : "") + (window.__quemNutri === "jarvis" ? "N" : ""));
  localStorage.setItem("treinolivre:profPartes", (window.__profTreino === false ? "" : "t") + (window.__profNutri === false ? "" : "n") + (window.__profAcad === false ? "" : "a"));
  localStorage.setItem("treinolivre:prontidao", JSON.stringify({ v: "2026-11-02", em: agora, r: [false, false, false, false, false, false, false], d: "nao" }));
})();
