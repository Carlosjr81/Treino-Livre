# Manuais dos usuários — Treino Livre

Gerado em 04/12/2026. Cada pasta tem o material completo de um tipo de usuário:

- **Manual** (PDF) — para ler e imprimir, com o passo a passo de cada tela.
- **Apresentação** (PowerPoint) — para apresentar o sistema. A narração do
  vídeo está nas anotações de cada slide: quem apresenta ao vivo fala a mesma
  coisa que o vídeo.
- **Vídeo** (MP4, 1920×1080, narrado em português) — para mandar por WhatsApp,
  pôr no YouTube ou passar numa reunião.

## 1 - Quem treina (alunos e usuarios)

Para quem vai usar o app na academia, em casa ou na rua.

- Apresentacao - Quem treina - Treino Livre.pptx (77 KB)
- Manual - Quem treina - Treino Livre.pdf (146 KB)
- Video - Quem treina - Treino Livre.mp4 (12.9 MB)

## 2 - Treinadores (Educacao Fisica)

Para quem tem CREF e quer acompanhar os alunos pelo app.

- Apresentacao - Treinador - Treino Livre.pptx (74 KB)
- Manual - Treinador - Treino Livre.pdf (135 KB)
- Video - Treinador - Treino Livre.mp4 (10.8 MB)

## 3 - Nutricionistas

Para quem tem CRN e quer acompanhar a alimentação dos pacientes pelo app.

- Apresentacao - Nutricionista - Treino Livre.pptx (68 KB)
- Manual - Nutricionista - Treino Livre.pdf (102 KB)
- Video - Nutricionista - Treino Livre.mp4 (7.7 MB)

## 4 - Academias

Para donos e responsáveis técnicos de academia.

- Apresentacao - Academia - Treino Livre.pptx (65 KB)
- Manual - Academia - Treino Livre.pdf (95 KB)
- Video - Academia - Treino Livre.mp4 (7.1 MB)

---

## Como refazer tudo

O conteúdo de cada perfil mora em `material/perfis/*.js` — um arquivo por
público, com os capítulos do manual e os slides, cada slide com o texto da
narração. Mudou o app, muda ali, e os três formatos saem iguais de novo:

```bash
node material/gerar-pdf.js          # os manuais
node material/gerar-dados.js && python3 material/gerar-pptx.py   # as apresentações
node material/gerar-video.js        # os vídeos (demora: a voz é baixada frase a frase)
node material/organizar.js          # copia tudo para esta pasta
```

A voz da narração está em `material/narrar.js`. Trocar de voz é mexer só
nesse arquivo.

**O material do dono do sistema não fica aqui**, por decisão dele: este
repositório é público, e aquele material ensina o painel de controle, a
cobrança e as chaves do sistema. Ele é gerado do mesmo jeito (o roteiro está
em `material/perfis/dono.js`), sai em `material/saida/dono/` — que fica
fora do repositório — e de lá vai para o Google Drive dele.

**O que o texto destes materiais nunca diz** (a regra vem do `CLAUDE.md`):
"personal", "prescrição", "avaliação física", "liberado para treinar",
promessa de resultado, nem que o app é grátis. A tela de medidas chama-se
"Medidas do aluno".

---

Sistema Treino Livre · desenvolvido por Carlos Jr. (@carlos.jr.81)
