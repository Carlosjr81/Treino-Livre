// Copia o que foi gerado para `manuais-dos-usuarios/`, na raiz do repositório,
// com uma subpasta por tipo de usuário.
//
// Por que na raiz e não dentro de `material/`: essa pasta é o que o dono abre
// no Google Drive, que sincroniza o repositório inteiro. `material/` é a
// oficina (o conteúdo e os geradores); `manuais-dos-usuarios/` é a prateleira.
const fs = require("fs");
const path = require("path");
const PERFIS = require("./perfis");

const RAIZ = path.join(__dirname, "..");
const SAIDA = path.join(__dirname, "saida");
const DESTINO = path.join(RAIZ, "manuais-dos-usuarios");

// O nome da pasta de cada perfil: numerado para a ordem não depender do
// alfabeto, e escrito como o dono fala de cada público.
//
// **O manual do dono não entra aqui, por decisão dele** (04/12/2026): o
// repositório é público, e o material dele ensina o painel de controle, a
// cobrança e as chaves do sistema. Ele guarda os três arquivos no Google
// Drive. O roteiro continua em `perfis/dono.js` — `gerar-*.js` o geram em
// `material/saida/dono/` (que o .gitignore barra), e de lá o dono copia.
const PASTAS = {
  aluno: "1 - Quem treina (alunos e usuarios)",
  treinador: "2 - Treinadores (Educacao Fisica)",
  nutricionista: "3 - Nutricionistas",
  academia: "4 - Academias",
};

function copiar(de, para) {
  fs.copyFileSync(de, para);
  return Math.round(fs.statSync(para).size / 1024);
}

const linhas = [];
for (const p of PERFIS) {
  if (!PASTAS[p.id]) continue; // o dono: só no Drive dele
  const origem = path.join(SAIDA, p.id);
  const pasta = path.join(DESTINO, PASTAS[p.id]);
  fs.mkdirSync(pasta, { recursive: true });
  const achados = fs.existsSync(origem) ? fs.readdirSync(origem) : [];
  const itens = [];
  for (const arq of achados) {
    if (!/\.(pdf|pptx|mp4)$/i.test(arq)) continue;
    const kb = copiar(path.join(origem, arq), path.join(pasta, arq));
    itens.push(`${arq} (${kb > 1024 ? (kb / 1024).toFixed(1) + " MB" : kb + " KB"})`);
  }
  linhas.push({ p, pasta: PASTAS[p.id], itens });
}

const hoje = new Date().toLocaleDateString("pt-BR");
const leiame = `# Manuais dos usuários — Treino Livre

Gerado em ${hoje}. Cada pasta tem o material completo de um tipo de usuário:

- **Manual** (PDF) — para ler e imprimir, com o passo a passo de cada tela.
- **Apresentação** (PowerPoint) — para apresentar o sistema. A narração do
  vídeo está nas anotações de cada slide: quem apresenta ao vivo fala a mesma
  coisa que o vídeo.
- **Vídeo** (MP4, 1920×1080, narrado em português) — para mandar por WhatsApp,
  pôr no YouTube ou passar numa reunião.

${linhas.map((l) => `## ${l.pasta}\n\n${l.p.publico}\n\n${l.itens.map((i) => `- ${i}`).join("\n")}`).join("\n\n")}

---

## Como refazer tudo

O conteúdo de cada perfil mora em \`material/perfis/*.js\` — um arquivo por
público, com os capítulos do manual e os slides, cada slide com o texto da
narração. Mudou o app, muda ali, e os três formatos saem iguais de novo:

\`\`\`bash
node material/gerar-pdf.js          # os manuais
node material/gerar-dados.js && python3 material/gerar-pptx.py   # as apresentações
node material/gerar-video.js        # os vídeos (demora: a voz é baixada frase a frase)
node material/organizar.js          # copia tudo para esta pasta
\`\`\`

A voz da narração está em \`material/narrar.js\`. Trocar de voz é mexer só
nesse arquivo.

**O material do dono do sistema não fica aqui**, por decisão dele: este
repositório é público, e aquele material ensina o painel de controle, a
cobrança e as chaves do sistema. Ele é gerado do mesmo jeito (o roteiro está
em \`material/perfis/dono.js\`), sai em \`material/saida/dono/\` — que fica
fora do repositório — e de lá vai para o Google Drive dele.

**O que o texto destes materiais nunca diz** (a regra vem do \`CLAUDE.md\`):
"personal", "prescrição", "avaliação física", "liberado para treinar",
promessa de resultado, nem que o app é grátis. A tela de medidas chama-se
"Medidas do aluno".

---

Sistema Treino Livre · desenvolvido por Carlos Jr. (@carlos.jr.81)
`;

fs.writeFileSync(path.join(DESTINO, "LEIA-ME.md"), leiame);
linhas.forEach((l) => console.log(l.pasta, "→", l.itens.length, "arquivos"));
