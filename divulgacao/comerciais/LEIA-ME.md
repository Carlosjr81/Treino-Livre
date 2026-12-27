# Comerciais do Treino Livre: o guia de lançamento (para o ChatGPT)

Cinco comerciais verticais (1080×1920) no estilo de comercial de marca: câmera
lenta curta, cor de cinema, faixas pretas, soco de zoom e falha de cor em cada
corte, e o título batendo na tela. Cenas do Carlos treinando e telas reais do
app. A narração é a voz neural, mixada pela REGRA DO SOM (a voz sempre acima da
música, conferida por medida).

Cada um tem duas versões:

- `NOME.mp4`: com a música eletrônica escolhida pelo Carlos (das pastas de
  música do Drive dele), no trecho mais forte, já mixada por baixo da voz.
  **É esta a versão para publicar.** O crédito vai na legenda (linha 🎵).
- `NOME-SEM-MUSICA.mp4`: só a narração e os efeitos. As músicas são de
  artistas, e a conta é comercial: **se o Instagram silenciar ou bloquear** a
  versão com música, publique esta com uma faixa **eletrônica** da biblioteca
  do Instagram, em no máximo 10-15% do volume, com a narração em 100%.

Regra do Carlos: **nos comerciais, só música eletrônica.**

**Nunca ponha outra música por cima da versão que já tem música.**

A linha "🎵 Música:" de cada legenda é o crédito da trilha: mantenha. Se usar a
versão SEM-MUSICA com uma faixa do Instagram, troque a linha pelo nome da faixa e do artista.

## Como criar o próximo comercial (obrigatório desde 2026-12-27)

Regra do Carlos: **todo comercial, Reel ou vídeo de captação parte do banco
`GANCHOS.md`** (30 formatos; os 90 exemplos são base criativa, não limite).
O objetivo é vender pelo interesse, pela identificação e pelo desejo, sem cara de
propaganda forçada. Para cada vídeo:

1. Confira a versão atual do app no GitHub (`divulgacao/treino-livre-para-chatgpt.md`,
   o topo de `NOVIDADES.md`, este arquivo) e as regras comerciais (o que nunca
   escrever, a oferta vigente, a REGRA DO SOM no Drive).
