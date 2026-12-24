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
