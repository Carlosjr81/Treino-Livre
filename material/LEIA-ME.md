# A oficina dos manuais

Esta pasta é onde o material de treinamento é **feito**. O que sai dela, pronto
para usar, fica em **`manuais-dos-usuarios/`**, na raiz do repositório — é essa
a pasta que o dono abre no Google Drive.

São cinco públicos, cada um com manual em PDF, apresentação em PowerPoint e
vídeo narrado: quem treina, treinador, nutricionista, academia e o dono.

**O do dono não vai para a prateleira**, por decisão dele (04/12/2026): este
repositório é público, e aquele material ensina o painel de controle, a
cobrança e as chaves do sistema. Ele é gerado como os outros, sai em
`saida/dono/` (fora do repositório, pelo `.gitignore`) e de lá o dono copia
para o Google Drive dele. **Não o acrescente a `manuais-dos-usuarios/`.**

## O conteúdo mora num lugar só

`perfis/<público>.js` tem tudo de um público: os capítulos do manual (texto,
passos numerados e a nota de rodapé de cada um) e os slides (título, subtítulo,
tópicos e **o texto que a narração fala**).

Mudou o app, muda ali. Os três formatos saem iguais de novo — e a narração do
vídeo é exatamente o que vai nas anotações do apresentador do PowerPoint, então
quem apresenta ao vivo nunca diverge do vídeo.

```bash
node material/gerar-pdf.js                                      # os manuais
node material/gerar-dados.js && python3 material/gerar-pptx.py  # as apresentações
node material/gerar-video.js [público]                          # os vídeos
node material/organizar.js                                      # copia para a prateleira
```

`gerar-dados.js` existe porque o gerador do PowerPoint é em Python e o conteúdo
é em JavaScript: o `perfis.json` é a ponte, e o conteúdo continua num lugar só.

## As decisões que valem registrar

**O PDF é HTML impresso pelo Chromium**, não uma biblioteca de PDF. O app
inteiro é HTML e CSS; aqui vale o mesmo, e quebra de página, sumário, acento e
emoji saem certos sem dependência nenhuma. O Chromium já está na máquina por
causa dos testes de tela.

**O vídeo é imagem parada com narração**, não uma gravação da apresentação. Cada
slide dura exatamente a fala dele, o arquivo sai pequeno (uns 7 MB para cinco
minutos) e o resultado é previsível. Os quadros são o mesmo desenho dos slides,
gravados em 1920×1080 pelo Chromium.

**A voz não é o Piper do app.** A narração do resumo animado usa o Piper, mas o
único modelo de voz em português que a sessão na nuvem alcança não tem a
nasalização: "não" sai "nao". Para um vídeo que ensina gente a usar o sistema,
isso soa quebrado em quase toda frase. A voz daqui está em `narrar.js`, e trocar
de voz é mexer só nesse arquivo.

**Nada disto é etapa de build.** Não compila o app, não gera arquivo que o
`index.html` carregue, não entra no `sw.js`. Apagando a pasta, o app publica
igual — como a pasta `testes/`.

## O que o texto nunca diz

A regra vem do `CLAUDE.md`, seções *A defesa legal* e *Treino Livre*:

- nunca "personal", "prescrição", "avaliação física" nem "liberado para treinar";
- nunca promessa de resultado;
- nunca "grátis", "gratuito" ou "de graça" sobre o app;
- nunca "sem cadastro";
- "profissional de Educação Física" ou "treinador", e a tela de medidas chama-se
  "Medidas do aluno".

Texto novo aqui passa pelas mesmas regras.

## Vídeos de passo a passo nas telas reais

    node material/estudio.js material/roteiros/treinador.js /tmp/capturas
    node material/gravar-passos.js material/roteiros/treinador.js /tmp/capturas "saida.mp4"

Os roteiros (`roteiros/treinador.js`, `aluno.js`, `dono.js`) dizem o que tocar e
o que a narração fala em cada passo. O vídeo do dono não vai para o repositório.