2. Escolha **um** público e uma dificuldade real dele.
3. Escolha **três formatos diferentes** do banco (um de problema, um de desejo, um de objeção).
4. Escreva três aberturas inéditas e escolha a que a imagem consegue provar. Guarde as outras duas para teste.
5. O gancho nos primeiros 3 s: imagem forte, narração e texto de 2 a 6 palavras.
6. Logo em seguida, a função **real** na tela real do app que responde ao gancho.
7. Função vira benefício prático ("você só abre e treina", não "algoritmo de periodização").
8. Gere vontade de experimentar.
9. Feche com a chamada do público, apontando o link da bio e a oferta vigente
   (aluno: "Testa no próximo treino. Link na bio"; treinador e nutricionista:
   "Conheça a vitrine do Treino Livre no link da bio"; academia: "Veja como funciona
   a grade de aulas no link da bio").
10. Registre a abertura em `ganchos-usados.md`, para não repetir.

Alterne os públicos: quem treina sozinho, musculação, corredor, treinador,
nutricionista e dono de academia. Mantenha os vídeos reais do Carlos, as telas
reais, a identidade cinematográfica, 9:16, legendas grandes e a REGRA DO SOM
(`material/mixar.js`). **Nunca invente** função, depoimento, estatística ou
resultado. Treino pronto, sugestão ou ajuste na tela leva, na tela ou na legenda:
"Consulte um médico antes de começar. Procure um profissional de Educação Física
para montar e acompanhar o seu treino."

**Antes de dar por pronto, responda** (se alguma for "não", refaça o roteiro):
- Eu pararia de rolar o Instagram para assistir?
- O público se identifica com o problema?
- A demonstração comprova a abertura?
- O benefício ficou evidente?
- Existe um motivo concreto para experimentar o Treino Livre?

**A voz:** a narração é a voz neural `pt-BR-AntonioNeural`. A voz clonada do
Carlos ainda não existe no projeto: quando ele fornecer (por exemplo, uma voz
própria na ElevenLabs, com a chave guardada no ambiente e nunca no repositório),
só `material/comercial.py` muda.

## Os cinco, e para quem é cada um

### 1. `duvido-7-dias` — o gancho mais forte (para todos)
Gancho: "Você não devia treinar sem isso." · Fecho: "Testa por sete dias. Depois,
duvido você treinar sem ele."

Legenda:
> Você não devia treinar sem isso. 👀
> Abre o app e o treino de hoje já está pronto: a carga certa, a série certa, a comida do dia junto.
> Treinar ficou mais fácil.
> 👉 Testa 7 dias. Depois, duvido você treinar sem o Treino Livre. Link na bio.
> 🎵 Música: Reload – Sebastian Ingrosso, Tommy Trash e John Martin
> #treino #academia #musculacao #treinolivre #foco

### 2. `o-processo` — manifesto para quem treina sozinho
Gancho: "Todo mundo quer o resultado. Quase ninguém quer o processo."

Legenda:
> Todo mundo quer o resultado. Quase ninguém quer o processo. 🔥
> O Treino Livre cuida do processo com você: o treino montado a partir de estudos, cada série anotada, a carga certa e a comida no mesmo lugar.
> Sem caderno. Sem planilha. Sem desculpa.
> 👉 7 dias de teste. Depois de testar, você não volta. Link na bio.
> 🎵 Música: The Nights – Avicii
> #treino #disciplina #academia #treinolivre #processo

### 3. `3-coisas` — lista viral (para todos)
Gancho: "Para de rolar. 3 coisas que seu treino precisa e você não tem."

Legenda:
> Salva esse vídeo 📌
> 1. A carga certa de hoje
> 2. Saber se a comida ajudou
> 3. Alguém com você (treinador ou nutricionista pelo app)
> Tudo num app só: o Treino Livre. 7 dias de teste, link na bio.
> 🎵 Música: The City – Madeon
> #dicasdetreino #academia #treinolivre #musculacao

### 4. `agenda-cheia` — treinadores e nutricionistas
Gancho: "Treinador, sua agenda tem horário vago?"

Legenda:
> Treinador e nutricionista: tem gente procurando você agora. 📈
> Na vitrine do Treino Livre o seu anúncio aparece para quem treina, o aluno pede pelo app e você aceita num toque. A carteira inteira num lugar só.
> E com o seu plano em dia, o seu aluno não paga nada pelo app.
> 👉 Planos a partir de R$ 29,99/mês. Link na bio.
> 🎵 Música: Undertaker – Wolfgang Gartner
> #personaltrainer #nutricionista #educacaofisica #treinolivre

(A hashtag #personaltrainer é para quem procura; no texto, sempre
"treinador".)

### 5. `academia-no-bolso` — donos de academia
Gancho: "Dono de academia: e se ela estivesse no celular do aluno?"

Legenda:
> Dono de academia: a sua academia no celular de cada aluno. 🏟️
> A grade de aulas com reserva num toque, check-in e a presença de 30 dias: você vê quem está sumindo antes de ele ir embora.
> Um jeito novo de captar e de manter alunos.
> 👉 Treino Livre para academias. Link na bio.
> 🎵 Música: Extreme Kick – DJ Fabrício Cesar
> #academia #gestaodeacademia #fitness #treinolivre

## Como lançar (as datas e os horários são seus)

- Um comercial por dia, não todos de uma vez. Sugestão de ordem: 1, 3, 2, 4, 5.
- Publique como Reel, compartilhando também no Feed. Capa: o primeiro quadro
  (o gancho).
- Fixe nos comentários: "Link na bio: 7 dias de teste 👆" (no 4 e no 5:
  "Link na bio 👆").
- Responda os comentários e directs pelos roteiros que já estão no
  "Guia de configuração do Instagram do Treino Livre".
- Depois de 48 h, o que tiver mais salvamentos e compartilhamentos pode ser
  republicado nos Stories com a figurinha de link.

## O que nunca escrever

"Grátis", "gratuito", "de graça" sobre o app; "sem cadastro"; "personal" no
texto (use "treinador"); "prescrição", "avaliação física"; promessa de
resultado (quilos, dias para mudar o corpo); depoimento inventado; número
inventado de usuários; urgência falsa ("últimas vagas"). Nunca telefone nem
WhatsApp: o contato é o direct do Instagram e o próprio app.

## Segurança

Nunca peça nem digite as senhas do Carlos (quando precisar entrar, ele assume o
navegador). Nada é publicado, agendado ou salvo sem o ok dele, item por item.

## Para refazer

Os roteiros estão em `material/comerciais/*.json` e o gerador é
`material/comercial.py` (no repositório). A mixagem com música passa sempre por
`node material/mixar.js remixar`.

## Os cinco novos, feitos pelo banco de ganchos (2026-12-27)

Mesmas regras dos de cima (versão com música para publicar; a SEM-MUSICA só se
o Instagram silenciar, com faixa eletrônica da biblioteca a 10-15%). Os arquivos
ficam nesta pasta e também no Google Drive do Carlos, pasta **Manuais Usuarios Treino Livre › Reels
para o Instagram**. Cada um traz o formato
do banco usado e as duas aberturas guardadas para teste (em `ganchos-usados.md`).

### g01-qual-treino · quem treina sozinho (musculação) · formato 01
Gancho: "Salvou dez treinos no celular e ainda não sabe qual fazer hoje?"
Capa: "QUAL TREINO FAZER HOJE?" com o Carlos de regata azul no terra.

> Salvou um monte de treino no celular e na hora H não sabe qual fazer? 😅
> No Treino Livre você responde 3 perguntas (objetivo, dias e nível) e o treino
> da semana sai montado a partir dos estudos, cada músculo 2x por semana. A cada
> 5 semanas, o app olha o seu histórico e reajusta as séries sozinho. Você só
> abre e treina.
> Testa no seu próximo treino: 7 dias de teste pelo link da bio. 💪
> Manda pra quem vive perguntando "o que eu treino hoje?"
>
> Sugestão automática e educativa. Consulte um médico antes de começar. Procure
> um profissional de Educação Física para montar e acompanhar o seu treino.
> 🎵 Música: Reload – Sebastian Ingrosso, Tommy Trash e John Martin
> #treino #musculacao #academia #treinolivre #hipertrofia #treinodehoje

### g02-e-a-comida · quem treina sozinho (comida) · formato 02
Gancho: "Treino em dia. E a comida, alguém está contando?"
Capa: "TREINO EM DIA. E A COMIDA?"

> Treino em dia… e a comida? 🍽️
> No Body Balance do Treino Livre, a meta do dia sai do seu objetivo e do que
> você gasta. Anotar leva um toque (colher, porção ou grama) e o corpo na tela
> enche com o que você comeu: você vê na hora quanto ainda cabe no dia.
> Treino e comida no mesmo app.
> Anota a sua próxima refeição: 7 dias de teste pelo link da bio.
> Marca aquele amigo que treina pesado e come no chute 👀
>
> Ferramenta de registro e informação. O plano alimentar é com o nutricionista.
> 🎵 Música: The City – Madeon
> #dieta #alimentacao #treino #academia #treinolivre #bodybalance

### g03-falta-vitrine · treinador · formato 15
Gancho: "Treinador, postando todo dia e a agenda não enche? Talvez te falte uma vitrine."
Capa: "MAIS POSTS? FALTA VITRINE."

> Treinador: postar todo dia ajuda, mas o aluno precisa te achar onde ele já está. 📍
> Na vitrine do Treino Livre você monta o anúncio com foto, serviços e preço, e
> aparece para quem já treina pelo app e procura um profissional. O pedido chega
> na sua área e você aceita com um toque. E com o seu plano em dia, os seus
> alunos usam o app sem pagar nada.
> Conheça a vitrine do Treino Livre no link da bio.
> Manda pro colega treinador que vive de indicação 🤝
> 🎵 Música: Undertaker – Wolfgang Gartner
> #treinador #educacaofisica #profissionaldeeducacaofisica #treinolivre #alunos

### g04-meta-amanha · nutricionista · formato 28
Gancho: "Nutricionista, a consulta acabou. Onde o seu paciente vê a meta amanhã?"
Capa: "A CONSULTA ACABOU. E AMANHÃ?"

> A consulta acabou… e amanhã, onde o seu paciente vê a meta? 🥗
> No Treino Livre você vê a sua carteira e quem precisa de atenção hoje, e envia
> as metas: calorias, proteína, carboidrato, gordura e água. Elas passam a valer
> no Body Balance do paciente, no celular dele, todo dia. Ele anota a comida e,
> com a permissão dele, você acompanha o resumo de cada dia.
> Conheça a vitrine do Treino Livre no link da bio.
> Manda pra uma nutri que acompanha paciente no WhatsApp até hoje 📲
> 🎵 Música: The Nights – Avicii
> #nutricionista #nutricao #pacientes #treinolivre #bodybalance

### g05-quem-veio · dono de academia · formato 24
Gancho: "Dono de academia: a agenda mostra o horário. Mas quem mostra quem veio?"
Capa: "A AGENDA MOSTRA O HORÁRIO. E QUEM VEIO?"

> A agenda mostra o horário da aula. E quem mostra quem veio? 🤔
> No Treino Livre a sua grade de aulas aparece no celular dos seus alunos. O aluno
> reserva a vaga sozinho, faz o check-in com um toque ao chegar, e você vê os
> check-ins de hoje, as reservas e quem veio nos últimos 30 dias.
> Veja como funciona a grade de aulas no link da bio.
> Manda pro dono de academia que você conhece 🏋️
> 🎵 Música: Reload – Sebastian Ingrosso, Tommy Trash e John Martin
> #academia #gestaodeacademia #donodeacademia #treinolivre #aulascoletivas

**Ordem sugerida:** alternar públicos (g01, g03, g02, g05, g04), um por dia.
Nunca dois do mesmo público seguidos.
