// Um Firebase de mentira para testar o login no navegador, sem o projeto de
// verdade. Uso: node testes/navegador.js --antes testes/firebase-falso.js ...
// Imita as quatro chamadas REST que o app faz (entrar, criar, renovar a chave,
// ler e gravar o documento) e as regras de firebase/firestore.rules: lista só
// para o dono confirmado, status só o dono muda, cadastro sempre "pendente".
// O estado mora em localStorage["fb-falso"]; o ponto de partida pode vir em
// window.__fbInicial (por um --antes anterior). O link de confirmação de
// e-mail é "clicado" na hora em que é mandado.
(function () {
  localStorage.setItem("treinolivre:firebase-teste", JSON.stringify({ apiKey: "falsa", projectId: "falso" }));
  const DONO = "carlos.jr.81@hotmail.com";
  const ler = () => JSON.parse(localStorage.getItem("fb-falso") || "null") || window.__fbInicial || { contas: {}, docs: {} };
  const gravar = (e) => localStorage.setItem("fb-falso", JSON.stringify(e));
  window.__fb = ler;
  const resp = (status, corpo) => new Response(JSON.stringify(corpo), { status: status, headers: { "Content-Type": "application/json" } });
  const erro = (status, msg) => resp(status, { error: { message: msg, status: msg } });
  const quem = (e, init) => {
    const h = (init && init.headers) || {};
    const t = String(h.Authorization || h.authorization || "").replace("Bearer ", "");
    const uid = t.indexOf("tok:") === 0 ? t.slice(4) : null;
    const conta = uid && Object.values(e.contas).find((c) => c.uid === uid);
    return conta ? { uid: uid, email: conta.email, verificado: !!conta.verificado } : null;
  };
  const sessao = (c) => ({ idToken: "tok:" + c.uid, refreshToken: "ref:" + c.uid, localId: c.uid, email: c.email, expiresIn: "3600" });
  const daDoc = (o) => {
    const fields = {};
    Object.keys(o).forEach((k) => { const v = o[k]; fields[k] = typeof v === "number" ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : typeof v === "boolean" ? { booleanValue: v } : v === null ? { nullValue: null } : { stringValue: String(v) }; });
    return fields;
  };
  const deCampos = (f) => { const o = {}; Object.keys(f || {}).forEach((k) => { const x = f[k]; o[k] = "integerValue" in x ? +x.integerValue : "doubleValue" in x ? +x.doubleValue : "booleanValue" in x ? !!x.booleanValue : "stringValue" in x ? x.stringValue : null; }); return o; };
  const original = window.fetch;
  window.fetch = async function (url, init) {
    const u = String(url);
    if (!/googleapis\.com/.test(u)) return original.apply(this, arguments);
    const e = ler();
    const corpo = init && init.body && /json/.test(JSON.stringify(init.headers || {})) ? JSON.parse(init.body) : null;
    if (/accounts:signUp/.test(u)) {
      if (e.contas[corpo.email]) return erro(400, "EMAIL_EXISTS");
      if (String(corpo.password).length < 6) return erro(400, "WEAK_PASSWORD : Password should be at least 6 characters");
      const c = { uid: "u" + Object.keys(e.contas).length + Math.random().toString(36).slice(2, 6), email: corpo.email, senha: corpo.password, verificado: false };
      e.contas[corpo.email] = c; gravar(e);
      return resp(200, sessao(c));
    }
    if (/accounts:signInWithPassword/.test(u)) {
      const c = e.contas[corpo.email];
      if (!c || c.senha !== corpo.password) return erro(400, "INVALID_LOGIN_CREDENTIALS");
      return resp(200, sessao(c));
    }
    if (/accounts:sendOobCode/.test(u)) {
      if (corpo.requestType === "PASSWORD_RESET") { e.links = (e.links || []).concat([corpo.email]); gravar(e); }
      if (corpo.requestType === "VERIFY_EMAIL") {
        const uid = String(corpo.idToken).slice(4);
        const c = Object.values(e.contas).find((x) => x.uid === uid);
        if (c) { c.verificado = true; gravar(e); }
      }
      return resp(200, {});
    }
    if (/accounts:delete/.test(u)) {
      const uid = String(corpo.idToken).slice(4);
      Object.keys(e.contas).forEach((k) => { if (e.contas[k].uid === uid) delete e.contas[k]; });
      gravar(e);
      return resp(200, {});
    }
    if (/accounts:lookup/.test(u)) {
      const uid = String(corpo.idToken).slice(4);
      const c = Object.values(e.contas).find((x) => x.uid === uid);
      return c ? resp(200, { users: [{ localId: uid, email: c.email, emailVerified: !!c.verificado }] }) : erro(400, "INVALID_ID_TOKEN");
    }
    if (/securetoken/.test(u)) {
      const uid = decodeURIComponent(String(init.body).split("refresh_token=")[1] || "").slice(4);
      const c = Object.values(e.contas).find((x) => x.uid === uid);
      return c ? resp(200, { id_token: "tok:" + uid, refresh_token: "ref:" + uid, user_id: uid, expires_in: "3600" }) : erro(400, "INVALID_REFRESH_TOKEN");
    }
    if (/firestore/.test(u)) {
      const eu = quem(e, init);
      if (!eu) return erro(403, "PERMISSION_DENIED");
      const dono = eu.email === DONO && eu.verificado;
      e.aceites = e.aceites || {};
      e.pagamentos = e.pagamentos || {};
      e.comprovantes = e.comprovantes || {};
      // e.regrasAntigas = true imita o servidor com as regras de antes da versão 6
      const colecoes = { aceites: e.aceites, pagamentos: e.pagamentos, usuarios: e.docs };
      if (!e.regrasAntigas) colecoes.comprovantes = e.comprovantes;
      // As gravações em lote (tudo ou nada), com as regras de cada coleção:
      // aceites e pagamentos a pessoa só cria (com a hora do servidor); a conta
      // dela só nos campos de sempre; o dono, tudo.
      if (/documents:commit/.test(u)) {
        const feitos = [];
        for (const w of corpo.writes) {
          const cam = w.update.name.split("/documents/")[1];
          const col = cam.split("/")[0], id = cam.split("/")[1];
          const loja = colecoes[col];
          if (!loja) return erro(403, "PERMISSION_DENIED");
          const novo = deCampos(w.update.fields);
          const existe = !!loja[id];
          const servidor = (w.updateTransforms || []).some((t) => t.fieldPath === "servidorEm" && t.setToServerValue === "REQUEST_TIME");
          if (w.currentDocument && w.currentDocument.exists === false && existe) return erro(409, "ALREADY_EXISTS");
          if (w.currentDocument && w.currentDocument.exists === true && !existe) return erro(404, "NOT_FOUND");
          if (!dono) {
            const pode = col === "aceites" ? ["conta", "email", "nome", "termos", "em", "de", "caixas", "hash", "aparelho", "versaoApp", "navegador"]
              : col === "pagamentos" ? ["conta", "email", "nome", "plano", "planoNome", "valor", "dias", "metodo", "txid", "nota", "condicoes", "status", "em", "aparelho", "versaoApp"]
              : col === "comprovantes" ? ["conta", "email", "pagamento", "tipo", "nome", "dados", "em"]
              : ["ultimoAcesso", "acessos", "aparelho", "versao", "avisoVisto", "termos", "termosEm"];
            if (Object.keys(novo).some((k) => pode.indexOf(k) < 0)) return erro(403, "PERMISSION_DENIED");
            if (col === "usuarios") { if (id !== eu.uid || !existe) return erro(403, "PERMISSION_DENIED"); }
            else if (existe || !servidor || novo.conta !== eu.uid || novo.email !== eu.email || id.indexOf(eu.uid + "_") !== 0 ||
              (col === "pagamentos" && novo.status !== "informado")) return erro(403, "PERMISSION_DENIED");
          }
          feitos.push([loja, id, Object.assign(w.updateMask || existe ? Object.assign({}, loja[id] || {}) : {}, novo, servidor ? { servidorEm: Date.now() } : {})]);
        }
        feitos.forEach((f) => { f[0][f[1]] = f[2]; });
        gravar(e);
        return resp(200, { writeResults: feitos.map(() => ({})) });
      }
      // ---- Versão 8: o profissional e os alunos (as regras de firebase/firestore.rules) ----
      const NOVAS = ["profissionais", "convites", "vinculos", "entregas", "progresso", "recados", "reservas", "checkins", "testes", "anuncios", "pedidos", "mural", "comentarios", "denuncias", "avaliacoes"];
      e.col = e.col || {};
      NOVAS.forEach((c) => { e.col[c] = e.col[c] || {}; });
      const profOk = (uid) => !!(e.col.profissionais[uid] && e.col.profissionais[uid].status === "aprovado");
      const ativo = () => !!(eu && e.docs && e.docs[eu.uid] && e.docs[eu.uid].status !== "bloqueado");
      const lePode = (col, d) => (col === "denuncias" ? dono : (col === "mural" || col === "comentarios" || col === "avaliacoes") ? (dono || ativo()) : false) || dono || col === "testes" || col === "profissionais" || col === "convites" || col === "anuncios" || d.prof === eu.uid || d.aluno === eu.uid || d.acad === eu.uid;
      const gravaPode = (col, id, novo, antigo) => {
        if (col === "testes") return dono || (!antigo && novo.conta === eu.uid);
        if (dono) return true;
        const fim = Object.assign({}, antigo || {}, novo), k = Object.keys(novo), so = (l) => k.every((x) => l.indexOf(x) >= 0);
        if (col === "profissionais") return id === eu.uid && (antigo ? so(["nome", "cref", "uf", "whats", "marca", "marcaLogo", "marcaEm", "marcaCores", "resp", "grade", "mural", "muralEm", "endereco", "horario", "contrato", "contratoEm"]) : fim.status === "pendente" && fim.email === eu.email);
        if (col === "convites") return !antigo && novo.prof === eu.uid && profOk(eu.uid) && /^[A-Z0-9]{6}$/.test(id);
        if (col === "vinculos") {
          if (!antigo) { const cv = e.col.convites[novo.codigo]; return novo.aluno === eu.uid && !!cv && cv.prof === novo.prof && id === novo.prof + "_" + eu.uid && novo.status === "ativo" && profOk(novo.prof); }
          if (antigo.aluno === eu.uid) return so(["status", "consente", "consenteEm", "alunoNome", "contratoV", "contratoEm", "contratoNome"]) && ["ativo", "saiu"].indexOf(antigo.status) >= 0 && ["ativo", "saiu"].indexOf(fim.status) >= 0;
          if (antigo.prof === eu.uid) return so(["nota", "ate", "status", "monta", "fin", "medidasProf"]) && antigo.status !== "saiu" && ["ativo", "pausado", "encerrado"].indexOf(fim.status) >= 0;
          return false;
        }
        if (col === "entregas") {
          if (!antigo) { const v = e.col.vinculos[eu.uid + "_" + novo.aluno]; return novo.prof === eu.uid && profOk(eu.uid) && !!v && v.status === "ativo" && id.indexOf(eu.uid + "_" + novo.aluno + "_") === 0; }
          if (antigo.prof === eu.uid) return so(["validade", "recado", "arquivada"]);
          if (antigo.aluno === eu.uid) return so(["recebidaEm"]);
          return false;
        }
        if (col === "recados") { if (antigo) return false; const v = e.col.vinculos[novo.v]; return novo.de === eu.uid && (eu.uid === novo.prof || eu.uid === novo.aluno) && novo.v === novo.prof + "_" + novo.aluno && id.indexOf(novo.v + "_") === 0 && !!v && v.status === "ativo" && typeof novo.txt === "string" && novo.txt.length <= 1000; }
        if (col === "reservas" || col === "checkins") { if (antigo) return false; const v = e.col.vinculos[novo.acad + "_" + eu.uid]; return novo.aluno === eu.uid && !!v && v.status === "ativo"; }
        // ---- Versão 17: a vitrine ----
        if (col === "anuncios") return id === eu.uid && profOk(eu.uid) && so(["nome", "tipo", "titulo", "descricao", "cidade", "uf", "modo", "registro", "servicos", "logo", "foto", "ativo", "em", "condicoes"]);
        if (col === "pedidos") {
          if (!antigo) { const a = e.col.anuncios[novo.prof]; return novo.aluno === eu.uid && novo.prof !== eu.uid && novo.status === "pedido" && !!a && a.ativo === true && a.suspenso !== true && profOk(novo.prof) && id.indexOf(eu.uid + "_" + novo.prof + "_") === 0; }
          if (antigo.prof === eu.uid) return so(["status", "codigo", "resposta", "respEm", "valorPago", "pagoEm", "comissaoInformada", "comissaoInfEm"]) && ["pedido", "aceito", "pago"].indexOf(antigo.status) >= 0 && ["pedido", "aceito", "recusado", "pago"].indexOf(fim.status) >= 0;
          if (antigo.aluno === eu.uid) return so(["status", "alunoPagou", "alunoValor", "alunoPagouEm"]) && (fim.status === antigo.status || (antigo.status === "pedido" && fim.status === "cancelado"));
          return false;
        }
        // ---- Versão 19: o mural ----
        if (col === "mural") {
          if (!ativo()) return false;
          if (!antigo) return novo.autor === eu.uid && new RegExp("^" + eu.uid + "_[0-9]+$").test(id) && so(["autor", "nome", "prof", "texto", "foto", "resumo", "em", "nc"]) && novo.nc === 0 && (!novo.prof || profOk(eu.uid)) && String(novo.texto || "").length <= 500;
          if (k.length === 1 && k[0] === "r_" + eu.uid) return ["", "fogo", "forca", "palmas", "amor"].indexOf(novo[k[0]]) >= 0;
          if (k.length === 1 && k[0] === "nc") return novo.nc === (antigo.nc || 0) + 1 || (novo.nc === (antigo.nc || 0) - 1 && antigo.nc > 0);
          return false;
        }
        if (col === "comentarios") return !antigo && ativo() && novo.autor === eu.uid && !!e.col.mural[novo.post] && id.indexOf(novo.post + "__" + eu.uid + "_") === 0 && String(novo.texto || "").length <= 300;
        if (col === "denuncias") return !antigo && ativo() && novo.quem === eu.uid && id === novo.post + "__" + eu.uid;
        // ---- Versão 20: as avaliações da vitrine ----
        if (col === "avaliacoes") return ativo() && fim.aluno === eu.uid && fim.prof !== eu.uid && id === fim.prof + "_" + eu.uid && !!e.col.vinculos[fim.prof + "_" + eu.uid]
          && (!antigo || antigo.aluno === eu.uid) && so(["prof", "aluno", "nome", "nota", "texto", "em"]) && Number.isInteger(fim.nota) && fim.nota >= 1 && fim.nota <= 5 && String(fim.texto || "").length <= 300;
        if (col === "progresso") { const v = e.col.vinculos[id]; return !!v && v.aluno === eu.uid && v.consente === true && fim.aluno === eu.uid && id === fim.prof + "_" + eu.uid; }
        return false;
      };
      if (/documents:runQuery/.test(u) && NOVAS.indexOf(corpo.structuredQuery.from[0].collectionId) >= 0) {
        const col = corpo.structuredQuery.from[0].collectionId;
        if (col === "mural" && corpo.structuredQuery.orderBy) {
          if (!dono && !ativo()) return erro(403, "PERMISSION_DENIED");
          const lim = corpo.structuredQuery.limit || 40;
          return resp(200, Object.keys(e.col.mural).sort((a, b) => (e.col.mural[b].em || 0) - (e.col.mural[a].em || 0)).slice(0, lim)
            .map((id) => ({ document: { name: "x/documents/mural/" + id, fields: daDoc(e.col.mural[id]) } })));
        }
        const f = corpo.structuredQuery.where.fieldFilter, valor = f.value.stringValue;
        if (col === "mural" && f.field.fieldPath === "autor") {
          if (!dono && !ativo()) return erro(403, "PERMISSION_DENIED");
          return resp(200, Object.keys(e.col.mural).filter((id) => e.col.mural[id].autor === valor).map((id) => ({ document: { name: "x/documents/mural/" + id, fields: daDoc(e.col.mural[id]) } })));
        }
        if (col === "comentarios" && f.field.fieldPath === "post") {
          if (!dono && !ativo()) return erro(403, "PERMISSION_DENIED");
          return resp(200, Object.keys(e.col.comentarios).filter((id) => e.col.comentarios[id].post === valor).map((id) => ({ document: { name: "x/documents/comentarios/" + id, fields: daDoc(e.col.comentarios[id]) } })));
        }
        if (!dono && !((f.field.fieldPath === "prof" || f.field.fieldPath === "aluno" || f.field.fieldPath === "acad") && valor === eu.uid)) return erro(403, "PERMISSION_DENIED");
        return resp(200, Object.keys(e.col[col]).filter((id) => e.col[col][id][f.field.fieldPath] === valor)
          .map((id) => ({ document: { name: "x/documents/" + col + "/" + id, fields: daDoc(e.col[col][id]) } })));
      }
      {
        const camN = (u.split("/documents/")[1] || "").split("?")[0];
        const colN = camN.split("/")[0], idN = camN.split("/")[1];
        if (NOVAS.indexOf(colN) >= 0) {
          const met = (init && init.method) || "GET", loja = e.col[colN];
          if (!idN) {
            if (!dono && colN !== "anuncios" && !(colN === "avaliacoes" && ativo())) return erro(403, "PERMISSION_DENIED");
            return resp(200, { documents: Object.keys(loja).map((id) => ({ name: "x/documents/" + colN + "/" + id, fields: daDoc(loja[id]) })) });
          }
          const ant = loja[idN];
          if (met === "GET") { if (!ant) return erro(404, "NOT_FOUND"); if (!lePode(colN, ant)) return erro(403, "PERMISSION_DENIED"); return resp(200, { name: "x/documents/" + camN, fields: daDoc(ant) }); }
          if (met === "DELETE") {
            const pode = dono || (ant && ((colN === "profissionais" && idN === eu.uid) || (colN === "convites" && ant.prof === eu.uid) || (colN === "entregas" && ant.prof === eu.uid) || (colN === "progresso" && ant.aluno === eu.uid) || (colN === "recados" && ant.de === eu.uid) || (colN === "reservas" && (ant.aluno === eu.uid || ant.acad === eu.uid)) || (colN === "anuncios" && idN === eu.uid) || (colN === "mural" && ant.autor === eu.uid) || (colN === "avaliacoes" && ant.aluno === eu.uid) || (colN === "comentarios" && (ant.autor === eu.uid || (e.col.mural[ant.post] && e.col.mural[ant.post].autor === eu.uid)))));
            if (!pode) return erro(403, "PERMISSION_DENIED");
            delete loja[idN]; gravar(e); return resp(200, {});
          }
          const novo = deCampos(JSON.parse(init.body).fields);
          if (/exists=false/.test(u) && ant) return erro(409, "ALREADY_EXISTS");
          if (/exists=true/.test(u) && !ant) return erro(404, "NOT_FOUND");
          if (!gravaPode(colN, idN, novo, ant)) return erro(403, "PERMISSION_DENIED");
          loja[idN] = Object.assign({}, ant || {}, novo); gravar(e);
          return resp(200, { name: "x/documents/" + camN, fields: daDoc(loja[idN]) });
        }
      }
      // a consulta dos próprios pagamentos (as regras só deixam pedir os seus)
      if (/documents:runQuery/.test(u)) {
        const f = corpo.structuredQuery.where.fieldFilter;
        const valor = f.value.stringValue;
        if (!dono && (f.field.fieldPath !== "conta" || valor !== eu.uid)) return erro(403, "PERMISSION_DENIED");
        return resp(200, Object.keys(e.pagamentos).filter((id) => e.pagamentos[id][f.field.fieldPath] === valor)
          .map((id) => ({ document: { name: "x/documents/pagamentos/" + id, fields: daDoc(e.pagamentos[id]) } })));
      }
      const cam = u.split("/documents/")[1].split("?")[0];
      if (cam.indexOf("comprovantes/") === 0) {
        if (e.regrasAntigas) return erro(403, "PERMISSION_DENIED");
        const d = e.comprovantes[cam.split("/")[1]];
        if (!d) return erro(404, "NOT_FOUND");
        if (!dono && d.conta !== eu.uid) return erro(403, "PERMISSION_DENIED");
        return resp(200, { name: "x/documents/" + cam, fields: daDoc(d) });
      }
      if (cam === "aceites" || cam.indexOf("aceites/") === 0 || cam === "pagamentos" || cam.indexOf("pagamentos/") === 0) {
        const col = cam.split("/")[0];
        if (!dono) return erro(403, "PERMISSION_DENIED");
        return resp(200, { documents: Object.keys(colecoes[col]).map((id) => ({ name: "x/documents/" + col + "/" + id, fields: daDoc(colecoes[col][id]) })) });
      }
      const caminho = u.split("/documents/")[1].split("?")[0];
      const metodo = (init && init.method) || "GET";
      if (caminho === "usuarios") {
        if (!dono) return erro(403, "PERMISSION_DENIED");
        return resp(200, { documents: Object.keys(e.docs).map((uid) => ({ name: "x/documents/usuarios/" + uid, fields: daDoc(e.docs[uid]) })) });
      }
      if (caminho === "config/acesso") {
        if (metodo === "GET") return e.config ? resp(200, { name: "x/documents/config/acesso", fields: daDoc(e.config) }) : erro(404, "NOT_FOUND");
        if (!dono) return erro(403, "PERMISSION_DENIED");
        e.config = Object.assign({}, e.config || {}, deCampos(JSON.parse(init.body).fields)); gravar(e);
        return resp(200, { name: "x/documents/config/acesso", fields: daDoc(e.config) });
      }
      const uid = caminho.split("/")[1];
      if (!dono && eu.uid !== uid) return erro(403, "PERMISSION_DENIED");
      if (metodo === "DELETE") { delete e.docs[uid]; gravar(e); return resp(200, {}); }
      if (metodo === "GET") return e.docs[uid] ? resp(200, { name: "x/documents/usuarios/" + uid, fields: daDoc(e.docs[uid]) }) : erro(404, "NOT_FOUND");
      const novo = deCampos(JSON.parse(init.body).fields);
      const existe = !!e.docs[uid];
      if (/exists=false/.test(u) && existe) return erro(409, "ALREADY_EXISTS");
      if (/exists=true/.test(u) && !existe) return erro(404, "NOT_FOUND");
      if (!dono) {
        const auto = !!(e.config && e.config.auto);
        if (!existe && (!(novo.status === "pendente" || (novo.status === "liberado" && auto)) || novo.email !== eu.email)) return erro(403, "PERMISSION_DENIED");
        if (existe && Object.keys(novo).some((k) => ["ultimoAcesso", "acessos", "aparelho", "versao", "avisoVisto", "termos", "termosEm", "aparelhoId", "impressao"].indexOf(k) < 0)) return erro(403, "PERMISSION_DENIED");
      }
      e.docs[uid] = Object.assign({}, e.docs[uid] || {}, novo); gravar(e);
      return resp(200, { name: "x/documents/usuarios/" + uid, fields: daDoc(e.docs[uid]) });
    }
    return erro(404, "NOT_FOUND");
  };
})();
