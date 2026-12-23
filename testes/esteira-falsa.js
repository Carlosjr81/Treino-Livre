// Uma esteira FTMS de mentira dentro do navegador, para ver no app o que só
// acontece na academia: conectar, confirmar, o tempo correndo pelo painel, a
// tela trocando de aba e voltando, e a conexão caindo.
//
// Use com --antes testes/esteira-falsa.js. Depois:
//   window.__esteira.notificar({ seg, m, vel })   um pacote do painel
//   window.__esteira.cair()                        o Bluetooth caiu
//   await window.__treinoNaEsteira()               começa o treino e conecta
(function () {
  const ouvintes = {};
  const dvDe = (arr) => new DataView(new Uint8Array(arr).buffer);
  const u16 = (n) => [n & 0xff, (n >> 8) & 0xff];
  const u24 = (n) => [n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff];
  const caract = (uuid, valor) => ({
    uuid: uuid, _valor: valor,
    readValue() { return Promise.resolve(this._valor); },
    startNotifications() { return Promise.resolve(this); },
    stopNotifications() { return Promise.resolve(this); },
    addEventListener(nome, fn) { (ouvintes[uuid] = ouvintes[uuid] || []).push(fn); },
    removeEventListener() {},
    writeValueWithResponse(bytes) { setTimeout(() => (ouvintes[0x2ad9] || []).forEach((fn) => fn({ target: { value: dvDe([0x80, bytes[0], 0x01]) } })), 1); return Promise.resolve(); },
  });
  const dados = caract(0x2acd, null);
  const servico = {
    getCharacteristic(uuid) {
      if (uuid === 0x2acd) return Promise.resolve(dados);
      if (uuid === 0x2ad4) return Promise.resolve(caract(0x2ad4, dvDe([50, 0, 208, 7, 10, 0])));
      if (uuid === 0x2ad9) return Promise.resolve(caract(0x2ad9, null));
      return Promise.reject(new Error("nao tem"));
    },
  };
  const quedas = [];
  const dev = {
    name: "Esteira de teste", id: "dev-teste",
    gatt: { connected: true, connect() { this.connected = true; return Promise.resolve({ getPrimaryService: () => Promise.resolve(servico) }); }, disconnect() { this.connected = false; } },
    addEventListener(nome, fn) { if (nome === "gattserverdisconnected") quedas.push(fn); },
    removeEventListener() {},
    forget() { return Promise.resolve(); },
  };
  navigator.bluetooth = { requestDevice: () => Promise.resolve(dev), getAvailability: () => Promise.resolve(true) };
  // flags: distância (bit 2) + tempo decorrido (bit 10) = 0x0404
  window.__esteira = {
    notificar(p) {
      // com p.incl, também a inclinação (bit 3: inclinação e ângulo da rampa, em décimos)
      const s16 = (n) => u16(n < 0 ? n + 65536 : n);
      const bytes = p.incl === undefined
        ? [].concat(u16(0x0404), u16(Math.round((p.vel || 5) * 100)), u24(Math.round(p.m || 0)), u16(Math.round(p.seg || 0)))
        : [].concat(u16(0x040C), u16(Math.round((p.vel || 5) * 100)), u24(Math.round(p.m || 0)), s16(Math.round(p.incl * 10)), s16(0), u16(Math.round(p.seg || 0)));
      (ouvintes[0x2acd] || []).forEach((fn) => fn({ target: { value: dvDe(bytes) } }));
    },
    // o painel andando: um pacote por segundo de esteira, sem esperar de verdade
    correr(de, ate, vel) {
      const v = vel || 5;
      for (let s = de; s <= ate; s++) this.notificar({ seg: s, m: Math.round((v / 3.6) * s), vel: v });
    },
    cair() { dev.gatt.connected = false; quedas.forEach((fn) => fn({ target: dev })); },
  };
  // o caminho até a tela do treino com a esteira lendo o painel
  window.__treinoNaEsteira = async function () {
    const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
    const achar = (txt) => Array.from(document.querySelectorAll("button")).find((b) => (b.innerText || "").indexOf(txt) >= 0);
    const tocar = async (txt, ms) => { const b = achar(txt); if (!b) throw new Error("não achei o botão: " + txt); b.click(); await esperar(ms || 300); return true; };
    await tocar("Começar este treino", 600);
    await tocar("Conectar a esteira", 800);
    window.__esteira.notificar({ seg: 1, m: 1, vel: 5 });
    await esperar(300);
    await tocar("É esta a minha esteira", 500);
    return true;
  };
})();
