# Treino Livre

App de registro de treinos de academia, em português. Desde 2026-10-28f
tem cadastro com aprovação (ver *Login com aprovação*); os treinos continuam no
aparelho. **Não escreva "sem cadastro" em texto do app nem da divulgação.**
**O app não é mais grátis** (pedido do dono, 2026-11-27q: o acesso é por plano
pago ou cortesia). **Não escreva "grátis", "gratuito" nem "de graça" sobre o
app** em tela, compartilhamento, termos ou divulgação. Continua valendo para
serviço de terceiro que é grátis (o retransmissor, o instalador do relógio) e nos
botões do painel do dono que ligam e desligam a cobrança. Os Termos foram para a
versão 2026-11-27p (o acesso pode depender de plano pago).
Publicado em https://carlosjr81.github.io/Treino-Livre/ (GitHub Pages).

## Praticidade e automação primeiro (regra do dono, 06/12/2026)

"Opte sempre pela praticidade e automação." Em toda decisão de produto e de
trabalho:

- **O app faz sozinho o que dá para fazer sozinho.** Se o app consegue deduzir,
  calcular, preencher ou agendar, ele faz, e a pessoa só confirma ou corrige (como
  a sugestão de carga, o treino de hoje, o dia sem treino deduzido, as janelas
  agendadas, a atualização automática). Pedir para a pessoa fazer à mão o que o
  app sabe é o último recurso.
- **Menos toques.** Entre dois caminhos, o de menos passos. Padrões bons já vêm
  escolhidos; configuração fica atrás de ⓘ ou "⋯" (ver *Telas limpas*).
- **No trabalho também.** Publicar, conferir o Actions, subir as regras do
  Firebase, montar o APK: tudo pelo caminho automático que já existe. Não peça ao
  dono um passo manual que uma ferramenta, um fluxo do Actions ou um script resolve;
  quando só ele puder fazer (console, conta, aparelho), diga o passo exato, uma vez.
- **Os limites continuam valendo.** Automação não passa por cima de: aviso de
  saúde e as regras de *A defesa legal* (nada decide treino, dose ou dieta pela
  pessoa sem ela ver), a privacidade (nada sai do aparelho sem ela saber), e o que
  é destrutivo ou irreversível (apagar, cobrar, mexer na conta de alguém), que
  sempre pede confirmação.

## Dois scripts no `index.html`, de propósito

O arquivo tem **dois** blocos de script:

1. Um `<script>` comum com `EXERCICIOS` e `IMAGENS_WGER` — 100 KB de dados
   puros, sem uma linha de JSX.
2. O `<script type="text/babel">` com o app.

Com os dados dentro do segundo, o Babel passava de 500 KB, avisava no console
que tinha desistido de otimizar, e cobrava segundos de espera a cada abertura
num celular mediano. Compilar dado é trabalho jogado fora.

Script clássico: o `const` do topo vira ligação global e o script seguinte
enxerga igual. Continua tudo no mesmo arquivo e editável à mão.
**Dados novos vão no primeiro bloco; código vai no segundo.**

### O app compilado uma vez por versão (2026-12-23g)

Mesmo sem os dados, o Babel compilava os 3,7 MB do app **a cada abertura**, com
um mapa de depuração de 15 MB junto: uns 12 s num servidor, a maior espera do
app. Hoje:

- **O Babel não roda sozinho.** A tag dele fica dentro de
  `<template id="babel-sob-demanda">` (script em template não executa). O
  `verificar.js` continua achando o endereço e o SRI ali.
- **O carregador** (o fim do primeiro bloco, `O APP COMPILADO UMA VEZ POR
  VERSÃO`) lê o JSX de `<script type="text/babel" id="app-jsx">`, tira o
  SHA-256 dele e procura no Cache Storage `treinolivre-compilado`. Achou: roda
  (dezenas de ms) e **nem baixa o Babel**. Não achou: põe o Babel na página,
  compila (mesmos plugins do Babel no navegador, sem o mapa), roda e guarda,
  apagando o compilado anterior.
- **A chave é o conteúdo**: mudou uma letra do app, compila de novo, mesmo sem
  subir a versão. Não há como rodar código velho.
- O `sw.js` preserva o `treinolivre-compilado` e guarda o Babel (a primeira
  abertura de uma versão sem rede ainda compila).
- `window.__appCompilado` diz de onde veio ("cache" ou "babel"); o
  `navegador.js` ganhou `--recarregar` para conferir. Medido: a abertura com o
  compilado guardado caiu de 5,6 s para 0,3 s no navegador de teste.
- Coberto por `teste-abertura.js`.
- **A versão nova compilada antes de recarregar** (2026-12-26a, pedido do dono:
  "está lento na abertura"): achada a versão nova, o raiz chama
  `window.__precompilarVersaoNova()` (no carregador), que baixa o `index.html`
  novo, tira o JSX, e compila num **trabalhador** (Worker de blob; o Babel vem
  por `fetch` com o mesmo SRI) e guarda pela chave do conteúdo. A atualização
  sozinha espera isso (`preProntaV`, no máximo 90 s), e o `atualizarApp` não
  apaga o `treinolivre-compilado`. Resultado: a recarga da atualização acha o
  compilado pronto. Medido no navegador: 5,5 s no trabalhador, tela respondendo.
- **A vinheta só na primeira abertura do dia** (`aberturaDoDia`,
  `treinolivre:aberturaDia`): eram 12 s a cada abertura.

## Restrições que moldam tudo

Leia esta seção antes de propor qualquer mudança de arquitetura.

1. **Não existe etapa de build.** O histórico do repositório é de commits
   "Add files via upload": o dono publica enviando arquivos pela interface web do
   GitHub, sem `git` local e sem `npm`. Por isso React, ReactDOM e Babel vêm por
   CDN e o JSX é compilado no navegador. Introduzir Vite/esbuild/Actions quebraria
   o único fluxo de publicação em uso. Para ganhar desempenho, prefira ajustes
   sem build.
2. **Não existe backend.** Nada de contas, servidor ou banco. Todos os dados do
   usuário vivem no `localStorage` do aparelho. Qualquer recurso "social" precisa
   caber em link compartilhado (ver *Compartilhamento*) ou não entra.
   **Exceção única, decidida com o dono:** o ao vivo do *Desafio* passa por um
   retransmissor MQTT público e gratuito (sem conta, sem dados guardados por
   nós, sem localização). Tudo nele continua funcionando por link sem ele.
   O Firebase do login (ver *Login com aprovação*) e o Gemini da foto do prato
   (ver *A foto do prato lida pela IA*) foram as outras, também pedidas por ele.
3. **Arquivos estáticos que abrem direto.** `index.html` precisa funcionar
   sozinho; nada de imports de módulos locais.
4. **Português em tudo.** Nomes de variáveis, funções, comentários e textos de
   interface são em português. Mantenha o padrão.
   **E a conversa com o dono também** (pedido dele, 27/11/2026): toda mensagem,
   inclusive os comentários curtos entre uma ferramenta e outra, em português
   do Brasil. Nada em inglês.

## Publicar: três lugares para subir a versão

**Faça isto em toda publicação, sem exceção:**

1. `VERSAO_APP` no `index.html` (formato `AAAA-MM-DD` + letra)
2. `versao.json` com o mesmo valor
3. `CACHE` no `sw.js` (`treinolivre-vN`)

**E escreva a novidade para o ChatGPT do dono** (pedido dele): toda versão
publicada ganha uma entrada no topo de **`divulgacao/NOVIDADES.md`**, com o
número da versão no título e o molde de lá (em uma frase · o que mudou · por
que importa para quem treina · como usar · ideias de vídeo · não prometer).
O ChatGPT dele lê esse arquivo no GitHub para montar os vídeos do app, e
novidade que não está lá é novidade que ninguém mostra. Mudou o que o app faz
(função nova, tela nova, o que não prometer), atualize também o retrato
completo em **`divulgacao/treino-livre-para-chatgpt.md`** e a linha "atualizado
até a versão" do topo dele. **O `verificar.js` reprova** a publicação se o
`NOVIDADES.md` não tiver a versão do `VERSAO_APP` — a regra de escrever
"depois" é a que sempre fica para trás. Linguagem de quem treina, não de
programador: nada de nome de função ali.

Por que isso virou regra: um conserto ficou publicado horas sem chegar ao
celular do dono, e o diagnóstico que ele mandou apontava para um defeito já
corrigido. Duas rodadas de depuração foram gastas num bug que não existia mais.
O `VERSAO_APP` aparece nos ajustes **e no topo do diagnóstico do Jarvis** —
qualquer relato agora diz em qual versão aconteceu.

O app busca `versao.json` 2,5 s depois de abrir e toda vez que volta do segundo
plano. Se o número diferir, mostra uma faixa com **Atualizar**, que apaga os
caches (menos `treinolivre-config`), manda o service worker se atualizar e
recarrega com `?v=<agora>`.

**O `sw.js` busca o `index.html` com `cache: "no-store"`.** Sem isso o "rede
primeiro" era servido pelo cache HTTP do próprio navegador — o GitHub Pages
manda `Cache-Control: max-age=600` — e devolvia a cópia velha achando que tinha
ido à rede. O `versao.json` nunca é interceptado pelo service worker: ele existe
para delatar a versão nova e serviria de pouco vindo do cache.

**A instalação do service worker também busca com `cache: "reload"`.** Pelo
mesmo motivo: o `c.add` comum passa pelo cache HTTP, e uma versão publicada
minutos depois da anterior guardava de novo os arquivos velhos. Aconteceu com
o avatar do Marombeiro: a pintura dos tênis foi desfeita, o texto novo chegou
ao celular e a imagem continuou pintada.

## Login com aprovação e o painel do dono (`Porteiro`, pasta `firebase/`)

Pedido do dono: login, cadastro que só entra depois de ele aprovar, e um
painel em que **só ele** vê quem acessa, libera, bloqueia e desbloqueia.
Decidido com ele: **Firebase**, **todo mundo se cadastra e espera** (inclusive
quem já usava), e o servidor guarda **só o acesso** — os treinos continuam no
aparelho. É a segunda exceção à regra "sem servidor" (a primeira é o
retransmissor do Desafio). E-mail do dono: `EMAIL_DONO`.

- **Ligado em 2026-10-28f**, no projeto `treino-livre` do dono (plano Spark,
  Firestore em São Paulo, regras publicadas: conferido com uma conta
  descartável, que lia só a própria conta e era barrada na lista, e foi
  apagada). Com `FIREBASE_ACESSO` vazio o porteiro some e o app abre como
  antes: é o desligar de emergência (reverter só essa linha).
- Antes de ligar: `FIREBASE_ACESSO` vazio = sem porteiro, o
  app abre como sempre. Liga quando o dono seguir o `firebase/LEIA-ME.md` e
  mandar `apiKey` e `projectId` (públicos; quem protege são as regras).
  **No dia em que ligar, todo mundo cai na tela de login**: o dono cria a conta
  dele primeiro.
- **REST, sem o SDK** (`contaApi`): o SDK são uns 500 KB e três SRI a mais.
  Entrar, criar, esqueci, confirmar e-mail, renovar a chave (1 h), ler, gravar
  (`currentDocument.exists` separa criar de atualizar) e listar.
- **Quem protege o painel são as regras** (`firebase/firestore.rules`): lista,
  status e exclusão só com o e-mail do dono **confirmado** no token; cada um lê
  a própria conta, cria só como "pendente" com o próprio e-mail, e atualiza só
  `ultimoAcesso`, `acessos`, `aparelho` e `versao`. O botão escondido nos
  Ajustes (`CONTA_ATUAL.dono`) é só arrumação. **Por isso o dono precisa
  confirmar o e-mail** (`verificar`): sem isso, quem criasse uma conta com o
  e-mail dele passaria por dono.
- **O `Porteiro` envolve o `TreinoLivre`** no render; os modos escondidos
  do app Android (`MODO_BOLSO`, `MODO_OCULOS`, `MODO_CORRIDA`) passam direto,
  porque rodam num WebView sem a sessão do Chrome. Fases: entrar, conferindo,
  aguardando, bloqueado, verificar, semRede, erro, dentro.
- **Sem rede, liberado entra por 7 dias** (`liberadoSemRede`,
  `ACESSO_OFFLINE_MS`): academia de subsolo. Liberado guardado abre na hora e
  confere em segundo plano; **na volta ao app confere de novo** (no máximo a cada
  15 min): é como o bloqueio alcança quem está com o app aberto.
- **O `sw.js` não toca em identitytoolkit, securetoken e firestore**: um
  status guardado em cache deixaria o bloqueado entrando para sempre.
- **O limite, dito ao dono**: o código é público e roda no aparelho; quem
  programa pula o porteiro na própria cópia. O que é garantido de verdade é a
  lista de usuários e a aprovação.
- A política de privacidade (`privacidade.html`) diz o que a conta guarda.
- **A gestão é dentro do próprio app** (pergunta do dono): Ajustes › 👑 Sua
  conta › 👥 Painel de usuários. Não há outra página. O console do Firebase é
  o segundo lugar, só para o raro (apagar uma conta a pedido, LGPD).
- **O cadastro facilita** (pedido do dono: "bem sugestivo, facilite a vida
  dos usuários"): quem nunca entrou no aparelho cai em "Crie a sua conta
  grátis" (nome, e-mail e **uma** senha, com Mostrar; repetir a senha foi
  tirado); `sugerirEmail` oferece "gmail.com" para "gmial.com" (domínios
  comuns, até duas letras de distância, nunca o da empresa de ninguém); "Criar"
  com e-mail já cadastrado leva ao "Entrar"; na volta, "Entrar" com o último
  e-mail (`CHAVE_EMAIL_CONTA`). Na espera, "Pronto, Ana!", o convite para
  seguir o Instagram, e **a tela confere sozinha a cada 30 s**: liberou, o app
  abre sem toque. O botão Mostrar fica fora do `<label>` (dentro, o nome do
  campo virava "Senha Mostrar").
- **Recuperar a senha** (pedido do dono): "Esqueci a senha" no Entrar; errou a
  senha, o botão "🔑 Esqueci a senha: mandar o link para (e-mail)" aparece a um
  toque; "🔑 Trocar minha senha" no cartão da conta; e no painel do dono
  "🔑 Resetar a senha (mandar link)" em cada conta, que grava `senhaLinkEm`.
  **Ninguém vê nem define a senha de outra pessoa**: sem servidor próprio (o
  Admin SDK), o reset é o `PASSWORD_RESET` do Firebase, um link no e-mail da
  pessoa. A senha antiga vale até ela criar a nova.
- **A gestão completa** (pedido do dono: "implemente tudo que for possível e
  necessário para uma boa gestão de usuários"). Tudo o que dá para fazer sem
  servidor próprio (sem o Admin SDK do Firebase, que exigiria um):
  - **Prazo de acesso** (`ate`, `PRAZOS_ACESSO`, `prazoAte` até o fim do
    dia): liberar sem prazo, 7, 30, 90 dias ou 1 ano. Vencido é uma situação
    própria (`situacaoConta`: pendente, liberado, bloqueado, **vencido**), com
    tela "O seu acesso venceu" e "Renovar" no painel. Sem rede, vencido não
    entra. É o caminho para um dia cobrar (assinatura), sem pagamento no app.
  - **Aprovação automática** (`config/acesso.auto`, lida por qualquer conta,
    escrita só pelo dono): ligada, o cadastro já nasce "liberado" — as regras
    só aceitam isso com ela ligada. Com as regras antigas publicadas, o app cai
    no "pendente".
  - **Bloqueio com motivo** (`motivo`, a pessoa vê), **recado** (`aviso`,
    `avisoEm`; aparece uma vez por cima do app, `RecadoDoDono`, e a pessoa
    grava `avisoVisto`) e **nota** privada (`nota`, só o dono vê; a busca
    acha por ela).
  - **Online e sumidos**: o último acesso é regravado na volta ao app (no
    máximo a cada 10 min), então "online" é ter aberto nos últimos 15 min
    (`ONLINE_MS`); "sumidos" são liberados sem abrir há 30 dias
    (`SUMIDO_MS`). Filtros: todos, aguardando, liberados, online, sumidos,
    prazo (vence em 7 dias ou venceu), bloqueados. Os números do topo filtram.
  - **Liberar todos que aguardam**, **baixar a lista** em planilha
    (`csvContas`: ponto e vírgula e BOM, que o Excel em português abre nas
    colunas certas) e **remover da lista** (apaga o documento; a conta de
    login continua, e quem entrar de novo volta como cadastro novo — para
    barrar, bloquear; para apagar de vez, o console do Firebase).
  - **Apagar minha conta** (LGPD), nos Ajustes de quem não é o dono, com dois
    toques: apaga o documento e a conta de login (`accounts:delete` com a
    chave da própria pessoa). Os treinos ficam no celular.
  - **Regras versão 2** em `firebase/firestore.rules`: config, auto,
    `avisoVisto` e o apagar a própria conta. **O dono precisa publicá-las de
    novo no console** (a sessão na nuvem não publica regras).
    **Publicadas pelo dono e conferidas em 28/10/2026** com uma conta
    descartável (depois apagada): lê a config, cadastra como pendente, marca o
    recado visto e apaga a própria ficha; é barrada ao se liberar sozinha, ao
    listar todos e ao mudar a aprovação automática.
  - O que fica para um servidor próprio, se um dia houver: apagar a conta de
    login de outra pessoa pelo painel, mudar o e-mail de alguém, e qualquer
    aviso por e-mail ou push quando chega um cadastro.
  Coberto por `teste-acesso.js` (42 checagens) e no navegador com o Firebase
  de mentira: liberar por 30 dias, recado, nota, aprovação automática ligada,
  o cadastro novo entrando liberado, o recado aparecendo e marcado como visto,
  a tela de vencido, o motivo do bloqueio e o apagar a própria conta.
- **O dono é avisado** de quem espera: ao entrar, o porteiro conta os
  pendentes e o `TreinoLivre` recebe `contaPendentes` (por
  `cloneElement`: o porteiro está acima) e mostra "👥 N cadastros esperando a
  sua liberação ▶" no topo (fora do treino).
- Coberto por `teste-acesso.js` e no navegador com
  `testes/firebase-falso.js` (o Firebase de mentira, com as regras):
  `node testes/navegador.js --antes testes/firebase-falso.js --clicar "Criar conta" --preencher "E-mail=ana@x.com" ...`.
  Conferido assim: cadastro aguardando; dono cria a conta, abre o painel e
  libera; liberado entra sem painel; bloqueado barrado; senha errada.
  **Validado no Firebase de verdade (28/10/2026)**: o dono criou a conta dele
  (confirmou o e-mail e entrou como dono) e uma segunda conta de teste.

### Corrigir o aeróbico no histórico (2026-11-30f)

Relato do dono, com print: a caminhada aparecia em "Corrigir treino" com as
colunas "Peso (kg)" e "Reps", e uma série de 2 min a 95,6 km/h (com os 3,19 km
da caminhada inteira de 106 min). Hoje `TelaEditarHistorico` dá às colunas os
nomes do tipo da série (Minutos e os `camposCardio`, ou Segundos), mostra o
total de minutos e km, km e "kcal do painel" em cada série de aeróbico, e
avisa velocidade acima de 25 km/h; no topo, "Aeróbico: N min" no lugar do
volume zerado. A causa: no `anotarDaEsteira`, o tempo do painel tinha zerado
e a distância não. Agora média acima de 25 km/h tira o tempo da distância pela
velocidade do painel (`segAnotar`), ou não grava a velocidade.

### O formato de painel em mais telas (2026-11-30d)

Pedido do dono, com print do "O balanço do dia": "esse método de dashboard
deixa a tela menos poluída; aplique em todos os lugares possíveis". O padrão:
os números principais em `blocoRelevo` tocáveis ("▾ detalhes", "💡 Toque num
número para ver o detalhe"), e o detalhe só do tocado abre embaixo. Feito em
Histórico › Números (`NumerosGerais`: Treinos, Horas, Volume, Sequência, com
`BarrasSemanas` das 8 semanas; o resto em "Mais números") e na ❤ Saúde
(`secS`: passos, coração, oxigênio, sono, peso e atividades num quadro só,
abrindo um de cada vez). Já eram assim o balanço do dia, os macros e a
presença da academia. **Tela nova com muitos números segue este padrão.**

### A composição de um item e a primeira configuração (2026-11-30a)

- **Tocar num alimento mostra do que ele é feito** (`pesoDoItem`,
  `fibraDoItem`, `composicaoNutrientes`, `ComposicaoItem`; pedido do dono):
  o peso, os gramas de proteína, carboidrato e gordura (e álcool), quanto cada
  um dá de kcal e a fatia, a fibra e "água e o resto". **Conferida**: a conta
  4/4/9 (7 do álcool) tem de dar até 15% (ou 20 kcal) das kcal anotadas, e os
  macros não podem pesar mais que o item; senão um aviso amarelo. Na janela
  de corrigir (com a correção ao vivo), no alimento escolhido para anotar ("O
  que vai entrar") e na leitura da IA (a soma). Coberto por
  `teste-composicao.js`.
- **A primeira configuração do Balance tem botão** ("✓ Confirmar e começar",
  com o que falta preencher; `perfil.inicio`). Relato do dono: a altura
  digitada em metros (1.93) nunca fechava a conta (`tmbMifflin` exigia 120
  cm) e não havia o que tocar. Hoje `alturaEmCm` converte (abaixo de 3 é
  metro), no campo e na conta. Quem já tinha algo anotado não precisa confirmar.

### O ▶ do aeróbico parado antes do fim grava o tempo real (2026-11-30a)

Pergunta do dono: programou 3 h na esteira e parou com 106 min. Com a esteira
conectada, a série já gravava o tempo medido. **Sem ela**, o ■ só parava o
relógio e o ✓ depois gravava as 3 h programadas; finalizar com o ▶ rodando
deixava a série sem marcar. Hoje (`cronoCardioSeg`, `fecharCronoCardio`), a
partir de 1 minuto, o ■, o ✓ e o Finalizar gravam o tempo que passou.
Isometria (prancha) continua como era.

### "Só fala" com a tela travada (`bolsoSoFalar`, `mu=2`, 2026-11-30a)

Relato de um Xiaomi 14T Pro: a música parava e picotava com a tela travada. O
diário mostrou o reconhecedor abrindo com a música tocando: ali o Android não
deixa ver a música de outro app (`haMusica` falso, sem nenhum "♪" no
diário), e o reconhecedor do Google pega o foco do áudio. O cartão 🔒 ganhou
"🎙 Ouve e fala / 🔊 Só fala" (`treinolivre:bolsoSoFalar`); com "Só fala" o
`BolsoService` (`soFalar`) não abre microfone nem reconhecedor com a tela
travada. **Padrão "Só fala" só nos Xiaomi/Redmi/POCO** (pelo `fab=`); nos
outros, como estava. Vale na próxima série marcada. Exige o APK novo (o
antigo ignora o `mu=2`). **Não validado no aparelho.**

## O dia sem treino (`situacaoTreinoDia`, `avaliarDiaSemTreino`, `CartaoDiaSemTreino`, 2026-11-27r)

Pedido do dono: "quando não for dia de treino ou faltar no treino, o app deve
reconhecer que não houve treino e avaliar o dia pela dieta e pelos outros
parâmetros; isso também gera resultado, e não seguir nada prejudica". Bloco
puro **O DIA SEM TREINO**, antes do jogo do Balance (coberto em `teste-balance.js`).

- **Declarar importa, e por isso existe**: `nutricao.dias[dia].semTreino =
  { tipo: "descanso" | "faltei", em }` (`lerSemTreino`, no backup com o
  Balance). Descanso e falta pesam ao contrário; com o dia declarado as janelas
  do treino saem do dia (o horário de sempre não vale) e o descanso cumpre a
  missão do treino ("Descansar (dia de descanso)"). Treino anotado no dia
  vence qualquer declaração.
- **Sem declarar, o app deduz** (`situacaoTreinoDia`): dia fora da agenda
  (`perfil.treinoPlano.dias`) é descanso pela agenda; dia da agenda que
  passou sem treino (ou hoje, 2 h depois do fim previsto) "parece falta", e a
  tela pergunta; hoje antes do horário é "previsto"; sem agenda, "aberto"
  (hoje) ou "sem saber" (passado).
- **A nota do dia** (`avaliarDiaSemTreino`, 0 a 100): dieta 40 (pela
  direção do objetivo; no cutting o excesso vira gramas no balanço), proteína
  20, água 15, sono 15 e passos 10 (só se medidos: o que não foi medido sai
  da conta), descanso +10 a favor ou treino perdido 15 contra. Faixas
  `FAIXAS_DIA_SEM_TREINO` (80 bom, 55 razoável, abaixo "atrapalhou o
  resultado"). Nada de bronca nem de prescrição (o teste procura).
- **Onde aparece**: Balance › Hoje (`CartaoDiaSemTreino`: a pergunta, a nota, o
  que ajudou e atrapalhou, desfazer, "Recuperar: juntar com o próximo" na
  falta de hoje, e "▶ Resumo animado do dia", `cenasDiaSemTreino`, com as
  cenas de sempre: Body Balance, proteína, água, passos, o que acertou, o que
  pesou contra, a nota e o fecho), e a tela inicial ("🛌 Hoje é descanso" /
  "😕 Não vou conseguir" no cartão do treino de hoje; declarado, "Ver o dia ›").
- No navegador: a tela inicial declarada, o Balance com a nota 79 e a missão,
  a pergunta do previsto virando avaliação, e o resumo do dia. **Não validado
  num aparelho.**
- **Pela literatura, e sem precisar declarar** (2026-11-27s, pedido do dono):
  - Cada parte da nota mostra a fonte (`FONTES_DIA_SEM_TREINO`): Hall 2011
    (balanço), Morton 2018 e Phillips 1997 (a proteína igual no descanso:
    síntese alta por 24 a 48 h), EFSA 2010 (água), Watson 2015 (7 h de sono) e
    Nedeltcheva 2010, Paluch 2022 (passos pela idade: 6 mil a partir dos 60, 8
    mil antes), Schoenfeld 2016 e Damas 2016 (descanso), Mujika e Padilla 2000
    e Bosquet 2013 (a falta: uma só pesa 8, repetida na semana pesa 20).
  - **Sem agenda cadastrada, a rotina sai do histórico** (`rotinaDoHistorico`:
    4 semanas, dia da semana com treino em 2 delas, hora mediana, frequência
    média; menos de 4 treinos, sem rotina). A agenda cadastrada vence a rotina.
  - **Semana já cumprida é descanso**: com os treinos de costume da semana
    feitos (`treinosNaSemanaAntes` ≥ frequência), o dia de costume sem treino
    vira descanso, não falta.
  - Sem agenda e sem rotina, hoje fica "aberto" até as 22 h e depois é
    avaliado como dia sem treino (`semSaber`).
  - O descanso deduzido diz por quê ("O app entendeu como descanso…") com
    "Na verdade, faltei".
  - **Treinou num dia declarado sem treino**: um efeito no raiz tira a
    declaração (o treino sempre vence), e a meta, a água e as janelas do dia já
    seguiam o treino de verdade.
- **Hoje é avaliado "até agora"** (`fracaoDoDiaAcordado`, `ext.fracao`,
  `av.parcial`, 2026-11-27x, relato do dono: o cartão dizia "atrapalhou o
  resultado" às 14h enquanto o da água dizia "no ritmo"). Com o dia em
  andamento, proteína, água e passos são comparados com o esperado para a hora
  (das 7h a uma hora antes de dormir, a régua da água); comer abaixo da meta
  não conta contra (no bulking, compara com o esperado), passar da meta conta.
  O cartão diz "Até agora…" e "até agora" no anel. O dia fechado é julgado inteiro.

## Liberado, instale o app (`InstalarAposLiberar`, `PassosInstalar`, 2026-11-27p)

Relato do dono: deu "🎁 Cortesia sem prazo" ao Lucas, abriu o "Liberar por quanto
tempo?" (o "Sem prazo" vinha em degradê, parecendo escolhido) e o Lucas continuou
"Aguardando". **A cortesia só dispensa o pagamento; quem abre a porta é o
`status`**, e o seletor só libera com o toque num prazo.

- **Cortesia numa conta pendente ou vencida também libera** (`darCortesia`:
  `status: "liberado"`, `ate` no prazo da cortesia, `decididoEm`). Conta
  bloqueada continua bloqueada.
- Conta pendente com cortesia mostra "⚠ Ainda aguardando" com "✅ Liberar agora,
  sem prazo". O seletor de prazo tem todos os botões iguais (contornados, com ✅)
  e a linha "Toque num prazo: a conta é liberada na hora".
- **Pedido do dono: depois da liberação, a primeira coisa é instalar o app.** O
  porteiro marca `treinolivre:esperouLiberacao` quando a conferida dá
  "pendente"; ao entrar, quem tem a marca e precisa instalar
  (`precisaInstalar`: no navegador do Instagram, ou no Android/iPhone fora do
  app instalado) vê `InstalarAposLiberar`, uma vez: no Instagram, sair dele
  (⋮ → abrir no navegador, e copiar o link); no Android, o APK (`LINK_APK`); no
  iPhone, a tela de início. A tela de espera já mostra os mesmos passos
  (`PassosInstalar compacto`), em vermelho dentro do Instagram: ali a conta e os
  treinos somem quando fecha, e a pessoa nem chega a ver a liberação.
- No navegador com o Firebase de mentira: a espera dentro do Instagram, a tela de
  liberado no Android, e o "Liberar agora" gravando `status: "liberado"`.
  **Não validado num aparelho.**

## A segurança (`origemOficial`, `CopiaNaoOficial`, `falhaLogin`, regras v7, `SEGURANCA.md`)

Pedido do dono (2026-11-27o): "dispositivos que dificultem ações maliciosas,
tentativas de acesso e cópias do sistema". **Leia o `SEGURANCA.md`**: ele tem
as camadas, o que o app faz e o passo a passo do que só o dono faz nos consoles.

- **Dito ao dono, e não mude o discurso**: site entrega o código a quem abre;
  nada no app impede cópia por quem programa. Bloquear botão direito ou ofuscar
  **não entra** (atrapalha quem usa, não quem copia, e ofuscar quebra o fluxo
  sem build). A proteção real é a lei (`LICENSE`), o servidor (regras) e a
  **chave da API restrita ao site oficial** (passo do dono no Google Cloud).
- **Só abre no endereço oficial** (`ORIGENS_OFICIAIS`: carlosjr81.github.io,
  localhost, 127.0.0.1) e **fora de moldura** (`NUMA_MOLDURA`); senão
  `CopiaNaoOficial` leva ao oficial e conta `copia-<host>` ou
  `moldura-<host>` no GoatCounter. **Endereço novo do app entra em
  `ORIGENS_OFICIAIS`**, senão o app não abre lá. O `navegador.js` ganhou
  `--endereco http://outro.site/` para ensaiar a cópia.
- **A política de scripts** (`Content-Security-Policy` no topo do `index.html`):
  script só de 'self', cdnjs, jsDelivr, unpkg, Google (login), GoatCounter,
  storage.googleapis e Hugging Face; `object-src 'none'`, `base-uri` e
  `form-action` 'self'. `unsafe-inline`/`unsafe-eval` ficam por causa do Babel.
  **Biblioteca de uma CDN nova entra na lista**, senão é barrada calada. Conferido
  no navegador escutando `securitypolicyviolation`: nada barrado no uso normal.
  **Não validado num aparelho** (o Eyes Scan, a narração do story e o login do
  Google carregam scripts que o teste não alcança).
- **O freio de senha** (`falhaLogin`, `esperaLogin`, `treinolivre:tentativasLogin`):
  a 5ª errada seguida pede 30 s, dobrando até 15 min; acertar zera.
- **O aviso "Pare!" no console**, no primeiro script.
- **Regras versão 7** (`txt`, `num`, `contaValida`, `aceiteValido`,
  `pagamentoValido`): tipo e tamanho de tudo o que quem não é o dono grava.
  Limites folgados sobre o que o app manda (nome 120, navegador 400, caixas
  5000, nota 200): **campo novo gravado pela pessoa entra no hasOnly e no
  validador**, senão a gravação é recusada. O dono publica no console (a v7
  já leva a v6). O `prova-regras-firebase.js` manda o Referer do site oficial,
  para continuar funcionando com a chave restrita.
- O `conferir.yml` só lê o repositório (`permissions: contents: read`).
- Coberto por `teste-acesso.js` (a origem, o freio, a política, as regras).

## Direitos: público para ver, não livre para usar (`LICENSE`)

Pedido do dono: proteger o projeto de cópia para poder monetizar no futuro.
**O repositório continua público**, porque é dele que o GitHub Pages gratuito
publica o app; privado, o site sai do ar para todo mundo (a não ser com GitHub
Pro). A proteção é jurídica, não técnica: o `LICENSE` é de **todos os
direitos reservados** (Lei 9.609/98 e 9.610/98), com a lista dos componentes de
terceiros, que seguem as próprias licenças (wger CC BY-SA, OpenStreetMap ODbL,
React/Babel MIT, Leaflet BSD...). Há o aviso no topo do `index.html` e em
Ajustes › Créditos. **Não troque por licença aberta (MIT, GPL) sem falar com
ele**, e **não copie código de projeto copyleft** (ver o openGym, AGPL, em *Os
últimos 12 meses*): isso obrigaria a abrir o app inteiro. Código que roda no
navegador sempre pode ser baixado por quem usa; nenhuma ofuscação muda isso, e
ela atrapalharia o fluxo sem build. O que fortalece: registro da marca no INPI
e o registro do programa de computador no INPI.

### Repositório privado e endereço próprio: avaliado e adiado (04/12/2026)

Pergunta do dono, depois de ver outro projeto dele num repositório privado com
endereço próprio: "é possível no Treino Livre sem que ninguém perca acesso?".
**Avaliado, e ele decidiu não mexer agora** ("muito arriscado neste ponto do
projeto"). **Não refaça essa pesquisa nem proponha a troca sem ele pedir.**

- **O risco que decide tudo: os dados são presos à origem.** Os treinos
  (`localStorage`), as fotos, as rotas e o Body Balance (IndexedDB) vivem em
  `carlosjr81.github.io`. **Qualquer** endereço novo (domínio próprio,
  `*.pages.dev`, o que for) é outra origem para o navegador: todo mundo abriria
  o app com o histórico zerado, no site e no APK. Tem conserto (uma ponte que
  copia os dados do endereço velho na primeira abertura, por `postMessage` num
  iframe do antigo), mas **no iPhone o ITP do Safari pode barrar** — ali alguns
  perderiam de verdade.
- **As duas coisas são separáveis, e só uma é sem risco:**
  - **Privar o repositório sem trocar o endereço**: risco zero para quem usa,
    mas o GitHub Pages **não publica de repositório privado no plano
    gratuito** — exige GitHub Pro (~US$ 4/mês). Com ele, o endereço continua o
    mesmo e nada quebra.
  - **Cloudflare Pages** publica de repositório privado de graça, mas **obriga
    a trocar o endereço**: cai no risco acima.
- **O que mais mudaria junto com o endereço** (levantado no código): a chave da
  API restrita ao site, as origens OAuth do Google, a chave do reCAPTCHA do App
  Check, o `assetlinks.json` e um APK novo (TWA), `ORIGENS_OFICIAIS`, a CSP,
  `LINK_APP`, `Site.ENDERECO`, `Canal.ORIGEM`, `OculosService.ORIGEM`, os
  termos, o texto do story — e os links `#ficha=`, `#prog=`, `#corrida=`,
  `#grupo=` e `#aluno=` já compartilhados por aí.
- **Dito ao dono, de novo**: repositório privado **não** protege o app de
  cópia — o navegador de quem usa baixa o código sempre. O que ele protegeria é
  o histórico, as suítes de teste, a documentação e este arquivo. A proteção
  contra cópia continua sendo a do parágrafo acima (a lei, as regras do
  servidor e a chave restrita ao site).

## O aviso de saúde (`AVISO_SAUDE`, `AvisoSaude`)

Pedido do dono (2026-10-29a): "cite que foi elaborado em cima dos estudos e
com auxílio de IA, peça para sempre consultar um médico, em todos os locais
possíveis, para eu não ter problemas de processos por estar indicando treino".

- **Um texto só, no primeiro script** (`AVISO_SAUDE`: `curto`, `completo`
  e `falado`). Diz o que a sugestão é (automática, com auxílio de
  inteligência artificial, a partir de estudos), o que não é (prescrição,
  consulta, acompanhamento de profissional de Educação Física; não conhece as
  lesões e os remédios da pessoa) e o que fazer (médico antes; parar ao sentir
  dor no peito, tontura, falta de ar). Mudou o texto, muda em todo lugar.
- **Onde aparece**: no fim dos dois áudios do ajuste (`falaAnaliseAjuste`,
  `falaCienciaAjuste`, inclusive no "não há nada para corrigir"), no cartão
  🧭 do ajuste (as duas formas), nas confirmações que criam treino (o ajustado
  e o "Guardar como treino da semana" da mini band), no "Montar treino pra mim",
  na tela funcional e da mini band, no painel do corredor, no intervalado, na
  prévia do plano do Monster Run, completo nos Ajustes e na
  `privacidade.html`. **Tela nova que sugere, ajusta ou monta treino ganha
  `<AvisoSaude />`.**
- **Não é parecer jurídico.** É o aviso que dá para pôr no app; termos de
  uso de verdade (e o registro de responsabilidade) são para um advogado. No
  Brasil, prescrever exercício é atividade do profissional de Educação Física
  (Lei 9.696/98): por isso o texto manda procurar um, além do médico, e evita
  a palavra "prescrição" para o que o app faz.
- Coberto em `teste-volume.js` (os áudios terminam com o aviso, sem til nem
  parênteses).

## A defesa legal: ferramenta, não profissional (`PRONTIDAO`, `TelaProntidao`, `EMERGENCIA`, `juridico/`)

Pedido do dono (2026-11-02a): "verifique na lei tudo que preciso de avisos para
não sofrer sanções por não ser profissional de Educação Física nem médico, e
implemente as defesas". O levantamento (leis, riscos, o que foi feito, o que
fica com o advogado e como falar do app) está em **`juridico/BASE-LEGAL.md`**:
leia antes de mexer em texto de saúde, termos ou divulgação.

- **A regra de fundo:** a orientação de exercício é do profissional com CREF
  (Lei 9.696/1998; o CONFEF, na Resolução 542/2024, chama de "teleaula" a
  prescrição por aplicativo) e o diagnóstico é do médico (Lei 12.842/2013). O
  app é **ferramenta de registro, organização e informação geral**, e diz isso
  nos termos, nas caixas de aceite e no aviso de saúde. **Nunca escreva**
  "personal", "prescrição", "avaliação física", "liberado para treinar" nem
  promessa de resultado, nem apresente o dono como profissional.
- **Termos 2026-11-02b**: o app "não oferece atendimento de médico nem de
  profissional de Educação Física" e não substitui esses profissionais. **Não
  escreva nada sobre a formação do criador** (nem que tem, nem que não tem):
  pedido do dono, que não quer entregar isso de bandeja a quem quiser
  processá-lo; o que protege é dizer o que o app é e o aceite disso. A versão
  pode ter letra (`2026-11-02b`): a data são os 10 primeiros caracteres.
  As duas leis citadas, **só maiores de 18** (saiu a brecha dos 13 a
  17 anos: não havia como conferir a autorização dos pais), o questionário e o
  SAMU. O `termos.html` agora sai de **`node testes/gerar-termos.js`**, que
  também cria `termos-versoes/<versão>.txt` (e nunca o reescreve).
- **O questionário de prontidão (PAR-Q)**, `PRONTIDAO` no primeiro script, as
  7 perguntas de triagem. Vem depois dos termos no `Porteiro` (também com o
  porteiro desligado) e volta a cada 12 meses (`validadeDias`); refaz-se em
  Ajustes › Termos de Uso. Sim manda ao médico, e a pessoa escolhe a
  declaração ("já tenho a liberação" ou "vou consultar; antes disso, por minha
  conta e risco"). **As respostas ficam só no aparelho**
  (`treinolivre:prontidao`); sobe só a declaração, pelo mesmo cofre dos
  aceites (`aceites/`, `de: "prontidao"`, `termos: "PAR-Q <versão>"`,
  `hash` do questionário), **sem mudar as regras do Firestore** (são os
  mesmos campos). Sem rede, sobe na próxima conferida do porteiro. Mudou uma
  pergunta, suba `PRONTIDAO.versao`.
- **O socorro** (`EMERGENCIA`, `JanelaEmergencia`, `ABRIR_EMERGENCIA`):
  "🆘 Passando mal? Toque aqui" embaixo do Finalizar do treino, e o Jarvis
  (`tipo: "malEstar"`, que vem **antes** da ajuda: "socorro" deixou de abrir
  a lista de comandos) mostra os passos e "Ligar para o SAMU (192)"
  (`tel:192`). Com a tela travada, o Jarvis do bolso fala o mesmo.
- O Eyes Scan diz, no enquadramento, que a contagem e as dicas são
  automáticas e não substituem um profissional.
- A privacidade ganhou o questionário (dado sensível, LGPD art. 11, II, "d"),
  "só maiores de 18" e os direitos do titular (art. 18).
- Coberto por `teste-acesso.js` (os termos, os 18 anos, o PAR-Q, o registro
  só da declaração, as regras, o SAMU) e `teste-parser.js` (o socorro pela
  voz). No navegador: o questionário com sim na dor no peito, e o socorro no
  treino.

## Treino Adaptado: treinar com dor (`TelaAdaptado`, `juridico/TREINO-ADAPTADO.md`)

Pedido do dono (2026-11-08a): mapa do corpo para registrar dor no ombro, no
cotovelo ou no joelho; marcar os exercícios que provocam sintomas; sinais de
alerta que param tudo; e o plano do fisioterapeuta registrado, com a dor
durante e na manhã seguinte e a câmera contando. **A especificação, as fontes
(F1 a F9) e o checklist da revisão estão em `juridico/TREINO-ADAPTADO.md`:
leia antes de mexer.**

- **A revisão do fisioterapeuta ainda não aconteceu.** `REVISAO_ADAPTADO` está
  vazio (a tela diz "em revisão") e `VARIACOES_ADAPTADO` está vazia de
  propósito: o app **não sugere troca nenhuma**, só marca, pula e avisa.
  Troca só entra com a tabela assinada pelo fisioterapeuta.
- **Registro, nunca diagnóstico.** A localização é só registro; nenhuma tela
  diz o que a pessoa tem, monta reabilitação ou decide progredir. Com plano,
  quem decide é o critério do plano (`criterioPlano` só mostra que foi
  cumprido, e a pessoa confirma). O `teste-adaptado.js` reprova palavras como
  tratamento, reabilitação, recuperar, tendinite, bursite, prescrição.
- **A ordem é alerta, modo, exercício.** `ALERTAS_ADAPTADO` (emergência com o
  SAMU, hoje e em breve; os dois primeiros param o treino inteiro, o terceiro
  só a região). Dor de 7 ou mais, ou três manhãs seguidas piorando, também é
  alerta. "Já fui atendido" é uma declaração com caixa, gravada com data.
  Começar uma ficha com um registro ativo passa pela triagem resumida
  (`conferirAdaptadoAntes`).
- **O que cada exercício carrega** sai de `movimentosDoExercicio`
  (`REGRAS_MOV_ADAPTADO`, por nome; a primeira regra que fala de uma região
  vence; "Tríceps na polia (puxada alta)" exigiu o tríceps antes da puxada).
  Exercício criado pela pessoa fica "em dúvida". Estados: livre, marcado,
  barrado, em dúvida. O barrado já vem pulado (`pulado` no item da sessão,
  que o `alvoDaSessao` pula) e, nos dois, a carga não sobe sozinha.
- **Tudo no aparelho** (`treinolivre:adaptado`, no backup em arquivo). Para o
  Firebase sobe só a declaração do aceite (`aceites/`, `de: "adaptado"`),
  sem mudar as regras.
- **O plano vira uma sessão comum** (`sessao.adaptado`, `treinarPlanoAdaptado`):
  a carga, a amplitude e o ritmo vão na observação, e o Eyes Scan conta com
  `semCorrecao` (técnico e postura desligados). A amplitude pela câmera não é
  medida ainda: a especificação pede medir a precisão antes.
- **A escala de dor** aparece no topo da lista depois de cada exercício
  marcado (ou do plano), e a da manhã seguinte numa janela ao abrir o app
  (`manhaPendente`, entre 6 e 36 h). "A dor no tempo" tem o gráfico e baixa
  um resumo em texto para levar à consulta.
- **Entrada**: Fichas › "🩹 Treinar com dor? Adaptar o treino", a faixa no
  topo do treino e a Central de Ajuda. Nunca na tela inicial.
- Coberto por `teste-adaptado.js` (62 checagens). No navegador: o registro
  até a triagem, o ⚠ e o 🚫 no treino, a escala depois do exercício, a
  pergunta da manhã, o alerta barrando o treino e a sessão do plano. **Não
  validado num aparelho.** Achado no navegador: os dois efeitos novos do raiz
  tinham ficado depois do `if (!carregado) return` (o erro 310 de novo).

## Apoie o Treino Livre (`TelaApoio`, `APOIO`, `lerApoio`)

Pedido do dono (2026-11-16a): um menu no jeito do "Doações" do iFood para
apoiar o app, com o Pix e as compras pelos links de afiliado dos destaques do
Instagram dele, e "um contador dinâmico e fictício" para incentivar.

- **Os links e o vídeo são dado** (`APOIO`, no primeiro script): Mercado
  Livre, Shopee, Shein e o reel "como apoiar". Vieram sem o `fbclid`; o da
  Shein que o dono mandou era a página de verificação da loja
  (`risk/challenge`), e o link guardado é o destino que estava dentro dela.
- **O Pix é a chave do método de pagamento** (`pixChave`, `pixNome`,
  `pixCidade` em `config/acesso`), com o mesmo `pixCopiaECola` e o
  mesmo QR (`QR_LIB`) da tela de planos; valores 5, 10, 20, 50 ou outro
  (vazio: escolhe no banco), código `APOIOTREINOLIVRE` no extrato. A tela lê
  a config de novo ao abrir. Sem conta (porteiro desligado), o Pix não aparece.
- **O contador é de números reais, não fictícios**: inventar quanto "os
  outros doaram" para empurrar doação é propaganda enganosa (CDC, art. 37) e
  derruba a confiança no app quando alguém percebe. O dono escreve na própria
  tela (`EditorApoio`, só com `CONTA_ATUAL.dono`) o total recebido, quantas
  pessoas e a meta (`apoioTotal`, `apoioPessoas`, `apoioMeta`,
  `apoioEm` em `config/acesso`, que todos leem e só ele grava: as regras
  não mudaram). O número sobe animado do zero (`useSobeApoio`) e a barra da meta
  enche. Sem número, a tela convida a "ser um dos primeiros apoiadores".
  **Não troque por número inventado sem falar com ele de novo.**
- **A animação da doação** (`SimulacaoApoio`, 2026-11-16c, o pedido do
  dono no lugar do contador fictício): logo abaixo de "Doe pelo Pix", uma
  **simulação dita como tal** ("Simulação · e se 100 pessoas doassem
  R$ 5?", e embaixo "Exemplo ilustrativo: não é o total arrecadado"). O
  dinheiro e as pessoas sobem, 20 bonecos 💪 acendem, e no fim confete, o logo
  e "Treino Livre grátis para todo mundo!", com "Quero ser um deles" e "Ver de
  novo". **"Quero ser um deles" abre o Pix, rola até os valores e acende o
  cartão** (`irParaPix`): só abrir não mudava nada com o Pix já aberto, e o
  dono achou que o botão não funcionava (2026-11-16d).
- **O cartão dos números** ("Seja um dos primeiros apoiadores", ou o total
  real) termina em "Escolha como quer ajudar" com dois botões (2026-11-16e,
  pedido do dono): **💛 Doar pelo Pix** (`irParaPix`) e **🛍 Comprar pelo
  link** (`irParaLojas`, rola até as lojas e acende o cartão). Dois e não
  um: um toque só no cartão teria de adivinhar qual dos jeitos a pessoa quer,
  e a compra pelo link é o que não custa nada a ela. O texto do cartão é o
  de sempre ("Seja um dos primeiros apoiadores. Todo o apoio vai para manter o
  app no ar, gratuito, sem propagandas que atrapalham o uso do app durante o
  treino, e com novidades toda semana": o trecho das propagandas entrou em
  2026-11-16h, a pedido do dono), só em destaque: letra
  grande, o final na cor da marca e moldura no degradê (2026-11-16g, pedido do
  dono: "mantenha esse texto, só destaque"; a faixa nova "sem propaganda e sem
  mensalidade" da 16f saiu). Roda quando aparece na tela. O que nunca pode: tirar
  o "simulação"/"exemplo" ou fazer o número parecer o total de verdade.
- **Entradas**: Ajustes (o chip "💛 Apoie o app" e a linha logo abaixo da
  conta), a Central de Ajuda (Conta e dados › Apoiar), **a tela inicial** e o
  resumo do fim do treino.
- **Na tela inicial, por decisão do dono** (2026-11-16b: "deixe na página
  inicial uma referência para apoiar"), é a segunda exceção à regra dela:
  `CartaoApoioInicio`, depois do treino de hoje e do convite do app Android,
  com "▶ Ver como" (o vídeo), "💛 Quero apoiar" e "Agora não" (5 dias,
  `treinolivre:apoioDepois`). Sem botão em degradê: o primário da tela
  continua sendo o Começar.
- **No fim do treino** (`CartaoApoioResumo`): postar no story (o mesmo
  story de antes, agora pedindo para marcar o @), compartilhar o app, curtir e
  seguir, apoiar, e o vídeo de como apoiar comprando.
- **O vídeo é o que ensina a apoiar pelo próprio app** (`APOIO.video`,
  2026-11-17c, pedido do dono): o primeiro ensinava pelos destaques do
  Instagram, e quem está no app já tem as lojas e o Pix na tela. O vídeo pelo
  Instagram fica para a divulgação fora do app; dentro, um vídeo só.
- **O vídeo** (`abrirVideoApoio`) vem em destaque logo abaixo da faixa da
  tela de apoio e em cima das lojas.
- O rodapé diz que o apoio é voluntário, não muda o acesso, e que compras
  podem gerar comissão de afiliado (a transparência que a lei e as lojas pedem).

## Português ou inglês (`IDIOMA`, `idioma-en.js`, `EscolhaIdioma`)

Pedido do dono (2026-11-02c): "quero a opção de escolher entre português do
Brasil ou inglês dos EUA; faça de forma otimizada". O app continua **escrito
em português**; o inglês é uma camada por cima, e é de propósito: reescrever
7 mil textos com chaves de tradução num arquivo sem build seria mexer em cada
tela do app pelo resultado que a camada já dá.

- **A escolha** fica em `localStorage["treinolivre:idioma"]` ("pt" ou "en"),
  lida no alto do primeiro script (`IDIOMA`, global). Trocar
  (`mudarIdioma`) grava e recarrega. `EscolhaIdioma` aparece em Ajustes ›
  Preferências e, pequeno, no topo da tela de entrar e da de aceitar os termos
  (quem não lê português precisa achar antes de criar a conta).
- **Quem usa em português não baixa nada a mais.** Só com "en" o primeiro
  script escreve `<script src="idioma-en.js">` (`document.write`, para entrar
  antes de o app desenhar e depois do catálogo). O `sw.js` guarda o arquivo:
  funciona offline.
- **`idioma-en.js`** tem o dicionário (`TEXTOS_EN`, texto exato → inglês), os
  moldes para o que tem número ou nome dentro (`MOLDES_EN`: "8 exercícios",
  "há 7 dias", "qua., 28 de out.", "Concluir a série 2 de X") e o motor: um
  `MutationObserver` que troca cada nó de texto e os atributos
  (placeholder, aria-label, title, alt) na hora em que o React desenha. Os
  exercícios usam o nome em inglês do catálogo (`en`).
- **Nunca meia frase.** Texto sem tradução fica inteiro em português. Frase
  composta (vírgulas, " · ", várias frases) só é traduzida se **todas** as
  partes tiverem tradução. Nome que é da pessoa (ficha, exercício próprio)
  fica como ela escreveu.
- **O que fica em português, de propósito**: o texto jurídico dos Termos
  (`translate="no"` nas seções; vale a versão em português, lei brasileira, e
  a tela diz isso em inglês; os cartões do resumo e as caixas são traduzidos
  para ajudar a ler), o que a pessoa escreve, e **a voz do Jarvis** (fala e
  ouve em português: o interpretador de voz é todo em português; os Ajustes
  dizem isso em inglês). Elemento com `translate="no"` ou `notranslate` não
  é traduzido.
- **Texto novo numa tela**: acrescente a tradução em `TEXTOS_EN` (ou um
  molde). A cobertura das telas principais foi medida colhendo os textos com o
  `navegador.js` (`--mostrar … --salvar arq.json`): 582 de 616 traduzidos, e
  o que faltou é nome próprio (Strong, Hevy, wger) ou já é igual em inglês.
  **Ainda não traduzidos**: os textos longos da Central de Ajuda, as histórias
  do Monster, Run!, as telas mais fundas (corredor, desafio, conectar
  aparelhos) e o painel do dono.
- **O Balance em inglês** (2026-11-27e): os 212 alimentos (na mesma ordem do
  catálogo), as combinações prontas, as porções (`porcaoEn`, `MEDIDAS_EN`:
  troca as palavras de medida e desiste se sobrar palavra em português), as
  partes de uma combinação ("Leite integral 250 ml" só com o nome traduzido),
  janelas, missões, níveis, medalhas, perfil e fontes. "Corrigir X" e "Tirar X"
  só valem com X traduzido ou nome com maiúscula (alimento), senão seria meia
  frase. A combinação sugerida já abre com o nome em inglês no campo. **Limite
  conhecido**: os números seguem o formato do Brasil (1.566 kcal, 3,1 L).
  **Alimento novo no catálogo ganha a tradução em `TEXTOS_EN`.**
- **A colheita do que falta** (`testes/colher-ingles.js`): com
  `--antes testes/firebase-falso.js --antes testes/entrar-dono.js --antes
  testes/colher-ingles.js`, o app abre em inglês e
  `--mostrar "JSON.stringify(window.__faltaIngles())"` lista o que continuou em
  português nas telas percorridas (o filtro pega acento e palavras comuns, então
  sai também algum falso positivo em inglês). Foi assim que o Balance foi de 245
  textos em português a zero.
- Coberto por `teste-idioma.js` (o dicionário, os moldes, "nunca meia
  frase", o carregamento só em inglês, o `sw.js`). No navegador:
  `--antes ingles.js` com `localStorage.setItem("treinolivre:idioma","en")`
  (o `navegador.js` agora serve o `idioma-en.js`).

## O ▶ e o descanso sobrevivem a sair do app (`CHAVE_RELOGIOS`)

Relato do dono (2026-11-02c): caminhando na esteira **sem Bluetooth** (o ▶
da série de tempo), saiu do app para trabalhar em outro e, na volta, a
caminhada tinha sido interrompida. O ▶ vivia só no estado da `TelaSessao`:
com o app atrás de outro por muito tempo o Android descarta a aba, e a tela do
treino volta do zero. O treino estava salvo; o ▶ e o descanso, não.

- **`treinolivre:relogios`** guarda o ▶ (`ei`, `si`, o `uid` do item,
  `inicio`, `fim`, se o app Android conduzia) e o descanso (`fim`,
  `total`), com o `inicio` da sessão para não valer em outro treino. É
  gravado a cada mudança (`gravarRelogiosSessao`) e lido na montagem
  (`lerRelogiosSessao`): o ▶ volta contando pelo relógio de parede, e se o
  tempo acabou lá fora, a série é marcada na volta. O exercício é achado pelo
  `uid` (pode ter mudado de lugar). Os km já ditos não são repetidos.
- **O porteiro devolve sempre a mesma árvore.** Ele trocava `app` por
  `<Fragment>{app}{aviso}</Fragment>` quando chegava um recado do dono ou o
  aviso de vencimento: o React desmontava o treino inteiro. Hoje é sempre o
  Fragment.
- Conferido no navegador: ▶ de 30 min começado 3 min antes da "aba
  descartada" volta com 26:52; começado 31 min antes, a série volta marcada.

## Os números do painel de usuários filtram a lista (`irParaLista`)

Pedido do dono (2026-11-02c). Os números já mudavam o filtro, mas
"entraram hoje" mostrava todos e "ativas em 7 dias" os liberados, e a lista
fica embaixo da cobrança: o toque parecia não fazer nada. Hoje cada número
tem o filtro dele (`hoje`, `ativos7` em `filtroConta`, e o
`resumoContas` conta pelos mesmos filtros: o número e a lista nunca
divergem), acende, rola até a lista, e a lista diz qual é ("Entraram hoje ·
1", com "Ver todas"). Os chips ganharam 📅 Hoje e 📈 7 dias.

## Quem entrou pela aprovação automática (`entrouAutomatico`, `entrouAuto`)

Pedido do dono (2026-11-05a): "com a aprovação automática eu não sei quem
entrou; crie a tela para mostrar quem entrou de forma automática".

- **Como se sabe, sem mudar as regras do Firebase**: toda liberação feita à
  mão grava `decididoEm` desde o primeiro painel (2026-10-28c). Conta que
  não é do dono, não está aguardando e não tem `decididoEm` nasceu
  "liberado" pela aprovação automática (`entrouAutomatico`). Como bloquear
  ou dar prazo depois grava `decididoEm`, **o painel do dono carimba
  `entrouAuto: true`** na conta na primeira vez que a vê (o dono grava o que
  quiser em `usuarios/`), e a origem não se perde.
- **"Novo"** é quem entrou depois da última visita do dono ao painel
  (`treinolivre:autoVisto`, no aparelho dele; `autoNovos`).
- **Onde aparece**: o aviso ao abrir o app, junto dos cadastros esperando
  ("🤖 2 contas novas entraram sozinhas ▶", contado pelo `Porteiro` e
  passado como `contaAuto`); no painel, o número "entraram sozinhas", o
  chip "🤖 Automáticos", o quadro "🤖 Quem entrou sozinho" dentro de "Como
  entram as contas novas" (os 5 últimos, com dia e hora e o selo "novo", e
  "Ver as contas" que filtra a lista) e, em cada conta, "🤖 Entrou pela
  aprovação automática". Só aparecem com a aprovação automática ligada ou
  com alguém que já entrou assim.
- Coberto por `teste-acesso.js` (quem conta, o carimbo valendo depois do
  bloqueio, o dono e quem espera fora, os novos, o número igual à lista). No
  navegador com o Firebase de mentira: o aviso ao abrir, o painel, o carimbo
  gravado só nas contas automáticas, e o aviso sumindo depois da visita.

## Os Termos de Uso (`TERMOS_USO`, `TelaAceiteTermos`, `termos.html`)

Pedido do dono (2026-10-29b): "faça o termo de uso com aceite no cadastro, bem
legal, que precise do aceite do usuário".

- **Um texto só, no primeiro script** (`TERMOS_USO`): o `resumo` (oito
  cartões com emoji, "o combinado em 1 minuto"), as quinze `secoes` (a 4,
  saúde, inclui o `AVISO_SAUDE.completo`) e as duas `caixas` de aceite
  (termos, privacidade e 18 anos; e a de saúde: o app não substitui o médico).
  O `termos.html` é a mesma coisa numa página, e o `teste-acesso.js`
  reprova se os dois divergirem: mudou o texto, refaça a página com ele.
- **Sem aceite, o app não abre.** No cadastro, "Criar minha conta" recusa sem
  as duas caixas marcadas. Quem já tinha conta, entrou num aparelho novo ou
  está com o porteiro desligado vê a `TelaAceiteTermos` (no `Porteiro`,
  antes do app; "Não aceito: sair"). Os modos escondidos do app Android
  passam direto, como no porteiro.
- **A versão manda.** O aceite guarda `{ v, em }` em
  `localStorage["treinolivre:termos"]`, e só vale o da `TERMOS_USO.versao`
  de agora. **Mudou algo que importa nos termos, suba a versão**: todo mundo
  vê "Os termos de uso mudaram" e aceita de novo.
- **Na conta também** (`termos`, `termosEm`, `gravarAceiteNaConta`), para o
  dono ter o registro: aparece no painel ("📜 Termos aceitos em …") e na
  planilha. Exige as **regras versão 3** (o dono publica no console); com as
  antigas a gravação é recusada calada e o aceite fica só no aparelho. Aceito
  em outro aparelho, a conta traz o aceite e a tela não aparece.
- Nos Ajustes, o cartão "Termos de Uso" diz quando foi aceito e abre o texto
  (`JanelaTermos`, que também abre do cadastro sem perder o que foi
  digitado).
- **Não é parecer jurídico**: é o que dá para escrever sem advogado. Quem
  oferece é "Carlos Jr. (Instagram @carlos.jr.81)"; o contato é o Instagram;
  o foro é o da cidade de quem usa (o Código de Defesa do Consumidor manda
  assim).
- O `navegador.js` entra com os termos aceitos; `--sem-termos` mostra a tela.
- **O histórico de aceites** (`aceites/` no Firestore, `registrarAceite`,
  `HistoricoAceites`; pedido do dono, 2026-10-29c: "salvar esse aceite no meu
  menu de usuário para consultar caso eu precise me defender; só eu terei
  acesso"). Cada aceite vira um documento `<conta>_<em>` com conta, e-mail,
  nome, versão, `em` (o celular), **`servidorEm` (a hora do Google, posta
  por `REQUEST_TIME` num `documents:commit`)**, onde (`de`: cadastro,
  tela, novos), aparelho, versão do app, navegador, as caixas marcadas e a
  impressão digital SHA-256 do texto (`impressaoTermos`). **As regras
  (versão 4)**: só a própria pessoa cria, com o próprio e-mail e a hora do
  servidor; só o dono lê; **ninguém altera nem apaga** pelo app, nem o dono
  (só pelo console). Fica mesmo com a conta apagada (a privacidade diz isso,
  LGPD art. 7º VI e 16). O aceite local guarda `reg`: enquanto não subir
  (sem rede, regras antigas), o porteiro tenta de novo a cada conferida.
  No painel: "📜 Histórico de aceites dos termos" e "ver o histórico" em cada
  conta, com busca, "Ver tudo o que foi registrado" e a planilha
  (`csvAceites`).
- **`termos-versoes/<versão>.txt` é o texto exato** de cada versão
  (`JSON.stringify(TERMOS_USO)`), e `sha256sum` dele tem de dar a impressão
  digital do aceite. **Nunca altere nem apague esses arquivos.** O
  `teste-acesso.js` reprova se o texto do app não for igual ao arquivo da
  versão de agora: mudou uma vírgula dos termos (ou do `AVISO_SAUDE`, que está
  dentro), suba `TERMOS_USO.versao` e crie o arquivo novo.
- **Regras versão 4 publicadas pelo dono e conferidas em 29/10/2026** com
  `node testes/prova-regras-firebase.js` (conta descartável, apagada no fim):
  registra o próprio aceite com a hora do servidor; é barrada sem a hora do
  servidor, em nome de outra conta, ao ler, listar, alterar e apagar aceites, e
  ao se liberar sozinha. Cada rodada deixa um aceite "Teste regras" no histórico.

## O profissional e os alunos (`TelaProfissional`, `CartaoMeuTreinador`, `CartaoProfissionaisDono`, regras v8, 2026-11-28za)

Pedido do dono: "muitos personal trainers estão usando o app para dar aula aos
alunos; amplie as funções para isso (a Wiki4Fit como base), crie as áreas e o
controle no meu menu de dono, para iPhone e Android". **É a ferramenta do
profissional, não o app orientando**: quem monta e manda o treino é o
profissional com CREF (Lei 9.696/1998), e ele aceita isso nas
`CONDICOES_PROFISSIONAL` (fora dos Termos de Uso, como as da assinatura).
**Na tela e na divulgação o nome é "profissional de Educação Física" ou
"treinador"; nunca "personal"** (a regra de *A defesa legal* continua; o
`teste-profissional.js` procura). Dá para dizer na divulgação que o público é
o que o mercado chama de personal trainer, sem chamar o app assim.

- **As cinco coleções do Firebase** (regras **versão 8**, que o dono precisa
  publicar no console; o `firebase/LEIA-ME.md` tem o passo):
  - `profissionais/{uid}`: o pedido (nome, CREF normalizado por
    `normalizarCref`, UF, WhatsApp, `condicoes`), criado "pendente" pela
    pessoa; **o status só o dono muda** (aprovado, recusado, bloqueado, com
    `motivo`, `limite` e `decididoEm`). Todo mundo com conta lê um (o aluno
    confere o nome e o CREF); a lista, só o dono.
  - `convites/{CÓDIGO}`: 6 letras sem as que se confundem (`LETRAS_CONVITE`),
    criado pelo profissional aprovado (a área cria sozinha na primeira vez).
    Link: `LINK_APP + "#aluno=" + código`; o raiz guarda em
    `treinolivre:conviteProf` e abre Ajustes › Meu treinador, que confere sozinho.
  - `vinculos/{prof}_{aluno}`: **quem cria é o aluno**, com o código de um
    profissional aprovado; ele decide o `consente` e pode sair ("saiu"). O
    profissional pausa, encerra, anota (`nota`) e marca até quando vai o
    plano do aluno com ele (`ate`, só controle dele: quem cobra o aluno é o
    profissional); não reativa quem saiu.
  - `entregas/{prof}_{aluno}_{em}`: o treino enviado, `pacote` em texto
    (`pacoteParaAluno`, v3: leva obs, descanso, bi-set e drops, que o
    `#prog=` não levava), `validade` (`VALIDADES_TREINO` 30/45/60/90 ou sem),
    `recado`. Só com o vínculo ativo; o aluno só marca `recebidaEm`.
  - `progresso/{prof}_{aluno}`: o resumo do aluno (`resumoProgressoAluno`:
    treinos em 7 e 30 dias, último, as 4 semanas, os 10 últimos com séries,
    volume, km e a maior carga, e o peso), **só com o consentimento**; desligar
    apaga. Nunca a localização, as fotos, as medidas nem o Body Balance (a
    privacidade diz isso). Sobe 3 s depois de cada mudança no histórico ou nas
    medidas, só quando mudou ou a cada 6 h (`treinolivre:progEnviado`).
- **O aluno** (`CartaoMeuTreinador` em Ajustes, `id="aj-treinador"`;
  `AvisosAluno` na tela inicial): o raiz sincroniza ao abrir e na volta ao app
  (no máximo a cada 15 min, `sincronizarAluno`, vínculos em cache em
  `treinolivre:alunoVinculos`). "📥 Receber o treino" passa pelo
  `aceitarProgramaRecebido(p, deProf)` (o programa leva `deProf`,
  `validade` e `entrega`, e o nome ganha " · Paula"); treino vencido avisa
  uma vez por dia. O botão de receber é um `blocoRelevo`, não degradê: o
  primário da tela inicial continua sendo o Começar.
- **O profissional** (aba `profissional`, `TelaProfissional`; entrada nos
  Ajustes e, aprovado, um atalho na tela inicial pelo `treinolivre:souProf`):
  os números que filtram (`resumoCarteira` e `filtroAluno` são a mesma régua:
  ativos, em dia, vencido, vence em 7 dias, sem treino, sumidos 7+ dias, plano
  vencendo, sem registros, fora da carteira; `situacaoAluno` dá a principal
  pela `ORDEM_SITUACAO_ALUNO`), o convite, a lista, a ficha do aluno
  (registros, treinos enviados com +30 dias e arquivar, enviar treino de um
  programa das próprias Fichas, controle), a planilha (`csvAlunos`) e
  **"🤖 Copiar a carteira para o ChatGPT ou o Claude"** (`textoCarteiraParaIA`,
  só o primeiro nome e a inicial: `nomeCurto`).
- **A integração com o ChatGPT e o Claude é copiar e colar, de propósito.**
  A da Wiki4Fit é um conector (MCP), que precisa de um servidor próprio que
  responda à IA com os dados da carteira: o projeto não tem servidor. Se um dia
  houver, o caminho é um servidor MCP lendo as mesmas coleções com a chave do
  profissional.
- **O dono** (`CartaoProfissionaisDono` no painel, depois da cobrança): os
  números, a chave **"Aluno de profissional aprovado entra sem pagar"**
  (`config/acesso.alunoViaProf`), o limite padrão de alunos
  (`limiteAlunos`; 0 é sem limite) e cada profissional com "🔎 Conferir no
  CONFEF" (abre `LINK_CONFEF` e copia o CREF), Aprovar, Recusar (com motivo),
  Bloquear, o limite próprio e a lista dos alunos.
- **O acesso do aluno pelo profissional** (`alunoLiberadoPorProf`): só com a
  chave ligada, vínculo ativo e profissional aprovado. O `Porteiro` só confere
  isso quando a conta seria barrada pela cobrança (uma leitura a mais, e só para
  quem precisa), e marca `viaProfAte` na conta guardada (vale sem rede pelos
  mesmos 7 dias). `planoDaConta` devolve o tipo **`profissional`** (depois do
  pago, antes do grátis), que entrou em `TIPOS_PLANO`, `resumoPlanos`,
  `LINHAS_TIPO` ("🎓 Alunos de profissional") e no painel (que marca as contas
  pela mesma régua ao carregar).
- **O limite de alunos é do app, não das regras** (as regras não contam): quem
  programa passa dele na própria cópia. Dito ao dono, como o do porteiro.
- **Android e iPhone**: é o mesmo site (o app Android é o Chrome em tela cheia,
  o iPhone usa pela tela de início); nada nativo foi preciso. Aviso de treino
  novo chega quando o aluno abre o app: push de verdade precisa de servidor.
- **Separado de quem treina sozinho** (2026-11-28zb, pedido do dono: "o app tem
  de funcionar do jeito que estava, e ter agora essas funções; bem separadinho").
  - **O ponto de volta**: o ramo `checkpoint-antes-profissional` no GitHub é o
    app da versão 2026-11-28z, antes de tudo isto (a etiqueta, `git tag`, foi
    recusada pelo proxy da sessão com 403; o ramo serve igual). Voltar:
    `git checkout checkpoint-antes-profissional -- .`, subir as três versões
    e publicar.
  - **A chave geral** `config/acesso.modoProf` (`areaProfLigada`, guardada
    pelo `Porteiro` em `treinolivre:modoProf`, com o evento
    `treinolivre:modoProf` quando muda): desligada, nenhuma tela, nenhuma
    leitura no servidor e nenhum acesso pelo profissional no porteiro; o dono
    vê sempre, para testar. **Nasceu desligada**: o dono liga depois de publicar
    as regras v8.
  - Ligada, os Ajustes mostram `SecaoProfAluno`: uma linha fechada para quem não
    usa a área (`usaAreaProf`: vínculo guardado, `treinolivre:souProf` ou
    convite à espera), aberta para quem usa. Quem não usa confere o servidor uma
    vez por dia (`treinolivre:profConferido`: o aluno ou o profissional num
    aparelho novo), quem usa a cada volta ao app. A conferida também lê o
    `profissionais/{uid}` dele.
- **Os planos do profissional** (`PLANOS_PROF_PADRAO`, `lerPlanosProf`,
  `CartaoPlanoProf`, `EditorPlanosProf`; o estudo de preço está em
  `loja/PRECOS-PROFISSIONAL.md`): Start 5 alunos R$ 19,90/179,90, Pro 20
  R$ 39,90/359,90, Equipe 50 R$ 69,90/629,90, Sem limite R$ 99,90/899,90. O
  dono muda os preços no painel (`config/acesso.planosProf`, texto JSON) e
  marca o plano de cada profissional (`plano`, `planoEm` em
  `profissionais/`), que dá o limite de alunos (o posto à mão vence). O
  profissional pede pela DM com a mensagem pronta (`textoPedidoPlanoProf`):
  não há cobrança automática do profissional.
- **A escada de 17/12/2026** (pedido do dono: "sem limite não existe"; faixas de
  200 a 1.000, com nomes e com os preços da sugestão): Start 5, Pro 20, Equipe 50,
  Sucesso 100 (id "livre", o antigo Sem limite), Elite 200, Arena 400, Titã 600,
  Olimpo 800 e Lenda 1.000, de R$ 19,90 a R$ 569,90 por mês, o preço por aluno
  caindo em toda a escada e o anual valendo 9 mensalidades
  (`loja/PRECOS-PROFISSIONAL.md`). A config mudou para `planosProf2`: os preços
  que o dono tinha salvo em `planosProf` deixaram de valer. **Não existe plano
  sem limite** (alunos ≥ 1). E **não existe vitalício à venda** (regra do dono,
  17/12/2026): `lerCobranca` força `ativo: false`, o editor não mostra a linha;
  quem já tem vitalício continua entrando.
- **O Duo** (2026-12-17b, pedido do dono: "crie o duo no app"): `tipo: "duo"`
  em `profissionais/` com o CREF em `cref` e o CRN em `crn` (`CONDICOES_DUO`,
  `CONSENTIMENTO_DUO`, `AREAS_PROF.duo`), e o vínculo com `area: "duo"`, que
  vale pelo treino e pela nutrição (`areaTem`). Só com as duas partes abertas
  (`parteProfLigada("duo")`, `profissionalEntra`). Na `TelaProfissional`, o
  seletor 🏋️ Treino / 🥗 Nutrição (`ladoDuo`, `treinolivre:ladoDuo`) troca o
  `nutri` da tela inteira com a mesma carteira; as entregas são filtradas pela
  área (sem área = treino) e o progresso do Duo leva o resumo da comida em
  `dados.nutri` (`publicarProgressoAluno`). Preço: `lerPlanosProf(cfg, "duo")`,
  a escada a 1,5× terminando em ,90, anual 9×. **Regras v15** (tipo duo, crn,
  area duo), publicadas pelo Actions. Coberto em `teste-profissional.js` e
  `teste-uso.js`; no navegador, a Paula como Duo nos dois lados e a Ana com os
  quatro passos. **Não validado num celular.**
- **O aluno do profissional entra sem pagar** (2026-12-17c, decisão do dono: "é
  bom argumento de vendas"): o padrão de `permissoesDoProf(...).gratis` é ligado
  (`config/acesso.alunoViaProf2`; o `alunoViaProf` antigo não vale mais), e só
  com o profissional com o plano em dia (`profComPlano`: `plano` marcado e
  `planoAte` no futuro; plano marcado antes, sem `planoAte`, vale). No painel,
  "+ 1 mês" e "+ 1 ano" somam ao `planoAte` (só o dono grava). O limite de
  alunos continua só no app (as regras não contam).
- **7 dias de teste** (2026-12-17b, pedido do dono): `lerCobranca` lê
  `testeDias2`; sem ele, `TESTE_DIAS_PADRAO` (7). O zero que estava salvo em
  `testeDias` deixou de valer; o editor grava `testeDias2`.
- **Recados, retorno do treino, atenção e lote** (2026-11-28zc, pedido do dono
  com o "prompt" de app para profissionais; a matriz do que existe, do que foi
  feito agora e do que depende de servidor está em **`profissional/MATRIZ.md`**):
  - `recados/{prof}_{aluno}_{em}` (regras **versão 9**, o dono publica):
    texto até 1000, só com o vínculo ativo, no próprio nome, ninguém altera,
    quem escreveu apaga. `ConversaRecados` na ficha do aluno (profissional) e
    em Meu treinador (aluno); `AvisosAluno` mostra o recado novo na tela
    inicial. O visto é do aparelho (`treinolivre:recadosVistos`). Sem
    notificação com o app fechado (push precisa de servidor).
  - O retorno do treino (`RETORNO_TREINO`, `RetornoTreinador`): só para
    quem tem vínculo ativo com o compartilhamento, no resumo do fim do treino;
    grava `fb` no registro e sobe no resumo (`ultimos[].fb`). **Não é nota
    de esforço da série**: a regra do dono ("só séries e repetições") continua.
  - `atencaoHoje`: regras explicáveis com peso (dor 6, vencido 5, recado 5,
    sem treinar 4-5, sem treino 4...), o cartão "🔔 Precisa de atenção hoje".
  - Envio em lote (`enviarPara`, `enviarLote`): cada aluno ganha um
    documento novo; o treino de antes não é reescrito (a versão recebida fica).
- **As duas partes, cada uma com a chave do dono** (2026-11-29a, pedido do dono:
  "ligar profissional e aluno, e depois a parte de treino, ligada ao personal,
  e a de nutrição, ligada a outro profissional; eu controlo o uso"):
  `config/acesso.modoProf` (a geral), `profTreino` e `profNutri`, guardadas
  pelo `Porteiro` em `treinolivre:modoProf` e `treinolivre:profPartes`
  ("t", "n"); `parteProfLigada(area)` e `algumaParteProf()` (o dono vê
  sempre). Parte desligada esconde o pedido, os vínculos, os avisos e a área.
  **Nasceram desligadas.**
- **O nutricionista** (`tipo: "nutri"` em `profissionais/`, regras **v10**):
  CRN (`normalizarCrn`: número, região 1 a 11, UF; vai no campo `cref`),
  `CONDICOES_NUTRI` (Lei 8.234/1991), `CONSENTIMENTO_NUTRI`, conferir no CFN
  (`LINK_CFN`). O vínculo e a entrega levam `area`. Na `TelaProfissional`
  (`nutri`): `ResumoNutriProf` (o dia a dia e `aderenciaMetas`, até 10%
  das kcal), `FormMetas` → `enviarMetas` (`metasParaPacote`: k, p, c, g,
  água, texto até 3000), sem Fichas e sem lote; os números e os selos falam de
  metas (`TEXTOS_SITUACAO_NUTRI`), e `atencaoHoje(..., nutri)` fala de
  anotar a comida. O resumo do paciente é `resumoNutriAluno` (só os totais de
  cada dia, nunca os nomes dos alimentos), publicado pelo mesmo
  `publicarProgressoAluno` (lê o `NUTRICAO_ATUAL`, ponteiro posto pelo
  raiz) quando o vínculo é de nutrição.
- **As metas entram no Body Balance**: "Usar no meu Body Balance" grava
  `perfil.metasNutri` ({k, p, c, g, agua, texto, nome, desde, ate}), e
  `metaDoDia(…, dia)` usa `metasNutriNoDia` no lugar da conta do app, só nos
  dias entre `desde` e `ate` (o passado não muda). O cartão "🥗 Metas do seu
  nutricionista" no Hoje mostra a orientação e "Voltar à conta do app". Número
  vazio fica com a conta do app. Com as metas valendo, o "espaço do treino"
  some (a meta não depende mais do gasto). O retorno do treino é só do
  profissional de treino.
- **Quem monta: o Jarvis ou o profissional** (2026-11-29b, pedido do dono: "o
  Jarvis, que é o ponto antes do profissional, ou o profissional; tem de ser uma
  chave"). `config/acesso.quemTreino` e `.quemNutri` ("jarvis" ou "prof";
  sem valor é "prof"), guardadas pelo `Porteiro` em `treinolivre:profQuem`
  ("T", "N" = Jarvis). `quemMonta(area)` vale para todos, o dono inclusive (para
  testar os dois). Com o Jarvis: o profissional não vê "Enviar um treino", "as
  metas" nem o lote (um aviso diz que nesta fase quem monta é o Jarvis), o aluno
  não recebe entregas novas daquela área, e `metasNutriNoDia` devolve nada (as
  metas guardadas voltam a valer quando a chave voltar ao profissional). O
  vínculo, o acompanhamento e os recados continuam. Com o profissional: o
  "Atualizar sozinho pela ciência" some do programa que veio dele (`deProf`):
  quem ajusta é ele. Sem regra nova no Firebase.
- **O quadro do dono é um passo a passo** (2026-11-29c, pedido do dono: "nunca
  usei essa parte; deixe tudo muito sugestivo, muito fácil"). `CartaoProfissionaisDono`:
  no topo "👉 Faça isto agora" (`proximoPassoDono`, puro: ligar, escolher a
  parte, aprovar quem espera, marcar o plano, divulgar, tudo em dia), com o
  botão que resolve ali mesmo; "❓ Como funciona?" em três quadros (treinador,
  você, alunos); os pedidos separados (esperando, aprovados, e os barrados
  atrás de um botão); e "⚙ Como você quer que funcione" em 5 passos com ✓
  (área, o que fica aberto, quem monta, se o aluno paga, os preços). O convite
  pronto para os profissionais é `TEXTO_CONVITE_PROF`. Também no painel do
  dono a tela diz "treinador", nunca "personal" (o teste procura).
- **O jeito do app, em quatro opções** (2026-11-29d, pedido do dono: "o sistema
  já funcionava sem profissional; de padrão abre sem treinador e sem
  nutricionista, e eu ligo quando precisar"). No topo do quadro, `MODOS_DONO`:
  🏠 Como sempre foi (padrão), 🏋️ Com treinador, 🥗 Com nutricionista e
  🏋️🥗 Com os dois. `modoDoDono(cfg)` lê as três chaves (área geral ligada sem
  parte nenhuma também é "como sempre foi") e `chavesDoModo(m, cfg)` grava as
  três de uma vez, sem mexer em quem monta. Cada troca pede confirmação (voltar
  diz quantos profissionais e alunos deixam de ver a área, e que nada é
  apagado). Com "como sempre foi", o resto do quadro some.
- **Cada pessoa no seu jeito** (2026-11-29e, pedido do dono: "não dá para mudar
  tudo para todo mundo; quero bem definido quem usa como sempre foi, com
  treinador, com nutricionista e com os dois"). **A chave do dono não muda
  ninguém: é a porta** (`MODOS_DONO`: 🔒 Fechada, padrão; Aberta para
  treinadores, para nutricionistas, para os dois). O jeito de cada pessoa sai
  dos vínculos ativos dela (`usoDaConta`: sempre, treino, nutri, ambos; o
  profissional aprovado é "prof"), e o painel mostra o quadro `CartaoUsos`
  ("🧭 Como cada pessoa usa o app", logo depois dos números; cada linha filtra
  a lista com `uso-<id>`), os chips na lista e o selo `SeloUso` em cada conta,
  com o nome do treinador e do nutricionista. O painel lê `profissionais/` e
  `vinculos/` sempre ao carregar (`pv`).
- **A marca do profissional** (2026-11-29f, pedido do dono: "o personal, o
  nutricionista ou a academia deixa personalizável a vinheta, o nome e o logo;
  sempre com a menção de que fui eu que desenvolvi"). `profissionais/{uid}`
  ganhou `marca` (até 40), `marcaLogo` (PNG quadrado de 256 px em data URL,
  até 200 mil letras, `logoQuadrado`) e `marcaEm`, que só ele grava (regras
  **v11**, o dono publica; o dono tira pelo painel: "🎨 Tirar a marca dele").
  `CartaoMarcaProf` na área do profissional (nome, logo, a caixa "tenho o
  direito de usar", "▶ Ver a vinheta"). O aluno: `sincronizarAluno` lê o
  pedido de cada profissional ativo (`vinculosParaMarca`: o treinador antes do
  nutricionista, só com a parte aberta; `marcaDoProf`: só aprovado e com nome)
  e guarda em `treinolivre:marca` (`guardarMarcaParceiro`, evento
  `treinolivre:marca`). `marcaAtiva()` só vale com `algumaParteProf()`.
  Onde aparece: `Abertura` → `AberturaMarca` (a do vídeo virou
  `AberturaVideo`), o topo da tela inicial (`Header` com `titulo` "Treino
  Livre"), `LogoBrilho` (vinheta e fecho do resumo), `videoLogo` e o crédito
  do vídeo do story, e a linha de crédito da imagem do story. **O crédito fica
  sempre**: `CREDITO_SISTEMA` ("Sistema Treino Livre · desenvolvido por Carlos
  Jr. (@…)") na vinheta e `CREDITO_CURTO` ("com Treino Livre · @…") nos
  outros; o teste cobra. A arte do fundo do resumo (o dono) continua: o aluno
  pode pôr a foto dele. **Não há tipo "academia"**: a academia entra pelo
  profissional responsável (CREF); a organização com papéis continua na matriz.
- **As permissões de cada profissional** (2026-11-29j, pedido do dono: "deveria
  ser específico por treinador e nutricionista"). A porta (`MODOS_DONO`)
  continua geral: é se a área existe. O resto virou **por profissional**, em
  `profissionais/{uid}`, que só o dono grava (as regras já deixavam; sem regra
  nova): `monta` ("prof" ou "jarvis"), `alunoGratis` e `podeMarca`. Campo
  ausente (ou null, o "↩ voltar ao padrão") segue o **padrão do dono**
  (`quemTreino`/`quemNutri`, `alunoViaProf` e o novo `marcaProf` em
  `config/acesso`), que vale para os novos e para quem ele não mexeu.
  `permissoesDoProf(p, cfg, area)` é a régua (com `proprio` e `padrao`);
  `alunoLiberadoPorProf` usa ela (o Porteiro confere o aluno sempre que a área
  está ligada, não só com `alunoViaProf`). No aluno, `sincronizarAluno` guarda
  a ficha de cada profissional ativo em `treinolivre:profInfo`, e
  `quemMontaProf(area, uid)` vence o `quemMonta` (entregas, metas pelo
  `metasNutri.prof`, e o programa pelo `deProfUid`). A marca: `marcaDoProf`
  barra `podeMarca === false`, e sem a ficha olha `treinolivre:marcaProf` (o
  Porteiro guarda o padrão). No painel: "🔑 O que ele pode fazer" em cada
  aprovado ("segue o seu padrão" ou "só dele"), e o "⚙ Como você quer que
  funcione" virou os padrões (com o passo da marca).
- **O dono não vê as telas dos alunos por engano** (2026-11-29i, relato do
  dono com print dos Ajustes: "essas frases me confundem, parece que é para os
  professores e os usuários, e não para mim"). `SecaoProfAluno` com `dono`:
  um cartão "🎓 Treinadores e nutricionistas" com "👑 Controlar os
  profissionais" (o Painel de usuários) e, discreto, "👀 Ver as telas que os
  alunos e os treinadores veem (teste)"; aberto, uma faixa amarela diz que é a
  visão deles. Para o dono nunca abre sozinho.
- **As cores da marca** (2026-11-29h, pedido do dono: "liga 1 cor e escolho,
  2 cores e escolho... personalizado para cada profissional"). `marcaCores` em
  `profissionais/{uid}` ("#rrggbb,#rrggbb", de 1 a 5, regras **v12**),
  `coresDoTexto`, `cores` na marca guardada. **O degradê da marca passa por
  uma variável**: `GRAD` é `var(--grad-marca, …)`, e por isso **nunca vai a
  um canvas**. `aplicarCoresMarca` lê as variáveis do tema na própria folha
  (`:root` e `[data-tema="claro"]`), troca as cores fixas da marca
  (`trocasDeCor`: #E1306C, #C21E58, #F58529, #DD2A7B, #8134AF e os rgba delas)
  e escreve por cima numa `<style id="cores-marca">`; `reaplicarCoresMarca`
  roda na abertura e nos eventos `treinolivre:marca` e `treinolivre:modoProf`.
  `coresDaMarca`: a 1ª é a principal (`--marca`, com contraste no escuro e
  no claro), todas fazem o degradê (uma só vira três tons dela), e cor clara é
  escurecida até o texto branco do botão ter contraste 2,6 (a tela avisa).
  `CORES_PREVIA` é a prévia do profissional ("👀 Ver o app com estas cores
  agora"), só no aparelho dele. **Ficam com as cores de sempre**: o que tem
  #E1306C escrito direto numa tela (ainda há uns 280) e a arte do resumo animado.
  **Regras v12 publicadas pelo dono em 29/11/2026** e conferidas com
  `node testes/prova-regras-prof.js` (22 de 22: grava marca, logo e 3 ou 5
  cores; recusa 6 cores, cor que não é código e logo que não é imagem).
- **O Jarvis vira extra, escolhido por aluno** (2026-11-30b, pedido do dono:
  "o treinador liga e desliga o Jarvis para alunos específicos; por padrão
  desligado, eu ligo como diferencial"). Substitui o "quem monta" do dono
  (29b) e o `monta` por profissional (29j): `quemMonta()` devolve sempre
  "prof". O dono libera o Jarvis por profissional (`jarvis` em
  `profissionais/{uid}`, o `monta: "jarvis"` antigo conta como liberado) ou
  para todos (`config/acesso.jarvisProf`, nasce desligado; o Porteiro guarda
  em `treinolivre:jarvisProf`); `permissoesDoProf(...).jarvis`. Liberado, o
  profissional escolhe no Controle do aluno (`monta` no vínculo, "prof" ou
  "jarvis"; `quemMontaAluno(liberado, vinculo)`). Com o Jarvis num aluno, o
  envio (e o lote) some para ele, e no app do aluno `quemMontaProf` vale
  "jarvis" (a sincronia guarda o efetivo em `treinolivre:profInfo`).
  **Regras v13** (o vínculo aceita `monta` do profissional): o dono publica.
- **O plano sob medida** (2026-11-30b, pedido do dono: preço por profissional):
  `plano: "pers"` com `planoNome`, `limite`, `precoMes`, `precoAno`
  (`PlanoNegociado` no painel, `planoProfDoProf`). Só ele vê no cartão do plano.
  Nada de "Personalizado" (tem "personal" dentro: o teste procura).
- **A academia** (2026-11-30c, pedido do dono, com prints do Next Fit: "o dono
  de academia controla os alunos e divulga a grade de aulas"; referências de
  mercado: Next Fit, Tecnofit, EVO (W12), Pacto e o app da Smart Fit; **só a
  função, nada de copiar nome, tela ou marca**). É o terceiro tipo de
  profissional (`tipo: "academia"`, `AREAS_PROF.academia`, `areaDoProf`,
  `areaV`), com `resp` (o responsável técnico) e o CREF dele
  (`CONDICOES_ACADEMIA`). Chave própria do dono (`config/acesso.profAcad`,
  `ChaveAcademiasDono` ao lado das quatro opções; letra "a" em
  `treinolivre:profPartes`). Na área dela: `CartaoPresencaAcademia`
  (check-ins, reservas, frequência de 30 dias, `frequenciaCheckins`),
  `CartaoGradeAcademia` (`grade` em texto JSON, `lerGrade`, `aulasDoDia`) e
  `CartaoMuralAcademia` (`mural`, `muralEm`, `endereco`, `horario`), mais a
  carteira e o envio de treino dos treinadores. O aluno: `MinhaAcademia`
  ("Você está em", na tela inicial), alimentada pela sincronia
  (`treinolivre:academias`), com a reserva (`reservas/<acad>_<aula>_<dia>_<aluno>`,
  `idReserva`) e o check-in (`checkins/<acad>_<aluno>_<em>`; não há catraca: é
  a palavra dele). **Sem financeiro nem contrato** (a mensalidade é com a
  academia) e **sem "avaliação física"** (a regra da defesa legal). Regras v13.
  Coberto por `teste-academia.js`; no navegador com o cenário (`__quem =
  "acad"`, a Revolution CT, e a Ana reservando o Spinning).
- **Mensalidade, contrato e medidas** (2026-11-30g, pedido do dono: "implemente
  o que ficou de fora": o financeiro, os contratos e a avaliação, que no app
  se chama **"Medidas do aluno"**: a expressão proibida continua fora). Para
  treinador, nutricionista e academia. No vínculo: `fin` (texto JSON: valor,
  dia, início, Pix e os pagos por mês; `lerFin`, `situacaoFin` com os meses
  em aberto, `resumoFin` do mês da carteira) e `medidasProf`
  (`lerMedidasProf`, `CAMPOS_MEDIDAS_PROF`), que o profissional grava; o
  modelo de contrato em `profissionais/` (`contrato`, `contratoEm`;
  `MODELO_CONTRATO`, `textoContrato` com {aluno} {profissional} {valor} {dia}
  {data}) e o aceite do aluno no vínculo (`contratoV` = o `contratoEm` aceito,
  `contratoEm`, `contratoNome`). Telas: `FinanceiroAluno`, `MedidasAlunoProf`
  (ficha do aluno), `CartaoFinanceiroProf`, `CartaoContratoProf` (área), e
  `ContaAlunoComProf` no "Meus profissionais" do aluno. **O app não cobra nem
  recebe**: é o controle do profissional. Regras **v14**. Coberto em
  `teste-academia.js`. Achado no teste: a 30b tinha perdido a linha
  `const jarvisLiberado` (a ficha do aluno caía); consertado.
- **As pastas do dono** (`PastasDono`, `pastasDoDono`, 2026-11-30c, pedido do
  dono: "como pastas e subpastas"): no topo do painel, 🏠 Início › Treinadores
  / Nutricionistas / Academias / Sem profissional › cada um › os alunos dele ›
  a pessoa (a quem mais está ligada, e "Abrir a conta na lista"), com o
  caminho clicável em cima.
- **Ainda não traduzido para o inglês** (como o painel do dono).
- **Lição desta sessão**: nunca passe código com aspas simples dentro de
  `node -e '…'` (o shell come as aspas; as regras v8 saíram quebradas assim).
  Escreva o script num arquivo.
- Coberto por `teste-profissional.js` (126 checagens). O cenário tem a nutricionista Nina (`window.__quem = "nutri"`), e `window.__profTreino` / `__profNutri = false` desligam cada parte. No navegador, com o
  `testes/cenario-profissional.js` (o dono, a Paula aprovada, o João pendente, a
  Ana vinculada e a Bia; `window.__quem` escolhe quem entra): a Ana recebe o
  treino com obs e descanso; a Paula vê a carteira e manda o Treino Avançado com
  45 dias; o dono aprova o João; com a cobrança ligada, zero dias de teste e a
  chave, a Ana entra e a Bia vê a tela de planos; a Bia entra com o código e o
  resumo sobe; a Bia pede o acesso de profissional. **Regras v10 publicadas
  pelo dono em 29/11/2026** e conferidas com `node testes/prova-regras-prof.js`
  (conta descartável, apagada no fim: pedido de nutricionista e de treino aceito,
  tipo errado, se aprovar, convite, entrega, vínculo e recado sem aprovação
  recusados, config só leitura). O fluxo com um profissional aprovado de verdade
  **não foi validado**, **nem num celular.**

## A vitrine dos profissionais e a comissão do dono (`TelaVitrine`, `CartaoVitrineProf`, `CartaoVitrineDono`, 2026-12-23b)

Pedido do dono: "um mural de anúncio dos treinadores e nutricionistas para os
alunos verem os serviços e contratarem pelo app; eu preciso monitorar isso e
ganhar percentual disso". Bloco puro "A VITRINE DOS PROFISSIONAIS" (antes do
`logoQuadrado`) e as telas logo depois. Coberto por `teste-vitrine.js`.

- **A chave do dono**: `config/acesso.vitrine` (o Porteiro guarda em
  `treinolivre:vitrine`, `vitrineLigada()`; o dono vê sempre) e a comissão
  `config/acesso.comissao` (`lerComissao`: padrão 10%, de 0 a 50).
- **O anúncio** (`anuncios/{uid}`): o profissional aprovado monta na área dele
  (título, sobre, cidade, UF, online ou presencial, até 6 serviços com preço e
  período em texto JSON, `lerServicos`), com o aceite das condições
  (`textoCondicoesVitrine`, `CONDICOES_VITRINE`). Nome, tipo, registro (CREF ou
  CRN) e logo saem da ficha dele (`profissionais/`). O dono suspende com motivo.
- **A foto do profissional** (`foto` no anúncio, `fotoAnuncio`, 2026-12-23c,
  pedido do dono; regras **v18**): recortada no meio, quadrada, 360 px, JPEG
  até 190 mil caracteres. Vem antes do logo no cartão e no detalhe.
- **A aba, o card e o link** (2026-12-23e, pedidos do dono): a aba `vitrine` na
  barra de baixo (ícone `sacola`, só com `vitrineLigada()`); "📲 Publicar o meu
  anúncio no Instagram" (`desenharCardAnuncio`: 1080×1920 com a foto, nome,
  registro, até 3 serviços, QR do `QR_LIB` e o crédito; pronto antes do toque,
  porque a janela de compartilhar exige o gesto); o link
  `linkDoAnuncio(uid)` = `#vitrine=<uid>`, guardado na abertura em
  `CHAVE_ABRIR_ANUNCIO` (sobrevive ao cadastro), que abre a vitrine no anúncio.
  E **todo card e vídeo publicado** (`compartilharImagem`, `compartilharVideo`)
  copia antes `linkParaPublicar()` (o link de indicação da pessoa, ou o do app)
  e avisa como pôr o adesivo de link (`AVISO_LINK_STORY`): o Instagram não deixa
  o app pôr o link sozinho. O card do anúncio passa o link dele (4º argumento).
- **O pedido** (`pedidos/<aluno>_<prof>_<em>`): o aluno pede um serviço
  (só a anúncio no ar, não suspenso, de profissional aprovado); o profissional
  aceita (manda o código do convite, `codigo`), recusa, e marca quanto recebeu
  (`valorPago`, que **soma** a cada pagamento do aluno). O aluno toca em
  "Começar com X": o código vai para `CHAVE_CONVITE_PROF` e o app abre Ajustes ›
  Meu treinador, que confere sozinho e pede o "Treinar com X" de sempre. "Já
  paguei" grava `alunoPagou` e `alunoValor` (para cruzar).
- **A comissão, sem gateway** (dito ao dono): o dinheiro do aluno vai ao
  profissional; a comissão (`comissaoDoPedido`, `devidaDoPedido` = o total
  menos o `comissaoValor` já confirmado) aparece na área dele com o Pix do dono
  (`pixCopiaECola`, txid VITRINE) e "Já paguei a comissão"
  (`comissaoInformada`); **só o dono confirma** (`comissaoPaga`,
  `comissaoValor`). O painel (`resumoPedidos`) soma o que passou pela vitrine,
  a receber, o recebido, por profissional, e os alertas para conferir: aceito
  há mais de 7 dias sem pagamento, o aluno diz que pagou e não está pago, o
  aluno diz mais do que o marcado, e quem já virou aluno pelo vínculo com o
  pedido sem pagamento. Divisão automática do dinheiro exigiria servidor (ex.:
  split do Mercado Pago).
- **Entradas**: o azulejo "Contratar um profissional" (ícone `sacola`) em
  `jeitos`, só com a vitrine ligada; a aba `vitrine`; o cartão na área do
  profissional (`#prof-vitrine`); o cartão no painel (`#painel-vitrine`).
- No navegador, com `testes/cenario-vitrine.js` (depois do
  `cenario-profissional.js`; `window.__pedidos`, `window.__semAnuncio`): a Bia
  pede, a Paula monta o anúncio, aceita, marca R$ 150 e vê a comissão de R$ 15
  com o Pix, o dono vê os números e os alertas e confirma. **Não validado num
  celular nem no Firebase de verdade.** Ainda sem tradução para o inglês.

## Avaliações, a primeira semana do teste e a volta de quem venceu (2026-12-24a)

Pedido do dono (escolheu 2, 3 e 4 da lista de ideias de vendas; o embaixador com
comissão foi recusado, e **o teste continua de 7 dias: não mude para 14**).

- **Avaliações na Vitrine** (`resumoAvaliacoes`, `lerAvaliacao`, `textoNotaAnuncio`,
  no bloco "A VITRINE DOS PROFISSIONAIS"; regras **v20**): `avaliacoes/<prof>_<aluno>`
  só com `vinculos/<prof>_<aluno>` existindo, nota inteira de 1 a 5, texto até 300,
  o profissional não se avalia, o autor muda a sua, o autor e o dono apagam. A média só
  a partir de 3 (`AVALIACAO_MIN_MEDIA`): antes disso, "N avaliações". Nunca avaliação
  inventada. Entradas: o anúncio aberto e "⭐ Avaliar" no pedido aceito.
- **A primeira semana do teste** (`PASSOS_TESTE`, `passosDoTeste`, `diaDoTeste`,
  `CartaoSemanaTeste`, na tela inicial só com `CONTA_ATUAL.plano.tipo === "teste"`):
  primeiro treino, a meta do Balance, uma refeição, 3 treinos no teste e o resumo animado
  (`treinolivre:viuResumo`, marcado pelo `ResumoAnimado`). Cada passo se marca pelo que
  a pessoa fez. "Não mostrar mais" grava `treinolivre:testeGuiaEsc`. O lembrete do dia é o
  próprio cartão ("Hoje: …"): sem servidor não há aviso com o app fechado.
- **A volta de quem venceu** (`volta`, `resumoGuardadoNoAparelho`, `textoGuardado`, na
  `TelaAssinatura`): quem já pagou e está sem plano vê "Que bom te ver de volta!", os
  treinos guardados (números reais do aparelho) e "Renovar o <plano de antes>", com esse
  plano já escolhido; a vitrine de propaganda some para quem já conhece o app.
- De carona: a `FaixaVencimento` ganhou a margem lateral e o botão Renovar sem esmagar o texto.
- Coberto em `teste-vitrine.js`. No navegador: a avaliação gravada (★ 4,7 (3)), o cartão do
  teste no dia 2 e a volta com 37 treinos. **Não validado num celular nem no Firebase de verdade.**

## A Galera: o mural dos treinos (`TelaGalera`, `PostMural`, `CartaoMuralDono`, regras v19, 2026-12-23h)

Pedido do dono: "deixe tudo voltado para uma rede social". Bloco puro "O MURAL DA
GALERA" (depois de "FIM DA VITRINE (telas)") e as telas logo depois. Coberto por
`teste-mural.js`; no navegador, com `testes/cenario-mural.js` (depois do
`cenario-vitrine.js`; `window.__muralVazio`).

- **A chave do dono**: `config/acesso.mural` (o Porteiro guarda em
  `treinolivre:mural`, `muralLigado()`; o dono vê sempre). No painel,
  `CartaoMuralDono` (`#painel-mural`): ligar/desligar e as denúncias, com
  "Tirar do ar" (apaga o post e as denúncias) e "Ignorar".
- **A navegação**: com o mural ligado, a aba **Galera** (ícone `galera`) toma o
  lugar de "Exercícios" na barra de baixo, e o catálogo abre por **Fichas ›
  Catálogo de exercícios** (`onCatalogo`). A Vitrine continua aba própria.
- **O post** (`mural/<autor>_<em>`): autor, nome, `prof` (o selo 🎓, que as
  regras só aceitam com o pedido de profissional aprovado; sem ele o app posta
  sem o selo), texto (500), foto (`fotoMural`: até 720 px, JPEG ≤190 mil
  letras), `resumo` (texto JSON de `resumoParaMural`: nome, minutos, volume,
  séries, km, recordes; **nunca a localização**), `em`, `nc` (comentários).
  Nada vai sem tocar em "Postar". No fim do treino, "📣 Postar no mural da
  galera" (`POSTAR_NO_MURAL`, ponteiro de módulo) abre a Galera com o treino.
- **Reações**: `r_<uid>` no próprio post (fogo, forca, palmas, amor;
  `contarReacoes`); as regras só deixam cada um mudar o próprio campo.
  **Comentários**: `comentarios/<post>__<autor>_<em>`, lidos ao abrir o 💬
  (quem comentou, quem postou e o dono apagam). **Denúncias**:
  `denuncias/<post>__<uid>`, uma por pessoa, só o dono lê. **Esconder**: "Não
  ver mais posts de X" fica no aparelho (`treinolivre:muralOcultos`).
- **Os anúncios da vitrine no meio** (`intercalarAnuncios`, um a cada 4 posts,
  girando): "Ver ›" abre o anúncio na aba Vitrine (a comissão do dono).
- **Quem lê e posta**: conta existente e não bloqueada (`contaAtiva()` nas
  regras). **O limite, dito ao dono**: quem está "pendente" ou sem plano pode
  postar se pular o app pelo REST (as regras não conhecem o plano pago).
- `contaApi.recentes(colecao, campo, limite)`: o `runQuery` com `orderBy` e
  `limit`. **Regras versão 19**, publicadas pelo Actions.
- **O aviso, a sequência, o perfil e o story** (2026-12-23i):
  `novidadesMeusPosts(posts, visto, uid)` compara as reações (sem a minha) e o
  `nc` dos meus posts com `treinolivre:muralVisto` (a primeira vez só guarda); o
  raiz confere ao abrir e na volta ao app (no máximo a cada 10 min, nunca no
  treino nem com a Galera aberta), e abrir a Galera zera. A sequência vai **dentro
  do `resumo`** (`seq`, de `sequenciaComFolga`): campo novo no post exigiria
  regra nova. O filtro `autor:<uid>` é o perfil (tocar no nome; "Meus posts").
  `desenharCardPost` + `BotaoInstagramPost` (no "⋯" do próprio post): o card fica
  pronto antes do toque e sai com `linkParaPublicar()`. A Galera e a Vitrine
  ganharam `TEXTOS_EN` e moldes.
- **O placar da semana** (2026-12-23j, `placarSemanaMural`): os posts com treino
  desde segunda, por pessoa (mais posts, depois mais minutos), os 3 primeiros no
  topo da Galera. Conta só o que o app carregou (`MURAL_POR_PAGINA` 60): com a
  página inteira dentro da semana, o total sai com "+".
- **Seguir e o perfil** (2026-12-23l): seguir é **só do aparelho**
  (`treinolivre:muralSeguindo`, `lerSeguindoMural`; ninguém fica sabendo, sem
  regra nova). O perfil (`perfilDoMural`: treinos, minutos, km, maior
  sequência, reações, pelos posts carregados) com "⭐ Seguir"; o filtro
  `seguindo`; e o aviso ao abrir o app junta os posts novos de quem sigo
  (`novosDeQuemSigo`, marca em `treinolivre:muralSegVisto`; a primeira vez só
  marca). Coberto em `teste-mural.js`.
- **A ficha no post** (2026-12-23m): o `resumo` leva `fi` (até 12
  `[id, séries, reps]` do catálogo, `compactarFichaMural`; o criado pela
  pessoa fica de fora; o JSON inteiro abaixo dos 1500 das regras), com a caixa
  "Deixar a galera copiar" marcada por padrão. O post mostra "📋 Copiar a ficha",
  que vira o pacote de sempre (`pacoteFichaMural`) e passa pelo
  `aceitarFichaRecebida`, com confirmação. Sem regra nova.
- **Quem seguir e a minha semana** (2026-12-23n): `sugestoesParaSeguir` (quem
  postou treino nos últimos 14 dias e não é seguido: treinos valem 3, reações até
  30, selo de profissional 4; no máximo 5), a faixa "⭐ Quem seguir" no topo do
  filtro Todos; `resumoSemanaPessoal` (do histórico do aparelho, segunda até
  agora) e `desenharCardSemana`/`BotaoCardSemana` ("📲 A minha semana no
  story", dentro do quadro da semana, com `linkParaPublicar()`).
- **O desafio da semana** (2026-12-23o, `desafioSemanaMural`,
  `MURAL_META_SEMANA` 3): postar 3 treinos de segunda a domingo; o meu progresso,
  quantos cumpriram e os dias que faltam, pelos posts carregados (nunca número
  inventado), dentro do quadro da semana; a 🏅 no placar para quem cumpriu.
- Ainda sem tradução para o inglês. **Não validado num celular nem no
  Firebase de verdade.**

### Os temas de cores (`PALETAS_APP`, `EscolhaPaleta`, 2026-12-23b)

Doze paletas (Treino Livre, Neon azul, Esmeralda, Fogo, Galáxia, Ouro, Oceano,
Pôr do sol e, a pedido do dono em 2026-12-23d, Rosa chiclete, Rosé, Lavanda e
Cerejeira) em Ajustes › Preferências › Cores do app, guardadas em
`treinolivre:paleta`. Entram pelo caminho das cores da marca
(`reaplicarCoresMarca`: `CORES_PREVIA || marca do profissional || paleta`), então o
fundo, as letras e o relevo continuam os do app, e a marca do profissional vence
o tema. O componente fica FORA do bloco `CHAVE_MARCA ... FIM DA MARCA` (o
`teste-profissional.js` lê o bloco como código puro).

**No relógio também** (2026-12-24b, pedido do dono): `coresParaRelogio()` (o
`grad` do `coresDaMarca` da prévia, da marca ou da paleta; lista vazia = as
cores de sempre) vai em `cr` na cópia do bolso (`snapshotBolso` → o
`painel` do `criarBolso`) e no estado da comida. No relógio, `Cores` (em
`Palco.kt`) virou `var` (`LARANJA`, `ROSA`, `ROXO` = primeira, do meio e
última do degradê), com `carregar` (prefs `relogio/tema`, no `onCreate` de
cada tela e no bloco) e `doCelular` (guarda e, se mudou, a tela faz
`recreate()`, porque os botões guardam o degradê de quando foram montados).
As cores que significam algo (descanso, verde, vermelho, ouro) não mudam. O
tema chega no próximo ✓ ou ao abrir o Balance. **Não validado num relógio.**

## O app pago (`lerCobranca`, `TelaAssinatura`, `CartaoCobranca`, `pagamentos/`)

Pedido do dono (2026-10-30a): "transformar o sistema em pago, com pagamentos
mensais, anuais, único e vitalício; uma chave principal no controle de usuários
para mudar de grátis para pago; confirmações de pagamento; cortesia para
usuários". **A chave nasceu desligada**: ninguém foi afetado.

- **A chave** é `cobranca` em `config/acesso` (o mesmo documento da
  aprovação automática: todos leem, só o dono grava), com `cobrancaDesde`
  (a hora em que foi ligada), `testeDias` (padrão 7), `planos` (texto
  JSON: o Firestore daqui só guarda texto, número e sim/não) e `pixChave`,
  `pixNome`, `pixCidade`. `lerCobranca` normaliza tudo: os quatro planos
  fixos (`PLANOS_PADRAO`: mensal 30 dias, anual 365, único 90, vitalício),
  link só `https://`, vitalício sem dias.
- **Quem entra com ela ligada** (`planoDaConta`, `situacaoConta(d, agora,
  cob)`): dono sempre; cortesia valendo; vitalício; `pagoAte` no futuro; ou
  no **teste**, que conta do cadastro **ou do dia em que a chave foi ligada**
  (o maior): quem já usava ganha o mesmo prazo que quem chega. Senão, situação
  `pagar` → fase `pagar` no `Porteiro` → `TelaAssinatura` no lugar do app.
  Desligada, `situacaoConta` é igual a antes (o teste cobra isso).
  Bloqueado e aguardando continuam como eram.
- **Sem servidor próprio, o Pix não avisa o app.** A pessoa escolhe o plano,
  paga pelo **Pix copia e cola gerado no aparelho** (`pixCopiaECola`: o BR
  Code do Banco Central, com valor e código do pagamento `txidPagamento`; o
  CRC confere com o exemplo do manual do BCB) ou pelo **link de pagamento** do
  plano (Mercado Pago, PagSeguro, Stripe...), aceita as
  `CONDICOES_ASSINATURA` e toca "Já paguei": vira um documento
  `pagamentos/<conta>_<em>` com status `informado` e a hora do servidor. O
  dono vê "💳 N pagamentos para confirmar" ao abrir o app, confere no extrato
  (o txid aparece na transação) e confirma: **um `documents:commit` grava o
  pagamento e o acesso da conta juntos** (`acessoPago`: soma ao período que
  ainda vale; usa os dias gravados no pagamento, não o plano de hoje). A tela
  de quem espera confere sozinha a cada 30 s e abre o app.
- **O comprovante** (2026-11-27n, pedido do dono: "um campo para anexarem o
  comprovante, que vem junto com a notificação, para eu conferir no banco e
  liberar"). Na tela de planos, "📎 Anexar o comprovante" (foto ou print viram
  JPEG de 1200 px; PDF até 650 KB, `conferirComprovante`), guardado em
  `comprovantes/<id do pagamento>` como data URL (até 900 mil letras,
  `dadosComprovanteValidos`). **Documento à parte de propósito**: o aviso
  do pagamento continua valendo com as regras antigas, e só o comprovante é
  recusado. No painel, cada pagamento para confirmar mostra o comprovante
  (`ComprovantePagamento`: a imagem, que amplia no toque, ou "Abrir o PDF").
  **Sem comprovante pelo app** (não anexou, falhou, ou regras antigas), a
  tela mostra "📩 Falta o comprovante: mande pela DM do Instagram", com o botão
  que copia a mensagem pronta (`textoDmComprovante`: plano, valor, código,
  conta) e abre `https://ig.me/m/<instagram>` (`linkDmInstagram`); o cartão
  do pagamento informado também tem o atalho. **Regras versão 6** em
  `firebase/firestore.rules`: a pessoa cria só o comprovante do próprio
  pagamento, com a hora do servidor; só ela e o dono leem, só o dono lista e
  apaga, ninguém altera. **O dono precisa publicá-las no console**; até lá o
  painel diz "publique as regras versão 6" e tudo segue pela DM. O Firebase de
  mentira tem `regrasAntigas` para ensaiar isso. Coberto em
  `teste-acesso.js`. **Não validado no Firebase de verdade.**
- **O QR do Pix** é o `qrcode-generator` 1.4.4 (MIT), do jsDelivr com SRI,
  só carregado na tela de planos; sem ele, o copia e cola continua.
- **As regras (versão 5)**: a pessoa só **cria** o próprio aviso (status
  `informado`, o próprio e-mail, a hora do servidor, campos fixos) e lê os
  próprios (`meusPagamentos` faz a consulta `conta == uid`, a única que as
  regras deixam); só o dono confirma, recusa e devolve; **ninguém apaga** (é o
  livro-caixa). O acesso pago (`pagoAte`, `vitalicio`, `plano`,
  `cortesia*`) mora em `usuarios/`, onde a pessoa já não podia mexer.
- **No painel**: o cartão "💰 Cobrança" (a chave, com a confirmação que diz
  quantas contas ficam sem plano e até quando vai o teste, e avisa se não há
  Pix nem link), "⚙ Planos, preços e Pix" (`EditorCobranca`, com um código
  Pix de exemplo para conferir no banco), "🎁 Cortesia para quem já usa",
  "Pagamentos para confirmar", e o `HistoricoPagamentos` (recebido no mês e
  no ano, filtros, busca, planilha `csvPagamentos`, recusar e "devolvi o
  dinheiro", que tira os dias daquele pagamento). Em cada conta: o plano
  (`textoPlanoConta`), "🎁 Dar/Tirar cortesia" (com prazo e motivo), "💳
  Registrar pagamento" (recebido por fora: grava e libera) e "Ver pagamentos".
  Filtros 💳 Pagantes, 🎁 Cortesia e Precisa pagar.
- **Para quem paga**: "Seu plano" e "Planos, renovar e meus pagamentos" no
  cartão da conta; um aviso por dia nos 5 dias antes de vencer; e **"💾 Baixar
  meus treinos (backup)"** na tela de planos e nas de vencido e bloqueado
  (`baixarBackupLocal`): os treinos são de quem treina, com ou sem acesso.
- **Sem rede**: a sessão guarda `cob` e `conta`, e o `liberadoSemRede`
  barra o plano que venceu offline.
- **Não há renovação automática** (não há cartão guardado nem servidor): as
  condições dizem isso, e o aviso de vencimento cobre a falta. As condições
  ficam **fora dos Termos de Uso** de propósito (mudar os termos faz todo mundo
  aceitar de novo); o aceite delas vai em cada pagamento (`condicoes`).
- **O limite, dito ao dono**: como no porteiro, quem programa pula a tela de
  planos na própria cópia do app; o que o servidor garante é a lista, os
  pagamentos e quem tem acesso pago.
- Coberto por `teste-acesso.js` (a chave desligada não muda nada, teste,
  pagar, cortesia, vitalício, sem rede, renovar somando, o Pix do BCB, o
  livro-caixa, as regras) e no navegador com o Firebase de mentira (que agora
  faz `commit` em lote e `runQuery`): a Bia barrada escolhe o plano e avisa;
  o dono vê o aviso, confirma, e a conta ganha `pagoAte`; ligar a chave;
  cortesia; registrar vitalício à mão; o aviso de vencimento.

### O preço de quem treina sozinho (2026-12-18a)

Pedido do dono: o mensal a **R$ 29,99**, com os outros na mesma proporção:
3 meses R$ 74,99 e anual R$ 224,99 (`PLANOS_PADRAO`). Os preços que ele tinha
salvo no painel ficavam em `config/acesso.planos`; a escolha nova mora em
`planos2` (o `EditorCobranca` grava ali). Do `planos` antigo continuam valendo
nome, dias, ligado e link; o preço não. Mesma solução do `planosProf2` e do
`testeDias2`: **preço padrão novo, chave nova**, senão o salvo vence calado.

**O menor preço é R$ 29,99, em qualquer modalidade** (regra do dono, 2026-12-18b;
`PRECO_MINIMO`, `comMinimo`): `lerCobranca`, `lerPlanosProf` e o plano sob
medida sobem para 29,99 qualquer preço maior que zero abaixo disso. A escada do
profissional subiu na mesma proporção: Start 5 R$ 29,99, Pro 20 R$ 59,99, Equipe
50 R$ 104,99, Sucesso 100 R$ 164,99, Elite 200 R$ 269,99, Arena 400 R$ 449,99,
Titã 600 R$ 599,99, Olimpo 800 R$ 739,99, Lenda 1.000 R$ 859,99 (anual 9×,
terminando em ,99); o Duo a 1,5× termina em ,99 (R$ 44,99 a R$ 1.289,99). A
config passou a `planosProf3`. **Os números citados na escada de 17/12, abaixo,
são o histórico**: o que vale é o `loja/PRECOS-PROFISSIONAL.md`.

## O acesso por plano e a vitrine de quem está de fora (`VITRINE_APP`, `VitrineApp`, 2026-11-26d)

Pedido do dono: "vou ligar o sistema de cobrança e não quero que ninguém tenha
acesso mais ao sistema, a não ser quem eu libere mediante pagamento ou
cortesia... na tela deles que não estão autorizados só apareça informações
sobre como ter acesso... uma propaganda sedutora que crie o desejo da pessoa
pagar". Ele pôs **zero dias de teste** no painel.

- **O zero atravessa inteiro.** `lerCobranca` só troca `testeDias` pelo padrão
  de 7 quando ele é `undefined` ou `null`; um zero gravado continua zero, e
  `planoDaConta` não abre janela nenhuma (`c.testeDias > 0 ? … : 0`). Com a
  chave ligada entram, e só, o dono, a cortesia valendo, o vitalício e o
  `pagoAte` no futuro. Cadastro novo — inclusive pela aprovação automática —
  nasce em `pagar`, e **sem rede também não entra** (`liberadoSemRede` olha a
  `cob` e a `conta` guardadas). Coberto em `teste-acesso.js`.
- **O limite continua o de sempre, e foi dito ao dono de novo:** o código é
  público e roda no aparelho, então quem programa pula a tela de planos na
  própria cópia. O que o servidor garante é a lista de usuários, os pagamentos
  e quem tem acesso pago. Quem já estava dentro com o app aberto só é barrado
  na conferida seguinte (no máximo 15 min), e um liberado sem rede tem os 7
  dias de `ACESSO_OFFLINE_MS` a partir da última conferida bem-sucedida.
- **A vitrine** (`VITRINE_APP`, dado no primeiro script; `VitrineApp`, acima
  da `TelaAssinatura`) aparece só com `barrado`, entre o cabeçalho e os
  planos, com o "Ver os planos ↓" rolando até o `planos-da-vitrine`. Seis
  blocos, na ordem que o dono pediu: Body Balance, treinos, Jarvis, aeróbico,
  relógio e aparelhos, resumo animado.
- **É a tela do app em que mais importa que cada frase seja verdade.** Número
  de gente inventado, depoimento de ninguém, "últimas vagas" e promessa de
  resultado são propaganda enganosa (CDC, art. 37) — a mesma regra do contador
  do *Apoie o Treino Livre*. Todo item é uma função que existe e que a pessoa
  encontra no primeiro dia, e nada ali diz "personal", "prescrição",
  "avaliação física" nem "plano alimentar". O `teste-acesso.js` reprova cada
  uma dessas palavras e as frases de pressa.
- **Sem botão em degradê na vitrine**: o primário da tela é o pagamento, lá
  embaixo (a regra de uma ação principal por tela). A vitrine leva o
  `<AvisoSaude />`, e o **"💾 Baixar meus treinos (backup)"** continua no pé:
  os treinos são de quem treina, com ou sem acesso.
- **Os alimentos novos** (pedido do dono): achocolatado em pó, leite com
  achocolatado (integral e desnatado), achocolatado pronto de caixinha,
  chocolate quente e leite condensado. **O nome fica genérico e as marcas vão
  só no `b`** (as palavras da busca): quem digita "nescau", "toddy",
  "nesquik" ou "moça" acha, e o app não apresenta os números como sendo os da
  marca — eles mudam com o fabricante, e o rodapé do catálogo já diz isso.

### Os tipos de usuário no painel (`tipoDaConta`, `resumoPlanos`, `CartaoTiposConta`, 2026-11-26h)

Pedido do dono: "no meu painel de controle melhore minha visão dos tipos de
usuários: os pagos, os que não estão pagos, os cortesia".

- **Cada conta entra num tipo só, e a soma fecha com o total da lista**
  (`resumoPlanos`: `dentro + fora === total`). Quadro que não fecha não serve
  para decidir nada, e o teste cobra isso. `tipoDaConta` devolve a situação
  quando ela manda (pendente, bloqueado, vencido, pagar) e, fora disso, o tipo
  do `planoDaConta` — **a mesma régua que deixa entrar ou barra**, e não uma
  segunda contagem que podia divergir dela. Bloqueado com plano pago continua
  contando como bloqueado: ele não entra.
- **O quadro** (`CartaoTiposConta`, acima do de cobrança): três números em
  cima (com acesso hoje, sem acesso hoje, pagaram) e uma linha por tipo
  (`LINHAS_TIPO`) com o número, a fatia do total e **o que aquilo quer dizer**
  — "está vendo a tela de planos", "usa sem pagar, por sua conta". Toda linha
  é um botão que filtra a lista embaixo (`irParaLista`): número sem caminho é
  relatório, não painel. Linha zerada some, menos Pagando e Precisa pagar com
  a cobrança ligada (o zero ali é informação).
- **Três recortes que viram trabalho**: quem **vence nos próximos 7 dias**
  (inclui o teste que acaba: também vai cair na tela de planos), quem **já
  pagou antes e está sem plano** (renovação atrasada — outra conversa) e quem
  **nunca pagou**. Os filtros `vencendo7`, `jaPagaram` e `nunca`.
- **Os filtros batem com os números**: todo tipo de `TIPOS_PLANO` virou filtro
  com o mesmo nome, pelo mesmo `tipoDaConta`. O `pagantes` (pago + vitalício)
  e o `pagar` de antes continuam como eram.
- **Nada de dinheiro aqui**: o quadro conta contas. Quanto entrou no mês e no
  ano continua no `HistoricoPagamentos`, que lê os pagamentos de verdade.
- Coberto por `teste-acesso.js` (162 checagens: a soma que fecha, cada tipo, o
  bloqueado com plano, a cobrança desligada, e cada filtro batendo com a sua
  contagem). No navegador, com o Firebase de mentira e onze contas de todos os
  tipos: o quadro inteiro e o filtro de cada linha.

## Quem está no teste entra sem liberação (2026-12-23k)

Pedido do dono: "quem está no teste entra direto sem liberação; bloqueie após os 7
dias". Com a cobrança ligada, `situacaoConta` dá "liberado" à conta "pendente"
cujo `planoDaConta` é "teste" (o porteiro entra, o painel mostra Liberado, e o
aviso de "cadastros esperando" não conta). Acabou o teste, volta a "pendente" e o
`pendenteSemPagar` manda à tela de planos. As travas do teste continuam: com
`semTeste` (e-mail não confirmado ou repetido) não há teste e não entra. Sem
rede, `liberadoSemRede` aceita a sessão "pendente" ainda no teste. Quem foi
liberado à mão com prazo e venceu junto com o teste vai à tela de planos (não à
de "venceu"), no porteiro. Coberto em `teste-acesso.js`.

## Pagar antes de pedir (`pendenteSemPagar`, `pendentesParaAvisar`, `liberaAoPagar`, 2026-12-14b)

Relato do dono, com print do Balance: "toda hora aparece alguém aguardando
liberação, e a pessoa não pagou ainda; que os usuários peçam depois do pagamento,
e o pedido para mim também; veja os casos de cortesia para não silenciar quem eu
possa liberar".

- **Quem**: com a cobrança ligada, a conta "pendente" (não liberada nem bloqueada)
  cujo `planoDaConta` dá "pagar" (sem cortesia, sem `pagoAte`, sem vitalício,
  fora do teste). Dono nunca.
- **Do lado da pessoa**: o `Porteiro` mostra a `TelaAssinatura` (fase "pagar",
  com a vitrine) em vez do "aguardando", com "O seu cadastro está feito. Escolha o
  plano e pague". O "Já paguei" cria o pagamento informado de sempre.
- **Do lado do dono**: o aviso "N cadastros esperando" conta só
  `pendentesParaAvisar` (quem espera e não precisa pagar antes: cobrança
  desligada, dentro do teste, com cortesia ou já pago). O aviso que chega é o de
  sempre, "💳 N pagamentos para confirmar".
- **Confirmar o pagamento libera** (`liberaAoPagar`, no `confirmarPagamento` e
  no `registrarPagamento`): pendente ou vencido vira `status: "liberado"` com
  `decididoEm`; bloqueado continua bloqueado.
- **A cortesia não fica calada**: a conta continua no filtro "Aguardando" do
  painel, e o cartão dela diz "💳 Ainda não pagou" com "🎁 Dar cortesia e
  liberar" (o `darCortesia` já libera quem espera).
- `situacaoConta` não mudou (o painel, os filtros e os tipos continuam iguais).
- **Mas o dono vê cada cadastro novo** (2026-12-14c, pedido dele: "sempre que
  uma pessoa se cadastrar eu preciso ver; a decisão de dar cortesia depende
  disso; a pessoa fica na tela de planos até pagar e eu liberar, ou eu dar a
  cortesia"). `cadastrosNovosSemPagar` (pendente sem pagar, criado depois da
  última visita ao painel, a mesma marca `treinolivre:autoVisto`) vira
  "🆕 N cadastros novos (na tela de planos)" no topo do app do dono
  (`contaNovos`), e o cartão da pessoa no painel ganha o selo "🆕 cadastro
  novo" junto do "Dar cortesia e liberar". Abrir o painel zera o aviso. A pessoa
  continua na tela de planos.
- Coberto em `teste-acesso.js`. No navegador, com o `painel-tipos.js`: o dono sem o
  aviso do Hugo (pendente sem pagar), o Hugo na tela de planos, e o cartão dele no
  painel com a cortesia. **Não validado no Firebase de verdade.**

- **O plano pago vence o prazo manual** (2026-12-14d, relato do dono: liberou
  o Kauã por 30 dias, ele pagou, e o painel mostrava "Liberado até 13/01/2027"
  junto de "Mensal até 13/01/2028"). O `ate` do status continuava valendo e
  o `situacaoConta` daria "vencido" com o plano pago. Hoje `pagoValendo`
  (vitalício ou `pagoAte` no futuro) impede o vencido, o `liberaAoPagar` tira
  o `ate` de quem já estava liberado com prazo, e o "Liberado até" some do
  painel e dos Ajustes enquanto o plano pago vale.
- **Corrigir o vencimento** (2026-12-14e: o dono disse que o Kauã pagou 30 dias,
  e o painel mostrava o plano até 13/01/2028). Em "⋯ Mais opções" de quem tem
  `pagoAte`, "📅 Corrigir o vencimento" grava a data escolhida
  (`fimDoDiaDeTexto`, o fim do dia local) e tira o `ate` manual; com o prazo
  da liberação, um botão o usa como data. Os botões de "Registrar pagamento" e
  os pagamentos para confirmar mostram os dias, e o editor de planos avisa
  dias fora do comum (`diasForaDoComum`, `DIAS_ESPERADOS_PLANO`). A causa
  dos 395 dias não foi achada no código (um plano anual somado, ou o Mensal com
  dias errados em "⚙ Planos").

## Vendas: a atendente, a indicação e as travas do teste (2026-12-17d e 17e)

Pedido do dono: "o gargalo é vendas, não tenho equipe; bots que passem as
primeiras informações, captem e fechem vendas com os planos existentes, e me
acionem quando não souberem"; e, no meio do trabalho, "travas que impeçam
usar vários e-mails para ganhar vários testes de 7 dias, e outras brechas".
Ele escolheu **sem custo adicional** e **sem anúncio pago**. O plano de vendas
inteiro (diagnóstico, metodologias, roteiros, calendário, textos dos robôs do
Instagram e do WhatsApp Business) é o artifact "Plano de vendas".

- **O número do dono NUNCA aparece** (decisão dele, 17/12/2026: "senão perco
  minha paz, é o meu número pessoal"). Foi posto na 17d e tirado na 17e; o
  `teste-vendas.js` reprova se voltar. Quem fala com o dono fala pelo direct do
  Instagram (`falarComDono(texto)`: copia a mensagem e abre `ig.me/m/`).
  **Os canais de comunicação do Treino Livre são o próprio app e o Instagram**
  (decisão dele, 17/12/2026): nada de WhatsApp na atendente, na página de
  atendimento, nos carrosséis, nas legendas nem no guia do ChatGPT. A
  indicação usa o compartilhar do celular (17f).
  **Entre eles continua o WhatsApp** (decisão dele, mesma data): o convite do
  profissional aos alunos (`ConviteEmLote`, `wa.me/<fone do aluno>`) e as
  mensagens entre aluno, treinador, nutricionista e academia ficam como eram.
  A regra vale só para o contato com o dono/Treino Livre.
- **A atendente** (bloco puro A ATENDENTE DE VENDAS, `ASSUNTOS_VENDAS`,
  `responderVendas`, `AtendenteVendas`): primeiro as perguntas frequentes, no
  aparelho, sem custo; o que não casar vai à IA do app (`pedidoAtendenteIA`,
  com os preços de agora no pedido, e `lerRespostaAtendente` descarta resposta
  com "grátis", "personal", prescrição ou promessa); sem IA ou sem resposta,
  "chamar o Carlos" abre o direct do Instagram com a dúvida copiada (`textoWhatsVendas`, `falarComDono`).
  Saúde, dor e remédio vão sempre para "procure o médico" + o Carlos. Fica na
  tela de planos (`TelaAssinatura`) e na página de atendimento. **Assunto ou
  preço novo entra em `ASSUNTOS_VENDAS`**; os preços saem de `ctxVendas`
  (config lida pelo porteiro em `CFG_VENDAS`, senão os padrões).
- **A página de atendimento** (`MODO_ATENDIMENTO`, `?atendimento=sozinho|treinador|nutri|duo|academia`,
  `PaginaAtendimento`, `OFERTAS_PUBLICO`): o link da bio. Sem porteiro, sem
  conta; os preços são os padrões (a config só é lida com conta).
- **A indicação** (`linkIndicacao` → `#indica=<uid>`, guardado em
  `treinolivre:indicadoPor` na abertura e gravado como `indicadoPor` no
  cadastro): ao confirmar (ou registrar) o **primeiro** pagamento da conta
  indicada, o mesmo commit dá 30 dias a quem indicou (`bonusIndicacao`,
  `BONUS_INDICACAO_DIAS`, com `aviso` e `indicacoes`) e marca `indicacaoPaga`.
  Não vale entre contas do mesmo aparelho, da mesma impressão ou do mesmo
  e-mail sem disfarces. Cartão `CartaoIndique` nos Ajustes.
  **Só ganha quem está com o plano pago ativo** (regra do dono, 2026-12-17g:
  `indicacaoValendo`, vitalício ou `pagoAte` no futuro na hora da confirmação;
  teste e cortesia não contam), e a pessoa indicada precisa fechar um plano.
  Sem plano ativo, `bonusIndicacao` devolve nada e a conta indicada **não** é
  marcada: o mês vale no próximo pagamento dela feito com o plano de quem
  indicou em dia. O cartão avisa quem não tem plano ativo, e o painel do dono
  diz "quem indicou está sem plano pago ativo".
- **As travas do teste** (bloco puro AS TRAVAS DO TESTE, `conferirTeste` no
  porteiro, só para quem estaria no teste):
  - o teste começa só com o **e-mail confirmado** (o cadastro manda o e-mail de
    confirmação a todos; `AvisoSemTeste` com "Já confirmei" e "Mandar de novo");
  - vale **uma vez por e-mail sem disfarces** (`emailCanonico`: pontos e
    "+qualquer" do Gmail) e **por aparelho** (`idDoAparelho`: localStorage +
    cookie `tlAp`), marcados em `testes/` (`e_`<hash do e-mail>, `a_`<aparelho>):
    o primeiro a chegar fica com eles; apagar a conta e criar de novo não dá
    outro teste;
  - e-mail de caixa temporária não cria conta (`emailDescartavel`);
  - a hora do servidor vence o relógio do celular atrasado (`anotarHoraServidor`
    em toda resposta do Firestore, `agoraConfiavel` no porteiro), e as regras
    só aceitam `criadoEm` com até 10 min da hora do servidor;
  - a **impressão do navegador** (`textoImpressao`) só avisa o dono ("👀
    Navegador igual ao de…"), nunca tira o teste: celulares do mesmo modelo
    podem ter a mesma;
  - o painel marca `semTeste` pelo mesmo critério (`marcarTestesRepetidos`).
  - **O limite, dito ao dono**: quem programa pula isto na própria cópia, e quem
    limpa os dados do navegador ganha um aparelho "novo" (mas precisa de outro
    e-mail confirmado). Quem já estava no teste quando isto saiu precisa
    confirmar o e-mail para continuar nele.
- **Regras versão 16** (`testes/`, os campos `indicadoPor`, `aparelhoId`,
  `impressao`, e o `criadoEm` perto da hora do servidor), publicadas pelo Actions.
- Coberto por `teste-vendas.js`. No navegador, com `testes/cenario-vendas.js`
  (`window.__caso` = "email", "repetido" ou "ok"): os três caminhos, e a página
  `?atendimento=treinador` com a atendente. **Não validado num celular.**

## O treinador e o aluno entram pela tela de planos (`EntrarPeloProfissional`, `profissionalEntra`, 2026-12-16a)

Achado ao montar os vídeos de passo a passo (pedido do dono: "se no teste não
estiver intuitivo, já corrija o sistema"). Com a cobrança ligada, a conta nova
cai na tela de planos, e o pedido de profissional e o código do treinador só
existiam **dentro** do app: o treinador novo e o aluno do link ficavam presos.

- **A porta na tela de planos** (`EntrarPeloProfissional`, acima da vitrine, só
  com `contaProfLigada() && algumaParteProf()`): "🔑 Tenho o código do meu
  treinador" (código já preenchido; grava o vínculo como o `CartaoMeuTreinador`,
  limpa o código e o `#aluno=`, marca `treinolivre:perfilUso` "aluno") e "🏋️ Sou
  treinador…" (`<CartaoProfissional naEntrada />`, com o formulário já aberto).
  Com o pedido pendente, a tela confere sozinha a cada 30 s.
- **O porteiro deixa entrar** o profissional aprovado (`profissionalEntra`: a
  parte dele aberta no config) e o aluno com vínculo ativo, também com a conta
  "pendente"; `situacaoConta` dá "liberado" a pendente com `viaProfAte` no
  futuro (o painel marca os dois ao carregar: o "aguardando" não os conta).
- **O código do link** (`#aluno=`) é guardado já na abertura (no script, perto do
  `CHAVE_CONVITE_PROF`), e o cadastro diz "Você veio pelo convite do seu
  treinador". O texto do cadastro diz que vale para treinador também.
- **O aceite dos termos do cadastro** não pede de novo ao entrar (`setAceito`).
- **O dono** recebe "🎓 N profissionais pedindo acesso: conferir e aprovar ▶"
  (`contaProf`, rola até `#painel-prof`); quem pediu acesso, o profissional
  aprovado e os alunos dele saem do "cadastros novos" e do "esperando".
- **A área do profissional sem alunos** põe o convite no topo ("Comece por aqui")
  no lugar dos 9 números zerados; o lote virou "Convidar vários alunos de uma
  vez (lista ou planilha)"; "Precisa de atenção hoje" ganhou "📤 Mandar o
  primeiro treino para os N sem treino" (abre o lote já marcado).
- **O programa do treinador** (`deProf`) mostra no detalhe de quem é e até
  quando vale, sem o ajuste automático nem a ênfase (como já era na lista).
- Coberto em `teste-profissional.js` e `teste-acesso.js`.

## Os vídeos de passo a passo (`material/estudio.js`, `material/gravar-passos.js`, `material/roteiros/`)

Pedido do dono: vídeos navegando nas telas reais, narrados e animados, na visão
do treinador, do aluno e do dono. **Telas de verdade, não slides**:

- `node material/estudio.js material/roteiros/treinador.js pasta` abre o app
  (o `index.html` com o Firebase de mentira e o cenário `cenario-video.js`:
  cobrança ligada, zero dias de teste, as áreas abertas), segue o roteiro como
  uma pessoa (preencher, marcar, clicar, escolher, trocar de conta, abrir o
  link de convite) e guarda a foto de cada passo, onde o dedo toca e a fala.
  `--explorar` só imprime o texto de cada tela. Passo `oculto` acontece sem ir
  para o vídeo (o dono aprovando no vídeo do treinador, por exemplo).
- `node material/gravar-passos.js roteiro pasta saida.mp4` monta o vídeo
  1080×1920: abertura com o logo, o celular desenhado com a tela, zoom no alvo,
  o anel e o dedo tocando, o texto digitado aparecendo, a legenda e a narração
  (`narrar.js`, 1,12× mais ligeira), a música do resumo abaixando sob a voz, e
  o fecho com a recapitulação. `--previa` tira alguns quadros soltos.
- **O vídeo do dono não vai para o repositório** (é o painel de controle): vai só
  para o Google Drive dele, como o manual do dono.
- **A voz neural e a música** (2026-12-17, reels de divulgação): com
  `VOZ_NEURAL=pt-BR-ThalitaMultilingualNeural` (e `VOZ_RITMO`, `VOZ_TOM`) o
  `narrar.js` usa a voz neural da Microsoft (pip `edge-tts`, pelo proxy, com
  `SSL_CERT_FILE=/root/.ccr/ca-bundle.crt`; precisa do host
  `speech.platform.bing.com`, liberado no ambiente "Treino-Livre"); sem ela, a
  do tradutor do Google. `--sem-musica` tira a música do resumo: **nos reels a
  música entra no Instagram, da biblioteca liberada para uso comercial** (música
  comercial de rádio silencia ou derruba o vídeo de conta comercial). Os
  roteiros dos reels são `reel-atendente.js`, `reel-treino.js` e `reel-indique.js`.
- **O banco de ganchos é obrigatório** (2026-12-27, pedido do dono): todo
  comercial, Reel ou vídeo de captação parte de `divulgacao/comerciais/GANCHOS.md`
  (30 formatos, 90 exemplos; base, não limite) e segue os 10 passos e as 5
  perguntas de aprovação de `divulgacao/comerciais/LEIA-ME.md` (três aberturas
  de formatos diferentes, a escolhida provada pela tela real nos 3 primeiros
  segundos, função virando benefício, chamada do público com a oferta vigente).
  Cada abertura usada entra em `divulgacao/comerciais/ganchos-usados.md`, e
  vídeo novo não repete abertura nem take. Alternar públicos (sozinho,
  musculação, corredor, treinador, nutricionista, academia). Não existe voz
  clonada do Carlos no projeto: usa-se a neural até ele fornecer a dele.
- **Os comerciais cinematográficos** (2026-12-24, `material/comercial.py`,
  roteiros em `material/comerciais/*.json`, vídeos e guia em `divulgacao/comerciais/`):
  cenas de treino do dono com câmera lenta curta, cor de cinema, faixas pretas,
  soco de zoom e falha de cor nos cortes, telas reais num celular desenhado, e
  cartões com o título batendo. **Nos comerciais, só música eletrônica** (regra
  do dono), das pastas de música do Drive dele, com o crédito na legenda e a
  versão SEM-MUSICA para o caso de o Instagram silenciar. Ganchos de desafio
  ("Testa por 7 dias. Depois, duvido você treinar sem ele"), nunca depoimento
  inventado. `material/trilha-eletronica.py` faz uma trilha própria se precisar.
- **A REGRA DO SOM** (`material/mixar.js`, 2026-12-23, relato do dono: num reel
  a música cobriu a narração; o da segunda-feira tinha a batida só 1,6 LU abaixo
  da voz). Todo vídeo com música passa por `mixarComMusica`: voz em -14 LUFS,
  música em -30 LUFS, sidechain sob a fala, e a conferência por janelas de 0,4 s
  (voz ≥ 18 dB acima sob a fala na mediana, ≥ 12 nas piores, música ≥ 10 dB
  abaixo da fala entre as frases); não passou, a música desce 4 dB e mede de
  novo, e depois de 4 tentativas **o vídeo não sai**. O `gravar-passos.js
  --musica` já usa; `node material/mixar.js remixar sem-musica.mp4 trilha saida.mp4`
  refaz um vídeo. **Mixagem nova de vídeo nunca soma música sem passar por aqui.**
  Para o ChatGPT, o documento "REGRA DO SOM" na pasta de automação do Instagram
  (música do Instagram em no máximo 10-15% sobre os "SEM-MUSICA", nada por cima
  dos que já têm música).
- **Mudou a tela, refaça o vídeo**: os dois comandos acima, e o roteiro só muda
  se o texto dos botões mudou.
- **Os cinco públicos** (2026-12-16b): `treinador.js`, `aluno.js`, `sozinho.js`
  (do plano pago pelo Pix ao treino montado e ao Body Balance), `nutricionista.js`
  e `academia.js`. Todos mostram a escolha do plano (pedido do dono: "não vi onde
  eles escolhem o plano"). `conta` com `novo: true` troca de conta sem pular o
  questionário de saúde; `alunosEntram(email, n, area)` liga os alunos a um
  treinador, nutricionista ou academia. `TELA_N`/`TELA_DE` mudam quanto do texto
  da tela o `--explorar` imprime. Aula de academia no roteiro: a hora tem de ser
  depois da hora em que se grava (senão "já foi").
- **O que os vídeos acharam e foi corrigido (2026-12-16b)**: a área da
  nutricionista falava "alunos" e "sem treino" (`AL` na `TelaProfissional`,
  `al` no `ConviteEmLote`, `qa` no `CartaoPlanoProf`); o paciente só de
  nutricionista via "faça o primeiro treino"; o aluno de academia, "receba o
  treino" (agora `academia`, marcado pelo `CHAVE_CHECKIN`); o plano do
  profissional era só uma DM (agora mensal ou anual, Pix copia e cola e "Já
  paguei", e o dono marca o plano como antes); e num aparelho novo o atalho da
  área só aparecia na volta seguinte ao app (o `setSouProf` lia antes de a
  sincronia acabar).

## O lembrete de vencimento (`tempoDePlano`, `avisoDeVencimento`, `FaixaVencimento`, 2026-11-26f)

Pedido do dono: "faça um lembrete de vencimento para os usuários não deixarem
vencer seu plano de uso, e deixe aviso de quanto tempo ainda resta na
assinatura para ele lembrar de realizar o pagamento antes do vencimento".

- **`tempoDePlano(p, agora)`** (bloco puro, ao lado do `textoPlanoConta`): o
  `ate` é sempre o fim do dia (`fimDoDia`), então o dia de hoje conta
  inteiro — faltar 0 dia é **vencer hoje**, não ter vencido. Devolve `dias`,
  `texto` ("faltam 12 dias"), `frase` ("O seu acesso vence amanhã": a frase
  solta não encaixa em toda tela) e `urg` (ok > 15, atencao ≤ 15, perto ≤ 5,
  amanha ≤ 1, venceu). `corDoVencimento` traduz a urgência em cor, pela regra
  de *A cor significa alguma coisa*: vermelho só no fim.
- **Os avisos escalonam** (`avisoDeVencimento`, `DIAS_AVISO_VENCE` = 15, 10,
  7, e depois todo dia de 5 a 0), **um por dia** (`treinolivre:avisoVence`,
  a mesma chave de antes). Um aviso por dia o mês inteiro vira paisagem, e aí
  no último dia ninguém mais vê. Antes só avisava nos 5 últimos dias.
- **O tempo que resta fica à vista sempre**, no cartão da conta (Ajustes ›
  Sua conta): "⏳ Faltam 12 dias", e no plano pago a linha que diz que a
  **renovação não é automática** (não há cartão guardado nem cobrança
  recorrente: é o que as `CONDICOES_ASSINATURA` já dizem) e que renovando
  antes os dias que faltam são somados (`acessoPago`). Vitalício diz "♾ Sem
  data para acabar".
- **A faixa no topo** (`FaixaVencimento`) só aparece com 5 dias ou menos, fora
  do treino, com "Renovar" e um ✕ que a esconde por hoje
  (`treinolivre:faixaVence`). Faixa que aparece o mês inteiro deixa de ser
  lida — e a tela inicial continua enxuta.
- **Nada de pressa inventada**: não há contagem regressiva em segundos, oferta
  que acaba nem desconto de última hora. O número é o do próprio plano da
  pessoa, e é a mesma conta do painel do dono.
- Coberto por `teste-acesso.js` (147 checagens: o dia de hoje inteiro, cada
  faixa de urgência, os dias marcados, o aviso diário no fim, um por dia, o
  vencido que não é lembrete e sim a tela de vencido). No navegador, com a
  sessão guardada de um plano que vence em 3 dias: a faixa no topo e o cartão
  da conta. **Não validado num aparelho.**

## Entrar com o Google (`entrarGoogle`, `googleClientId`)

Pedido do dono (2026-10-30a): "cadastro a partir da conta do Google".
- **Sem o SDK do Firebase**: o botão é o do Google (Google Identity
  Services, `accounts.google.com/gsi/client`, carregado só na tela de
  entrar), que entrega um id_token; `accounts:signInWithIdp` troca por uma
  conta do Firebase. Daí em diante é igual ao e-mail e senha (o cadastro
  nasce "pendente" com o nome do Google, e os termos são pedidos na tela de
  aceite se não foram marcados antes).
- **O id do cliente vem do projeto** (`accounts:createAuthUri`: o endereço
  de login que o Firebase monta traz o `client_id`; o `getProjectConfig`
  não traz, e a primeira versão nunca mostrava o botão): o botão
  aparece sozinho quando o dono liga o Google no Firebase, sem publicar nada.
  O passo a passo (ligar o provedor e pôr `https://carlosjr81.github.io` nas
  origens do cliente OAuth) está no `firebase/LEIA-ME.md`.
- E-mail que já tem conta com senha: o Firebase pede confirmação
  (`needConfirmation`) e a tela manda entrar com a senha.
- O `sw.js` deixa `accounts.google.com` e `www.googleapis.com` passarem
  direto. `carregarScript` só põe `crossOrigin` quando há SRI (o script do
  Google não manda CORS).
- **Google ligado pelo dono em 30/10/2026** (provedor e a origem
  `https://carlosjr81.github.io` no cliente OAuth); o `createAuthUri` devolve o
  `client_id`. **Não validado num aparelho**: o botão de verdade (no TWA do app
  Android e no Chrome).

## Nenhuma conta do Claude é dona do projeto

O dono desenvolve com a conta **corporativa** do Claude e quer poder assumir
com a **pessoal** a qualquer momento (pedido dele: "não quero perder meu
projeto se um dia perder a conta corporativa"). Por isso:

- **Tudo o que o projeto é mora no GitHub pessoal** (`Carlosjr81/Treino-Livre`)
  e no Drive: código, testes, APK, site, e o contexto neste arquivo. O
  histórico de conversas fica na conta do Claude onde aconteceu e se perde com
  ela: **decisão que só existe numa conversa não existe**. Escreva aqui.
- **Ferramenta de trabalho também vai para o repositório.** O teste no
  navegador (`testes/navegador.js`) vivia em scripts soltos dentro de uma
  sessão; hoje está em `testes/`. Script útil escrito no rascunho da sessão
  (scratchpad) que vá ser usado de novo entra no repositório.
- **Nada de segredo de conta no repositório**, e nada que só funcione com a
  conta corporativa: o caminho é `claude.ai/code` + GitHub, que qualquer conta
  com plano pago abre.
- O passo a passo da troca, e o ensaio para fazer antes de precisar, estão em
  **`TROCAR-DE-CONTA-CLAUDE.md`**. O `.mailmap` mostra como `Carlosjr81` os
  commits antigos feitos com o e-mail da empresa.

## Trabalhar de qualquer computador

O projeto não depende de uma máquina. Tudo o que é preciso para desenvolver
está **dentro do repositório** — app, documentação e testes — e o repositório
chega em qualquer computador por dois caminhos independentes: o clone do
GitHub e a cópia do Google Drive.

```
Treino-Livre/
├── index.html, sw.js, manifest.json, versao.json, ícones   ← o app publicado
├── privacidade.html     ← a política (exigida pelo Health Connect)
├── android/             ← o app Android (app/) e o do relógio (relogio/): ver *O app Android* e *O Galaxy Watch*
├── firebase/            ← as regras e o passo a passo do login com aprovação
├── loja/                ← publicar na Google Play (o passo a passo do dono e os textos da ficha)
├── CLAUDE.md            ← este arquivo: o contexto do projeto
├── COMECE-AQUI.md       ← como preparar uma máquina nova
├── vozes/               ← as falas gravadas do Monster, Run! e o roteiro delas
├── divulgacao/          ← o que o ChatGPT do dono lê para criar vídeos: o guia e o NOVIDADES
├── material/            ← a oficina dos manuais: o conteúdo de cada público e os geradores
├── manuais-dos-usuarios/ ← o que sai dela: PDF, PowerPoint e vídeo de cada público
└── testes/              ← as 61 suítes (invariantes incluídas), o servidor local e o LEIA-ME delas
```

**A pasta `testes/` fica dentro do repositório de propósito.** Um `git clone`
entrega o ambiente completo, sem depender de nenhuma nuvem. Nada ali é
carregado pelo app: o `index.html` não referencia a pasta e o `sw.js` tem uma
lista explícita do que guarda em cache.

Os testes acham o `index.html` pela posição da pasta dentro do repositório —
nenhum caminho escrito à mão, e é isso que faz funcionar com qualquer letra
de unidade e qualquer nome de usuário.

**Numa máquina nova**, o `COMECE-AQUI.md` tem o passo a passo e o
`preparar.ps1` (ou `preparar.sh`, no Mac) faz o trabalho: confere o que falta,
instala por `winget`/`brew`, define a identidade dos commits só neste
repositório e termina rodando os 1.115 testes. Não desinstala nada, não atualiza
o que já existe e não mexe em configuração global.

Duas coisas ele detecta mas não resolve, e as duas têm motivo:

- **A pasta precisa estar "Disponível off-line"** no Drive. É um menu do
  Explorador, nenhum comando o alcança. Sem isso o Drive guarda só os nomes, e
  `git` e `node` travam na primeira leitura — o script mede o tempo de ler o
  `index.html` inteiro para detectar o sintoma.
- **`gh auth login`** abre o navegador e espera alguém digitar.

Pedir "prepare esta máquina" ao Claude é o caminho esperado; ele roda o script.

### Publicar: `git push`, e nunca sem conferir

O histórico antigo é de commits "Add files via upload" — o app era publicado
enviando arquivos pela interface web do GitHub. Com o `gh` autenticado, hoje
`git push` publica e o GitHub Pages republica sozinho em um ou dois minutos.
A interface web continua valendo quando a máquina não tem git.

Isso **não** reintroduz etapa de build: continua sem Vite, sem `npm`, sem
compilação. O `git push` só move arquivos prontos, exatamente como o envio
pela web movia — ver *Restrições que moldam tudo*.

> **Antes de qualquer push, rode as duas:**
> ```bash
> node testes/rodar.js
> ```
> ```bash
> node testes/verificar.js
> ```
> Se alguma reprovar, **não publique**. Conserte ou pergunte.

**Isto vale também — e principalmente — quando o pedido vem do celular.** Lá
não há como abrir o app em `localhost` antes de publicar, e quem recebe uma
publicação quebrada é gente no meio de um treino. Em sessão na nuvem, onde o
hook de `pre-push` pode não estar ligado, rodar as duas é responsabilidade de
quem publica.

#### As duas conferidas, e o que cada uma pega

`rodar.js` são 2.656 checagens e prova que a **lógica** não quebrou: o
interpretador de voz, a contagem de repetições, a postura, o enquadramento.

`verificar.js` prova que o app ainda **abre** — que é outra coisa, e é a que
deixa todo mundo na mão. Cada checagem dele é um jeito real de derrubar o
Treino Livre:

| O que ele confere | O que acontecia sem isso |
|---|---|
| O JSX compila (com o Babel de verdade, da CDN ou, se ela não estiver ao alcance, do npm) | erro de sintaxe → tela branca para todos |
| Os hashes SRI batem com os arquivos reais da CDN | hash errado → o navegador recusa o React → nada carrega |
| As três versões estão sincronizadas **e subiram** quando o app mudou | o conserto nunca chega ao celular de ninguém |
| Os endereços do `sw.js` batem com os do `index.html` | o cache guarda um endereço que ninguém pede |
| Todo arquivo da lista do `sw.js` existe | o modo offline instala quebrado |

**A rede da sessão na nuvem é limitada a uma lista**, e `cdnjs.cloudflare.com`
não está nela — `registry.npmjs.org` está. Por isso o verificador pega o Babel
no npm quando a CDN não responde: a conferida do JSX, que é a mais importante,
funciona no celular sem configurar nada. A dos hashes exige a CDN de verdade e
vira aviso ali; quem a faz nesse caso é o GitHub Actions, que tem rede aberta.

O que depende de rede vira **aviso** quando não há rede, não erro: travar a
publicação por falta de internet seria trocar um problema por outro.

`prova-verificador.js` quebra o app de cinco jeitos de propósito e cobra que
o `verificar.js` reprove cada um. **Rode-o sempre que mexer no verificador** —
rede de proteção que nunca reprovou nada não é rede de proteção.

#### As três travas, e por que são três

1. **O hook de `pre-push`** (`testes/hooks/pre-push`) roda as duas conferidas
   e cancela o push se alguma reprovar. Hook do git não viaja no clone, então
   ele mora no repositório e o `preparar.ps1`/`preparar.sh` aponta o git para
   lá (`core.hooksPath`). Pular exige `--no-verify`, de propósito.
2. **A regra acima**, que é a que alcança sessão na nuvem e celular, onde o
   hook pode não estar ligado.
3. **O GitHub Actions** (`.github/workflows/conferir.yml`) roda tudo de novo
   do lado do GitHub. É a única das três que **dá para ver do celular**: o ✓
   ou o ✗ aparece no app do GitHub. Ela não publica nada e não é etapa de
   build — se for apagada, o app continua publicando igual, só se perde o
   aviso.

São três porque cada uma falha de um jeito: o hook não existe em clone novo,
a regra depende de alguém segui-la, e o Actions só avisa depois que já foi.

#### Se o GitHub travar a publicação

Aconteceu em 11/11/2026: um incidente no GitHub Actions deixou as montagens
"queued" por mais de uma hora, e o "pages build and deployment" falhou com
`startup_failure` (o site não sai sem ele). Refazer a execução presa não
adianta: ela continua presa. O que destravou foi **disparar de novo**: o app
Android pelo `workflow_dispatch` do `android.yml` (no celular: Actions ›
App Android › Run workflow) e o site com um **push novo** no `main`. Antes,
conferir o githubstatus.com.

#### Se publicar algo quebrado

```bash
git revert --no-edit HEAD && git push
```

Volta ao estado anterior e o Pages republica em um ou dois minutos. **Reverter
primeiro, investigar depois**: enquanto se investiga, tem gente treinando com
o app quebrado na mão.

### As regras versão 17 (2026-12-23a)

Da auditoria pedida pelo dono ("verifique permissões entre usuários; não deixe
brechas"): **quem está bloqueado não apaga mais a própria conta** (`usuarios/`
e `profissionais/`, `resource.data.status != 'bloqueado'`). Antes, apagar e
entrar de novo fazia a pessoa voltar como cadastro novo, e com a aprovação
automática ligada, já liberada. Entraram também as coleções da vitrine
(`anuncios/`, `pedidos/`), que o app ainda não usa. **Aceitos, ditos ao dono**:
o aluno que saiu pode reativar o próprio vínculo; qualquer conta pode criar o
marcador de teste com o hash do e-mail de outra pessoa (incômodo, sem ganho); e
o limite de alunos continua só no app.

### As regras do Firebase sobem sozinhas (`firebase/publicar-regras.js`, 04/12/2026)

Pedido do dono: "publique a versão atual do firebase automaticamente por mim".
Até a v12, toda versão nova das regras pedia o ritual à mão no console — e
**regra que fica para depois é regra que o app espera sem ter**: o painel passa
a dizer "publique as regras versão N" e a função nova não grava calada.

- **Como funciona**: `.github/workflows/firebase-regras.yml` roda a cada push
  no `main` que mexe em `firebase/firestore.rules`, e também pelo
  `workflow_dispatch` (dá para disparar do celular). Ele chama
  `firebase/publicar-regras.js`, que assina um JWT com a conta de serviço
  (`crypto` puro, sem SDK: o SDK do Firebase Admin seriam dezenas de MB para
  duas chamadas REST), troca por um token de 1 h, cria o ruleset
  (`firebaserules.googleapis.com`) e move o release `cloud.firestore`.
- **Não é etapa de build** (ver *Restrições que moldam tudo*): não compila,
  não gera arquivo, não toca no `index.html`. Apagando os dois arquivos, o app
  publica igual — só volta o passo à mão.
- **Não republica o que já está no ar**: compara o texto publicado com o
  arquivo antes (o projeto tem limite de rulesets guardados).
- **Ligado e conferido em 04/12/2026**: o dono criou a conta de serviço
  `publicar-regras@treino-livre.iam.gserviceaccount.com` (papel Firebase Rules
  Admin) e gravou o JSON no segredo. O primeiro disparo publicou as **regras
  v14** (que levam a v13 e todas as anteriores), que estavam pendentes desde
  30/11. Daí em diante nenhuma versão de regra precisa do console.
- **Precisa do segredo `FIREBASE_SERVICE_ACCOUNT`** (o JSON da conta de
  serviço, ou ele em base64), com o papel **Firebase Rules Admin** — que só
  publica regras: não lê conta, não lê treino, não apaga nada. **Nunca suba o
  JSON ao repositório.** O passo a passo do dono está em
  `firebase/LEIA-ME.md`. Sem o segredo, o fluxo avisa e para, sem falhar.
- **Uma sessão na nuvem não publica regras**: ela não tem credencial do projeto
  do dono (é por isso que o CLAUDE.md sempre disse "o dono publica no
  console"). O que ela faz é mexer no arquivo e empurrar: quem publica é o
  Actions. **Não peça o token ao dono para publicar à mão daqui.**
- O `conferir.yml` continua só lendo o repositório; este fluxo também
  (`permissions: contents: read`).

### A regra que o Drive impõe

**Um computador de cada vez.** O Drive sincroniza, não resolve conflito: duas
máquinas editando o mesmo arquivo viram duas cópias ("index (1).html"), e no
`.git` — que é feito de centenas de arquivinhos — isso corrompe o repositório
em vez de duplicar nada. Antes de trocar de máquina, feche o editor e confira
na bandeja que o Drive terminou de sincronizar.

O jeito de nunca precisar pensar nisso é **dar `git push` ao terminar e `git
pull` ao começar**, em qualquer máquina. Aí o Drive vira conveniência, e o
GitHub vira a verdade.

**Se um dia o Drive bagunçar o `.git`**, não tente consertar: clone de novo do
GitHub e siga daí.

## Os manuais dos usuários (`material/`, `manuais-dos-usuarios/`, 04/12/2026)

Pedido do dono: manual em PDF, apresentação em PowerPoint e vídeo narrado para
cada público — treinadores, nutricionistas, donos de academia, quem usa o app
sozinho — e, logo depois, "gere também esses mesmos arquivos para me ensinar,
eu sou o dono do sistema". São **cinco públicos × três formatos**.

- **O conteúdo mora num lugar só**: `material/perfis/<público>.js` tem os
  capítulos do manual (texto, passos numerados, a nota de cada um) e os slides,
  cada slide com **o texto que a narração fala**. Dos mesmos arquivos saem o
  PDF, o PowerPoint (a narração vira a anotação do apresentador: quem apresenta
  ao vivo nunca diverge do vídeo) e o vídeo. Mudou o app, muda ali e refaça os
  três.
- **O que o texto nunca diz** (as regras de *A defesa legal* e do topo deste
  arquivo): "personal", "prescrição", "avaliação física", "liberado para
  treinar", promessa de resultado, "grátis" sobre o app, "sem cadastro". A tela
  de medidas chama-se "Medidas do aluno".
- **O conteúdo saiu do código, não da memória**: um levantamento leu o
  `index.html` e trouxe os textos exatos de cada tela (o cartão "🎓 Sou
  profissional…", os números da carteira, "📍 Cheguei: fazer o check-in", os
  quatro `MODOS_DONO`…). Rótulo citado nos manuais é rótulo que existe na tela.
- **O PDF é HTML impresso pelo Chromium** (`gerar-pdf.js`), não uma biblioteca
  de PDF: o app é HTML e CSS, e aqui vale o mesmo. A capa sangra numa `@page`
  nomeada, sem margem.
- **O vídeo é imagem parada com narração** (`gerar-video.js`): cada slide dura
  a fala dele, os quadros são o mesmo desenho dos slides em 1920×1080 pelo
  Chromium, e cinco minutos cabem em uns 7 MB. Gravar a apresentação rodando
  exigiria o PowerPoint, que não existe aqui.
- **A voz não é o Piper do app** (`narrar.js`): o único modelo de voz em
  português que a sessão na nuvem alcança (`pt-br-edresson-low`) **não tem a
  nasalização** — "não" sai "nao", "bem" sai "be" —, e num vídeo que ensina
  isso quebra quase toda frase. A voz daqui é a do tradutor do Google em pt-BR,
  um endereço público sem contrato (o mesmo que a gTTS usa). Serve para
  treinamento; virando peça de venda em escala, o caminho é voz licenciada, e
  **só esse arquivo muda**.
- **Não é etapa de build** (ver *Restrições que moldam tudo*): não compila o
  app, não gera arquivo que o `index.html` carregue e não entra no `sw.js`.
  Apagando as duas pastas, o app publica igual — como a `testes/`.
- `material/` é a oficina; `manuais-dos-usuarios/` é a prateleira, com uma
  subpasta por público, porque é ela que o dono abre no Google Drive.
  `organizar.js` copia de uma para a outra.
- **O material do dono fica fora da prateleira** (decisão dele, 04/12/2026):
  o repositório é público, e aquele manual ensina o painel de controle, a
  cobrança e as chaves do sistema. O roteiro continua em `perfis/dono.js` e os
  geradores o fazem como os outros, em `material/saida/dono/` (que o
  `.gitignore` barra); de lá o dono copia para o Google Drive dele. **Não o
  ponha em `manuais-dos-usuarios/`**: o `organizar.js` o pula de propósito.

## Arquivos

| Arquivo | Papel |
|---|---|
| `index.html` | O app inteiro: HTML, CSS e um `<script type="text/babel">` com todo o React |
| `sw.js` | Service worker: modo offline. Cache `treinolivre-vN` (hoje v444) |
| `manifest.json` | Instalação como app (PWA), atalhos do ícone |
| `versao.json` | Só `{"versao":"…"}`. É como o app descobre que saiu versão nova |
| `idioma-en.js` | O inglês: dicionário, moldes e o motor que troca o texto da tela. Só baixado por quem escolheu inglês (ver *Português ou inglês*) |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` | Ícones gerados por script (gradiente da marca + halter) |
| `resumo-fundo.webp`, `resumo-frente.webp` | As duas camadas da arte do dono na academia, no estilo de capa de jogo, que o resumo animado e o vídeo do story animam (ver *O pôr do sol neon e o visual do relógio*) |
| `fonte-texto.woff2` | A letra do texto do app (Inter, SIL OFL, 48 KB; licença em `fonte-texto-OFL.txt`) |
| `fonte-resumo.woff2` | A fonte de letreiro do resumo animado (Rammetto One, SIL OFL, 22 KB; licença em `fonte-resumo-OFL.txt`) |
| `resumo-musica-v1.m4a` | A música do resumo animado e do vídeo do story (85 s, AAC 128k, 1,4 MB), no cache de mídia do `sw.js` (ver *A música do resumo*) |
| `logo-treino-livre.webp` | O logo do app (halter, TREINO em vermelho na placa cromada, LIVRE cromado), recortado do último quadro da `abertura-v2.mp4` com fundo transparente (604×800, 48 KB). Usado na vinheta e no fim do resumo animado e do vídeo do story |
| `abertura-v2.mp4` | A vinheta de abertura em vídeo (720×1280, 12 s, 1,8 MB, sem som), num cache próprio do `sw.js` (ver *A abertura*) |
| `marombeiro-corpo.webp`, `-braco.webp`, `-cabeca.webp`, `-inteiro.webp`, `marombeiro-rosto.jpg` | O avatar animado do dono na "Fuga do Marombeiro" (ver *Monster, Run!*) |

## Estrutura do `index.html`

Na ordem em que aparece no arquivo:

1. `<head>` — meta tags, manifest, ícones, Open Graph, scripts de CDN com
   `integrity`/SRI, variáveis CSS de tema, animações, tela de carregamento.
2. **Armazenamento** — `store` (localStorage com queda para memória),
   `STORAGE_KEY`, `b64Codificar`/`b64Decodificar`, `novoUid`.
2b. **Fotos** — `abrirBancoFotos`, `guardarFoto`, `lerFoto`, `apagarFoto`,
   `reduzirImagem` (IndexedDB).
2c. **Leitura de série** — `ehAquecimento`, `ehTempo`, `cargaDe`, `repsDe`,
   `segundosDe`, `serieConta`.
3. **Gamificação** — `calcularEstatisticas`, `statsTreino`, `est1RM`,
   `calcularRecordes`, `volumePorGrupo`, `volumeSemanal`.
4. **Nível e engajamento** — `xpDe`, `NIVEIS`, `nivelDe`,
   `recordesPorExercicio`, `ultimaExecucao`, `sugerirCarga`,
   `recuperacaoMuscular`, `CONQUISTAS`.
5. **Story** — `gerarImagemStory` (canvas 1080×1920), `compartilharImagem`.
6. **O assistente** — monta pela ciência com `montarProgramaLiteratura` (no bloco do plano de ajuste).
7. **Som e tela** — `beep` (Web Audio), `ligarTravaTela`/`desligarTravaTela`
   (Wake Lock).
7b. **Jarvis (voz)** — `criarOuvinte`, `jarvisFalar`, `normalizarFala`,
   `numerosPorExtenso`, `depoisDeJarvis`, `acharExercicio`, `interpretarVoz`,
   `responderConsulta`, `AJUDA_FALADA`, `LICOES_JARVIS`, `vozesPtBr`.
   Fica logo antes de `IMAGENS_WGER`.
8. **Dados** — `GRUPOS`, `MUSCULOS`, `EXERCICIOS` (322, dos quais 14 funcionais, 19 aeróbicos e 25 de mini band),
   `GRUPO_POR_EXERCICIO`, `FICHAS_PADRAO`.
9. **Estilos** — objeto `S` com estilos inline reaproveitados.
10. **Imagens** — `IMAGENS_WGER` (mapa fixo) e `ImagemExercicio`.
11. **Componentes** — mapa muscular, gráficos, telas, `TelaSessao`.
12. **`TreinoLivre`** — componente raiz com todo o estado.
13. Render, registro do service worker, GoatCounter.

## Modelo de dados

Tudo num único registro em `localStorage["treinolivre:v1"]`:

```js
{
  programas: [{ id, nome }],                    // agrupam fichas
  treinos:   [{ id, nome, programaId, itens: [{ uid, exercicioId, series, reps, obs, descanso, conjunto }] }],
  historico: [{ id, nome, data, duracaoMin, itens: [{ exercicioId, obs, series: [{ peso, reps }] }] }],
  customEx:  [{ id: "custom-…", custom: true, nome, grupo, equip, musc, passos, dica }],
  medidas:   [{ id, data, peso, cintura, peito, braco, coxa, quadril }],
  fotos:     [{ id, data }],                    // a imagem em si fica no IndexedDB
  sessao:    { treinoId, nome, inicio, itens: [{ uid, exercicioId, obs, descanso, conjunto, sugerido, series: [...] }] } | null,
  lembrete:  { ativo, hora: "18:00", dias: [1,2,3,4,5] },   // 0 = domingo
  voz:       { preferido, falar, animado, vozNome, velocidade, barra, modo,
               botaoFone, contarAlto, autoSerie },        // Jarvis e Eyes Scan
  convite:   true,                              // o convite para seguir ainda não foi respondido
  entrou:    true,                              // a portaria já foi passada
  dicas:     { voz: 1, scan: 1 },               // dicas de primeiro contato já vistas
  botaoVoz:  { lado: "dir", y: 76 } | null,     // onde a pessoa pôs o botão do Jarvis
  voz.narrar: true,                             // avisos do treino falados
  historico[].bpm: { medio, max, amostras } | ausente,     // monitor cardíaco
  ultimoBackup: 1725100000000,
  descanso: 90, som: true, tema: "escuro", meta: 3, seedV3: true
}
```

Hierarquia: **programa → ficha → item (exercício + séries + reps + obs)**.
Na ficha, `series` é a *quantidade* de séries (número). Na sessão e no histórico,
`series` é a *lista* de séries. Essa diferença é fácil de confundir.

Regras importantes:

- **`sessao` é persistida.** Fechar o app ou recarregar no meio do treino não
  perde nada. Não remova isso: o botão "Voltar" promete que o treino continua
  salvo. Ao carregar, uma sessão com mais de 12 horas é descartada.
- **A gravação é atrasada em 400 ms** e descarregada na hora em
  `visibilitychange`/`pagehide`. Cada tecla digitada muda o estado; escrever o
  histórico inteiro a cada tecla travava o aparelho.
- **O backup exportado não leva `sessao`** de propósito.
- **`uid` nos itens** existe para o React ter chave estável. Sem ele, remover um
  exercício do meio da lista desloca os campos de peso/reps dos seguintes.
- **`conjunto`** liga itens *vizinhos* num bi-set/tri-set. É um id compartilhado;
  itens separados na lista com o mesmo id não formam conjunto, porque a checagem
  olha só o vizinho de cima e o de baixo.
- **`descanso` no item** vence o descanso geral. `null` significa "usa o geral".
  O valor ajustado durante o treino volta para a ficha ao finalizar, junto das obs.
- **Uma série tem dois formatos.** `{ peso, reps }` no geral e `{ segundos }` na
  isometria (exercício com `tempo: true`). Use os leitores `ehTempo`, `cargaDe`,
  `repsDe` e `segundosDe` em vez de ler `s.peso` direto — foi assim que a prancha
  deixou de ser gravada como "0 kg × 12".
- **`aquec: true`** marca série de aquecimento. **Entra no volume** (a
  tonelagem, `serieNoVolume`: pedido do dono, 2026-11-12a), mas `serieConta`
  a exclui das séries (da semana, por músculo, do resumo), da carga máxima, dos
  recordes e da sugestão de carga: série que faz crescer é a de trabalho.
- **O primeiro exercício de força do treino já vem com o aquecimento em
  rampa** (`seriesAquecimento`, em `comecarSessao`): ~50% da carga × 10 e
  ~75% × 5 (uma série só até 20 kg; sem carga conhecida, as duas em branco).
  Aeróbico, isometria e funcional ficam de fora. Depois de uma série de
  aquecimento o descanso é de 1 min (`DESCANSO_AQUECIMENTO`).
- **As fotos não cabem no `localStorage`.** Ficam no IndexedDB
  (`treinolivre-fotos`), e o registro principal guarda só a lista de datas.
  O backup **em arquivo** leva as imagens em base64 (`fotosDados`); o backup em
  texto não leva, de propósito.

## Jarvis Eyes Scan (contar repetição pela câmera)

Apoia o celular, o app enxerga o corpo e conta as repetições sozinho. No fim
da série o número vai para a ficha — pelo **mesmo** `anotarPorVoz` do botão ✓ e
do comando falado. O scanner não grava nada por conta própria: assim descanso,
recorde e celebração saem de graça e não existe um segundo lugar onde uma série
possa ser gravada errado.

### Como fica barato

A biblioteca de visão e o modelo somam ~8 MB. São carregados **só quando a tela
é aberta pela primeira vez** (`carregarEyes`, `import()` dinâmico) e guardados
pelo service worker. Quem nunca usar o scanner não paga nada por ele: o app
continua abrindo com o mesmo meio mega.

Tudo roda no aparelho (MediaPipe, 33 pontos, GPU). **Nenhuma imagem sai do
celular** — não há servidor para onde mandar, e não haveria mesmo que houvesse.

### Como a repetição é contada

Exigir configuração por exercício é inviável: são 322 no catálogo mais as
máquinas que o dono fotografa e que não estão em catálogo nenhum. Então:

1. `criarContador` mede **oito ângulos** ao mesmo tempo (cotovelos, joelhos,
   quadris, ombros) e aprende o mínimo e o máximo de cada um. As bordas cedem
   devagar — um quadro ruim não pode redefinir a amplitude.
2. Fica com **o que mais se mexe**. Entre sinais parecidos (dentro de 20%), o
   grupo muscular do exercício desempata (`EYES_PREFERENCIA`).
3. **Troca de sinal só antes da primeira repetição.** Trocar no meio da série
   zeraria a referência e perderia a conta.
4. Conta a ida e volta com **histerese** (sobe acima de 0,72, desce abaixo de
   0,28) e tempo mínimo de 550 ms. Sem isso o tremor do modelo no meio do
   caminho contaria dez repetições numa.
5. Amplitude abaixo de 22° é gente parada enquanto o modelo treme: não conta.

### Calibração: se posicionar não é repetição

Sentar na máquina, pegar a barra, ajeitar o banco, andar até o aparelho: tudo
isso é uma ida e volta, e o contador contava — às vezes antes de a série
começar. **Movimento de se posicionar não tem ritmo; exercício tem.** Então:

1. **Toda repetição conta na hora, e a calibração trabalha descontando.** A
   primeira versão só mostrava o número quando via o padrão — ele aparecia já no
   3, e quem treinava achava que a contagem não tinha começado. Isso foi
   reprovado pelo dono: **o número tem de aparecer no 1.** Hoje as primeiras
   ficam "em conferência" até o movimento se repetir igual: três seguidas (duas
   no funcional, que tem forma conhecida) com amplitude parecida (a menor com
   pelo menos 60% da maior — 30% para a primeira de todas, medida com a régua
   ainda aprendendo), ritmo parecido (o intervalo mais longo até 1,8× o mais
   curto) e nenhum intervalo acima de 8 s. Aí o padrão trava. Enquanto não
   trava, sai da conta (`aceitar` devolve `{ contar, retirar }`):
   - a mais antiga, quando a janela de três não fecha o padrão;
   - todas, quando passam 8 s até a seguinte, ou 10 s sem nenhuma (`SOLTA_MS`);
   - todas, quando a pessoa anda (ver o item 4).

   **O desconto é avisado**, senão o número que desce parece defeito: dois
   toques graves, a frase "↩ Descontei um movimento: não era repetição do
   exercício." na tela e, com a contagem em voz alta, "Descontei. N."
   (`aoRetirar`). Se o desconto põe a conta abaixo da meta, o fechamento
   automático da série é cancelado.
2. **A amplitude comparada é a da janela de 4 s** (`faixa`), não a medida pela
   histerese: esta só começa no meio da descida da primeira repetição, que saía
   menor que as outras e reprovava a calibração — o contador perdia uma.
3. **Travado, "movimento" com menos de 35% da amplitude das repetições de
   verdade não conta** (mexer na pegada). O cansaço não chega nisso: derruba a
   amplitude para uns 70%.
4. **Andar desconta o que estava em conferência e recomeça a calibração** (`deslocando`, só no modo automático — o
   skater salta de lado de propósito): de lado, o quadril atravessando mais de
   0,6 tronco em 1,5 s; para longe ou para perto do celular, o corpo mudando de
   tamanho **sempre no mesmo sentido** por 3 s, somando mais de 20%. O sentido
   único é o que separa andar de um stiff visto de frente, em que o tronco também
   encolhe na imagem, mas volta.
5. **`zerar()` esquece também a janela**: a amplitude do movimento de se
   posicionar virava a régua da série.
6. **O grupo muscular pesa mais**: o sinal que ele indica ganha se mexer pelo
   menos metade do que mais se mexe (era 80%).
7. **Trocar de sinal durante a calibração não zera nada.** Zerar a histerese no
   meio da primeira repetição a perdia — foi assim que a primeira versão desta
   calibração passou a contar uma a menos em toda série.

Na tela, enquanto a pessoa anda, o rodapé diz "🎯 Andando: a contagem espera
você parar no lugar do exercício".

`teste-contador.js` tem as cenas: sentar e depois 10 repetições, andar de lado e
para longe, ajeitar-se três vezes sem ritmo, mexer na pegada no meio da série, e
a prova contrária do stiff de frente — que **tem** de contar. A versão anterior
reprovava cinco delas.

### Movimento funcional: ângulo não basta

Exercício de máquina é sempre um ângulo que abre e fecha. Funcional não: salto
é a **altura do quadril**, polichinelo é a **abertura** dos pés e das mãos, soco
é o **alcance** do braço. Por isso existem os onze sinais de posição
(`EYES_SINAIS_POS`), todos divididos pelo comprimento do tronco (`escalaTorso`) e
multiplicados por 100 — assim o número não muda com a distância da câmera e fica
na mesma escala dos ângulos, com os mesmos limiares.

E, diferente de máquina, movimento funcional **tem nome e forma conhecidos**. Daí
`MOV_FUNCIONAIS`, com doze perfis, em três modos:

| modo | quando | exemplo |
|---|---|---|
| `par` (alternado) | o movimento troca de lado a cada repetição | soco, chute, afundo alternado, joelho alto |
| `sinais` | o movimento é conhecido e já diz onde olhar | polichinelo, burpee, agachamento com salto |
| automático | não há perfil: máquina qualquer ou aparelho fotografado | os 200 de máquina |

**O alternado é o caso que não dá para errar.** Soco e chute trocam de lado a cada
repetição; com um contador só, uma série de 20 socos viraria 10. Então cada lado
tem a sua máquina de estados e os dois se somam. O campo `func` do exercício é o
que liga um ao outro — e é só o que precisa ser preenchido ao criar um movimento
funcional novo.

Coberto por `teste-funcional.js`, que vale a pena rodar antes de mexer no
contador: corpo sintético em coordenadas de imagem, ciclos defasados em meia fase
para os alternados, e a checagem de que **o modo automático não quebrou**.

### O que o contador mede além de contar

- **Ritmo** (`ritmo`, segundos por repetição) e **tempo sob tensão** (`tut`). Saem
  de graça: a duração de cada repetição já era medida para o técnico saber quando
  a pessoa estava acelerando. Repetição de 1 s e de 4 s treinam coisas diferentes,
  e até aqui não havia como saber sem filmar a série.
- **Equilíbrio entre lados** (`lados`), só no alternado. O desequilíbrio que
  ninguém percebe sozinho, porque o lado forte compensa sem avisar. Diferença
  maior que 2 aparece marcada no rodapé.

Testado com movimento sintético (`teste-contador.js`): 3, 10 e 20 repetições,
ritmo de 1,2 s e de 4 s, ruído pesado, e **20 segundos parado tremendo contam
zero**. Vale refazer esse teste antes de mexer no contador — não dá para fazer
agachamento na frente do navegador.

### O técnico (`criarTecnico`)

Contar é informação; corrigir é o que faz valer a pena apoiar o celular. Cada
repetição é medida — **amplitude percorrida** e **duração** — e comparada com
as anteriores. Daí saem as frases: "essa foi mais completa", "desce mais um
pouco", "controla a descida", "continue assim".

As regras valem mais que as frases:

- **Correção vem antes de elogio.** Quem está encurtando o movimento precisa
  saber disso antes de ouvir que foi bem.
- **No máximo um comentário a cada três repetições**, e nunca a mesma frase
  duas vezes seguidas. Um parceiro de treino que comenta tudo vira ruído — e
  ainda atropela a contagem.
- **A penúltima fala sempre** ("Última. Segura."): é a informação que muda o
  que a pessoa vai fazer agora.
- A comparação só começa na **segunda** repetição: elogiar a primeira por ser a
  melhor de todas é bobagem.

A frase é dita **em fila** (`jarvisFalar(..., { fila: true })`), depois do
número. Sem isso o `speechSynthesis.cancel()` do comentário cortava o número no
meio — "sete" virava "se-". E aparece **na tela** também, em verde para elogio
e vermelho para correção: com o som desligado a correção continua chegando.

Testado em `teste-tecnico.js` com séries sintéticas de amplitude crescente,
amplitude caindo (cansaço) e aceleração no fim. O teste também cobra o
silêncio: no máximo 5 comentários em 12 repetições, e nunca dois seguidos.

### A correção de postura (`criarPostura`)

**Esta é a parte do app com mais regras de contenção, e é de propósito.**
Contar errado custa uma repetição; corrigir errado custa a confiança. Quem
ouve "joelho para dentro" fazendo o movimento certo aprende a ignorar o app —
e aí a correção boa também deixa de valer. Por isso:

1. **Só mede na vista que permite ver aquilo.** `vistaDe` separa frente de
   perfil pela razão entre a largura dos ombros e o comprimento do tronco
   (>70 é frente, <45 é perfil, no meio não se afirma nada). Valgo de joelho
   não existe de perfil; quadril fora da linha não existe de frente. A tela diz
   qual vista o exercício pede, senão a checagem simplesmente nunca rodaria.
2. **Só fala na segunda repetição seguida com a mesma falha.** Uma repetição
   ruim é uma repetição ruim; duas são um padrão.
3. **Só com os pontos bem visíveis** (`visibility > 0.65`). O modelo inventa a
   posição de ponto escondido, e ponto inventado vira correção inventada.
4. **São dois defeitos, não doze** — os dois que aparecem em quase todo mundo e
   que dá para ver com confiança numa câmera de celular:
   - **valgo** (joelho caindo para dentro): distância do joelho até a reta
     quadril–tornozelo, medida na direção do meio do corpo.
   - **quadril fora da linha** na prancha e na flexão: distância do quadril até
     a reta ombro–tornozelo, com sinal (caindo ou empinado).
5. **Postura vence o técnico** na fila de comentários: amplitude curta custa
   resultado, joelho caindo custa joelho.

`POSTURA_POR_MOV` e `POSTURA_POR_GRUPO` dizem o que pode ser checado em quê.
Fora dessa lista não se mede nada — quadril fora da linha é defeito na prancha
e é o movimento certo no afundo.

`teste-postura.js` existe principalmente para a prova **negativa**: oito
agachamentos na linha, oito flexões retas, ruído do modelo e joelho levemente
fora não podem gerar correção nenhuma. Depois vem a positiva. Se um dia esses
limiares forem afrouxados, é esse teste que vai avisar.

### "O que estou fazendo?" (`adivinharMovimento`, modo livre)

Escolher o exercício antes de começar era o último passo de configuração que
sobrava no funcional. Como cada perfil já diz em que sinais olhar, dá para
virar a pergunta: medir tudo por 5 segundos (três ou quatro repetições) e ver
de qual perfil aquilo mais se parece.

A nota é **quantas vezes a amplitude passou do mínimo que aquele movimento
exige**. Dividir pelo `minAmp` é o que põe soco (14) e burpee (26) na mesma
régua — sem isso o movimento de amplitude grande ganharia sempre. No modo
alternado vale o **menor** dos dois lados: um braço só se mexendo é outra coisa.

**O palpite nunca é aplicado calado.** Aparece escrito, com o nome do movimento
e um botão de trocar à mão — e quando o primeiro não se destaca do segundo em
30% (`seguro: false`), ele é anunciado como "Parece X", não como "X". Adivinhar
e contar escondido seria pior que não adivinhar nada.

Quando o movimento é escolhido (adivinhado ou trocado), `montarContador` refaz o
contador com o perfil certo e **a conta recomeça do zero**: somar o que foi
contado com o perfil errado daria um número que não existiu. É por isso que
montar o contador é uma função e não código solto dentro do efeito.

### Enquadramento antes de contar (`avaliarEnquadramento`)

**Com a câmera de trás — que é a melhor das duas — a pessoa não vê a tela.** Ela
apoia o celular, anda para trás e não tem como saber se está no quadro. Antes
disto existir, o jeito de descobrir era fazer a série inteira e ver que não
contou nada.

Então a contagem só começa depois do enquadramento confirmado, e até lá a **voz**
guia: esquerda, direita, aproxime, afaste. Quem usa a câmera da frente vê também
a seta grande e a moldura verde da confirmação.

- **Esquerda e direita são da pessoa, não da imagem.** A câmera vê quem está de
  frente para ela com os lados trocados de sentido: a mão esquerda dela aparece
  do lado direito do quadro. "O corpo precisa ir para a direita da imagem"
  significa "ande para a sua esquerda" — e inverter esse sinal manda a pessoa
  para fora do quadro em vez de para dentro. É o que `teste-enquadramento.js`
  cobra antes de qualquer outra coisa.
- **A seta na tela usa o sentido oposto da voz quando a câmera é a da frente**,
  porque a imagem aparece espelhada. Mesma informação, dois sistemas de
  coordenadas.
- **A medida é dos ombros aos pés**, e acima dos ombros ainda tem cabeça: por
  isso a folga de cima é maior que a de baixo, e o nariz confirma quando dá para
  vê-lo. Num corpo em pé, ombros-a-pés dá cerca de 0,82 da altura total — a
  faixa aceita (0,45 a 0,80) sai daí.
- **Um segundo e meio parado no lugar certo** antes de liberar: sem essa espera,
  passar andando pelo quadro já começaria a contagem.
- **A referência do contador recomeça na confirmação.** O que ele mediu enquanto
  a pessoa andava para se posicionar não é repetição de nada.

Duas saídas, e as duas são obrigatórias:

1. **"Já estou na posição"**, à mão, bem no meio da tela. Quem sabe onde se põe
   não devia esperar aval de ninguém.
2. **Depois de 12 segundos sem confirmar, libera sozinho** e avisa por voz.
   Exercício sentado não mostra os pés e máquina encostada na parede não mostra
   o corpo inteiro — sem esta saída o enquadramento viraria uma porta trancada
   justamente nos exercícios mais comuns da academia.

### Sentado, com as pernas atrás do banco (`EYES_GRUPOS_TRONCO`)

Num treino real de puxada alta, o rodapé dizia "lendo altura do quadril" e a
conta empacava no 1. Eram três defeitos somados, e os três valem para supino
máquina, remada, rosca e desenvolvimento:

1. **O enquadramento esperava os pés.** Nos grupos peito, costas, ombros,
   bíceps e tríceps (fora do funcional, `eyesSoTronco`), ele mede **do quadril
   para cima** (`enquadrarTronco`): ombros, cotovelos e quadril bastam, e o
   tronco precisa ocupar de 15% a 55% da tela. Os 12 s continuam como saída.
2. **O contador lia perna inventada e a altura do quadril.** Perna escondida
   o modelo inventa com visibilidade perto de 0,55 — passa no `visivel` e treme
   o bastante para virar "o que mais se mexe". No automático, sinal de perna só
   vale com a perna bem vista (`EYES_PONTOS_PERNA`, `visivelBem`); a altura do
   quadril saiu do automático (é posição dividida pelo tronco, e na puxada o
   tronco encurta na imagem a cada repetição); e nesses grupos só concorrem os
   sinais do braço (`EYES_SINAIS_TRONCO`).
3. **A última repetição de braço estendido nunca contava.** A histerese só
   contava na volta para "baixo". Puxada, supino e remada descansam com o
   cotovelo aberto, em "cima": cada repetição só entrava na descida da
   seguinte, e a última ficava de fora. Hoje o automático aprende **de que lado
   o movimento descansa** (`polo`: o lado que o sinal deixa ao começar) e conta
   na volta para lá. O funcional continua fixo em "baixo", como o perfil espera.

Contar meio ciclo antes tirou a folga de um caso: andando para longe do
celular, três passadas travavam o padrão antes de o deslocamento ser visto
(ele precisa de uns 3 s). Por isso **andar desconta também o padrão que travou
há menos de 3,5 s** (`m.desde`).

`teste-contador.js` tem a puxada sintética (tronco inclinando, pernas
inventadas tremendo, com e sem saber que é sentado) e `teste-enquadramento.js`
o enquadramento sentado.

**Deitado ou inclinado no banco (supino, supino inclinado).** Relato do dono:
"não está me enxergando, pede para ir a 2 metros, e nenhuma posição consegue
contar". Medido com o **modelo de verdade** (pose_landmarker lite e full,
rodando no Chromium, a foto real do Marombeiro girada a 0°, 45° e 70°, com
barra e anilhas na frente do peito, banco escondendo o quadril, e longe): o
detector viu a pessoa em **todos** os casos. O defeito era o enquadramento,
que pensava em gente sentada ereta: media o tronco só na vertical (inclinado,
encolhe — "aproxime" para sempre) e centralizava só na horizontal (o meio do
tronco inclinado cai de lado — "vá para a sua direita", com a pessoa deitada).
Hoje `enquadrarTronco` mede o tronco na diagonal (`aspecto`, a largura ÷
altura do vídeo), centraliza nos dois eixos com folga (0,3–0,7 e 0,18–0,82),
corta em qualquer borda e manda **virar o celular** em vez de andar. E o "Não
estou te vendo" dos grupos de tronco diz o que serve no banco: celular de lado,
na altura do banco, a uns 1,5 m, do quadril para cima. A contagem já servia
(ângulo do cotovelo não depende de posição): `teste-contador.js` tem o supino
inclinado visto de lado (a 45° e a 75°, um braço escondido, pernas
inventadas) contando 10 de 10, e `teste-enquadramento.js` os casos deitados
— três deles reprovavam a versão anterior.

**Sentado na máquina, de frente (supino declinado na alavanca).** Relato do
dono, com foto da máquina: não contava, e ele desconfiou do ângulo diagonal
encurtando o movimento. A conta não confirmou isso (de frente, na diagonal ou
de lado, o cotovelo varia 57 a 80 graus na imagem). Eram dois defeitos, e o
`teste-contador.js` reproduz os dois com o boneco sentado de frente:

1. **O quadril escondido virava "você está andando".** Atrás do assento e das
   pegadas o modelo inventa o quadril (visibilidade ~0,57) e ele treme; o
   `deslocando` lia o tremor como deslocamento e descontava a série: 3 ou 4
   de 10. Hoje, sem o quadril bem visto (`visivelBem`), a régua do andar são
   os ombros (o meio deles, e a largura como tamanho; o limite de lado vira
   0,8 largura), e `escalaTorso` usa 1,3 × a largura dos ombros quando ela
   aparece (de frente; acima de 0,06).
2. **O antebraço apontado para a lente vira um ponto na imagem**, e o ângulo
   do cotovelo pulava na posição de partida: um falso começo que a calibração
   descontava levando junto a 1ª repetição (9 de 10). Os oito ângulos do
   contador agora saem dos **pontos do mundo, em 3D** (`anguloDe`, com
   `lm.mundo` posto pelo scanner a partir de `worldLandmarks`); sem eles
   (os testes antigos), continua o plano. Medido no modelo real antes de
   adotar: o tremor do ângulo em 3D é o mesmo do plano (1 a 3 graus) e o valor
   não muda com a foto girada (114° e 113°, contra 70° e 61° no plano). A
   visibilidade continua sendo a da imagem.

Achado ao mexer nisto: **o botão de contar pela câmera só aparecia com o Jarvis
ligado.** Ele vivia dentro da condição `ehAlvo`, que exigia `vozAtiva` — então
quem nunca ligou a voz nunca soube que o Eyes Scan existia. Hoje "é a vez deste
exercício" (`ehVez`) e "a voz está ouvindo" (`ehAlvo`) são coisas separadas.

### Um lado de cada vez (`espelhoDe`, `aoTrocarLado`)

Relato do dono, no tríceps unilateral na polia: o primeiro braço contava
certo, o segundo não contava nada. Eram dois defeitos:

1. **O sinal travava no primeiro braço.** O contador escolhe o que mais se
   mexe e, depois da primeira repetição, não troca mais (trocar no meio da
   série perderia a conta). No segundo braço ele continuava olhando o
   cotovelo parado. Hoje, com a conta já andando, ele passa para o **espelho**
   do sinal (`cotovelo-d` ↔ `cotovelo-e`, `espelhoDe`) quando o lado contado
   ficou parado no último segundo e meio (`recenteDe` < metade do `minAmp`)
   e o espelho se mexeu ao menos `minAmp`. A janela de 4 s não serve aqui: ela
   ainda lembra o braço que acabou de parar. **A conta continua; a régua
   recomeça** (`recalibrar`), e o lado novo passa pela calibração como o
   primeiro — é o que impede o giro do corpo na troca de virar repetição. O
   que o lado que parou ainda tinha **em conferência** sai da conta na troca:
   é o outro braço coçando o rosto no meio da série, não o segundo lado.
2. **A série fechava no fim do primeiro braço.** Com 12 na ficha, o
   fechamento automático registrava 12 e desligava a câmera. Nos exercícios
   com "unilateral" no nome ou no id (`uni`, no `ScannerEyes`), a meta é
   **por lado**: a câmera conta até o dobro, diz "12. Troca de lado." na
   metade, e registra o número de um lado (`porLado`: metade do total,
   depois que a troca aconteceu).

`teste-contador.js` tem os dois braços parado no lugar, girando o corpo com
um passo, trocando em 1,5 s, e a prova contrária do braço que coça o rosto.

### O encolhimento de ombros (`MOV_ENCOLHIMENTO`, `perfilDoEx`)

Relato do dono, com os óculos no espelho: a série inteira de encolhimento e
**nada contou**. O trapézio não mexe ângulo nenhum — o cotovelo fica
estendido e o ombro sobe uns 5 cm —, e o automático só conta o que passa de
22. Então o encolhimento ganhou um perfil, como os funcionais, mas fora deles
(não entra no palpite do modo livre nem nas aulas):

- **O sinal é a subida dos ombros** (`ombros-subindo`, `subidaOmbros`): a
  distância vertical do ombro à orelha (ao nariz, sem as orelhas), dividida
  pela **largura dos ombros**, e não pelo tronco: o próprio encolhimento
  estica o tronco (o ombro sobe e o quadril fica), e dividir por ele engolia
  metade do movimento. De lado a largura some, e aí vale o tronco.
- **A régua mínima é 5, não 22**: 5 cm de subida dão uns 12 na largura dos
  ombros; 3 cm, uns 7. Respirar parado mexe uns 2.
- **x e y não estão na mesma régua** (`l.aspecto`, posto pelo scanner). O
  modelo dá x em frações da largura da imagem e y em frações da altura; na
  imagem em pé dos óculos (720×1280) a subida saía com 56% do tamanho, e a
  primeira versão leu "subida dos ombros" a série inteira do dono, com zero
  na conta. Toda medida nova que misture x e y tem de passar por isso.
- **Duas referências** (`ombros-subindo` pela orelha, `ombros-quadril` pelo
  quadril bem visto), e o contador fica com a que mais se mexe: quem estica o
  pescoço ao encolher leva a orelha junto, e aí o quadril mede.
- **Suavizadas mais que os outros sinais** (`suave: 0.2` no sinal, contra
  0,4): o tremor do modelo é do tamanho de meio encolhimento, e repetição de
  trapézio dura mais de 1 s (`minMs` 800).
- **O automático não olha esse sinal**: ele treme com a respiração e com a
  cabeça, e ganharia da rosca de quem balança os ombros.
- **Qual exercício**: `perfilDoEx` dá o perfil pelo `func` (funcionais) ou,
  com "encolhimento" ou "shrug" no id ou no nome, o do encolhimento — vale
  também para a máquina que o dono cadastrar com esse nome.
- **O técnico tem frases próprias** (`frases` no perfil, `criarTecnico(frases)`):
  "desce mais um pouco" é o contrário do que o encolhimento pede; ali é "sobe
  mais: ombro até a orelha" e "segura um instante lá em cima".

`teste-contador.js` tem 10 encolhimentos de 5 cm e de 3 cm, segurando em
cima, com ruído forte, 20 s parado respirando (zero), os mesmos na imagem em
pé dos óculos, e a cabeça subindo junto (lido pelo quadril). Com o automático
de antes, as séries contavam 0.

### A janela corrida de 4 segundos

**O defeito mais caro deste módulo, achado pelo teste do técnico.** A
normalização usava bordas que cediam 0,02° por quadro. Quando a amplitude caía
de 90° para 60° — que é exatamente o que o cansaço faz — levava 45 segundos
para acompanhar, e nesse meio tempo **o contador simplesmente parava de
contar**. Justo nas últimas repetições, as que mais custam. Contava 4 de 8.

Hoje o mínimo e o máximo saem de uma **janela corrida de 4 segundos**
(`JANELA_MS`), que acompanha por construção. Quatro segundos cobrem duas
repetições no ritmo normal e uma bem lenta: menos que isso e uma repetição de
4 s se normalizaria contra si mesma; mais que isso e volta a demorar para
perceber a amplitude caindo. Os valores entram suavizados (0,4), senão um
quadro ruim do modelo estica a janela inteira por quatro segundos.

### Na tela

- Esqueleto verde sobre o vídeo, só tronco e membros (o rosto tem 11 pontos que
  não dizem nada sobre agachamento e poluem a imagem).
- Contador grande no canto, calorias estimadas e batimento quando há monitor.
- **Conta em voz alta** a cada repetição, e diz "completou" na última. O botão
  de liga e desliga fica **no próprio scanner**, não nos ajustes: em academia
  cheia a decisão muda na hora. Guardado em `voz.contarAlto`.
- **A série fecha sozinha.** Bateu o número combinado, ela está feita: insistir
  num toque depois disso é pedir para a pessoa interromper o treino para
  confirmar o óbvio. Fecha em 4 segundos, com bipe por segundo, e dá para
  cancelar — quem quer fazer duas a mais também tem razão. Botão `⏱ auto` no
  próprio scanner, guardado em `voz.autoSerie`.
- `−` e `+` corrigem a conta antes de registrar, e **cancelam o fechamento
  automático desta série**: mexer na conta à mão é dizer "ainda não acabei".
- **Botões fantasma** (`usarFantasma`, pedido do dono): depois do enquadramento,
  3,5 s sem toque deixam ✕, câmera, contar alto, auto e o quadro de calorias
  translúcidos (0,3) — o vídeo é o que importa ali. **O primeiro toque só os
  acende; o segundo age.** De quebra, um esbarrão no ✕ não fecha mais a
  câmera no meio da série. O toque é lido no `onPointerDownCapture` do
  contêiner, antes do clique: o React re-renderiza entre os dois, e o botão
  acharia que já estava aceso. **Não viram fantasma, de propósito**: "Já estou
  na posição" (antes do enquadramento a tela guia), "Registrando em…" (4 s não
  cabem dois toques), o palpite do movimento (aparece sempre) e o contador (é
  o que se lê de longe). Botão novo por cima do vídeo: envolva a ação em
  `fant.agir` e espalhe `fant.estilo`.
- **"Não estou te vendo" só depois do enquadramento**, e sem pegar toque: antes
  ele caía em cima do "Já estou na posição" e engolia o toque justamente de
  quem não estava sendo visto.
- **Ao fechar, as trilhas da câmera são encerradas** (`getTracks().forEach(stop)`).
  Sem isso a luz da câmera fica acesa depois de sair da tela — e com razão a
  pessoa desinstala o app.

### A análise do movimento (`criarChecagens`, `resumoSerie`, `ResumoMovimento`, `AnalisePassada`, 2026-12-27a)

Pedido do dono: avaliar o PDF "Guia completo do Claude: análise de execução em
vídeo" (salvo no Drive, pasta Manuais Usuarios Treino Livre) e trazer o que serve
ao Eyes Scan; ele aprovou os 8 itens. O guia ensina a mandar o vídeo ao Claude
no chat; aqui tudo é ao vivo e **no aparelho** (nada de mandar vídeo para IA de
fora). Bloco puro **A ANÁLISE DO MOVIMENTO** (antes de "O técnico", dentro do
recorte do Eyes Scan), coberto por `teste-analise-mov.js` (74).

1. **Fases e perda de velocidade**: cada máquina do contador guarda o caminho
   do sinal (`m.traj`, p de 0 no descanso a 1 no ponto mais longe), e
   `fasesDaRepeticao` dá ida, volta (as duas medidas na mesma régua de 0,28) e
   "travou" (recuo de 0,12 no meio da fase). A `qualidade` leva `ida`, `volta`,
   `travouIda`, `travouVolta`. `idaEhExcentrica(ex)` diz qual fase é o
   esforço (agachamento, supino, terra, flexão: a ida é a descida; rosca,
   puxada, remada, máquinas: a ida é a subida). A velocidade é **angular**
   (graus por segundo da articulação lida), não m/s da barra: serve para comparar
   a série com ela mesma. Perda ≈ 20% ≈ metade das repetições possíveis
   (Jukic 2023), dito como leitura, nunca como ordem de carga.
2. **Checagens de lado** (`CHECAGENS_MOV`, `tipoChecagem`, `criarChecagens`): só
   na vista de perfil e com os pontos bem vistos; agachamento livre/hack
   (profundidade, tronco × canela, calcanhar), terra convencional (quadril e
   ombro juntos), supino com barra/halter (cotovelo até o ombro). Leg press,
   stiff, romeno e máquinas não têm. A frase da voz só depois de 2 seguidas,
   uma a cada 3 repetições (a regra da postura); a postura de antes continua e
   fala primeiro.
3. **Três resultados e a margem** (`faixaChecagem`, `ICONE_CHECAGEM`): certo,
   em dúvida (10° nos ângulos, 15° no ombro), fora, sem leitura.
4. **Régua de tremor** (`minAmpComRuido`, `a.ruido` no contador): o tremor
   parado do sinal (pico a pico de 1,5 s, quando abaixo de meia régua) × 3, sem
   descer da régua fixa e sem passar de 1,8 vez ela.
5. **O resumo** (`resumoSerie`, `ResumoMovimento`): o `registrarComAnalise` do
   scanner manda a `onRegistrar(n, peso, extra)` o resumo e o clipe; a
   `TelaSessao` mostra "📊 O movimento da série N ›" e a janela (em portal, com
   `FONTE_TEXTO`: dentro do cartão animado o `fixed` ficava preso). Os números
   por repetição ficam atrás do `Revelar`.
6. **🎬 Clipe** (`iniciarClipe`, `pararClipe`, `desenharQuadroClipe`): canvas
   540×960 com o vídeo, o esqueleto e o placar, `MediaRecorder` (mp4 quando o
   aparelho grava, senão webm), do enquadramento ao registro, até 2 min. Ligado
   de saída (`treinolivre:eyesClipe`); fechar o scanner descarta.
7. **🎥 Passada** (`criarAnalisePassada`, `AnalisePassada`, no `PainelCardio`
   da esteira): toque do pé pela histerese do tornozelo (cada perna), cadência,
   joelho no apoio (≥40 certo), canela no toque (≥ −5°), pé à frente do
   quadril (≤15% do tronco), oscilação em cm (tronco ≈ 30% da altura do
   perfil do Balance) e tronco; a cadência com 10% a mais.
8. **Você contra você** (`analiseCompacta`, `guardarAnaliseEyes`,
   `compararAnalises`, `treinolivre:eyesAnalises`, 30 por exercício, fora do
   backup): contra a mais antiga das últimas 6 semanas.

Nada disso é "avaliação": a tela diz "análise de movimento por vídeo, não é
avaliação física nem médica" e "sentiu dor, pare e procure um profissional de
saúde". **Não validado num celular** (o MediaPipe e a câmera não rodam no
navegador de teste): os componentes foram vistos desenhando com dados de exemplo.

## Treino funcional e aulas em circuito

Botão `⚡ Treino funcional` na tela inicial (fora do `temFichas`: funcional não
depende de ter ficha montada — é o caminho mais curto entre abrir o app e estar
suando). Abre a aba `funcional`, que tem três coisas, nesta ordem:

1. **Aulas guiadas** — o player conduz pelo relógio.
2. **Circuitos para contar na câmera** — viram uma sessão normal.
3. **A lista dos 14 movimentos funcionais**, para montar na mão.

A ordem não é por acaso: quem abre esta tela quer treinar agora, e escolher 4
movimentos numa lista de 14 é configuração.

### Os exercícios

Dez movimentos novos no catálogo (polichinelo, burpee, agachamento com salto,
salto vertical, afundo alternado, joelhos altos, socos no ar, chute frontal,
skater, abdominal remador), mais `flexao`, `escalador`, `afundo` e
`afundo-reverso`, que já existiam e ganharam `func`. Eles entram na busca, no
mapa muscular e nas fichas como qualquer outro — a única diferença é o `func`.

`SUGESTAO_FUNCIONAL` diz quantas séries e repetições cada um pede. Não é
enfeite: burpee de 10 é série dura e polichinelo de 10 é respirar fundo; sem
isso o app sugeriria 3×12 para tudo, errado nos dois sentidos.

### Os bonecos (`POSES_FUNCIONAIS`)

**Nenhum destes movimentos tem figura no acervo do wger**, e sem imagem a aula
guiada não funciona: a pessoa precisa saber o que fazer antes de começar, não
depois de ler. Então são desenhados em SVG aqui mesmo — esqueleto de onze pontos
numa tela de 120×160, duas poses por movimento, e o CSS alterna a opacidade das
duas. Um boneco que faz o movimento ensina mais que uma foto parada, e não custa
nem rede nem licença.

Cada pose é `pose({ ... })` sobre `POSE_BASE` — só o que muda é escrito. A
animação é de CSS, e não `requestAnimationFrame`, porque CSS continua rodando
com a tela em economia de energia e numa aula a tela fica minutos parada.
`@media (prefers-reduced-motion)` congela as duas poses.

O boneco também substitui a figura no `ImagemExercicio` e na
`MiniaturaExercicio` quando o exercício tem `func` e não tem imagem — assim o
catálogo fica coerente sem exceção.

### A aula (`AULAS`, `PlayerAula`)

Uma ficha diz o que fazer; uma aula **conduz**. A diferença é o relógio: ninguém
decide quando trocar de exercício — a voz avisa, a figura mostra, e a pessoa só
precisa se mexer.

- `montarRoteiro` estica a aula no tempo antes de começar (preparo, exercício,
  descanso, exercício...). É o que permite dizer "depois: burpee" sem adivinhar.
- Anuncia cada bloco, apita nos três últimos segundos, elogia na metade e avisa
  "últimos dez". As frases de `FRASES_AULA` variam de propósito: ouvir "continue
  assim" pela décima vez faz a voz virar paisagem.
- Trava a tela (`ligarTravaTela`) enquanto roda. O celular fica apoiado longe, e
  ninguém vai atravessar a sala para acordá-lo a cada bloco.
- Pausar é obrigatório: toca o telefone, cai o halter, a vida acontece.
- Ao terminar, vira um registro de histórico comum, com as séries no formato
  `{ segundos }` — `ehTempo` olha a **série**, não o exercício, então isso
  funciona para qualquer movimento sem marcar nada de especial no catálogo.

### `guardarTreino`, e por que a aula não tem código próprio de resumo

A cauda de `finalizarSessao` (resumo, recordes, conquistas, nível, fala do
fechamento) virou `guardarTreino(registro, evento)`. A aula não tem ficha nem
sessão, mas o que acontece depois é exatamente o mesmo — e duplicar aquilo era
garantir que um dos dois caminhos ficaria para trás.

### A voz conduz a aula (`CONTROLE_AULA`)

Durante a aula as mãos estão ocupadas e o celular está longe: é exatamente a
situação em que a voz vale mais. "Jarvis, pausa", "continua", "pula", "quanto
falta", "sair da aula". E "Jarvis, começa a aula queima" abre o player direto.

Duas decisões aqui:

- **A aula responde antes do interpretador geral.** Durante a aula o vocabulário
  muda de sentido: "pausa" é pausar a aula e não começar um descanso; "pula" é
  pular o bloco e não trocar de exercício.
- **`CONTROLE_AULA` é um ponteiro de módulo**, trocado quando o player entra e
  sai. O player está quatro níveis abaixo de quem recebe a fala, e descer
  callbacks por toda a árvore custaria mais do que rende. É o mesmo arranjo de
  `TEMA_APP`, e pelo mesmo motivo: existe no máximo uma aula por vez.

Começar a aula também **liga o microfone** se a voz for a preferida — é o gesto
que o navegador exige, e sem microfone não dá para dizer "pausa" com as mãos no
chão.

## Em casa com mini band, corpo todo (exercícios `band-*`)

Pedido do dono, com prints de um vídeo de glúteo em casa: "montar exercícios
para fazer em casa com mini band, com o Eyes Scan e tudo o que der para deixar
completo". Dez exercícios no catálogo (`equip: "Mini band"`): os seis do vídeo
(abdução sentada na parede, stiff, stiff unilateral, coice em pé, agachamento e
flexão de joelho em pé) e quatro clássicos de glúteo médio (abdução em pé,
caminhada lateral, elevação pélvica no chão e concha).

- **São dado, como o resto do catálogo**, no primeiro script. Têm `func` (o
  perfil da câmera e o boneco, com o mesmo id) e **não** têm `funcional`: não
  entram na lista dos 14 funcionais, no "escolher na mão" do modo livre nem no
  palpite (`palpite: false` no perfil; `adivinharMovimento` pula). A busca
  "funcional" passou a olhar o `funcional`, e não o `func`, pelo mesmo motivo.
- **Onde aparecem**: o azulejo **🍑 Glúteos em casa** na tela inicial abre a tela
  funcional já na parte da mini band (`ABRIR_BAND`, ponteiro de módulo como o
  `ABRIR_GUIA`), com duas **aulas guiadas** (🍑 Glúteos e 🎯 Glúteo médio, com
  `material`, que a voz pede no começo: "Pegue a mini band"), dois **circuitos
  para a câmera** (`band: true`) e a lista para montar à mão. Aulas e circuitos
  com mini band saem das listas gerais de cima. Treino só de mini band ganha o
  nome "Glúteos com mini band (dia)". Filtro de equipamento **Mini band**, busca
  "mini band", "elástico", "band" e apelidos do Jarvis ("concha", "caminhada
  lateral", "monster walk", "coice em pé", "abdução na parede").
- **Os bonecos** (`POSES_FUNCIONAIS`) têm o elástico desenhado: o campo `band`
  da pose é uma linha vermelha por cima do boneco (`Esqueleto`). Cor fixa de
  propósito: é o desenho do objeto, como o mapa e o vídeo.
- **A contagem** (`MOV_FUNCIONAIS`, os `band-*`):
  - **Sinal novo, `afastamento-joelhos`** (`afastamentoDe`): a distância
    entre os joelhos nos dois eixos, com x e y na mesma régua (`l.aspecto`).
    Sentado na parede os joelhos se afastam de lado; deitado de lado (a
    concha), um sobe sobre o outro. **Fora do automático** (máquina): no
    agachamento os joelhos se afastam um pouco, e o sinal novo não pode
    disputar com o ângulo que já contava certo.
  - **`polo` no perfil**: de que lado o sinal descansa. Ângulo de joelho e de
    quadril em pé descansa aberto (`polo: "cima"`). Com o polo errado a
    primeira repetição de cada lado se perdia — achado no teste do coice
    (18 de 20); o funcional de antes continua em "baixo".
  - **`uni` no perfil**: com sinais de lado (`quadril-e`/`quadril-d`) o
    contador passa para o espelho quando o primeiro lado para, como já fazia
    no automático. A abertura (pés, joelhos) não tem lado: ali a troca é a
    metade da meta (`semLadosRef`), e a ficha recebe a metade do total.
  - **`uni` no exercício** (`ex.uni`): o scanner trata como unilateral sem
    precisar de "unilateral" no nome. A frase "troque de braço" virou "troque
    de lado".
  - **Postura**: só o agachamento confere o valgo (é para isso que o
    elástico existe). Nos outros `POSTURA_POR_MOV` traz lista vazia de
    propósito: sem ela valeria a do grupo glúteos, e na abdução o joelho que
    fecha devagar seria lido como joelho caindo.
  - **Frases do técnico próprias** ("abre mais os joelhos", "calcanhar mais
    perto do glúteo"): "desce mais um pouco" não serve para abdução.
- **A aula com lado** (`lado` no bloco): o unilateral vira dois blocos, e o
  intervalo entre eles é só a troca (`TROCA_LADO_AULA`, 8 s, "Troca de lado.
  Agora o lado esquerdo."), não um descanso. A tela mostra "Lado direito".

**Depois, o corpo todo** (pedido do dono: "monte para todos os músculos
possíveis, e se der, mais elementos ou modalidades"). Mais 15: flexão,
puxada acima da cabeça, afastamento de braços (pull apart), elevação lateral,
desenvolvimento, rosca e tríceps (de um lado só), escalador, prancha lateral
com abdução, perdigueiro, afundo, extensão de joelho sentado, sumô, marcha e
polichinelo sem salto. **Ficaram de fora antebraço e panturrilha**: com o
elástico pequeno não há exercício que valha a pena nem que a câmera consiga
contar (o movimento é do punho e do tornozelo).
- **Cinco aulas a mais** (Superiores, Pernas, Core, Corpo inteiro e Cardio sem
  salto) e **quatro circuitos** (Superiores, Pernas, Core, Corpo inteiro). A
  lista para montar à mão sai separada por grupo muscular. O azulejo virou
  **🏠 Em casa com mini band** ("corpo todo, a câmera conta").
- **📋 Guardar como treino da semana** (`PROGRAMA_BAND`,
  `guardarProgramaBand`): cria um programa **novo**, "Em casa com mini
  band", com A (glúteos e pernas), B (superiores e core) e C (glúteo médio,
  adutores e core). Só com o toque e a confirmação, e nunca mexe nas fichas
  que existem. Virando ficha, o "treino de hoje" sugere a próxima, a evolução
  de cada exercício fica no histórico e o ajuste da divisão enxerga o treino
  de casa.
- **Bonecos derivados**: escalador, marcha e flexão com mini band são as poses
  do movimento conhecido com o elástico desenhado (entre os pés ou as mãos),
  montadas logo depois de `POSES_FUNCIONAIS`, sem repetir as coordenadas.
- Perfis: os de braço usam cotovelo, ombro, punho alto e abertura das mãos;
  escalador e marcha são alternados (`par`), como os funcionais. Valgo
  conferido no sumô e no afundo; quadril fora da linha na flexão e no
  escalador.

Coberto por `teste-funcional.js` (abdução larga e curta, caminhada lateral,
agachamento, a última contada sem os quadros parados do fim, 10 de cada lado
no coice somando 20, parado tremendo contando 0, o palpite fora; os 25 com as
duas poses, o elástico, perfil e séries; afastamento, polichinelo, escalador,
marcha e sumô contando) e
`teste-busca.js` (os 25, "elástico", "funcional" sem mini band, um de cada
grupo muscular). No navegador, também o "Guardar como treino da semana"
criando as fichas A (6), B (7) e C (7). No navegador: a seção, a aula até a troca de lado falada,
e o circuito virando treino. **Não validado num aparelho**: a contagem pela
câmera de verdade em cada um dos dez.

## A abertura (`Abertura`)

**Hoje a abertura é um vídeo, feito pelo dono** (`abertura-v2.mp4`,
`VIDEO_ABERTURA`): a silhueta, o esqueleto e o nome entrando com cenas reais
do Eyes Scan, 12 s, **sem som** (pedido do dono: a v1 tinha a trilha). O original tinha 1080×1920 e 16 MB; foi
comprimido para 720×1280, H.264 + AAC, `faststart` (2 MB) — numa tela de
celular a diferença não aparece, e na primeira abertura são 16 MB a menos.

- **Mudo, e o arquivo nem tem trilha de áudio.** Vídeo mudo o Chrome toca
  sozinho, sem toque nenhum. **Um toque pula**, e "toque para pular" fica
  escrito: 12 s é muito para quem só quer anotar uma série.
- **Enquanto o vídeo não toca, a tela fica no escuro da marca** (`#060606`).
  Antes, a primeira abertura (a animação desenhada da silhueta, do esqueleto e
  do halter) cobria essa espera, e o dono a via **em lampejos** antes do vídeo:
  parecia a abertura antiga voltando. Ela foi apagada do código; só o
  `HalterAbertura` ficou, porque o resumo animado usa. Vídeo que não começa
  em 5 s, ou que não abre (formato, rede), **encerra a abertura** em vez de
  deixar tela preta. Movimento reduzido: sem abertura.
- **Cache próprio, preservado entre versões** (`treinolivre-midia` no
  `sw.js`): no cache da versão, os 2 MB seriam baixados de novo a cada
  atualização do app. **Vinheta nova entra com outro nome** (`abertura-v3.mp4`),
  senão o cache continua servindo a antiga. O `sw.js` busca o arquivo
  inteiro (sem o pedaço que o `<video>` pede) para poder guardá-lo.
- O Chromium de teste não tem H.264: o teste no navegador usa uma cópia em
  VP9 servida no lugar.
- **Validado no celular do dono (23/10/2026)**, já sem som: "ficou ótimo".

A abertura roda na **primeira abertura do dia** (2026-12-26a, pedido do dono:
"está lento na abertura"; `aberturaDoDia`): é a marca do app, mas 12 s a cada
abertura atrasavam quem só queria anotar uma série.

## Primeiro contato (`BemVindo`, `DicaInicial`, campo `dicas`)

O app tem duas coisas que **ninguém descobre sozinho**: que dá para ditar em vez
de digitar, e que a câmera conta as repetições. As duas estavam atrás de um botão
pequeno, e quem não sabia que existiam não ia procurar.

- **`BemVindo`** aparece na tela inicial só enquanto o histórico está vazio, e
  some sozinho depois do primeiro treino. A regra de não acrescentar cartão na
  tela inicial continua valendo: este não fica. Quem chega não sabe o que o app
  faz, e a lista de fichas sozinha não conta — ela parece uma agenda.
- **`DicaInicial`** mostra, dentro do treino, uma dica de cada vez: primeiro a da
  voz (que é quando digitar incomoda), e só depois da primeira a da câmera.
- **O guia do primeiro treino** (`primeiroTreino`) vem antes de tudo: três
  passos numerados — digite o peso, toque no ✓ (o descanso começa sozinho),
  Finalizar treino no fim — e onde ver a execução e trocar o aparelho. Aparece
  só no primeiro treino e some na primeira série marcada. Enquanto ele está na
  tela, a dica da voz espera: antes, a primeira coisa que o app ensinava era
  ditar para o Jarvis, sem ninguém ter dito que bastava digitar e tocar no ✓.

As regras são o que separa isso de propaganda dentro do app:

1. **Uma de cada vez**, nunca duas na mesma tela.
2. **Some para sempre** ao ser usada ou dispensada (`dicas`, persistido).
3. **Nunca durante o descanso**: ali a tela já tem cronômetro e a pessoa está
   contando os segundos.
4. A da câmera exige uma série de verdade para contar (`alvo`), e a da voz exige
   `VOZ_OUVE` — oferecer o que não funciona naquele navegador cansa.

## Crédito ao autor

`INSTAGRAM` e `LINK_INSTAGRAM` são constantes porque o @ aparece em cinco
lugares, e um @ errado num story já publicado não tem como ser corrigido.

- **Na imagem do story**, em 52px branco. O story é a única peça deste app que
  vai parar no feed de gente que nunca ouviu falar dele.
- **No texto de todo link compartilhado** (ficha, programa, desafio): quem
  recebe descobre o app e quem o fez no mesmo instante.
- **Na janela para seguir** (`JanelaSeguir`, pedido do dono, 2026-11-05b:
  "quem entrar no Treino Livre recebe a mensagem e um pop-up para seguir").
  Substituiu o cartão da tela inicial que vinha depois do terceiro treino.
  Abre **ao abrir o app, na tela inicial**, 1,8 s depois, uma vez por
  abertura, e só **depois do primeiro treino** (antes disso a pessoa ainda não
  sabe se gostou). Nunca no meio de um treino, por cima de outra janela, no
  resumo animado nem para o dono. "Curtindo o Treino Livre? Siga @… e seja o
  primeiro a saber das novidades". **Seguir** abre o perfil; **Já sigo**
  encerra; **Agora não** volta em 7 dias (`treinolivre:seguirDepois`), e na
  terceira vez encerra (`SEGUIR_MAX_ADIAR`): pedir para sempre é
  insistência. Encerrar é o `convite` de sempre (persistido, no backup), e
  quem tocou em seguir na portaria nunca vê a janela. O efeito fica antes do
  `if (!carregado) return` do raiz: hook depois de retorno derruba a tela
  (o erro 310 do React, achado no navegador). Coberto por `teste-seguir.js`.
- No rodapé de créditos, que já existia.

### A portaria (`Portaria`, campo `entrou`)

**Ela fica na entrada, antes de qualquer tela — decisão do dono.** Chegou a
ir para depois do primeiro treino (para quem chega não desistir) e voltou, a
pedido dele: o perfil no Instagram é o que sustenta o app, e é o pedido no
primeiro contato que traz seguidores. **Não mude de novo sem falar com ele.**
O que ficou da ida e volta: "Seguir e baixar o app" é o botão principal, e o
entrar virou um link discreto, "Já sigo — entrar no app →". Discreto, nunca
escondido (ver o looping abaixo). O rodapé "seus treinos continuam salvos" só
aparece com treino no histórico: as fichas que vêm prontas não contam.

A tela que pede para seguir. **Ela não verifica nada, e isso éA tela que pede para seguir. **Ela não verifica nada, e isso é
uma decisão tomada com o dono, não um descuido:** saber se alguém segue uma
conta exige servidor e uma API que o Instagram não oferece nem ao dono do
perfil. O que existe é o pedido feito na cara limpa, no único lugar por onde
todo mundo passa.

**O looping que ela causou, e que não pode voltar.** Quem vinha do link na bio
caía na portaria, tocava em "seguir", era levado para fora do navegador, voltava
pelo mesmo link — e caía na portaria de novo. E de novo. O único jeito de sair
era desistir do app. A liberação só era gravada quando a pessoa chegava ao botão
de entrar, e ela nunca chegava lá.

Daí as regras, todas nascidas de gente que não conseguiu entrar:

1. **Tocar em "seguir" já libera, antes de sair da tela**, e a gravação é
   imediata e direta no armazenamento (`liberarPortaria`) — não pelo respiro de
   400 ms, que a navegação não espera.
2. **O botão de entrar aparece desde o primeiro segundo.** Ele já ficou escondido
   atrás de um prazo de 14 s e de um toque no botão de seguir; as duas coisas
   pareciam uma porta sem maçaneta.
3. **No navegador embutido do Instagram não há portaria nenhuma.** Ali os dados
   salvos somem sozinhos, então nada do que a pessoa responder vai ser lembrado —
   e ela voltaria para a mesma tela na próxima vez. O que importa naquele
   contexto é tirá-la de lá, e é só isso que a tela diz, com o link para copiar.
4. **"Seguir e baixar" faz as duas coisas**: dispara a instalação e abre o perfil.
   Instalado, o app passa a abrir pelo ícone, e o Instagram deixa de ser a única
   porta de entrada — que é o que fechava o ciclo.

Achado ao testar isso: **`avisar` atropelava a ficha recebida.** O aviso do
microfone — que chega sozinho para quem deixou a voz ligada — trocava a
pergunta da ficha pelo aviso, e a ficha se perdia sem ninguém saber. Hoje
`avisar` nunca substitui um modal que está esperando resposta (`onSim`).

### Baixar o app (`baixarApp`, `ComoInstalar`, `JA_INSTALADO`)

"Baixar" um PWA não é baixar nada: é adicionar à tela de início. O Chrome oferece
isso num diálogo (`beforeinstallprompt`); **o iPhone nunca oferece**, e sem
instrução ninguém adivinha que está escondido no botão de compartilhar.

Antes, o cartão de instalar só aparecia quando o navegador se manifestava — ou
seja, **nunca no iPhone**, e a pessoa concluía que o app não podia ser instalado.
Hoje o cartão aparece sempre (menos para quem já está em `standalone`), e
`baixarApp` leva ao diálogo quando ele existe e ao passo a passo quando não
existe. O passo a passo é por plataforma: navegador embutido, iPhone, Android e
computador têm caminhos diferentes, e um texto genérico não ajuda nenhum deles.

## Gravar não pode falhar calado

`store.set` devolve se gravou. **Antes ele engolia a falha**: quando o
`localStorage` recusa a escrita — cota cheia, janela anônima, armazenamento
bloqueado, navegador embutido — o app guardava na memória e seguia se
comportando como se tivesse salvado. Marcava a série, mostrava o histórico,
comemorava o recorde. A pessoa só descobria ao reabrir, com tudo perdido e sem
nunca ter visto um aviso.

Num app em que os dados vivem só no aparelho, esse é o pior defeito possível.
Hoje a falha vira uma **faixa vermelha fixa no topo, sem botão de fechar**, cujo
único caminho é baixar o backup. Quem está treinando sem saber que nada está
sendo salvo precisa tropeçar nisso.

A checagem vale nos dois caminhos de gravação: o respiro de 400 ms e a descarga
de emergência do `pagehide`.

## Os últimos 12 meses (`MapaDoAno`, `contarAnoDeTreino`)

Um quadradinho por dia, um ano inteiro de uma vez, em Histórico › Números.
O `CalendarioTreinos` logo abaixo mostra **um mês por vez** e responde "em
que dias treinei neste mês". Este responde a outra pergunta, que é a que faz
alguém mudar de hábito: **eu sou constante, e quando foi que eu parei?** A
falha de três semanas em julho não aparece em calendário de mês nenhum — é
preciso ter o ano à vista para ela saltar.

**A ideia veio do openGym; o código não.** Aquele projeto é AGPL-3.0, que é
copyleft forte: copiar um trecho obrigaria o Treino Livre inteiro a virar
AGPL. Função e ideia não têm dono; código tem. Se um dia alguém for buscar
mais coisa de lá, a regra é a mesma — ler, entender, escrever aqui.

- **A régua é o tempo, não o volume.** Volume é a unidade da musculação e
  vale zero no aeróbico: 40 minutos de corrida apareceriam como dia vazio.
  Minuto vale igual nos dois, e o `duracaoMin` já tem teto de 300 — uma
  sessão esquecida aberta não estica a escala do ano inteiro. Treino sem
  `duracaoMin` (histórico antigo, aula interrompida) conta como 1 minuto:
  sem esse piso o mapa diria que não houve treino num dia em que houve.
- **As faixas saem dos quantis de quem treina, não de uma tabela fixa.** É a
  mesma regra do mapa do percurso pintado por ritmo, e pelo mesmo motivo: 25
  minutos é dia cheio para quem faz funcional e é aquecimento para quem faz
  musculação. Com corte fixo, o mapa de um sairia todo claro e o do outro
  todo escuro. `teste-ano.js` prova isso pela invariância — a mesma rotina
  feita em dez vezes o tempo sai com **exatamente** o mesmo desenho.
- **A conta é um bloco puro** (`contarAnoDeTreino`, entre marcadores), e
  recebe `agora` por parâmetro em vez de ler o relógio: sem isso o teste
  passaria em outubro e reprovaria em novembro. O componente só desenha.
- Abre rolado até o fim: o que interessa é como está agora, não janeiro.

Coberto por `teste-ano.js` (32 checagens).

## O músculo que você parou de treinar (`musculosEsquecidos`)

Segundo modo do cartão de músculos, em Histórico › Números.
`recuperacaoMuscular` responde "o que posso treinar HOJE": tudo com dois
dias ou mais sai como "pronto". Certo, e inútil para um grupo que não é
tocado há dois meses — ele aparece como pronto, igual ao de anteontem, e
some no meio da lista. A pergunta que faltava é **o que eu parei de
treinar?** Ideia do openGym ("detrained"); código daqui, pelo mesmo motivo
de licença da seção acima.

- **A régua é o ritmo da própria pessoa.** Quem treina seis vezes por
  semana volta a cada grupo a cada 3 ou 4 dias; quem treina duas, a cada 7
  ou 10. Um corte fixo em 14 dias chamaria o primeiro de relapso e daria
  alta ao segundo. Cada grupo é comparado com o **intervalo mediano daquela
  pessoa naquele grupo** — mediana, e não média, porque uma viagem de três
  semanas no meio do ano não pode virar o normal dela. 1,6× ainda é a vida
  acontecendo; 3× já é outra rotina. Com menos de três sessões não há ritmo
  para medir, e aí vale uma semana.
- **Três semanas é parar, em qualquer ritmo** (`TETO_PAROU_DIAS`): o teto
  existe para quem treinava um grupo a cada 15 dias não ouvir que está tudo
  bem aos 40.
- **"Nunca treinou" não se mistura com "parou"**, e vem por último: um é
  hábito que nunca existiu, o outro é hábito perdido, e só o segundo é
  alerta.
- Aeróbico não conta como treino de grupo, como no `seriesSemanaisPorGrupo`.
- Cada linha é um botão que abre a lista daquele grupo (`onAbrirGrupo`, o
  mesmo da tela inicial): sem isso seria um relatório, não um caminho.

**Dois modos no cartão, não três:** "o que treinar hoje" já é a
`OQueTreinarHoje` da tela inicial, e repetir aqui seria o mesmo cartão duas
vezes. Estes dois respondem perguntas diferentes — para onde o esforço foi,
e o que ficou de fora.

Coberto por `teste-esquecidos.js` (28 checagens).

## O antes e depois das fotos (`AntesDepois`, `textoIntervalo`, `pesoPerto`)

Botão **⇆ Antes e depois** no cartão de fotos, a partir de duas fotos.
Duas imagens lado a lado quase não dizem nada — o corpo muda devagar e a
memória de como a pessoa estava em março é péssima. Sobrepostas, com a
divisória correndo entre elas, a mudança aparece. Ideia do openGym.

- **O que faz valer são os dois números embaixo**, não a imagem: quanto
  tempo passou e quanto a balança mudou. Sem isso são duas fotos.
- **`textoIntervalo` sai das duas datas, não da diferença em milissegundos.**
  Mês não tem duração fixa, e dividir por 30 erra uma semana por semestre.
  O corte entre "dias" e "meses" é por mês de calendário: com "menos de 60
  dias vira dias", 15 de janeiro a 15 de março — dois meses cravados, e 59
  dias — saía como "59 dias". 31/ago a 30/out não vira "2 meses".
- **`pesoPerto` tem janela de 14 dias.** Ninguém se pesa no dia da foto;
  pegar a pesagem de dois meses depois e chamá-la de "o peso da foto" seria
  inventar um resultado que não aconteceu ali.
- `objectFit: contain`, não `cover`: recortar duas fotos de proporções
  diferentes em quadrados iguais muda o corpo de tamanho entre uma e outra,
  e aí a comparação mostra uma mudança que não houve.

Coberto por `teste-fotos.js` (24 checagens).

## Trazer o histórico de outro app (`interpretarCsvTreinos`)

Cartão **Vim de outro app** em Ajustes, junto do backup. Quem já treina há
dois anos tem dois anos de histórico em outro aplicativo, e recorde,
evolução, sugestão de carga e nível saem todos do histórico: sem importar,
o Treino Livre é um caderno em branco para quem já escreveu um caderno
inteiro. Ideia do openGym; código daqui.

**Mapeia por NOME de coluna, nunca por posição** (`COLUNAS_IMPORT`,
`PESOS_IMPORT`). Os três formatos têm variantes, e a posição muda entre
elas:

| App | Cabeçalho | O que complica |
|---|---|---|
| Strong | `Date,Workout Name,Duration,Exercise Name,Set Order,Weight,Reps,Distance,Seconds,…` | **não diz a unidade**; versão antiga usa `;` e tem coluna de unidade |
| Hevy | `title,start_time,…,exercise_title,set_index,set_type,weight_kg\|weight_lbs,…` | a unidade está no nome da coluna — o melhor dos três |
| FitNotes | Android `…,Weight,Weight Unit,Reps,…` · iPhone `…,Weight (kg),Weight (lbs),…` | no iPhone as **duas** colunas de peso existem, e vale a preenchida |

Por isso o peso é uma **lista** de colunas candidatas, cada uma com a
unidade que o próprio nome revela. A ordem de quem manda: o nome da coluna,
depois a coluna de unidade da linha, e só então a escolha da tela.

As decisões que protegem o histórico de quem importa:

1. **A unidade não é adivinhada.** 225 libras são 102 kg; lidas como quilos
   viram um supino de 225 kg que ninguém fez — e a partir dele a sugestão de
   carga passa a mandar o dobro. Sem coluna de unidade, a tela **pergunta**.
2. **Casar nome de exercício é estrito** (`acharExercicioImportado`): só
   nome igual, sem acento, sem caixa e sem o que está entre parênteses, ao
   nome daqui ou ao nome em inglês do wger. Um palpite errado é pior que um
   "não reconhecido": junta o histórico de duas máquinas num exercício só, e
   ninguém descobre. O que não casa vira exercício da pessoa, com o nome
   original.
3. **O grupo do exercício novo é escolhido na tela**, com palpite
   (`grupoPalpiteImport`). A busca do app exige que todas as palavras casem,
   e nome de máquina ("Hammer Strength Iso Row") nunca casa inteiro — então,
   sem resultado, **vale a palavra**: quase todo nome traz o movimento
   dentro (row, press, curl, fly, pulldown). **Palavra de equipamento e de
   marca não vota** (`PALAVRAS_SEM_GRUPO_IMPORT`) — é a mesma lição do
   `PALAVRAS_DE_APARELHO` do Jarvis: "machine" casa com dezenas de
   exercícios, a maioria de perna, e punha toda máquina em Pernas. Sem
   sinal nenhum a linha sai marcada **⚠ confira o grupo**, em vez de chutar
   calado — o grupo decide o mapa muscular, as séries da semana e o
   "parou de treinar".
4. **A data não pode andar um dia.** `new Date("2026-03-14")` é meia-noite
   em UTC, que no Brasil é dia 13 às 21h: o treino muda de dia sozinho. As
   partes são montadas à mão, na hora local.
5. **É CSV de verdade** (`lerCsv`, RFC 4180): nome de exercício com vírgula
   dentro de aspas desloca TODAS as colunas da linha num `split(",")`.
   `numeroCsv` separa "82,5" (oitenta e dois e meio) de "1,234.5" (mil
   duzentos e trinta e quatro e meio).
6. **Reimportar não duplica**: o id do treino sai do conteúdo
   (`idDeImportacao`, `imp-…`), então o mesmo arquivo chega com os mesmos
   ids das duas vezes.
7. **Dá para desfazer**, e por isso não há aviso de "não tem volta": aviso
   não conserta dado nenhum. O desfazer usa **o que aquela importação
   acrescentou**, e não o que o arquivo continha — achado no navegador:
   com dois arquivos que se cruzam, desfazer o segundo levava junto os
   treinos do primeiro.

Coberto por `teste-importar.js` (92 checagens).

### Trocar de app sem perder nada (2026-11-29g)

Pedido do dono: "opções para importar dados de usuários vindos de outros
aplicativos, para o personal, o nutricionista, as academias e os usuários
normais; algo compatível ou algo novo; ninguém me dá a desculpa de não trocar".

- **A avaliação, dita ao dono**: nenhum app de treino ou dieta abre a conta para
  outro ler (sem servidor nem parceria, não há entrada 100% automática). O que
  existe é o CSV exportado, e por isso o caminho é semiautomático: exporta lá,
  escolhe aqui. Ficha em papel ou print vai pela leitura da IA (`LerFichaIA`).
  **O próximo passo automático** é a comida e a água pela Conexão Saúde no app
  Android (`NutritionRecord`, `HydrationRecord`: o MyFitnessPal e o Samsung
  Health gravam lá), que pede permissões novas e um APK novo.
- **A planilha do Treino Livre** (`CABECALHO_MODELO`, `csvModeloTreinos`,
  `MODELO_EXEMPLO`): o formato aberto, ponto e vírgula e vírgula decimal (o
  Excel em português), uma linha por série. "⬇ Planilha modelo" e "📤 Levar meus
  treinos (CSV)" em Ajustes › Vim de outro app; o que sai volta igual (o teste
  cobra). Mais nomes de coluna em `COLUNAS_IMPORT` e `PESOS_IMPORT`
  (português, JEFIT, `carga_kg`). Na coluna de aquecimento, "sim", "x" e "1"
  valem (`marcaAquecimento`); na de ordem não (lá "1" é a série 1).
- **A comida de outro app** (`interpretarCsvComida`, `COLUNAS_COMIDA`,
  `refeicaoDoTexto`, `juntarComidaImportada`, `tirarComidaImportada`,
  `ImportarComidaDeOutroApp` em Balance › Perfil): MyFitnessPal (o total por
  refeição), Cronometer (o alimento com a hora), Lose It, FatSecret e planilha.
  kJ vira kcal, sem kcal saem dos macros, a linha de total fica de fora. Cada
  item com id do conteúdo (`imp-…`, `de: "importado"`): importar de novo não
  duplica, e o desfazer tira só o que entrou.
- **O profissional que vem de outro sistema** (`lerListaAlunos`, `foneBr`,
  `textoConviteAluno`, `ConviteEmLote` no "📨 Convide os seus alunos"):
  cola a lista ou escolhe o CSV (nome, telefone, e-mail, em qualquer ordem),
  e sai um convite por aluno (WhatsApp, e-mail ou copiar). A lista fica no
  aparelho. O histórico de cada aluno é dele: cada um importa o seu.
- No navegador: os botões nos Ajustes e os convites da Paula para dois alunos.
  **Não validado num celular** (nem com arquivos de verdade desses apps).

## Evolução por exercício (`EvolucaoExercicio`)

"Estou melhorando no supino?" é a pergunta que faz alguém abrir um app de treino
num sábado à tarde. O dado sempre esteve no histórico — a única forma de ver era
rolar treino por treino.

Entrada pelo botão **📈 Minha evolução** no detalhe do exercício, que diz em
quantos treinos ele já apareceu e fica desligado quando ainda não apareceu em
nenhum: botão que promete o que não tem é pior que botão que falta.

- **Uma sessão vira um ponto**, e a carga do ponto é a **maior daquela sessão**,
  não a média. Progressão de força se lê pelo topo; a média despenca só porque a
  pessoa fez uma série leve no fim.
- Três leituras no mesmo gráfico: carga máxima, volume e repetições.
- **Aquecimento não entra** (`serieConta`), nem no ponto nem na contagem de
  séries. Uma série de aquecimento pesada inventaria um recorde.
- **Isometria entra por tempo**, não por carga: a prancha mostra segundos.
- O 1RM estimado aparece como referência e o texto diz que é referência —
  ninguém precisa testar uma repetição máxima para saber que está progredindo.

Coberto por `teste-evolucao.js`.

## Aeróbico (esteira, bicicleta, elíptico, escada, remo, rua, piscina)

19 exercícios com `cardio`, o **perfil** da modalidade. `PERFIS_CARDIO` diz, para
cada perfil, os campos que aparecem na série — **os números que o painel daquele
aparelho mostra** — e a frase de exemplo para o Jarvis:

| Perfil | Campos | Conta do gasto |
|---|---|---|
| `caminhada`, `corrida` (esteira) | km/h, inclinação | ACSM caminhada/corrida |
| `rua-caminhada`, `rua-corrida` | km | ACSM, com a velocidade saindo de km ÷ tempo |
| `trilha` | km | Compendium (6 MET) |
| `bike-rua` | km | Compendium pela velocidade média |
| `bike` (vertical, horizontal, spinning, air bike) | watts, nível | ACSM do cicloergômetro |
| `bike-braco` | watts | ACSM do ergômetro de braço |
| `eliptico` | nível, passos/min | Compendium (5 MET) — não há equação com o painel |
| `escada` (stepmill, escadaria) | nível, degraus/min | ACSM do step, degrau de 20 cm |
| `remo`, `ski` | watts, remadas/min | Compendium pelos watts |
| `corda` | saltos/min | Compendium pela cadência |
| `natacao` | metros | Compendium pelo ritmo por 100 m |

**Sem o número do painel, vale a média do Compendium** para o aparelho, e a tela
diz isso (`estimado`). Ninguém fica sem diagnóstico por não ter anotado os watts.

**A série grava o perfil** (`mod`): `{ segundos, mod, watts, nivel }`. É o que faz
uma série de elíptico só com o tempo continuar sendo aeróbica — sem ele, ela seria
lida como isometria. A esteira de antes do `mod` (só `vel` e `incl`) continua
reconhecida. **Copiar série passa sempre por `copiaCardio`**: copiar campo a campo já
apagou a velocidade da esteira no histórico uma vez.

O painel (`destaquesCardio`) mostra a régua de cada modalidade: min/km de quem
anda e corre, km/h de quem pedala na rua, min/100 m de quem nada, min/500 m do
remo (a fórmula do Concept2, que sai dos watts), watts ou cadência nos aparelhos
que não andam. `DICA_CARDIO` tem a dica de cada um.

Pela voz, "pedalei 30 minutos a 120 watts", "nadei mil metros em 25 minutos",
"elíptico 30 minutos nível 8". Sem o nome do aparelho e sem aeróbico na ficha,
`aerobicoDaFrase` deduz pelo verbo e pelos números (watts é bicicleta, metros é
piscina). "Aeróbico" é também um filtro na lista de exercícios
(`FAMILIAS_EQUIP`), que olha o `cardio` em vez do equipamento.

**Achado ao testar no navegador, e que nenhuma suíte pegaria:** um renomear
global de `ehEsteira` apanhou também `ehEsteiraPerfil`, e a tela do treino caía
com "is not defined". O `verificar.js` prova que o JSX compila, não que o
componente desenha. Mexeu em componente, abra a tela.

### Esteira (caminhada e corrida)

Três exercícios: `esteira-caminhada`, `esteira-inclinada` e `esteira-corrida`.
O campo `cardio` ("caminhada" ou "corrida") é o que os diferencia de musculação,
e `padrao` (`{ min, vel, incl }`) é o que entra na primeira vez.

**A série é uma série de tempo com dois campos a mais:** `{ segundos, vel, incl }`
— velocidade em km/h e inclinação em %, os dois números que o painel da esteira
mostra. Por continuar sendo de tempo, tudo o que já sabia lidar com a prancha
funciona sem saber que esteira existe. `ehCardio(s)` é o que olha os campos a
mais. **Todo lugar que copia uma série precisa levar `vel` e `incl` junto** —
o `finalizarSessao` gravava só `{ segundos }` e teria apagado a velocidade de
todo treino de esteira no histórico.

- **Distância e ritmo saem de tempo × velocidade.** A pessoa não digita distância:
  o painel da esteira já diz a velocidade, e é ela que se ajusta durante o treino.
  Pela voz dá para ditar distância ("andei 3 km em 30 minutos") e a velocidade sai
  da conta.
- **O gasto** (`medirCardio`): **correndo, a equação do ACSM** (VO2 = 0,2·v +
  0,9·v·i + 3,5); **caminhando, a LCDA** (Looney e colegas 2019, `custoCaminhada`,
  2026-12-22): W/kg = 1,44 + 1,94·S^0,43 + 0,24·S^4 + 0,34·S·G·(1 − 1,05^(1 − 1,1^(G+32))),
  ÷ 1,2208 (`W_POR_MET`) para MET. A reta do ACSM da caminhada (0,1·v + 1,8·v·i
  + 3,5) subestimava a caminhada rápida (4,3 MET a 7 km/h, contra ~6,4 medidos;
  Ludlow e Weyand 2016). Conferida contra o 12-3-30 de Wong 2025 (4,83 km/h a 12%:
  ~10 kcal/min, medido 10,23). **"Gordura queimada no treino" o app não conta, de
  propósito**: a fração de gordura muda com a intensidade (Crossover, Brooks e
  Mercier 1994; FATmax, Achten 2002), mas em 24 h a gordura oxidada sai igual no
  mesmo gasto (Melanson 2002), e a perda de gordura acompanha o volume e o saldo
  (STRRIDE 2004, Jayedi 2024). A dica da caminhada inclinada diz isso. Correr gasta o dobro por metro na horizontal, então errar o tipo
  dobra o número: acima de 7 km/h é corrida sempre; entre 6 e 7, vale o exercício
  escolhido. O peso é o da última pesagem (`pesoCorporal`), ou 75 kg com o aviso
  dizendo isso.
- **Intensidade pela OMS** (`intensidadeCardio`): abaixo de 3 MET é leve e não
  conta para a meta; de 3 a 6, moderada; acima de 6, vigorosa, que vale em dobro.
  A meta da semana é 150 min (`META_CARDIO_SEMANA`, `cardioDaSemana`).
- **Várias séries são um intervalado** (5 min andando, 2 correndo...): a
  intensidade é a média pesada pelo tempo (`resumoCardio`).
- **Na ficha, "repetições" viram minutos.** Velocidade e inclinação vêm da última
  vez (`sugerirCarga`); a esteira **não sobe sozinha** — ali quem decide se é dia
  de forçar é o fôlego.
- **Esteira não é treino de perna** para `seriesSemanaisPorGrupo` e
  `recuperacaoMuscular`: 30 minutos de caminhada não são 1 série de quadríceps,
  nem deixam a perna "descansando" no dia seguinte.
- **No fim do treino** aparece "🏃 Esteira: 3,3 km em 20 min · ~327 kcal", e não
  "1200s de isometria". Ficar mais tempo na esteira não dispara a festa de
  recorde da prancha ("você segurou mais 600 segundos"): o maior tempo fica no
  selo "mais longo".

`PainelCardio`, dentro do cartão do exercício no treino, é o diagnóstico: distância,
ritmo (min/km), calorias, intensidade com a explicação, os minutos da semana na
conta da OMS, a comparação com a última vez e uma dica quando cabe (1% de
inclinação na corrida compensa a falta de vento; caminhada inclinada gasta perto
de uma corrida leve com menos impacto).

Voz: "Jarvis, corri 20 minutos a 9 por hora", "30 minutos velocidade 6
inclinação 5", "caminhada de meia hora a 5,5". `cardioDito` vem **antes** da
série comum — "a 9 por hora" seria lido como 9 quilos —, e uma frase de esteira
sem o nome do exercício vai para a esteira da ficha, ou cria uma.

Coberto por `teste-cardio.js`, com os números da equação feitos à mão.

### A voz fala as estatísticas (`relatoCardio`)

Quem anda na esteira de fone, olhando para a frente, não vê o painel do app.
Então os números que a tela mostra também são ditos:

- **Ao marcar a série** (✓, fim do cronômetro ou ditada): "Série 1 de 2
  anotada. 3 quilômetros em 30 minutos, ritmo de 10 minutos por quilômetro,
  cerca de 152 calorias, intensidade moderada. Na semana, 90 de 150 minutos da
  meta." — a semana já soma o que foi feito hoje. Ditada ao Jarvis, a
  confirmação ganha o ritmo e a intensidade.
- **Durante o cronômetro**: cada quilômetro ("2 quilômetros. Faltam 10
  minutos."), a metade com a distância até ali, e "Último minuto". O aviso de
  prancha ("faltam 10 segundos") não serve aqui.
- **Os avisos do cronômetro não dependem mais do microfone**: saem por
  `falarRef` (Jarvis ouvindo → resposta dele; senão → `narrarVoz`). Antes, a
  "metade" da prancha só era dita com o Jarvis ligado.

### Calar o Jarvis na corrida e na esteira (`BotaoCalarCardio`, `CARDIO_ATIVO`, 2026-11-29k)

Pedido do dono: "um botão que desligue as falas do Jarvis durante a corrida e a
esteira".

- **Só vale com aeróbico rodando**: cada tela registra em `CARDIO_ATIVO`
  (`marcarCardioAtivo`): percurso rodando ou pausado, desafio na corrida,
  intervalado e Monster Run na sessão, e na `TelaSessao` o ▶ de uma série
  aeróbica ou a esteira conduzindo (`cardioNaSessao`). Fora disso o Jarvis
  fala como sempre: a musculação não muda.
- **A chave** `treinolivre:calarCardio` (`jarvisCaladoCardio`,
  `mudarCalarCardio`), lembrada entre as corridas. Com ela,
  `calarNaCardioAgora()` faz o `jarvisFalar` devolver false (quem espera o
  fim da fala segue pelo relógio) e a gravação do Monster Run não toca. Calar
  no meio de uma fala corta a fala. **Bipes continuam** (são aviso).
- **O botão** (`BotaoCalarCardio`, no raiz, junto do `PainelJarvis`)
  aparece sozinho quando há aeróbico, no canto de baixo à esquerda (à direita
  se o microfone foi posto à esquerda), e some no resumo animado.
- **O Android**: calado, o ▶ da esteira não passa ao `BolsoService` (ele
  falaria sozinho); a corrida conduzida pelo app leva `cl` na largada, e o
  `criarCorridaApp` com `calado` não devolve falas. Mudar no meio da prova
  conduzida pelo app só vale na seguinte (o app não recebe aviso no meio).
- Coberto em `teste-corrida-app.js` (65). No navegador: o percurso rodando
  com o botão, e o toque virando "🔇 Jarvis calado". **Não validado num celular.**

### O boletim de tempo em tempo (`boletimCardio`, `voz.boletim`)

Pedido do dono: "feedback mais frequente, com os dados da prova". Além do
aviso de cada quilômetro, a cada intervalo (`voz.boletim` em segundos: 60,
120, 180, 300 ou 0 = só o km; **2 min se ninguém escolheu**, `boletimSeg`)
vem um boletim falado com o que existir: tempo, distância, velocidade e
ritmo, inclinação, watts, calorias, coração, cadência e quanto falta. Número
zerado não é dito. Ajuste em Jarvis › Ajustes da voz, junto de "Avisar o
treino em voz" (desligar este desliga o boletim).
- **Três lugares**: o ▶ da série de esteira (velocidade e inclinação da
  série, gasto pelo `medirCardio`, coração da cinta), a esteira e os
  aparelhos conectados (o que o painel manda; as kcal do painel quando há, e
  watts e cadência na bicicleta e no remo) e o percurso na rua (ritmo dos
  últimos 30 s, cadência dos passos, coração; na bicicleta, velocidade média).
- **Nunca atropela**: só sai 15 s depois da última fala (o km, a metade, o
  último minuto vêm antes e empurram o boletim para o segundo seguinte).
- **No app Android, o ▶ da esteira é falado pelo Android** (`cronoNoBolso`,
  `c=` no `treinolivre://bolso`): com a tela travada a página dorme, e os
  avisos do ▶ sumiam. A página manda começo, duração, velocidade, inclinação e
  calorias por minuto; o `BolsoService` faz a conta e fala cada km, o
  boletim, o último minuto e a meta cumprida. A página fica calada nesse ▶, e
  parar o ▶ ou finalizar o treino manda `parar`. O fim do ▶ marca a série
  sem toque: o `marcarSerie` só chama o app com toque de verdade
  (`navigator.userActivation`), senão narra pela página como sempre.
- Esteira conectada e percurso **não** passam para o app: com a tela
  travada o Chrome corta o Bluetooth e o GPS, e não haveria número para dizer.

- **Por tempo ou por distância** (`voz.boletimPor`, `voz.boletimM`: 500 m,
  1 km ou 2 km; pedido do dono, "menor métrica 500 metros"). Por distância o
  boletim chega **na marca**, diz a marca redonda ("1 quilômetro", e não o que
  o sensor mediu no segundo da fala), **quanto aquele trecho levou** e se foi
  mais rápido ou mais devagar que o anterior (a parcial do relógio de
  corrida, `falaTrecho`), e depois o total. Nesse modo ele **substitui** o
  aviso de cada km; por tempo, o aviso do km continua. Marca pulada (o GPS
  voltou depois de um buraco) vira um trecho só, sem comparar.
  `criarBoletim(regra, seg0, m0)` decide a hora: série retomada não repete
  as marcas que já passaram, e o boletim por tempo espera 15 s de silêncio (a
  marca de distância não espera). No app, o ▶ conduzido pelo Android também
  segue a regra (`dm` no `c=`).
- **O ajuste mostra um exemplo** do que vai ser dito, e "🔊 Ouvir o exemplo".

Coberto por `teste-cardio.js` (o texto, o intervalo e as marcas).

`falaRitmo` é para ritmo o que `textoDuracao` é para tempo: "10:30 /km" se
escreve, "10 minutos e 30 por quilômetro" se fala. Coberto em `teste-cardio.js`.

### Resumo animado (`ResumoAnimado`, `BotaoResumoAnimado`)

Os números de **qualquer treino** contados no estilo da abertura: fundo `#060606`, a
**linha verde de leitura descendo e revelando cada cena** (o recorte e a linha
usam a mesma duração e a mesma curva da régua da abertura — é isso que faz a
linha parecer escrever a cena), números no degradê da marca subindo do zero,
barras de progresso de story no topo e, no fim, **o halter da abertura entrando
de frente** com o nome do app. Mesma identidade, para o resumo parecer do
Treino Livre e não um relatório.

- **Cenas** (`cenasResumo`), nesta ordem, e cena sem número para mostrar não
  entra (treino só de esteira não tem volume; treino só de força não tem
  distância):
  - abertura: nome do treino, dia, exercícios e duração;
  - **força**: volume (em toneladas a partir de 10 t, com a equivalência do
    app: "o mesmo que 5,8 carros populares"), séries com repetições e carga
    máxima, **músculos trabalhados** em barras por séries (a régua do
    `seriesSemanaisPorGrupo`, que conta também exercício sem carga), recordes
    pessoais com os nomes (`calcularRecordes`) e a comparação de volume com o
    treino anterior de mesmo nome (`compararAnterior`);
  - **aeróbico** (no treino misto o rótulo diz "Aeróbico ·"): distância ou tempo,
    ritmo (km/h na bicicleta; inclinação e subida quando houver), gasto com a
    régua de intensidade da OMS, anel da meta da semana, **o traçado da rua**
    (pontilhado azul da silhueta, coberto pelo verde que se desenha) e a
    comparação com a última vez; o acumulado da semana (`cenaSemanaCardio`:
    os minutos da meta da OMS, e os minutos e as kcal de aeróbico desde
    segunda) aparece **também em treino só de força** quando houve aeróbico na
    semana (`d.semanaCardio`, 2026-11-25h: o dono deu falta dele);
  - **nível** (`nivelDe`, contando os treinos até aquele dia), total de
    treinos e a sequência — só num treino de hoje, porque ela é contada até
    hoje;
  - o fecho com o halter.
- **Cada cena é falada, e só sai quando a fala acaba.** A primeira versão
  usava um relógio fixo por cena, estimado pelo número de palavras, e a voz de
  cada aparelho tem o seu ritmo: no celular do dono a cena seguinte cortava a
  frase no meio. Hoje `jarvisFalar` aceita `aoTerminar`, a cena espera o fim
  da fala mais um respiro de 0,7 s (e nunca menos de 2,6 s, o tempo da
  animação), e o relógio virou só rede de segurança — o dobro do estimado —
  para navegador em que o `onend` não chega. `jarvisFalaAtual` segura a fala
  no ar: no Chrome, fala sem referência é recolhida pela memória e o `onend`
  some. Com 🔇, volta o relógio (`ms`). Toque avança (cortando a fala da cena
  que sai); no terço esquerdo, volta.
- **As contas são as do resto do app** (`dadosResumo` usa `calcularRecordes`,
  `compararAnterior`, `resumoCardio`, `cardioDaSemana`, `nivelDe`): o resumo
  nunca pode dizer um número diferente da ficha ou do histórico. O histórico que
  entra pode ou não conter o próprio treino: ele é tirado e recolocado.
  A semana é a **do treino**, não a de hoje — revisto no histórico, ele fala da
  semana em que aconteceu.
- **Entradas**: **"▶ Ver resumo animado" no resumo do fim do treino** (o botão
  principal dali; o do story passou a ser o secundário), o cartão de qualquer
  treino no histórico, o painel da esteira (com série feita) e o fim do
  percurso na rua (antes de salvar). O do fim do treino abre no componente
  raiz (`resumoAnim`), porque o modal que tem o botão fecha ao tocar.
- `prefers-reduced-motion`: sem varredura, números já no valor final.

### A semana do ciclo no resumo (`CICLO_RESUMO`, cena `ciclo`, 2026-11-23c)

Pedido do dono: "explique em que semana estamos dentro da metodologia,
principalmente na semana que reduzimos o volume, para o pessoal saber que a
redução foi baseada na metodologia e não por preguiça".

- **O registro guarda a semana** (`registro.ciclo = { s, antes }`, do
  `sessao.meso` no `finalizarSessao`): o resumo revisto no histórico fala da
  semana em que o treino aconteceu. Treino antigo, sem o campo, fica sem a cena.
- **A cena vem logo depois da abertura**, antes dos números (que numa semana
  leve são menores): "Semana N de 5", a fase, as cinco semanas com a de agora
  acesa (a 5ª com 🔋, ciano) e a explicação (`CICLO_RESUMO`, um por semana;
  `CICLO_ANTES_RESUMO` para a semana leve antes da troca). Na semana leve,
  o texto e a fala dizem "não é preguiça: é o método", e o carimbo é
  "Recuperar também é treino".
- **Na semana leve, o "Comparando" negativo** troca o "dia mais leve também
  conta" por "menos volume de propósito: é a semana leve do ciclo".
- Tela (`CenaResumo`) e vídeo do story (`videoCena`, tipo `ciclo`).
  Coberto em `teste-extra.js`. Conferido no navegador (tela e um quadro do
  vídeo). **Não validado num celular.**

### Os efeitos de LED (`TELAO`, `desenharTelao`, `TelaoFesta`, `Telao.kt`, 2026-11-24a)

Pedido do dono, com dois vídeos de jogo num ginásio: primeiro "quero esse efeito
do telão no resumo, no relógio e no app"; depois, vendo a primeira versão (uma
parede de LED, treliça e placa com palavras): **"não precisa colocar um telão.
Use só os efeitos visuais que aparecem no telão para recriar as animações;
gostei porque são futuristas"**. Então **nada de telão desenhado**: só os
efeitos, soltos na própria animação, sem nome, logo nem marca.

- **Os efeitos**, desenhados no 1080×1920 do story por
  `desenharTelao(c, t, plano, parado, vis)`:
  - **as barras de luz** verticais, de larguras diferentes, correndo de lado
    e acendendo em ondas (azul, apagando em cima e embaixo), algumas partidas
    em degraus, com **a textura de pontinhos de LED** (linhas escuras que
    recortam só as barras: elas são desenhadas numa tela à parte,
    `TELAO_TELA`, em meia resolução, e somadas com "lighter");
  - **a varredura**: nos primeiros 750 ms de cada cena, uma faixa dessas
    barras atravessa a tela bem acesa;
  - **os lasers** verdes descendo do alto (as fontes ficam fora da tela) e
    varrendo; fracos nas cenas comuns, mais fortes nas fortes, na vinheta e no
    fecho;
  - **a festa**: nas cenas `forte`, do impacto (`imp`) até 1,7 s depois,
    barras e lasers trocam de cor juntos (`TELAO.festa`).
- **Onde**: no fundo do resumo, na tela (`CenarioArte`, com `forte` e
  `imp` no plano) e no vídeo (`videoFundo`, pelo `PLANO_VIDEO`), por
  cima da arte e por baixo da cena. No app, `TelaoFesta` atrás da
  `Celebracao` (recorde, nível), sempre em festa.
- **No relógio** (`Telao.kt`, os mesmos efeitos na régua da tela redonda):
  na camada da frente do `Palco`, a cada série feita, por `TELAO_MS`
  (1,9 s: a varredura nos primeiros 650 ms, festa até 900 ms), e no fundo nos 5
  últimos segundos do descanso. Nunca no modo ambiente.
- Movimento reduzido: desenha parado, sem varredura. Conferido no navegador
  (tela, quadros do vídeo, a comemoração). **Não validado num celular nem num
  relógio** (o relógio foi só compilado pelo Actions).

### Impacto e superação nas cenas (`grito`, `forte`, `EfeitosCena`, `videoImpacto`)

Pedido do dono (2026-11-01c): "transições melhores, mais efeitos visuais, crie
impacto e fale sobre superação de desafios". Vale **na tela e no vídeo do
story**, com os mesmos tempos:

- **O carimbo** (`grito` na cena, `GritoResumo`, `videoGrito`): uma frase
  curta de superação ("Desafio aceito", "Peso vencido", "Recorde quebrado!",
  "Você se superou", "Cada km, uma vitória", "Meta batida!", "Aparecer já é
  vencer") bate de longe, passa do ponto e assenta torta, **em 1,45 s**
  (`IMPACTO_MS`: é quando o placar termina de subir). `corGrito` troca o
  verde (dourado no recorde e na meta, vermelho no "No limite"). No vídeo fica
  em y 1580, entre a cena e o crédito: **cena nova não pode passar de ~1500**.
- **O impacto**: a cena entra de perto e desfocada (`rs-zoom`), com um clarão;
  no impacto o número pulsa, sai uma onda e faíscas. **Cena `forte`**
  (recorde, comparação melhor, meta da semana, volume em toneladas, desafio
  vencido, todas as fugas) ganha raios dourados girando, confete caindo, o
  tremor da pancada e um segundo clarão. `impactoMs` muda a hora (o mapa
  espera o traçado, 2,3 s; o "Desafio vencido", 0,75 s).
- **A cena "Desafio vencido"** (`superacao`), antes do nível: até quatro
  vitórias do dia com ✓ (séries, recordes, volume a mais, km, meta, fugas,
  dias seguidos) e uma frase escolhida pelo que aconteceu ("Você superou o seu
  melhor", "Você foi além da última vez", "A constância é o que transforma",
  "Você apareceu..."). Só entra com duas vitórias ou mais.
- **A fala também**: "Desafio aceito", "Recorde quebrado! Você superou o seu
  melhor em...", "Você se superou", e o dia mais leve vira "o importante é
  aparecer" — nunca bronca. O fecho diz "Mais forte que a desculpa" e "Cada
  treino é um desafio vencido".
- **O fundo respira**: duas luzes da marca passeando atrás (`rs-fundo`,
  `videoFundo`). No vídeo os efeitos são função do tempo (sem sorteio): o
  quadro de cada instante sai igual em qualquer aparelho.
- **Movimento reduzido** desliga zoom, carimbo animado, faíscas, raios e clarão.
- O `navegador.js` ganhou `--largura` e `--pagina-inteira`: foi assim que a
  folha com todos os quadros do vídeo foi conferida (desenhando
  `videoQuadro` num canvas pela página).

### A vinheta, as transições e o logo (`videoVinheta`, `videoTransicao`, `LogoBrilho`)

Pedido do dono (2026-11-01d): "vinhetas animadas e transições animadas para
chamar atenção; no último card use nosso logo atualizado".

- **O logo atualizado** é o do fim da vinheta de abertura (`LOGO_APP`,
  `logo-treino-livre.webp`). Foi recortado do último quadro do vídeo: a média
  de 8 quadros (tira o chiado), o fundo vinho medido por anel fora do logo e
  subtraído, e a cor recuperada onde a borda é translúcida. Logo novo de verdade
  (arquivo do designer) entra no lugar com o mesmo nome e a proporção em
  `LOGO_APP_PROPORCAO`. Está na lista do `sw.js`.
- **A vinheta** (`tipo: "vinheta"`, primeira cena, 2,3 s, fala "Treino
  Livre."): raias nas cores da marca cruzam a tela, o logo bate de longe
  (`escalaBate`: 3,2× desfocado, passa do ponto e assenta), clarão, confete e
  o brilho passando por cima do logo. **O fecho** é o mesmo logo batendo,
  com raios dourados e o brilho repetindo a cada 2,6 s. Nas duas, o crédito
  "Treino Livre" do vídeo sai (o logo já diz o nome).
- **O brilho só pinta o logo**: na tela, a máscara CSS é o próprio logo; no
  canvas, `source-atop` numa tela à parte (`telaBrilho`). Sem a imagem
  carregada, o canvas desenha o halter e o nome (`videoLogo`): o vídeo nunca
  sai sem marca. **Mas o desenho de reserva parece o logo antigo**, então o
  vídeo do story espera o logo chegar antes de montar (`carregarLogoApp`, até
  6 s; 2026-11-01e, depois de o dono ver o logo antigo no último card).
- **Cada cena entra de um jeito** (`TRANSICOES_RESUMO`, `transicaoDe(i)`, na
  mesma ordem na tela e no vídeo): corte em diagonal com a faixa da marca,
  íris com anel de luz, persiana de seis faixas, zoom com clarão e a linha verde
  de antes. No vídeo a transição mostra a cena que sai e a que entra
  (`videoCenaInteira` desenha cada uma; `videoLimpa` repinta o fundo dentro
  do recorte), em 650 ms (`VIDEO_TRANSICAO_MS`). Na tela a cena velha some e
  a nova entra com o recorte animado.
- O `navegador.js` passou a servir as imagens do repositório (webp, png,
  jpg); o resto continua bloqueado, como num celular sem rede.

### O pôr do sol neon e o visual do relógio (`CENARIO_NEON`, `CenarioNeon`, 2026-11-20u)

Pedido do dono: "que se pareça com a identidade visual que adotamos no relógio
e também seja inspirado no tema do jogo GTA 6 e clássicos do GTA". **Só
elementos genéricos do gênero** (cidade de praia ao pôr do sol, palmeiras,
estrelas, carimbo de missão): **nenhum nome, logo, fonte (a Pricedown) ou
personagem de jogo nenhum**, a mesma regra das paródias do Monster, Run!. O
texto de divulgação também não cita o jogo.

- **Um cenário só, na tela e no vídeo**: a geometria (`CENARIO_NEON`,
  `FAIXAS_SOL`, `caminhoPalmeira`, `linhasChaoNeon`) vive na tela de
  1080×1920 do story. A tela desenha em SVG (`CenarioNeon`,
  `xMidYMax slice`) e o vídeo os mesmos caminhos no canvas (`videoFundo`,
  com `Path2D`): céu roxo, sol listrado (as faixas são um recorte, o céu
  aparece por elas), chão em grade andando (no vídeo), palmeiras balançando
  presas na base, e o meio escurecido onde ficam os números.
- **O fundo é a academia, não a praia** (2026-11-20v e 20w, pedidos do dono:
  "muda para um estilo de academia... pode ser o meu avatar"; depois "use
  essa arte, coloca o logo na minha camiseta, animação de verdade, igual um
  videogame, nada estático"). Ele mandou uma arte dele mesmo, no estilo de
  capa de jogo (ele de braços cruzados sobre os halteres, rack, a cidade ao pôr
  do sol). **Não há gerador de imagem na sessão**: a pose e o rosto são os da
  arte dele; pose nova é ele quem gera e manda.
  - **Duas camadas** (`ARTE_RESUMO`, 1086×1448, as coordenadas da arte):
    `resumo-fundo.webp` (80 KB; o lugar da pessoa preenchido com
    `cv2.inpaint`, porque a câmera anda e a borda aparece) e
    `resumo-frente.webp` (210 KB, com alfa: a pessoa e os halteres de
    baixo, a partir de `topoFrente` 17). A pessoa foi separada pelo
    MediaPipe `selfie_multiclass` (cabelo, pele, rosto, roupa) rodando em
    Python (**`ferramentas/arte-resumo.py`** refaz as duas a partir da arte;
    o passo a passo está no topo dele); o roteiro: segmentar, a regata é a maior mancha de
    "roupa" no meio do peito, o decote foi fechado um pouco (o tecido sobe
    pela pele entre as alças até abaixo da barba, com a sombra do peito virando
    as dobras), regata preta com reflexo laranja e rosa, e o `logo-treino-livre`
    estampado no peito (150 px de largura, centro 528,762, um arco leve,
    a tinta seguindo as dobras e recortada pela regata). As duas no `sw.js`.
  - **A cena viva** (`desenharCenaArte(c, t, plano, parado)`, num canvas de
    1080×1920) é **a mesma na tela e no vídeo**: na tela, `CenarioArte` é um
    canvas que redesenha a cada quadro (`requestAnimationFrame`, até 1,5 de
    densidade, cobrindo a tela); no vídeo, `videoFundo` com `PLANO_VIDEO`
    (a cena e há quanto tempo ela começou), posto pelo `videoQuadro`. Tudo é
    função do tempo (`quaseSorte` no lugar do sorteio): o quadro sai igual em
    qualquer aparelho.
  - **A arte aparece inteira, nunca cortada** (2026-11-20x, pedido do dono:
    "não corta nada, deixa aparecer o cabelo, o corpo, tudo"). Ela é 3:4 e o
    story 9:16: ela cabe na tela (zoom de no máximo 0,98, `z` das câmeras),
    com sombra e borda preta, e a sobra em cima e embaixo é a própria arte
    reduzida a 36×48 e esticada (`borradoDaArte`: o borrado sai de graça,
    sem filtro a cada quadro), escurecida. Na tela do celular, mais estreita
    que o story, o canvas passa a `desenharCenaArte` o pedaço visível
    (`vis`), e a arte cabe nele. **Não volte a dar zoom que corte a arte.**
  - **O que se mexe**: um plano de câmera por cena (`CAMERAS_RESUMO`: a arte
    sobe, desce, anda de lado e gira até 1 grau, dentro da sobra; `CAMERA_FECHO`), em 4,8 s; o
    balanço de câmera na mão; a pessoa anda mais que o fundo (profundidade) e
    respira (3,6 s); o sol pulsa com raios girando; o neon rosa pisca como
    lâmpada velha; os faróis do carro; quatro pássaros cruzando a cidade; 42
    pontos de poeira subindo na luz; um reflexo passando nos óculos a cada 4,2 s;
    a tela do relógio pulsando. Os pontos (sol, neon, faróis, relógio, óculos)
    estão em `ARTE_RESUMO`, nas coordenadas da arte: **arte nova, pontos
    novos**.
  - **O escuro** depende da cena (`escuroDaCena`: 0,6 nas cenas com número,
    0,2 na vinheta e no fecho; na tela vai mudando aos poucos, no vídeo é
    misturado em 0,8 s).
  - **A vinheta e o fecho** deixam o rosto e a camiseta à vista: na vinheta o
    logo desce para os halteres (tela: `marginTop` 54vh; vídeo: y 1450, 300 px);
    no fecho, "MISSÃO CUMPRIDA" e "+ RESPEITO" ficam no alto, sobre o cabelo
    (vídeo: y 205 e 300), e o logo embaixo, acima dos botões (tela: coluna de
    86vh com `space-between`; vídeo: y 1415, 290 px). A linha da fala saiu do
    fecho (a voz já a diz).
  - Movimento reduzido: a cena desenha parada.
  - O vídeo espera as duas camadas como espera o logo (`carregarImagemVideo`).
  - Conferido no navegador: a tela (vinheta e fecho) e um quadro de cada cena
    do vídeo, cada um num plano diferente. **Não validado num celular** (o
    desempenho do canvas a 60 quadros num aparelho médio também não).
- **O anel do relógio** gira atrás das cenas (`AnelRelogioResumo`; no vídeo,
  `createConicGradient`, com o degradê linear de reserva), com a luz
  correndo nele.
- **Os números do relógio**: `NUMERO_RESUMO` inclinado, 900, contorno preto
  (`WebkitTextStroke` e sombra dura) e brilho rosa; no vídeo, `videoTexto`
  com `"grad"` e 90 px para cima faz o mesmo. Rótulos em ciano (#4DEBFF).
- **O contorno fica atrás do texto** (`Contorno`, 2026-11-21b, print do
  dono: "os textos ficaram todos falhados"). O `-webkit-text-stroke` por cima
  do texto em degradê riscava por dentro das letras (o itálico pesado tem
  contornos que se cruzam) e o `text-shadow` de oito direções deixava dentes
  nas curvas. Hoje o número, o título e o carimbo são duas camadas: uma preta
  atrás, com o traço grosso e a sombra de baixo, e o texto limpo na frente.
  Texto novo grande no resumo usa `<Contorno estilo={...}>`, nunca o traço
  por cima. O texto miúdo ganhou sombra escura (herdada da cena) para ler
  sobre a arte. O vídeo já desenhava o traço antes do preenchimento.
- **Vitórias, bônus e pontos como num jogo** (2026-11-21c, pedido do dono:
  "mais elementos que aparecem no jogo quando há conquistas, bônus e
  vitórias; as letras e as cores do jogo"). **Ainda só o gênero**: a fonte do
  jogo (a Pricedown) não entra; o letreiro é a **Rammetto One** (SIL OFL,
  `fonte-resumo.woff2`, `FONTE_JOGO`/`VIDEO_FONTE_JOGO`), a mais
  parecida entre doze fontes livres comparadas lado a lado. Só tem o peso 400:
  pedir 900 engrossa à força e borra. Nos números grandes, no carimbo, nos
  títulos, no bônus, nos pontos e na faixa. O vídeo espera a fonte carregar
  (`document.fonts.load`, até 4 s) antes do primeiro quadro.
  - **Os pontos de verdade** (`d.xpGanho`, `d.subiuNivel` em
    `dadosResumo`): o `xpDe` com o treino menos o `xpDe` sem ele. São
    repartidos pelas cenas (a forte vale o triplo, `x.pts`), e o **contador
    do canto** (`HudPontos`, `videoHud`, em azul, "⚡ XP") sobe a
    cada cena, com o "+N" pulando. No fecho ele some: o total vai na faixa.
  - **O bônus** (`x.bonus`, `BONUS_RESUMO`, `BonusResumo`,
    `videoBonus`): nas cenas fortes, um letreiro inclinado atravessa a tela
    ("Bônus de força", "Bônus de recorde", "Bônus de superação", "Bônus da
    semana", "Vitória do dia", "Nível novo!") com os pontos da cena.
  - **Subiu de nível** vira cena forte, com o carimbo dourado.
  - **Nada de ganho financeiro nas letras** (2026-11-21d, pedido do dono):
    o contador era verde como dinheiro de jogo e dizia "pontos". Hoje é
    "⚡ XP" em azul (#5CE1FF), "+N XP" no bônus e no fecho, e o "+ RESPEITO"
    em rosa. Nada de "$", "R$", moedas ou verde de dinheiro no resumo.
  - **A faixa da missão cumprida** no fecho: a faixa preta atravessando a tela,
    "Missão cumprida", a **medalha** (`Medalha`, `videoMedalha`, ouro com
    recorde, superação, meta, nível novo ou missão do monstro; prata com duas
    vitórias; bronze por ter aparecido) caindo e girando, "+ RESPEITO" e o
    total de pontos.
  - Conferido no navegador: a tela no volume (bônus e contador) e no fecho, e
    uma folha de quadros do vídeo. **Não validado num celular.**
- **O carimbo** (`GritoResumo`, `videoGrito`) perdeu a caixa: letra grande
  amarela (#FFD23F), inclinada, com contorno preto grosso (`CONTORNO_RESUMO`).
- **As estrelas** (`EstrelasResumo`, `videoEstrelas`): cinco no topo,
  acendendo pela fração do resumo (todas no fecho).
- **O fecho**: o logo, "Missão cumprida" e "+ RESPEITO" embaixo dele.
- Movimento reduzido para as palmeiras, o anel e as estrelas.
- Conferido no navegador: a tela e a folha com um quadro de cada cena do
  vídeo. **Não validado num celular** (a fonte do sistema muda o desenho das
  letras; no Chromium de teste saíam com serifa na tela).

### A foto da pessoa no fundo (`FOTO_RESUMO`, `JanelaFotoResumo`, 2026-11-21h)

Pedido do dono: "quem não mudar a foto vai com essa que está, não mude isso;
quem quiser carregar a própria foto, faça essa opção". **A arte do app
continua o padrão.**

- **Onde escolhe**: o 🖼 no topo do resumo e o botão "🖼 Usar minha foto no
  fundo" na primeira cena (a apresentação pausa com a janela aberta). Trocar a
  foto ou "↩ Voltar à arte do Treino Livre".
- **Onde fica**: no IndexedDB das fotos, chave `resumo-foto`, reduzida a
  1440 px (`trocarFotoResumo`); a marca `treinolivre:resumoFoto` evita
  abrir o banco para quem nunca escolheu. Vale para todo resumo seguinte, na
  tela e no vídeo do story (o `carregarLogoApp` espera a foto). Fora do
  backup: é enfeite, não treino.
- **O desenho** (`desenharCenaArte`): a foto vira a arte inteira, com os
  mesmos planos de câmera, o borrado e o escuro; sem a camada da frente e sem
  sol, neon, faróis, relógio e óculos, que só têm lugar na arte do app. A poeira
  continua. Enquanto a foto é lida do banco, o fundo é o degradê (sem piscar a
  arte do app).
- Conferido no navegador: a janela, a foto na tela e num quadro do vídeo.
  **Não validado num celular** (a galeria e a câmera do Android).

### A música do resumo (`MUSICA_RESUMO`, `useMusicaResumo`, 2026-11-21a)

Pedido do dono: "adicionar essa música no resumo animado junto com a
narração, com o volume da música e da narração adequado". **A faixa é de
terceiros** (o arquivo veio com o nome de um rapper e de um jogo): foi dito ao
dono que o repositório é público, que ela vai a todo mundo dentro do app e que
o Instagram pode silenciar ou derrubar o vídeo, e ofereci uma batida própria ou
uma faixa livre. **Ele escolheu usar esta mesmo assim, ciente do risco.** Para
trocar: arquivo novo com outro número (`resumo-musica-v2.m4a`) e a constante.
O nome do arquivo não cita o jogo nem o artista (a regra do visual de jogo).

- **O arquivo**: o original sem o 1,25 s de silêncio do começo, AAC 128k
  48 kHz, `faststart` (1,4 MB). Tem uma introdução baixa de uns 7 s, que
  cai na vinheta. No cache de mídia do `sw.js` (o mesmo caminho da vinheta):
  baixado uma vez, preservado entre versões, funciona offline.
- **Na tela** (`useMusicaResumo`): pelo Web Audio (no iPhone o volume do
  `<audio>` não muda), em loop, entra em fade. **A voz manda**: a cada
  100 ms, com o `speechSynthesis.speaking`, a música vai a 0,11 sob a fala
  (abaixa em ~0,1 s) e volta a 0,42 no silêncio (sobe em ~0,4 s). Para no
  vídeo do story e ao fechar. Botão 🎵 no topo, separado do 🔊 (a voz), e a
  escolha fica em `treinolivre:musicaResumo`.
- **No vídeo do story** (`trilhaNarracao(narr, durs, musica)`): a música vai
  por baixo da narração Piper na mesma trilha, a 0,55 sozinha e 0,16 sob a
  voz (cerca de 10 dB abaixo dela), abaixando 0,3 s antes de cada frase e
  voltando 0,7 s depois; frases a menos de 1,2 s uma da outra contam como uma.
  Entra em fade (0,8 s), sai em fade (1,8 s) e passa por um compressor
  (-10 dB, 8:1) contra picos. **"Sem narração" virou "Só com a música"**: o
  vídeo sai com a trilha só da música. Com a 🎵 desligada, o vídeo sai como
  antes.
- Conferido no navegador (com uma cópia em Opus no lugar, porque o Chromium
  de teste não tem AAC, e uma voz de mentira): a música abaixa em cada fala e
  volta entre elas na tela; na trilha do vídeo, a fala sai com RMS 0,32 e a
  música entre as frases com 0,03, o fim em 0, pico 0,72. **Não validado num
  celular** (o AAC, o volume real contra a voz de cada aparelho, e se o
  Instagram aceita o vídeo com esta música).

### O resumo vira vídeo para o story (`GerarStoryResumo`)

O 📸 no topo do resumo (e o botão "Compartilhar no story" na última cena) gera
um **vídeo 1080×1920, narrado**, com as mesmas cenas, mostra o vídeo com som
para conferir, e abre a janela de compartilhar do celular — no Instagram, é
escolher Story.

**A primeira versão falhou no Instagram, dos dois jeitos que o dono relatou:**
o vídeo não rodava inteiro e a narração não ia junto.

1. **Não rodava inteiro** porque o `MediaRecorder` do Chrome grava MP4
   **fragmentado** (pedaços de meio segundo, `moof`, sem a duração no
   cabeçalho), e o Instagram lê o começo e para. Hoje cada quadro é desenhado
   no seu tempo exato, codificado pelo `VideoEncoder` (WebCodecs) e montado
   pelo **mp4-muxer** (`fastStart: "in-memory"`): um MP4 comum, `moov` antes
   do `mdat`, 30 quadros por segundo cravados (`montarMp4`). De quebra, sai
   mais rápido que o tempo real.
2. **A voz do navegador não passa por nada que dê para gravar** — não existe
   jeito de capturar o `speechSynthesis`. Então a narração é feita **por uma
   voz neural em português rodando no aparelho**: Piper, voz `pt_BR-faber-medium`
   (fonemas pelo espeak-ng em WASM, `@diffusionstudio/piper-wasm`; a voz pelo
   `onnxruntime-web` 1.18). **Não é a mesma voz do Jarvis** na tela — é a única
   que dá para pôr dentro de um arquivo sem servidor.

O que decide como isso funciona:

- **São uns 90 MB, baixados uma vez** (modelo 63 MB, espeak 18 MB, onnxruntime
  10 MB), e só para quem escolhe "Com a narração" — a tela pergunta antes, e diz
  o tamanho. Ficam no cache **`treinolivre-voz`**, que o `activate` do `sw.js`
  preserva: apagar a cada versão do app obrigaria a baixar tudo de novo. Os
  arquivos grandes quem guarda é o app (`baixarVoz`, que mostra o progresso); o
  service worker só serve desse cache e guarda os scripts pequenos. Com a voz já
  guardada, o 📸 começa direto, com narração.
- **Versões presas e SRI** nos três scripts (onnxruntime, phonemize, mp4-muxer),
  do jsDelivr, que serve o arquivo do npm byte a byte. O modelo vem da revisão
  `v1.0.0` do `rhasspy/piper-voices` no Hugging Face.
- **Os números dos fonemas são montados aqui**, pela `phoneme_id_map` do
  próprio modelo (`^`, cada fonema seguido de `_`, `$`). Os que o espeak devolve
  seguem a tabela das vozes novas: num modelo com outra tabela o onnxruntime
  para com "Gather ... indices" — foi o que aconteceu no primeiro teste.
- **Uma thread só** (`numThreads = 1`): o GitHub Pages não manda os cabeçalhos
  de isolamento, e sem eles não há SharedArrayBuffer.
- **Cada cena dura a sua frase** (`videoDuracoes(cenas, falasMs)`): entra 0,25 s
  depois da cena e sai 0,45 s depois da frase. **O story tem 60 s**: passou de
  58,5 s, a narração é refeita mais ligeira, na medida do que sobra
  (`STORY_MAX_MS`), até o limite de 0,72 do ritmo normal, abaixo do qual a voz
  embola.
- `textoParaVozNeural`: "5.770" vira "5770" (senão o espeak lê "5 ponto 770").
- **H.264 + AAC** quando o aparelho tem (é o que o Instagram toca em qualquer
  lugar); VP9 e Opus dentro do MP4 só onde não há.
- **Sem WebCodecs** (iPhone antes do iOS 16.4) volta o `MediaRecorder`, agora sem
  fatias e com a narração tocada no próprio fluxo de áudio. Sem nenhum dos dois,
  sai a imagem (`imagemResumo`). **A voz não carregou** (sem internet, sem
  espaço): o vídeo sai sem narração, e a tela diz isso.
- **Compartilhar é um segundo toque, de propósito.** O navegador só abre a
  janela de compartilhar logo depois de um toque, e montar o vídeo leva mais
  que isso. Sem a janela (computador), o vídeo é baixado.
- Enquanto gera, a apresentação para: nem fala nem avança por baixo.

Testado no Chromium (que não tem H.264 nem AAC: saiu VP9 + Opus), com a voz
`pt-br-edresson-low` no lugar da faber (o Hugging Face não responde na sessão
da nuvem): MP4 de 57,9 s, `moov` antes do `mdat`, nenhum `moof`, a trilha de
áudio com as falas de 0,6 s a 56,5 s, e os quadros conferidos pelo ffmpeg.
**No celular é que se confere a faber, o H.264 e o AAC** (item 33z).

**No iPhone** (2026-11-21n, relato de quem usa iPhone: "não consigo gerar o
resumo com narração"). O Safari até o iOS 18 tem o `VideoEncoder` mas não o
`AudioEncoder`: o vídeo quadro a quadro saía **mudo**, com a narração pronta.
Hoje, com trilha e sem codificador de som, o vídeo vai pelo `MediaRecorder`
(`semSomNoCodec`), que leva o som. O som desse gravador é o `audioCtx` do
app (`proprio`): no iPhone, um contexto criado depois da espera da narração
nasce suspenso e grava silêncio. Junto, para o iPhone em geral:
- **O primeiro toque libera som e voz** (`liberarSomIos`, em `touchend` e
  `click`, só no iOS): retoma o `audioCtx` com um instante de silêncio e
  fala uma frase vazia. Sem isso a voz e a música que começam depois de uma
  espera (o resumo, o fim do descanso) eram recusadas caladas.
- **A sessão de som vira "playback" só no resumo animado**
  (`sessaoDeSomIos`): toca mesmo com a chave do silencioso, mas pausa a
  música de outro app; no resto do app ela fica como está.
- **Compartilhar manda só o arquivo** (vídeo e imagem): com o texto junto, a
  janela do iPhone trata os dois como itens e o Instagram pode não aparecer.
  Sem a janela, o aviso diz que o vídeo foi para Arquivos › Downloads.
- **Nada de "lookbehind" nas expressões** (`(?<=`): o Safari só o entende do
  iOS 16.4 em diante, e antes disso o script inteiro não abre (tela branca).
  Eram três (`falarComEmocao`, `partesDaFala`, `separarAlvo`).
  `teste-ios.js` reprova isso e as funções que só chegaram no iOS 15.4+.
- A falha da narração diz o motivo no aviso.
- Conferido no Chromium fingindo ser iPhone, sem `AudioEncoder`: o vídeo sai
  pelo gravador, em MP4, com som. **Não validado num iPhone.**

**O mapa por cima de tudo.** O Leaflet põe as camadas em z-index 400 a 1000, e o
mapa ao vivo do percurso aparecia **por cima** do resumo. O `div` do mapa leva
`isolation: isolate` e `zIndex: 0` — vale para o `ModalRota` também, e para
qualquer janela que um dia se abra sobre um mapa.

## Percurso na rua (GPS e mapa)

Caminhada, corrida, pedalada e trilha com o GPS do celular, no mapa do
OpenStreetMap — nome de rua, prédio, bairro e cidade, sem chave e sem conta.
Entrada pelo botão **🗺 Caminhada ou corrida na rua (GPS)** na tela inicial
(fora do `temFichas`, como o funcional), aba `percurso`, `TelaPercurso`.

- **O mapa (Leaflet 1.9.4, do unpkg, com SRI) só carrega quando a tela abre**
  (`carregarMapa`), como o Eyes Scan. Fica no cache do service worker; **os
  pedaços do mapa e a busca de endereço não** — o `sw.js` deixa
  `tile.openstreetmap.org` e `nominatim.openstreetmap.org` passarem direto, senão
  cada lugar visitado viraria um arquivo guardado para sempre.
- **Endereço pelo Nominatim** (`buscarEndereco`, `enderecoDe`): a regra deles é
  no máximo um pedido por segundo; aqui é um no começo, um no fim e um a cada
  400 m. Daí saem "Saída", "Chegada", as ruas e os bairros por onde passou.
- **O filtro do GPS** (`aceitarPonto`): precisão pior que 35 m fica fora; ponto
  a menos de 4 m do anterior é tremor de quem está parado; velocidade
  impossível para a modalidade, **descontada a incerteza dos dois pontos**, é
  salto. Oito saltos seguidos querem dizer que o errado era o ponto de antes, e o
  trecho recomeça dali. **Ponto muito mais preciso que o anterior toma o lugar
  dele** ("substitui"): o GPS acha a pessoa com ±30 m e melhora para ±8 m, e ligar
  os dois inventava dezenas de metros.
- **A distância é medida em cordas de 12 m** (`ROTA_CORDA_M`), não ponto a ponto.
  Somar ponto a ponto mede o zigue-zague do erro do GPS como caminho: numa
  corrida simulada de 3 km, dava 3,6. É o defeito mais caro deste módulo, e foi
  o teste que o achou.
- **O tempo é o tempo em movimento** (`tempoEntre`): mais de 15 s parado conta
  15 s — a pausa automática do semáforo. Mais de 15 s **andando** (a tela apagou
  e o GPS sumiu) conta inteiro e vira `lacunaMs`.
- **Com a tela apagada o navegador para o GPS**, e uma página web não contorna
  isso. A tela fica ligada (`ligarTravaTela`), o **modo bolso** deixa ela preta
  (OLED apagado gasta quase nada), e quando acontece a tela avisa e o resumo diz
  quanto tempo entrou em linha reta. **Não prometa gravação com a tela
  bloqueada**: só um app nativo faz isso.
- **O Começar nunca fica travado, e o GPS religa sozinho** (`vigiarGps`,
  `textoErroGps`, 2026-11-25a, relato do dono: "aperto Começar na corrida de
  rua e não acontece nada"). Eram três defeitos: o `watchPosition` tinha prazo
  de 30 s, e quando o GPS demorava a tela marcava erro e o **Começar ficava
  desativado** até a primeira posição; sem posição, o Começar só deixava um
  aviso; e o desafio, o intervalado e o Monster Run na rua engoliam o erro
  calados. Hoje o vigia religa o GPS 3 s depois de cada demora (a permissão
  negada não), pede uma posição rápida pela rede só para o mapa aparecer (não
  vira ponto), e o Começar **começa sempre**: sem posição, o tempo já conta e o
  primeiro ponto entra quando o GPS achar ("GPS achou você"; `esperaGps`).
  Posição velha (mais de 15 s) ou ruim não vira o primeiro ponto. As
  mensagens dizem a causa (permissão do Chrome, Localização desligada, lugar
  fechado) e há "🔄 Procurar o GPS de novo". O mesmo vigia está nos quatro.
  Coberto em `teste-balance.js`; no navegador, com um GPS de mentira que
  demora: religou 3 vezes, o Começar iniciou e a distância entrou depois.
- **O vigia não religa mais a cada erro** (`GPS_RELIGAR_MS`, `DIAG_GPS`,
  `textoDiagGps`, 2026-12-04a, relato de usuários com print: "esperando a
  primeira posição" e "o celular não está entregando a localização" por
  minutos). O de 25a religava o GPS 3 s depois de CADA erro, e o Chrome do
  Android manda "posição indisponível" (código 2) enquanto o GPS ainda procura
  o satélite: a busca recomeçava sem parar e nunca achava. Hoje o watch fica
  ligado com erro e tudo, sem `timeout`; só religa com 60 s sem posição
  nenhuma (permissão negada, nunca); um segundo watch de precisão normal
  (`enableHighAccuracy: false`) entra quando o preciso está mudo há 10 s (o
  que passa de 35 m só põe o mapa); o erro só aparece depois de 15 s sem
  posição (a permissão negada, na hora). Na tela, "🔄 Procurar o GPS de novo"
  também correndo, a linha do diagnóstico (permissão, posições, erros com a
  mensagem do Chrome, religadas) e "📋 Copiar o detalhe do GPS": **o próximo
  relato diz a causa**. Se o diagnóstico mostrar posições 0 e normais 0 com a
  permissão "granted", o Chrome não está recebendo nada do Android (permissão
  do Chrome, localização precisa, economia de bateria no Xiaomi), e o caminho
  seguinte é o GPS do próprio app (o do `CorridaService`). No navegador:
  o "indisponível" logo no começo não religou (2 ligados, 0 limpos) e a posição
  entrou quando chegou. **Não validado num celular.**
- **O GPS do app** (`GpsService`, `GpsActivity`, `MODO_GPSPONTE`,
  `GPS_PONTE`, `ligarGpsApp`, `pararGpsApp`, `receberGpsApp`,
  2026-12-04b, pedido do dono: "faça tudo que for possível supondo que tudo
  possa dar errado, atacando em todas as frentes"). No app Android novo
  (`gpsapp=1` no endereço, `GPS_APP`), o Começar do percurso (e do
  intervalado e do Monster Run na rua, `gpsAppAoComecar`) chama
  `treinolivre://gps?ca=&s=`: o `GpsService` (serviço de localização,
  segue com a tela travada; GPS_PROVIDER e NETWORK_PROVIDER) passa cada posição
  a uma página escondida `?modo=gps`, que publica as últimas 300 cifradas
  (o canal e a chave do bolso, `canalBolso`) com retain no tópico
  `treinolivre/gps/v1/<canal>/app`. A página visível assina
  (`salaGps`, id "pag"), decifra, ignora outra sessão (`s`) e entrega
  as novas, em ordem, aos ouvintes do `vigiarGps`: com o app falando
  (10 s), o Chrome fica quieto; a posição atrasada (a página dormiu) só vale
  com `historico: true` (o percurso, que usa a hora dela e ignora o que é de
  antes do Começar). Desligar não precisa de toque: a página publica `parar`
  (ao salvar, ou 8 s depois de a última tela de rua sair), e o serviço confere
  a cada segundo; também pelo "Parar o GPS" da notificação e em 5 h. O app
  manda o diagnóstico (`dg`: Localização ligada, permissões do app e **do
  Chrome** por `packageManager.checkPermission`, satélites, provedor), que a
  tela mostra com "📍 Ligar a Localização" e "⚙ Permissões do Chrome"
  (`treinolivre://gps?acao=localizacao|chrome`). O manifesto ganhou o Chrome
  no `<queries>`. App antigo vê "Atualize o app"; navegador do Android, o link
  do APK. No navegador, numa página só, com o Chrome sempre "indisponível", um
  retransmissor de mentira e um "app" de mentira: 22 posições, 0,1 km, e o
  diagnóstico dizendo "Chrome: só aproximada"; a página `?modo=gps` conecta
  e publica. O primeiro APK com isto é o 207 (compilado sem erro pelo Actions).
  **Não validado num celular.**
- **A rota vai para o IndexedDB** (`guardarRota`, chave `rota-<id>`, a loja das
  fotos), no formato de linha do Google Maps (`compactarRota`): uma hora cabe em
  uns 20 KB. O resumo (km, tempo, ritmo, parciais, subida, ruas, bairros) vai em
  `historico[].rota`, e a série entra como aeróbico comum (`{ segundos, mod, km }`)
  — assim meta da semana, calorias e evolução funcionam sem saber de GPS. A rota
  é gravada **antes** do registro. O backup em arquivo leva as rotas
  (`rotasDados`).
- A voz avisa cada km com a parcial, e "Jarvis, pausa / continua / como estou /
  encerra" conduzem pelo mesmo `CONTROLE_AULA` da aula guiada.
- **O percurso sobrevive a um reinício** (`PERCURSO_VIVO_CHAVE`, `guardarPercursoVivo`,
  `lerPercursoVivo`, `retomarGpsApp`, 2026-12-06b; relato do dono: caminhada no
  bolso, o Samsung S26 Ultra reiniciou o app e os 10 primeiros minutos sumiram, o
  Xiaomi não). A cada 5 s, ao esconder a tela e a cada mudança de fase, o percurso
  vai para `localStorage["treinolivre:percursoVivo"]` (modalidade, fase, começo, os
  pontos em `compactarRota`, km falado, passos, ruas, a sessão do GPS do app). Ao
  abrir, o raiz vai direto à aba `percurso` e a tela volta contando (até 8 h);
  encerrado e não salvo volta pausado. Salvar e descartar apagam. **O mesmo trecho
  (`seg`)**: o tempo fechado entra andando em linha reta, como a tela apagada. Com
  o GPS do app, a página volta a ouvir a mesma sessão sem toque e, nos primeiros 9 s,
  o Chrome espera as posições do app (as do tempo fechado entram antes, em ordem).
  O app guarda as posições com folga: ponto a menos de 10 m do penúltimo substitui
  o último, e as 300 cobrem uns 30 min de caminhada. E a **atualização automática
  do app Android não instala com o `GpsService` ligado** (`AtualizaSozinho.seguro`:
  era a suspeita principal; instalar fecha o app). Coberto em `teste-rota.js`; no
  navegador, 10 min guardados voltaram com 0,9 km e 10:25 de tempo total. **Não
  validado num celular.**
- **O app vale mais que o relógio, sempre** (2026-12-14a, relato do dono: a
  caminhada na esteira conectada foi trocada pelo registro do relógio; "só use
  o relógio quando nenhum outro dado estiver disponível"). No
  `resolverComRelogio`, **qualquer** registro do app que cruze a hora da
  atividade (esteira conectada, ▶, percurso, musculação, mesmo pela metade)
  fica, e o `hc-` daquela hora sai. O relógio só entra quando o app não gravou
  nada. As regras de 85% e da "metade com mapa" (`appComMapa`, que ainda existe
  para o efeito do traçado velho) deixaram de decidir a troca. **Os de antes**:
  um efeito no raiz (`pedacosTrocadosPeloRelogio`) devolve da lixeira os
  registros do app marcados `trocadoRelogio` na mesma hora de um `hc-` e manda
  o `hc-` para a lixeira (de onde ele não volta), uma vez, fora de exercício.
  As notas abaixo sobre "o relógio conserta" valem só para quando o app não
  gravou nada. Coberto em `teste-saude.js`; no navegador, a esteira de 40 min
  voltando no lugar do registro do relógio. **Não validado num celular.**
- **O relógio conserta a corrida** (`correcoesDoRelogio`, `registroDoRelogio`,
  `intervaloDoRegistro`, `CorrecoesRelogio`, 2026-12-06h, pedido do dono: "no meu
  relógio tem todos os dados dessa caminhada; use isso como recurso quando falhar").
  O `LeitorSaude` manda, das 8 atividades mais novas dos últimos 7 dias de outros
  apps, o `x` (distância, passos, kcal...), o batimento médio e máximo e a curva.
  O site compara com os registros do Treino Livre na mesma hora (2 min de folga):
  sem registro é "faltou"; com menos de 85% da distância ou do tempo do relógio,
  "corrigir". **Musculação na mesma hora barra a troca** (era o aquecimento). O
  quadro fica no topo do Histórico, e a chegada do pacote (também a leitura
  automática ao abrir) avisa uma vez cada (`treinolivre:relogioAvisados`; "Não"
  grava `treinolivre:relogioIgnorados`). Usar: os registros do app vão para a
  lixeira (com `trocadoRelogio`, que não vira a sugestão "Apagou sem querer?") e
  entra um com id `hc-<ini>`, `relogio`, `bpm`, `fcRelogio`, e uma `rota` com
  `relogio: true` (sem o "Ver percurso no mapa": o traçado não vem). A esteira do
  app continua esteira (`base`). Achado junto: o percurso, o desafio, o
  intervalado e o Monster Run guardam o COMEÇO em `data`, e o `treinosParaSaude`
  e o `analiseCoracao` liam como fim (o batimento do relógio vinha da hora antes);
  hoje passam por `intervaloDoRegistro`. Exige o app Android novo (sem ele, só o
  tempo, e a tela pede para atualizar). Coberto em `teste-saude.js`. No navegador:
  dois pedaços de 1,1 e 0,4 km trocados pelos 5,23 km do relógio. **Não validado
  num celular.**
- **Sem perguntar, e o relógio conta no gasto** (2026-12-06j, pedido do dono: "inclua
  como exercício na lista do dia para entrar no gasto calórico; não duplique; nem me
  pergunte qual é o melhor"). `correcoesDoRelogio` e o quadro com botões saíram;
  `resolverComRelogio(historico, atividades, exPorId, agora, fora)` devolve
  {adicionar, remover}, e um efeito no raiz aplica sozinho (nunca com treino,
  percurso vivo, `EXERCICIO_ATIVO` ou `vivos`), manda o que sai para a lixeira
  (`trocadoRelogio`) e avisa. Regras: `semRepetir` antes (Samsung e Google Fit);
  `hc-<ini>` que está na lixeira não volta (`fora`); outro `hc-` na mesma hora
  barra; app bom (85% da distância e do tempo) fica e o `hc-` sai; app pela
  metade sai. **O gasto**: `kcalTreinosDoDia` usa `relogio.kcal` (as calorias
  ativas da janela) no registro do relógio. **O `max(base, treino)` desta versão
  foi trocado em 2026-12-06k** (ver *A caminhada tem de aparecer no gasto*): ele
  evitava somar de novo, mas também **engolia** o treino de hoje quando a média
  vencia. Hoje quem evita a dupla contagem é o `noMedido`. **A série corrigida manda** (`rotaComSeries`, no salvar do
  "Corrigir treino" e uma vez ao abrir): a rota recebe km, tempo e ritmo da série
  e perde o que só valia para o traçado (parciais, esforços, cadência), com
  `editado: true`; resumo e foto não desenham o traçado editado. E
  `resumoCardio` usa a caloria da série (`s.kcal`) quando há. Coberto em
  `teste-saude.js`, `teste-balance.js` e `teste-rota.js`. **Não validado num celular.**
- **Lição**: `\n` dentro de template literal num script de edição vira quebra de
  linha de verdade e quebra a string do JSX; o `verificar.js` pega.
- **A varredura das falhas da corrida** (2026-12-06g, pedido do dono: "teste todas
  as possibilidades de dar erro numa corrida e corrija antes"). Simulado e corrigido:
  - **A trava de tela volta sozinha** (`travaQuerida`, no `ligarTravaTela`): o
    navegador solta o wake lock quando a página some (tela apagada pela
    proximidade no bolso) e ninguém pedia de novo; minutos depois a tela apagava e
    o GPS do Chrome parava. Vale para tudo que usa a trava (descanso, aula).
  - **GPS impreciso entre prédios** (`ROTA_PRECISAO_FOLGA` 65 m depois de
    `ROTA_FOLGA_APOS_MS` 30 s sem ponto aceito; 4º parâmetro do `aceitarPonto`):
    antes nada acima de 35 m entrava e a distância congelava; a tela avisa uma vez.
  - **`filtrarPontoRota(f, lista, p, velMax)`** no desafio (página e
    `criarCorridaApp`), no intervalado e no Monster Run: a regra dos 8 saltos (um
    primeiro ponto errado fazia todo ponto bom parecer salto, e a distância da
    prova inteira parava) e a folga da precisão, pelo relógio do próprio ponto.
  - **O relógio do celular voltou para trás**: o ponto do Chrome entra logo depois
    do último, em vez de ser descartado até o relógio alcançar.
  - **Salvar**: o `percursoVivo` só é apagado depois de o treino ir ao histórico
    (`onSalvar` devolve a promessa), o IndexedDB que não responde tem prazo de 6 s
    (o treino vai sem o traçado), e dois toques não fazem dois treinos.
  - Coberto em `teste-rota.js` (45). No navegador: GPS de ±50 m contando com o
    aviso, a trava pedida de novo, salvar normal e com o IndexedDB mudo.
  - **Ainda não**: o desafio e o intervalado não voltam se o app reiniciar no meio
    (o Monster Run e o percurso voltam). **Não validado num celular.**
- **O modo bolso não congela o percurso** (2026-12-06f, print do dono: 0 km e o
  tempo parado, "GPS do app: sem notícias do app"). O `vigiarGps` calava o Chrome
  10 s depois de cada posição do app, também das guardadas que chegam de uma vez
  quando a página acorda: o app parecia falar sem falar, e nada entrava. Hoje só
  posição do app com menos de 15 s cala o Chrome; ao voltar a tela
  (visibilitychange, pageshow, focus) sem posição nos últimos 5 s, os watchers
  são religados na hora; o toque no 🌑 Modo bolso (`entrarBolso`, um gesto)
  religa o GPS do app que calou; e a tela preta diz se o GPS do app está ligado e
  há quanto tempo não chega posição. **Não validado num celular.**
- **O aviso "a tela ficou apagada e o GPS parou" só sai com buraco de verdade**
  (2026-12-06c, print do dono: com o "GPS do app: ligado", o aviso aparecia na
  volta, antes de as posições guardadas pelo app chegarem). Hoje espera 6 s e
  procura, nos pontos desde que a tela apagou, um intervalo maior que 3 ×
  `ROTA_LACUNA_MS`; só aí avisa (com o GPS do app, diz que nem ele mandou).
- No histórico, **🗺 Ver percurso no mapa** (`ModalRota`).

`teste-rota.js` simula corridas em coordenadas da Avenida Paulista com ruído:
3 km a 6:00/km, semáforo de 60 s, salto de um quarteirão, ponto impreciso,
começo impreciso, pausa, 3 minutos de tela apagada, morro e plano tremendo.

## O percurso em destaque (`MiniRota`, `destaquesDoPercurso`, `rotaComTraco`, 2026-12-07e)

Pedido do dono, com print da caminhada do relógio sem desenho: "mostre a rota e
dados interessantes como o Strava e a Nike". Bloco puro `O PERCURSO EM DESTAQUE`
(antes do histórico do corredor), coberto por `teste-rota-destaque.js`.

- **O traçado no cartão, sem mapa** (`projetarRota`, `MiniRota`): SVG com a
  longitude encolhida pelo cosseno da latitude, colorido pelas faixas de
  `trechosPorRitmo`, largada verde e chegada xadrez. Funciona sem internet; um
  toque abre o `ModalRota`. Sem o mapa (sem rede), o modal mostra o mesmo desenho.
- **O `ModalRota`**: "▶ Reviver o percurso" (`pontoNoTempo`, 15 s, marcador e
  rastro no Leaflet, com km e tempo de verdade), `GraficoRitmo` (`ritmoAoLongo`:
  janelas de 200 m, a régua corta 5% e 95%, linha da média), `PerfilElevacao` e
  `ParciaisRota` (`parciaisComSubida`, o km mais rápido em verde).
- **Os troféus** (`destaquesDoPercurso`, `DestaquesRota`): só contra o que veio
  antes, a primeira vez é estreia; no máximo 2 de melhores esforços (as
  distâncias mais longas); a mais longa (de todas ou de 30 dias); o ritmo mais
  rápido de 30 dias; e o **mesmo percurso** (`mesmoPercurso`: as duas pontas a
  menos de 200 m, também ida e volta trocadas, e a distância a menos de 12%). As
  pontas (`rota.ponta`, `pontasDaRota`) são gravadas no percurso novo e, nos
  antigos, o `MiniRota` manda pelo evento `treinolivre:ponta` ao ler o traçado.
- **O traçado do relógio**: o `LeitorSaude` lê `exerciseRouteResult` das 4
  caminhadas, corridas, trilhas e pedaladas mais novas (`readRecord`), manda no
  formato do `compactarRota` (`r`: t0 e d; no máximo 900 pontos, 8 m entre eles)
  ou marca `rc` quando o Android pede consentimento. "🗺 Buscar o percurso no
  relógio" (`RotaDoRelogio`, só no app Android, até 30 dias) chama
  `intent://saude?...&rota=<ini>`; a `SaudeActivity` acha a sessão
  (`idDaSessao`), lê ou pede a liberação (`ExerciseRouteRequestContract`) e
  volta com `rotaPedida`/`rotaErro` ("negado", "sem-rota", "sem-sessao"). O site
  grava o traçado (`aplicarTraco`) e o registro ganha a análise
  (`rotaComTraco`: os números do relógio ficam, as parciais, a subida e os
  esforços saem do traçado; `traco: "relogio"`). "sem-rota" vai para
  `treinolivre:rotaSem` e o cartão diz que o app do relógio só mandou os números.
- **O pedaço do celular não se perde**: quando o relógio toma o lugar dos
  pedaços que o app gravou, o traçado deles vira o do registro do relógio
  (`traco: "celular"`, "traçado do celular (parte)"); os registros trocados
  antes desta versão saem da lixeira (`trocadoRelogio`) pelo mesmo caminho.
- **Ao ar livre, o app com o mapa vale mais** (2026-12-07f, pedido do dono:
  "priorize os dados do app para os dados baterem com o mapa"): no
  `resolverComRelogio`, o percurso do app com traçado (`appComMapa`: todos os
  pedaços com mapa, somando pelo menos `APP_COM_MAPA_MIN` = metade da distância e
  do tempo do relógio) fica, e o do relógio não entra. **Os de antes**: o efeito
  do traçado velho devolve ao histórico os pedaços que o relógio tinha trocado
  (da lixeira, `trocadoRelogio`) quando eles cobrem metade, e manda o do relógio
  para a lixeira (de onde ele não volta: o resolver pula o hc- da lixeira).
  Abaixo de metade, fica o do relógio com o desenho do pedaço do celular.
- **O card do percurso** (`CardPercurso`, `desenharCardPercurso`,
  `infoCardPercurso`, `MODELOS_CARD_ROTA`; contas puras `mercatorPx`,
  `enquadrarMapa`, `pedacosDoMapa` no bloco do destaque): 1080×1920, modelos
  Mapa (pedaços do OpenStreetMap com `crossOrigin`, escurecidos por
  `ctx.filter`, o caminho em Mercator no zoom inteiro; o crédito "©
  OpenStreetMap" na imagem; se o mapa não carrega ou suja o canvas, vai sem
  ele), Neon (sem rede, zoom contínuo) e Foto (o caminho branco por cima). A
  tela lembra de não postar percurso que começa ou termina em casa. Abre pelo
  cartão e pelo mapa. **O `ModalRota` e o card abrem por `ReactDOM.createPortal`**:
  dentro do cartão (que anima com transform) o `position: fixed` ficava preso.
- No navegador: o cartão com o desenho, os troféus (recorde, mesmo percurso), o
  modal sem rede com o ritmo e as parciais, e o card Neon. O modelo Mapa não foi
  visto com os pedaços de verdade (a sessão não alcança o OpenStreetMap). **Não validado num celular**, e o
  traçado do Health Connect não foi visto chegar (depende do app do relógio).

## O corredor (`TelaCorredor`, `AnaliseCorrida`, aba `corredor`)

Pedido do dono: "coloque o máximo de dados que os corredores usam". Ele conhecia
só o pace. Então cada número vem com uma frase que diz o que ele é
(`GLOSSARIO_CORRIDA`, no botão "O que é cada número?"): número sem explicação
não atrai ninguém.

**As contas** ficam num bloco puro, entre `CORRIDA: AS CONTAS DO CORREDOR` e o
fim dele, cobertas por `teste-corrida.js` (39 checagens):

| Número | De onde sai |
|---|---|
| Melhores esforços (400 m, 1 km, milha, 5 km, 10 km, meia, maratona) | janela corrida sobre o percurso (`melhoresEsforcos`), nas mesmas cordas de 12 m e no mesmo tempo em movimento do `resumoRota`; na esteira, do ritmo médio da série (`esforcosDeSerie`) |
| VO2máx estimado (VDOT) | Daniels & Gilbert (`vdotDe`), o melhor esforço de 1,5 km para cima das últimas 8 semanas. O teste confere contra a tabela publicada (VDOT 50 = 5 km em 19:57) |
| Previsão de prova | o tempo que o VDOT prevê (`tempoPrevisto`, busca binária) |
| Ritmos de treino | fácil, maratona, limiar, intervalado e repetição (`ritmosDeTreino`) |
| Ritmo ajustado ao relevo (GAP) | custo de Minetti (2002): cada metro subido vale uns 6,6 m de plano, cada metro descido devolve uns 4 (`distanciaPlana`). Na esteira, a inclinação vira o "pace equivalente no plano" (`fatorInclinacao`) |
| Cadência e passada | o acelerômetro (`devicemotion`), um passo por subida acima da média recente, com histerese e no máximo um a cada 240 ms (`criarContadorPassos`). Só conta com a corrida rodando. **O iPhone exige pedir permissão num toque**: é pedida no "Começar" |
| FC média, máxima e zonas | a cinta Bluetooth que já existia, amostrada a cada segundo no percurso. FC máxima por Tanaka (208 − 0,7 × idade); a idade fica em `corredor.idade` (persistida e no backup). Buraco de sinal conta no máximo 5 s |
| Split negativo | a segunda metade mais rápida que a primeira (`metades`) |
| Carga | km dos últimos 7 dias ÷ média semanal das últimas 4 (aguda:crônica, faixa ideal 0,8–1,3) e o aumento contra a semana anterior (regra dos 10%) |

- **Corrida e caminhada têm recordes separados** (`tipoCorrida`): o 5 km
  caminhado não compete com o corrido. Caminhada não dá VDOT: ela não mostra o
  limite de ninguém. Pedalada fica de fora de tudo isso.
- **A primeira vez numa distância é estreia, não recorde** (`recordesNovos`).
- O percurso guarda a análise em `historico[].rota` (`esforcos`, `gap`,
  `melhorKm`, `metades`, `passos`, `cadencia`, `passada`, `fc`, `vdot`,
  `decorridoMs`). Percurso antigo, sem esses campos, continua abrindo; a
  análise só aparece nos novos.
- A voz do km ganha a cadência e o batimento.
- **Entradas do painel**: Histórico › Números, a tela de preparo do percurso e
  o painel da esteira dentro do treino. Não na tela inicial (regra dela).
- O resumo animado ganhou a cena "Recordes de corrida" quando o treino bateu
  algum.

## Metas, esforço relativo e forma (`CartaoMetas`, `CartaoForma`)

Pedido do dono: um lugar para estabelecer meta na corrida e na caminhada, e
os parâmetros que Garmin e Strava usam e que ainda faltavam aqui.

Tudo mora em `corredor` — que já era o perfil do corredor e já é persistido,
carregado e levado no backup. Um campo em vez de cinco pontos de integração
novos. **Em troca, os quatro carregadores precisaram de conserto**: eles
remontavam o objeto à mão (`{ idade: ... }`) e descartavam todo o resto, então
uma meta seria gravada e sumiria na recarga seguinte, calada. Hoje existe
`lerCorredor`, e campo novo entra num lugar só.

### As metas

**Correr sem meta é o que a maioria faz, e está certo.** Por isso o cartão
fechado é uma linha só: quem não treina para nada não vê barra de progresso
nenhuma. Ele cresce quando alguém pede.

- Quatro medidas (`MEDIDAS_META`: distância, tempo, subida, atividades) em
  três períodos (`PERIODOS_META`: semana, mês, ano). **Medida sem alvo não
  aparece** — meta que não foi pedida é enfeite.
- O que a meta existe para responder não é "quanto já fiz", é **"estou em
  dia?"**. Daí `emDia` (ter feito a fatia do período que já passou), `porDia`
  (quanto falta por dia restante) e `projecao` (onde o período fecha no ritmo
  de até aqui). Número que já é a decisão, em vez de número que exige fazer a
  conta de cabeça na rua.
- **O dia de hoje conta como dia restante**: ainda dá para correr hoje.

### A prova alvo

A meta que muda o treino inteiro, e a única que o app pode responder com
honestidade: ele já sabe estimar o VDOT de quem corre e já sabe prever tempo a
partir dele. `planoProva` compara o tempo desejado com o que o condicionamento
de hoje prevê, diz de quantos pontos de VDOT é a diferença e se o prazo
comporta (`viavel`: `ja` / `da` / `dificil`, pela régua de ~1 ponto de VDOT a
cada 2 semanas, que já é otimista).

- **A contagem de dias é de meia-noite a meia-noite.** Medindo de "agora" até
  o meio-dia da prova, ela mudava conforme a hora em que a tela fosse aberta:
  56 dias de manhã e 57 à noite, para a mesma prova.
- **O rascunho é guardado mesmo incompleto.** Antes só virava prova quando já
  tinha data, e quem preenchia de cima para baixo — nome, distância, data —
  via o nome sumir ao chegar na data. Quem decide se o rascunho já é uma prova
  é `planoProva`, que devolve `null` sem data.

### Esforço relativo (TRIMP)

Quilômetro é quanto, não é quão duro: dez quilômetros arrastados e dez em
ritmo de prova somam igual em qualquer total de distância. O esforço relativo
é o tempo pesado pela intensidade.

- **Com cinta**, é o TRIMP de Banister, a fórmula publicada:
  `minutos × reserva × 0,64 × e^(1,92 × reserva)`. O `0,64` é só escala e não
  muda a comparação entre dois treinos — mas o número leva o nome de Banister,
  e número que leva nome tem de bater com a tabela.
- **Sem cinta**, o ritmo entra no lugar da FC, com o ritmo de limiar do próprio
  corredor como régua (no limiar a pessoa está perto de 88% da reserva). O
  número vem marcado como estimado, e a tela diz isso: é o que o próprio Strava
  faz, e vale dizer em vez de fingir precisão que não existe.
- `corredor.fcRepouso` afina a conta. Sem ela, 60 — que é a média e não é
  ninguém.

### Condicionamento, fadiga e forma

O gráfico de Fitness & Freshness do Strava, que vem do modelo de
impulso-resposta de Banister: duas médias móveis exponenciais do esforço
diário, uma de 42 dias (o condicionamento que levou meses para construir) e
uma de 7 (o cansaço de ontem). A forma é a diferença.

**Forma negativa quer dizer cansado — que é onde se treina.** O erro clássico
é achar que forma alta é bom sempre: forma alta por um mês é sedentarismo com
outro nome, e `leituraForma` diz isso em vez de elogiar.

Coberto por `teste-metas.js` (61 checagens), com o TRIMP conferido contra a
fórmula calculada à mão no próprio teste.

## O percurso desenhado (`PerfilElevacao`, `LegendaRitmo`, `pintarRotaPorRitmo`)

O mapa já ficava na tela de fim. O que faltava era o que esses apps mostram em
volta dele.

- **A rota colorida pelo ritmo**, a assinatura do mapa do Strava: diz num
  relance onde foi a subida e onde a pessoa abriu — coisa que a lista de
  parciais só conta quilômetro a quilômetro. **As faixas saem dos quantis do
  próprio percurso**, não de uma tabela fixa: 6:00/km é passeio para um e tiro
  para outro, e o mapa tem de ser legível para os dois. O teste prova a
  invariância: o mesmo percurso corrido na metade da velocidade sai com
  exatamente o mesmo desenho de cores.
- **O ritmo de cada trecho é medido em cordas** (`ROTA_CORDA_M`), como a
  distância. Ponto a ponto, o erro do GPS vira velocidade que ninguém fez.
- **Legenda sempre junto.** Mapa colorido sem legenda é enfeite: ninguém
  adivinha se o vermelho é rápido ou devagar.
- **O perfil de elevação** sai do mesmo `alt` do GPS que já alimentava a
  subida. **O eixo é a distância percorrida, não o número do ponto**: parado
  num semáforo o GPS cospe dezenas de pontos no mesmo lugar, e um eixo por
  ponto desenharia um platô enorme onde não houve caminho nenhum. Terreno com
  menos de 3 m de amplitude não vira gráfico.
- Os dois valem **na tela de fim e no mapa do histórico** (`ModalRota`): quem
  olha o percurso uma semana depois quer a mesma leitura.

Coberto por `teste-mapa.js` (28 checagens).

## Monster, Run! (`TelaZumbi`, aba `zumbi`)

Treino intervalado com história, pedido pelo dono a partir de uma especificação
própria ("Missão Zumbi"). A pessoa ouve a aventura, uma ameaça se aproxima, ela
acelera **dentro dos limites que ela escolheu**, escapa (ou não) e recupera.
Funciona na rua e na esteira, caminhando, correndo ou alternando.

**O nome.** Primeiro foi "Zombies, Run!", que é marca registrada da Six to Start
(o app de referência); o dono trocou para **"Monster, Run!"**. O nome mora numa
constante só, `NOME_ZUMBI`: trocar é uma linha. Os identificadores internos
(`zumbi`, `TelaZumbi`, `h.zumbi`) ficaram, de propósito: renomear o campo
do histórico deixaria os treinos já gravados sem cartão. Nada além do
nome vem de lá — código, regras, números, missão, personagens e sons são deste
app; só a ideia da mecânica veio da documentação pública deles.

### Separado em camadas
- **Motor** (`ZUMBI: MOTOR` até `FIM DO MOTOR ZUMBI`): lógica pura, sem tela,
  som nem sensor, coberta por `teste-zumbi.js` (111 checagens, relógio e sensores
  simulados). Unidades, base, alvo, avaliação, plano, estados, missão, validador,
  fila de falas e o registro do histórico.
- **Som** (`criarPaisagemZumbi`): vento, chuva, estática, passos, gemido e
  respiração sintetizados no aparelho (Web Audio), em canais separados de
  ambiente e ameaça, com limitador; a voz é o `speechSynthesis`.
- **Telas** (`TelaZumbi`): configuração, prévia do plano, sessão, resumo.
- **Abertura** (`AberturaZumbi`, `ZumbiDesenho`): toda vez que a modalidade é
  acionada, um zumbi de desenho (desenhado aqui, em SVG) corre do fundo da rua
  na direção da tela e "alcança" quem olha: a tela pisca, treme e ficam as
  garras com o nome. Uns 3,9 s; um toque pula; movimento reduzido mostra só o fim.

### As regras que importam
- **Tudo por dentro em m/s e em tempo ATIVO** (`s.tAtivo`): o relógio só anda
  fora da pausa. Um salto do relógio maior que 2 s (o app ficou suspenso) não
  vira tempo, e na tela um intervalo de mais de 5 s pausa a sessão com aviso.
- **Pace é o inverso da velocidade**: +20% de velocidade é pace ÷ 1,2, nunca
  pace − 20% (6 km/h → 7,2 km/h; 10:00 → 8:20). O teste cobra isso.
- **A base é a média pelo tempo dos 30 s antes do aviso**, só com leitura
  válida, exigindo 80% de cobertura; cada leitura vale até a seguinte, no
  máximo 5 s — lacuna não vira dado. **Ela congela antes do aviso**: acelerar
  não sobe o alvo. Teto absoluto (o da pessoa; na caminhada, 7,5 km/h no
  máximo, para nunca pedir corrida) e teto relativo ao ritmo confortável da
  sessão (+25%), para as fugas não virarem uma escada. Sem margem, não manda
  acelerar.
- **Avaliação** (`criarAvaliador`): aviso de 10 s, adaptação de 15 s (25 na
  esteira), e então 30 s acumulados no alvo dentro de 60 s, com histerese. Abaixo
  do alvo a soma para mas não zera. Sem leitura por 10 s, **suspensa**; 20 s
  suspensa, **não avaliada** — nunca derrota. Todos esses números são ajustes
  do produto (`ZUMBI_PADRAO`), e a tela diz que não são prescrição.
- **Resultados que não se misturam**: fuga medida (GPS), estimada (passos),
  declarada (velocidade digitada na esteira), simulada (demonstração), guiada
  (nada medido), alcançado (desfecho alternativo), cancelada, não avaliada,
  adiada, sem margem.
- **Fontes**: rua = GPS (velocidade nativa se a precisão deixa, senão distância
  ÷ tempo de 5 a 15 s; leitura velha não vale). Esteira = velocidade informada
  (botões + e −), passos × passada calibrada na rua (sem passo, não há
  estimativa: celular parado no suporte não vira velocidade) ou guiado.
  **GPS na esteira é recusado** pelo validador de configuração.
- **Plano** (`planejarMissao`): cabe exatamente na duração escolhida (que já
  inclui aquecimento e desaquecimento); recuperação mínima de 90 s depois de
  cada esforço; no máximo 35% do miolo em esforço; missão curta tem menos
  perseguições; a folga é repartida ao acaso com semente. Intervalos
  programados: editáveis, ordenáveis e repetíveis; nunca ganham esforço
  escondido; bloco forte curto demais ou recuperação curta demais é recusado
  com a mensagem do porquê.
- **Eventos com id estável** (`b3:aviso`, `b3:fugiu`) processados uma vez só.
  **Checkpoint a cada 5 s** em `localStorage["treinolivre:zumbi"]`; ao abrir a
  modalidade de novo, a missão volta **pausada**, a perseguição que estava no
  ar vira "não avaliada (interrompida)", e retomar não repete fala nem
  recompensa.
- **Pausa de segurança** (o botão grande, sempre visível): congela tudo, cancela
  a perseguição em curso sem penalidade e garante 60 s leves na volta.
  Cancelar desafio, reduzir intensidade (−5 pontos), repetir instrução e
  recuperar mais (+60 s, tirados do último trecho leve) também estão sempre ali.
- **Falas** (`criarFilaFalas`): uma de cada vez, por prioridade, e a vencida é
  descartada — "acelere" não é dito quando a sessão já está em recuperação. A
  voz abaixa o ambiente enquanto fala (ducking). Vibração no aviso, na
  aceleração e na fuga; a última fala fica escrita na tela.
- **Histórico**: um treino com id da sessão (`juntarSemDuplicar`), série aeróbica
  comum (meta da semana e painel do corredor enxergam), e `historico[].zumbi`
  com o resumo, os blocos, cada perseguição e a velocidade em médias de 10 s
  com `null` onde não houve leitura (`GraficoZumbi` deixa a lacuna em branco).
  **Distância só com GPS; velocidade da esteira só se foi informada; o guiado
  não grava velocidade nem distância.** A demonstração nunca é salva.

### A missão "Último Sinal" (`MISSAO_ULTIMO_SINAL`)
Lia Ventura, operadora da Estação Farol, guia a pessoa para buscar a bateria
do rádio na Garagem Norte e religar a antena com o Bento. Fatos persistentes
(`bateria`, `sinal`, `farol`) impedem contradição: sem nenhuma fuga, ou
pulando todos os desafios, a história fecha por outro caminho (a distração dos
sobreviventes, a bateria deixada no caminho) e o fim não finge sinal
restaurado. **Nenhuma fala dá ordem de navegação real** — a fuga é no ritmo,
nunca na direção — e o teste procura "atravesse", "entre", "vire".

### As seis histórias, e a aleatória
Além do "Último Sinal" há cinco: **💉 Remédio da Vila** (a caixa de remédio, o
gelo, o posto), **🚂 Trem da Meia-Noite** (a chave, o desvio, o trem),
**🌱 Sementes de Amanhã** (as sementes, a água, a estufa), **🐕 Resgate do
Pipoca** (a pista, o cachorro, o lar) e **💡 Luz no Hospital** (o galão, a
peça, a luz). As cinco saem de `montarMissaoZumbi(spec)` sobre
`cenasComunsZumbi(narrador)`: o que muda de uma para outra é o narrador, os
três fatos e as falas — a mecânica e as reservas são as mesmas, e por isso as
regras de coerência valem para todas sem repetir código.

A configuração mostra as seis em cartões, mais **🎲 Aleatória** (o padrão):
sorteia no "Começar" e **nunca repete a última** (`sortearMissaoZumbi`, a
última em `localStorage["treinolivre:zumbi-ultima"]`). A história sorteada vai
no checkpoint (`meta.missao`): retomar uma missão interrompida não troca de
história no meio. `missaoZumbiPorId` cai no Último Sinal quando o id não
existe mais. O `teste-zumbi.js` roda **as seis** pelos três caminhos (todas as
fugas, nenhuma, pulando todas) e procura ordem de navegação em cada uma.

### Os cinco monstros (`MONSTROS_ZUMBI`)
Com o nome "Monster, Run!", o zumbi virou um monstro entre cinco, cada um com
duas histórias ou mais:

| Monstro | Histórias | Como persegue | Som da ameaça (`SOM_MONSTRO`) |
|---|---|---|---|
| 🧟 Zumbis | as seis acima | em grupo, lento | gemido grave e passos arrastados |
| 🐺 Lobisomem | 🌕 Lua Cheia na Serra, 🪙 Rastro de Prata | um só, fareja | uivo que sobe e cai, passos curtos e rápidos |
| 🦇 Vampiros | 🌅 Antes do Amanhecer, 🎭 Baile no Casarão | voam, evitam a luz | asas (ruído agudo batendo rápido), sem passos |
| 🗿 Golem de pedra | ⛰️ O Guardião da Pedreira, 🕰️ Passos de Pedra | pesado, faz o chão tremer | ronco muito grave e pisadas lentas |
| 🐙 Criatura do mar | 🌊 Maré Alta, 🐋 O Canto da Baía | perde força longe da água | ondas e ronco grave, sem passos |

- **A história diz qual é o monstro** (campo `monstro`; sem ele, zumbi).
  `montarMissaoZumbi` troca, nas cenas comuns, só as frases que falam "dele"
  (`frases` do monstro: aviso, perseguição, desfecho, adiada). "Eles são
  lentos" num lobisomem seria erro de história, e o teste cobra isso.
- **Na configuração**, chips de monstro filtram as histórias, e a "Aleatória"
  sorteia dentro do filtro (`sortearMissaoZumbi(ultima, rnd, monstro)`).
  Trocar de monstro com uma história de outro escolhida volta para a aleatória.
- **A prévia do som** toca o monstro da história escolhida (ou o do filtro), e
  a fala dela é a do aviso daquele monstro. Na sessão, o título e a barra da
  ameaça mostram o ícone do monstro; no histórico, o cartão também.
- **A abertura continua sendo o zumbi**: é a marca da modalidade, e roda antes
  de a pessoa escolher monstro.
- Para um monstro novo: uma entrada em `MONSTROS_ZUMBI` (frases), uma em
  `SOM_MONSTRO` (números do som) e duas histórias com `monstro`.

### Paródias de filmes e séries (`grupo: "cinema"`)
O dono pediu histórias do Capitão Pátria (The Boys) e de outros filmes e
séries, e depois pediu **nomes parecidos com os originais**, para quem lê já
reconhecer a paródia. A regra que ficou: **nome de paródia sempre, nome exato
do original nunca**. O `teste-zumbi.js` procura no `index.html` os nomes
originais (The Boys, Capitão Pátria, Homelander, Vought, Jurassic, Nostromo,
Ripley, Skynet, Stranger Things, Hawkins, Demogorgon, Sarah Connor, Kyle Reese,
Amity, Brody, Hammond, Alan Grant, Joyce, Eleven) e reprova se algum aparecer —
inclusive em comentário.

| Monstro | História | Paródia de |
|---|---|---|
| 🦸 Capitão Pátio | 🦸 O Herói da Nação, 🎙️ Ao Vivo | The Boys: o herói da Vôti que deixou o voo 37 cair, sorri para a câmera e toma leite |
| 🦈 Tubarão da Amizade | 🏖️ Verão na Praia da Amizade | Tubarão: o delegado Brodi, o prefeito, "vamos precisar de um barco maior" |
| 👽 Alien do Nostrômulo | 🛸 O Nono Passageiro | Alien: a tenente Ripla, o tripulante Keine, o gato Jonas, o detector de movimento |
| 🌀 Demogorgão | 🔦 Coisas Estranhíssimas | Stranger Things: Hókins, Dona Djóice, o Wilinho, a Onzi e as luzes do alfabeto |
| 🤖 Exterminador T-80 | 🤖 O Exterminador T-80 | O Exterminador do Futuro: a Céu-Net, Kaio Reis, Sara Conrado, "eu volto" |
| 🦖 T-Rex do Juráxico | 🦖 Parque Juráxico | Jurassic Park: o doutor Alan Grana, o Seu Hamundo que não poupou despesas, o copo tremendo |

Os monstros de cinema ficam num grupo à parte na configuração e têm uma
história cada (os clássicos têm pelo menos duas).

### O especial do criador: Fuga do Marombeiro (`grupo: "especial"`)
**O Marombeiro é o dono do app, Carlos Jr - O Zeus, com a foto dele, a pedido dele,
para divulgar o perfil.** Você faltou ao treino de perna, ele descobriu, e só
para quando vir o treino registrado no Treino Livre. O Jarvis narra. O fim
completo convida a seguir o Instagram.

- **O avatar é a foto dele, animada, sem fundo.** A pedido do dono, a foto
  estática com o fundo da arte virou um avatar em **três camadas do mesmo
  tamanho** (`marombeiro-corpo.webp`, `-braco.webp`, `-cabeca.webp`, 460 px,
  uns 70 KB juntas): o corpo respira, o braço do bíceps bombeia girando no ombro
  e a cabeça balança no pescoço; correndo, tudo sobe e desce no passo, com a
  sombra acompanhando (`AvatarMarombeiro`, CSS `mbRespira`, `mbBombeia`,
  `mbCabeca`, `mbCorre`). **Nada é redesenhado**: rosto, cabelo, barba e
  óculos são os da foto. O ombro e o pescoço ficam nas duas camadas vizinhas,
  para girar alguns graus não abrir buraco. Os pivôs (em % da imagem) estão em
  `AVATAR_MAROMBEIRO`.
- **Como as camadas foram feitas**: a foto que o dono mandou já veio sem fundo
  (893×1726, pose de bíceps). Os tênis são os da foto: a pintura no esquema "Bred Toe"
  foi testada e desfeita a pedido dele. O MediaPipe (`selfie_multiclass`) separou
  cabelo, rosto e óculos (a cabeça); o braço é um polígono acima da axila.
  Para refazer com outra foto, o roteiro está descrito no histórico desta
  sessão: segmentar, cortar na altura do fim da barba, exportar WebP com alfa.
- Onde aparece: avatar no cartão da história (o rosto, `marombeiro-rosto.jpg`),
  o **banner** com ele posando sobre o fundo verde e "Seguir @carlos.jr.81", a
  **abertura** (`AberturaMarombeiro`: ele vem correndo com linhas de velocidade
  girando atrás, a tela treme, ele para e posa, e entra "HOJE É DIA DE
  PERNA!"; um toque pula), o rosto no radar ao vivo, o fim do resumo animado
  e o **vídeo do story** (`videoAvatar` desenha as mesmas camadas com os mesmos
  movimentos no canvas). Tudo na lista do `sw.js`: funciona sem internet.
- O som é grunhido e passos firmes; o radar se chama "Cheiro de whey".
- Monstro com `foto`/`fotoCorpo`/`instagram` ganha tudo isso de graça: é o
  caminho para outro especial com foto.

### O resumo animado da missão (`monstroResumo`)
Ao terminar, o fim da missão tem **"▶ Ver resumo animado da missão"** como botão
principal (e o cartão do histórico tem o de sempre). O resumo é o mesmo
`ResumoAnimado` dos outros treinos, com três cenas a mais, que também são
desenhadas no vídeo do story:

1. **Abertura** com o nome da modalidade, a história e o monstro.
2. **Perseguições** (`perseguicoes`): "2/3 fugas" e a linha do tempo de cada uma
   (✅ fuga a 10,4 km/h, 💀 alcançado, ✋ cancelada...), e o tempo no ritmo.
3. **O mais perto que chegou** (`radar`): o número desce de 300 até a distância
   e o monstro anda no radar até lá. Vem de `zumbi.maisPerto`, que o radar ao
   vivo mede e o registro guarda (missão antiga não tem: a cena não entra).
4. Os números aeróbicos de sempre (tempo ou distância, gasto, semana).
5. **Como terminou** (`historia`): a fala final da história, escolhida pelos
   fatos guardados (`escolherCena(missao, "fim", fatos)`), narrada de novo.
6. Nível e o fecho "Você sobreviveu. Até a próxima missão."

Sem testes de tela para o resumo; `monstroResumo` é coberto em
`teste-zumbi.js` (9d).

### O radar da perseguição (`RadarMonstro`)
Para quem corre na esteira ou com a tela à vista. Tudo sai do motor, sem regra
nova: a **distância em metros** é a ameaça convertida (`distanciaMonstro`:
280 m longe, 15 m encostando, sempre dentro do radar de 300 m durante a
perseguição, para não parecer que acabou antes de a fuga valer), e a tela a
move no máximo 5 m/s — a ameaça do motor muda depressa, e "ficando para trás a
30 m/s" não parece perseguição.

- Radar circular com varredura, anéis de 100/200/300 m, faixa vermelha dos
  60 m e o ícone do monstro na distância certa, atrás de você.
- Zonas (`ZONAS_RADAR`): no seu calcanhar (≤60 m, o painel pulsa), perto,
  à vista, fora do alcance.
- Tendência (`leituraRadar`, janela de 4 s): ficando para trás, chegando,
  mesma distância, e "alcança em ~N s se nada mudar" — escondido no aviso, em
  que ainda não é hora de acelerar.
- Ele × você em km/h, o prazo da fuga e a barra "18 de 30 s no ritmo".
- Na esteira, a velocidade para pôr no painel, e quanto subir.
- Placar (`placarMissao`, do estado do motor): fugas, sequência (e a melhor),
  o mais perto que ele chegou e os km.
- **Bipes do detector**: mais rápidos quanto mais perto. Ligados de saída no
  alienígena; um botão liga nos outros.
- O nome do radar muda com o monstro (`radar`): Faro, Céu, Sismógrafo, Sonar,
  Escuta, Detector de movimento, Luzes, Varredura, Tremor.
- O rodapé diz que distância e monstro são ficção e que ritmo e km são reais.

### Acrescentar uma missão
É dado, não código: um objeto como `MISSAO_ULTIMO_SINAL` (id, versão, nome,
fatos, cenas). Cada cena tem `evento` (um de `EVENTOS_ZUMBI`), `falas`
(`caminhada` e `corrida`, ou `todas`; `{alvo}` vira a velocidade), e
opcionalmente `requer`, `semFatos`, `define`, `repetivel`, `proximas`.
`validarMissao` recusa código dentro do objeto, fato não declarado, referência
quebrada e evento essencial sem cena de reserva (sem `requer`). Rode-o no
teste antes de pôr a missão nova na tela.

### A voz com emoção, e as vozes gravadas (pasta `vozes/`)
O dono reclamou, com razão: a voz do aparelho é robótica, e uma perseguição
lida como extrato bancário não assusta ninguém. Duas camadas:

1. **Toda fala tem uma emoção** (`emocaoDaFala`, `EMOCOES_FALA`): mistério no
   ambiente e na abertura, tensão no aviso, urgência no "agora!", incentivo
   ofegante na perseguição, alívio na fuga, drama no desfecho, calma na
   recuperação, vitória no fim completo, humor em tudo do Marombeiro. Na voz do
   aparelho isso vira ritmo, tom e **pausa entre as frases** (`falarComEmocao`
   fala frase por frase: é a pausa que mais tira o jeito de robô). A voz é a
   melhor do aparelho (`notaVoz`: "Natural"/"Neural"/"Online" primeiro, Google
   depois) e segue o narrador: feminina ou masculina (`VOZ_DA_MISSAO`,
   `vozPorGenero`), a não ser que a pessoa tenha escolhido uma voz nos ajustes.
2. **A voz de verdade é gravada por uma IA de voz**, uma vez, e publicada em
   `vozes/`. O app busca `vozes/indice.json` e, para cada fala com gravação,
   toca o `.mp3` (`audioNarracao`, que o `calarJarvis` também cala); sem
   gravação, ou se o arquivo falhar, cai na voz do aparelho. O nome do arquivo
   é um hash do texto e da voz (`idDaFala`): mudou a frase, muda o arquivo. A
   frase do ritmo-alvo muda a cada perseguição e fica fora da gravação
   (`separarAlvo`): é dita pela voz do aparelho logo depois.
   - `vozes/roteiro.json`/`.csv` (597 falas, ~55 mil caracteres), gerado por
     `node vozes/exportar-roteiro.js` a partir do próprio `index.html`. **O
     teste reprova se o roteiro estiver desatualizado**: mexeu numa história,
     rode o exportador.
   - `vozes/gerar-vozes.js` gera os `.mp3` com OpenAI (`gpt-4o-mini-tts`, com a
     direção de emoção como instrução; ~US$ 1 tudo) ou ElevenLabs (`eleven_v3`,
     com as marcas `[whispers]`, `[shouting]`...). **A sessão na nuvem não
     alcança esses serviços**: roda na máquina do dono, com a chave dele. O
     passo a passo está em `vozes/LEIA-ME.md`.
   - O `sw.js` guarda as gravações num cache próprio (`treinolivre-falas`,
     preservado entre versões) e busca o `indice.json` sempre na rede. As
     falas da história são baixadas quando ela começa: depois, sem internet.
   - **Hoje nenhuma fala está gravada** (`indice.json` vazio): até o dono gerar,
     tudo sai na voz do aparelho, com a entonação por emoção.

Os efeitos continuam sintetizados no aparelho (`ZUMBI_AUDIO_MANIFESTO`).

### O que a web não alcança aqui
Tela bloqueada e app em segundo plano: o navegador pode parar o GPS, o relógio
e a voz. A tela pede para ficar ligada, a trava de tela fica ativa, e a volta de
uma suspensão pausa a sessão em vez de inventar tempo. Chamada telefônica e
fone desconectado não têm aviso confiável numa página web. **Não está validado
em aparelho**: GPS de verdade, esteira física, celular bloqueado, Bluetooth.

## Intervalado (`TelaIntervalado`, aba `intervalado`)

"Caminhada e corrida em que o ritmo varia" — o dono não sabia o nome; é o
**treino intervalado**. Botão **⏱ Intervalado** na tela inicial e no preparo do
percurso. Rua (GPS mostra se está no ritmo) ou esteira.

**Na esteira há dois caminhos hoje.** Sem conexão, o app diz a velocidade e quem
ajusta é a pessoa. **Com a esteira conectada por Bluetooth, o app acerta a
velocidade de cada bloco sozinho** — ver *A esteira por Bluetooth*. Esta linha
já afirmou que "uma página não fala com a esteira"; fala, quando a esteira expõe
o padrão FTMS.

Modelos (`MODELOS_INTERVALO`), cada um com a explicação na tela:

| Modelo | Para quem | Forma |
|---|---|---|
| 🐢 Corre-caminha | quem está começando a correr | 1 min correndo leve, 2 andando, ×8 |
| 🚶 Japonês (Nemoto, 2007) | caminhada | 3 min rápido, 3 devagar, ×5 |
| 🎯 Tiros | ganhar velocidade | 2 min forte, 2 leve, ×6 |
| 🎲 Fartlek | variar sem pensar | blocos sorteados com semente (`serieFartlek`) |
| 🔺 Pirâmide | variar o estímulo | forte de 1-2-3-2-1 min, com recuperação |
| 📈 Progressivo | terminar mais forte | moderado, forte, muito forte, sem parar |
| ✏️ Personalizado | quem já sabe o que quer | blocos montados à mão |

- **Intensidade em níveis** (`NIVEIS_INTERVALO`), cada um com a escala de
  esforço (RPE) e o que se sente ("dá para conversar", "só palavras soltas"):
  é o que vale quando não há número nenhum.
- **O alvo de cada nível** (`alvoDoNivel`): os ritmos de Daniels quando há VDOT
  (corrida); senão o ritmo confortável das últimas atividades
  (`confortoDoHistorico`, mediana) com um fator por nível; senão só a escala.
  **Caminhada rápida nunca passa de 7 km/h** — acima disso é corrida.
- **Na caminhada nenhum bloco pede corrida**: o esforço vira caminhada rápida.
- **"Esforço" é relativo à série**, não ao nível absoluto: no corre-caminha, a
  corrida leve é o esforço porque o resto é caminhada.
- **O relógio é o do tempo ativo** (`criarSessaoIntervalado`), como no motor
  zumbi: pausa congela, salto maior que 2 s não conta. Bipe e vibração no 3-2-1
  antes de cada troca, voz anunciando o bloco seguinte e a metade dos esforços
  longos. ⏭ Pular e +30 s.
- **O resumo conta o tempo feito, não o planejado.** Achado no navegador:
  encerrar no meio gravava também os blocos que nem começaram. Na esteira cada
  bloco feito vira uma série `{ segundos, mod, vel }`; na rua, uma série com o
  km do GPS. O registro leva `intervalado` (blocos, alvos, constância), que o
  histórico mostra em faixa (`CartaoIntervalado`).
- **Constância** (`consistenciaEsforcos`): quanto os esforços variaram entre si.
  Só entram esforços com 60% de leitura — bloco sem GPS não inventa velocidade.

Coberto por `teste-intervalado.js` (38 checagens).

## Desafios de 21 dias (`PROGRAMAS_21`, `TelaDesafio21`, aba `desafio21`, 2026-12-09a)

Pedido do dono: "os programas de desafio de 21 dias que o pessoal compra em
aplicativos de treino; pegue os melhores exemplos e implemente". Do mercado veio
só o formato (um objetivo, 3 semanas progressivas, descansos marcados, teste no
começo e no fim, certificado); **os nomes, os treinos e os números são daqui**
(nada de nome de programa de outra empresa: o teste procura).

- **Os dados** (primeiro script): `FASES_21` (Base, Construção +1 série e
  ×1,15 nas repetições, Pico ×1,3; +10/+20 s na isometria), `DIAS_LIVRES_21`
  (D descanso ativo, X descanso) e `PROGRAMAS_21` (seis: casa, gluteos, core,
  hiit, academia, corrida), cada um com a semana de 7 códigos, os treinos
  (`[exercício, séries, reps|seg|min, obs]`) e o `teste`. Academia
  (`soSeries`): só sobem as séries, a carga sobe pelo `sugerirCarga`.
  Corrida (`fasesCorrida`): corrida e caminhada num bi-set (`conjunto`) que
  alterna, e a troca rua/esteira (`idOnde21`). Exercício de programa tem de
  existir no catálogo (`teste-desafio21.js`).
- **As contas** (bloco puro depois da Prova Híbrida): `diaDoDesafio21` (o
  dia N; dia 1 e 21 com o teste na frente), `estadoDesafio21` (o próximo é o
  primeiro não feito; **um dia por dia de calendário**, sem castigo por faltar;
  sequência, dias corridos), `marcarDia21` (uma vez, só da rodada certa),
  `resultadoTeste21` (os itens `teste` do dia 1 contra o 21, pelo
  histórico com `d21.r` = a rodada) e `resumoDesafio21`.
- **O estado** fica em `localStorage["treinolivre:desafio21"]` (`{prog,
  inicio, onde, feitos: {dia: ms}, fim}`), fora do registro e do backup, como
  os grupos. O dia de treino é uma sessão com `d21: {p, r, d}` e
  `semAquec` (fora a academia); o item do teste leva `teste: true`, e o
  `seg` do item manda nos segundos da isometria (`comecarSessao`). O
  Finalizar não pergunta nada (id `d21-…`), grava `registro.d21` e marca o
  dia; o `fichaDeHoje` pula o `d21`.
- **Na tela**: a lista, o detalhe (as 3 semanas, o calendário, um dia de
  exemplo, rua ou esteira), e o andamento (dias feitos, o dia de hoje, "✓
  Descansei"/"✓ Feito", o calendário que abre qualquer dia, "⋯ Mais opções"
  com parar). Terminado: o teste antes e depois, a foto do certificado
  (`ABRIR_FOTO_NUMEROS`) e as fotos (Histórico › Corpo). Entradas: o azulejo
  📅 em Outros jeitos de treinar, uma linha na tela inicial com o desafio
  valendo, o selo no cartão do histórico e a Central de Ajuda.
- **Não promete resultado** (o teste procura "perca", "emagreça", "garantid").
  Ainda sem tradução para o inglês. No navegador: a lista, o detalhe, o
  andamento no dia 6 e o treino do dia abrindo. **Não validado num celular.**
- **Lição desta sessão**: teste que usa "agora menos uma hora" reprova depois
  da meia-noite; nos testes do relógio a hora é fixa no meio do dia.

## Prova Híbrida (`TelaHibrido`, aba `hibrido`, 2026-12-07c)

Pedido do dono: uma área de treino para as provas de corrida com estações (8 ×
1 km de corrida + estação: esqui 1.000 m, empurrar trenó 50 m, puxar trenó 50 m,
burpee com salto 80 m, remo 1.000 m, carregada 200 m, afundo com saco 100 m,
arremesso na parede 100). **O nome do evento é marca de terceiro**: a área se
chama "Prova Híbrida" (`NOME_HIBRIDO`), e desde a 2026-12-07d (pedido do dono:
"Prova Híbrida, estilo Hyrox") o HYROX aparece **só como referência do
formato**: "estilo HYROX" no azulejo, o selo "ESTILO HYROX" no topo da tela, o
título da ajuda, e sempre com a linha "HYROX® é marca registrada de terceiro…
o Treino Livre não tem ligação com o evento oficial" (o `teste-hibrido.js`
cobra a linha). Nunca como app oficial, parceria ou com o logo deles. A
referência de app é o oficial do evento (ROXFIT); daqui só a função.

- **Os dados** (primeiro script, bloco `PROVA HÍBRIDA: OS DADOS`):
  `ESTACOES_HIBRIDO` (alvo, `meia`, exercício, `fatia` do tempo das estações,
  dica), `CATEGORIAS_HIBRIDO` (Aberta e Pro, masculino e feminino, com os
  pesos em texto e "confira o regulamento": mudam de temporada),
  `DIVISAO_HIBRIDO` (corrida 57%, trocas 5%, estações 38%: Brandt e colegas
  2025, Frontiers in Physiology, corrida ≈ 59% do tempo, e fôlego e volume de
  resistência pesando mais que força máxima), `RITMO_KM_HIBRIDO` (o km mais
  lento no fim), `MODOS_HIBRIDO`, `PROGRAMA_HIBRIDO` (A estações com corrida
  comprometida, B força para as estações, C motor) e `FONTES_HIBRIDO`.
- **As contas** (bloco puro `PROVA HÍBRIDA: AS CONTAS`): `planoProvaHibrida`
  (16 trechos, a soma fecha no alvo em segundos), `roteiroHibrido` (completa,
  `metade1`, `metade2`, `comprometida` com as estações pela metade),
  `resultadoHibrido` (corrida contra estações, a estação que mais atrasou,
  previsão da prova inteira; a primeira metade com +5%), `registroHibrido` e
  `melhorHibrido`.
- **A tela**: configurar, a prova (relógio pela hora de parede, "✓ Terminei",
  pausar, voltar um trecho, encerrar com dois toques, voz a cada trecho) e o
  fim. A prova sobrevive a fechar o app (`treinolivre:hibridoVivo`, 8 h),
  marca `marcarExercicioAtivo("hibrido")` (nada atualiza no meio) e o
  `onVivo` do raiz.
- **O registro**: as corridas como `corrida-rua`/`esteira-corrida` (mod de
  corrida, 1 km), esqui e remo como aeróbico, as outras estações como tempo, e
  `hibrido` com os trechos. **Estação não vira recorde de tempo**:
  `calcularRecordes` e `contarRecordesNovos` pulam registro com `hibrido`
  (mais tempo no trenó é pior, não melhor).
- **Seis exercícios novos**: `treno-empurrar`, `treno-puxar`, `burpee-salto`,
  `carregada-fazendeiro`, `afundo-saco`, `wall-ball` (bonecos em
  `BONECO_EXERCICIO` ou pelo `func`).
- Entrada: o azulejo 🏆 em "Outros jeitos de treinar" e a Central de Ajuda.
  Ainda sem tradução para o inglês. Coberto por `teste-hibrido.js` (152).
  No navegador: a configuração e a prova. **Não validado num celular.**

## Desafio (`TelaDesafio`, aba `desafio`)

Pedido do dono: pessoas se desafiando a correr a mesma distância ou o mesmo
tempo, **juntas ou em lugares separados, ao mesmo tempo ou em dias
diferentes**, vendo ao vivo quem está na frente, a posição de todos e em
quanto tempo um alcança o outro quando acelera. Botão **🏁 Desafio** na tela
inicial e no preparo do percurso.

### A régua: o tempo de prova de cada um

O que põe todo mundo na mesma conta é o **tempo de prova**: a posição é sempre
"aos 12:30 da sua corrida, quanto cada um tinha andado aos 12:30 da dele".
Largar junto, largar uma hora depois em outra cidade ou correr amanhã contra o
resultado de hoje é **a mesma comparação**, e ninguém precisa sincronizar
relógio. É também o que torna justo quem pausa: o relógio de cada um só anda
fora da pausa.

Cada pessoa é uma **trilha** `[[ms de prova, metros], ...]`, uma amostra a cada
5 s. Tudo sai dela (bloco `DESAFIO: MOTOR`, puro, coberto por
`teste-desafio.js`, 46 checagens):

| Conta | Função | Regra |
|---|---|---|
| metros num tempo de prova | `distanciaNaTrilha` | interpola entre amostras; depois da última, fica nela |
| velocidade de agora | `velocidadeNaTrilha` | últimos **15 s**. Com 30 s, quem subia a esteira de 9 para 16 km/h esperava meio minuto para a previsão perceber |
| a pessoa num tempo de prova | `estadoNoTempo` | ao vivo e com leitura fresca: estima pelo ritmo de agora, no máximo 20 s. Mais que isso, ou sem estar ao vivo: **"ainda não chegou"** a esse tempo (largou depois, parou, perdeu o sinal) — nunca inventa |
| classificação | `classificarDesafio` | distância: quem cruzou a linha vem primeiro, pelo tempo; os outros por metros. Tempo: só metros |
| diferença em segundos | `diferencaSegundos` | há quanto tempo de prova o da frente passou onde o de trás está — exato, da trilha, sem supor ritmo |
| ultrapassagem | `previsaoUltrapassagem` | diferença ÷ (minha velocidade − a dele). `alcanca` (eu chego nele) ou `chega` (ele chega em mim), e `viavel` diz se acontece antes da linha ou do fim do tempo. Ninguém alcançando: a velocidade para alcançar em 1 min e até a chegada |
| quem passou quem | `eventosDesafio` | só a vizinhança de quem usa o app |

### Como os celulares se enxergam: o retransmissor

**É a única exceção à regra "sem servidor", decidida com o dono.** Celulares em
cidades diferentes só se veem ao vivo por um intermediário. Usamos
retransmissores **MQTT públicos e gratuitos, sem conta e sem chave**
(`DESAFIO_BROKERS`: EMQX, HiveMQ, Mosquitto), por WebSocket.

- **Passa só apelido, distância, tempo e a trilha** (`mensagemDesafio`) —
  **nunca a localização**; o teste confere que não há `lat`/`lng` na mensagem.
  A tela de configuração diz isso, e que quem tem o código vê esses números.
- **O MQTT é escrito aqui** (`mqttConectar`, `mqttAssinar`, `mqttPublicar`,
  `mqttLer`): só o pedaço do 3.1.1 que usamos (conectar, assinar, publicar
  QoS 0, ping). Uma biblioteca seriam 80 KB no meio mega do app, e mais um SRI.
  `mqttLer` junta pacote partido entre dois quadros do WebSocket — o teste
  cobra isso.
- **Cada pessoa publica num tópico com `retain`**
  (`treinolivre/desafio/v1/<CÓDIGO>/<id>`): a mensagem fica guardada no
  retransmissor, e quem entra depois — ou corre no dia seguinte — recebe a
  trilha de quem já correu. A meta da sala vai em `.../<CÓDIGO>/sala`, para quem
  entra só com o código.
- **O código da sala** (`novoCodigoSala`) são cinco letras sem as que se
  confundem ditadas (O/0, I/1) e, no fim, **o número do retransmissor**: quem
  digita o código cai no mesmo retransmissor de quem criou.
- **Reconecta sozinho** (o 4G cai no meio da corrida) e publica de novo ao
  voltar. Sem conexão nenhuma, a corrida continua contando, e o resultado vai
  num link no fim.
- **O retransmissor público pode sair do ar** — é serviço de terceiro. Trocar
  é uma linha em `DESAFIO_BROKERS` (e o número no código de sala novo).
- Para testar sem internet: `localStorage["treinolivre:desafio-broker"] =
  "ws://localhost:8888"` desvia todas as salas para um retransmissor local
  (aedes + ws, uns 10 linhas). **A sessão na nuvem não alcança os públicos.**

### O link (`#corrida=`), que funciona sem retransmissor nenhum

`linkDesafio` leva a sala (código, meta, atividade) e as trilhas de **quem já
terminou**, em texto curto (`codificarTrilha`: uma amostra a cada 10 s, metros
desde a anterior em base 36 — uma hora de corrida em menos de 2 KB). Quem abre
o link cai na sala, corre na hora contra esses resultados (👻) e, se houver
conexão, entra também ao vivo. `#grupo=` é outra coisa (o ranking de treinos
entre amigos, ver *Desafio entre amigos*): não confundir.

### Na tela

- **Configurar**: apelido (guardado em `corredor.apelido`, vai no backup),
  distância (1, 3, 5, 10 km, meia) ou tempo (10 a 60 min), corrida ou
  caminhada, rua (GPS, o mesmo filtro e as mesmas cordas de 12 m do percurso)
  ou esteira (velocidade no − e +). **🧪 Simulação**: dois corredores de
  mentira, relógio 10× mais rápido, nada é salvo nem publicado — é como se
  conhece o modo sem ter amigo à mão.
- **Sala**: o código grande, convidar (link pelo `navigator.share`), quem está
  (📡 ao vivo, 👻 resultado), o estado da conexão, e **Largar** com 3-2-1.
- **Corrida**: posição grande, km, tempo e ritmo; **a pista com uma raia por
  corredor** (lado a lado, numa raia só os pontos se escondiam um atrás do
  outro); a lista com metros e segundos à frente/atrás; o cartão de
  ultrapassagem; na esteira, a minha velocidade é a do painel (a trilha demora
  a perceber a subida).
- **Voz** (`narrar`, fila de falas): "Você passou a Ana! Agora em 1º", "Bia te
  passou", "Nesse ritmo, você alcança a Ana em 1 minuto e 7 segundos", "Bia
  está chegando: te alcança em 40 segundos. Acelere!" (no máximo uma vez por
  minuto por pessoa), a situação a cada km (ou 5 min), últimos 200 m / último
  minuto, e a chegada. **A troca de posição só é dita depois de durar 2 s, e
  nos primeiros 15 s não é dita**: lado a lado na largada a ordem troca a cada
  metro. "Jarvis, como estou / pausa / continua / encerra" pelo `CONTROLE_AULA`.
- **Fim**: classificação (quem ainda corre continua chegando), salvar no
  histórico (série aeróbica comum + `historico[].desafio`, que o
  `CartaoDesafio` mostra), mandar o resultado por link, correr de novo.

### A esteira do treino vira desafio (`desafioDoTreino`, `linkDesafioDoTreino`)

Pedido do dono: "transformar a corrida ou caminhada na esteira no final em um
desafio e mandar para os amigos". **🏁 Desafiar amigos** no resumo do fim e no
cartão do histórico, para treino com série de esteira ou de rua (perfis
`caminhada`, `corrida`, `rua-*`, `trilha`), de 200 m e 1 minuto para cima.
Não é código novo de desafio: é um link `#corrida=` comum, com sala nova, a
meta na **distância feita** e o resultado de quem desafia como o de quem já
correu (👻). A trilha sai das séries, cada uma no seu ritmo (o km do painel
vence tempo × velocidade). Sem apelido, pergunta antes (é o nome na pista).
Coberto em `teste-desafio.js`.

### Com a tela travada no bolso (`CorridaService`, `criarCorridaApp`, `?modo=corrida`)

Relato do dono, com prints de uma corrida de verdade: o amigo aparecia como
"📡 B · ainda em 0:16" e depois "ainda em 1:13", parado. Era o celular dele
com a tela travada: o Chrome suspende a página, e com ela o GPS, a conexão
com a sala e a voz. Pedido: "precisa funcionar tudo com o celular travado no
bolso", e cada participante identificado pelo nome, na tela e na voz.

**No app Android, quem corre é o app.** O Largar (um toque: o Chrome só abre
outro app com gesto) chama `treinolivre://corrida?d=` (`linkCorrida`) com a
sala, a meta, o nome, o id e a hora exata da largada (`co`, 3,2 s à frente:
a página e o app contam o 3-2-1 juntos). A `CorridaActivity` pede a
localização (o serviço é do tipo "location": é o que o Android deixa medir o
GPS com a tela travada) e liga o `CorridaService`:

- **o GPS é o do Android** (`LocationManager`, 1 por segundo), entregue à
  página escondida por `corrida.gps(...)`;
- **as contas, a sala e o que a voz diz são do próprio site**, aberto escondido
  com `?modo=corrida` (`MODO_CORRIDA`, `window.corrida`): `criarCorridaApp`
  usa o mesmo filtro de GPS (`aceitarPonto`, `resumoRota`), o mesmo motor do
  desafio e o mesmo narrador da página. Não há um segundo motor para manter;
- **o relógio é o do app**: `corrida.tick()` a cada segundo. Os relógios da
  página escondida podem atrasar até um minuto com a tela travada; por isso o
  tick também chama `sala.manter()` (o ping do MQTT e a reconexão, que antes
  dependiam de `setInterval`), e um salto de relógio conta no máximo 10 s;
- **a voz é o TextToSpeech**, sem pedir o foco do áudio (a música segue);
- **a notificação** mostra "🏁 2º de 3 · 1,42 km · 8:31" e "Ana 120 m à
  frente · Bia 300 m atrás", com "Encerrar a corrida"; um toque abre a página
  nesta corrida (`?ver=1` → `#corridaApp=`, `lerPacoteCorrida`), mesmo que o
  Chrome a tenha fechado com a tela travada. Na chegada, "🏁 Chegada! Toque
  para ver a classificação e salvar", e o serviço para 20 s depois (ainda
  publicando o resultado).

**A página visível vira espelho** (`conduzido`, `espelhar`): ela não publica
(publicaria números velhos por cima do app) e não mede nada; lê do
retransmissor o que o app publica em nome dela (`criarSalaAoVivo({ proprio:
true })`, só a mensagem com o mesmo `dt` da largada), e entre uma mensagem e
outra o tempo anda pelo relógio. Pausar, Encerrar, a velocidade da esteira e
Sair viram `treinolivre://corrida?acao=...`. O app avisa "🔒 O app está
conduzindo esta corrida: pode travar a tela", e "⏳ Sem notícias do app há…"
quando a conexão some. Salvar no histórico continua sendo na página (é no
Chrome que o histórico mora).

A página só faz isso no app novo (`?corrida=1`, guardado em
`treinolivre:corridaApp1`, como o `bolso=2`): um APK antigo mandaria o Chrome
à loja. No navegador do Android, a sala diz que pelo navegador a tela tem de
ficar ligada e oferece o app; no iPhone, só a primeira parte.

**Os nomes** (`AvatarDesafio`, `corDoParticipante`, `iniciaisDe`,
`statusParticipante`): cada pessoa com a sua cor (sem rosa, que é o "EU") e
as iniciais, na sala, na pista (com o nome ao lado de cada raia), na lista e
nos cartões "⬆ Na sua frente / ⬇ Atrás de você" logo abaixo da posição. O
"ainda em 0:16" virou o motivo: "📵 sem sinal há 2:10 (tela travada sem o
app?)", "📡 largou depois: está em 0:16 de prova", "👻 resultado de outro
dia · parou em 0:16", "⏸ pausado", "🏁 chegou". Largar sem nome não deixa
("é ele que os outros veem e ouvem").

**A voz com os nomes** (`narrarDesafio`, `falaLargada`, `situacaoDesafio`,
`falaChegada`, a mesma na página e no app): "Valendo! Desafio de 3 km com
Ana e Bia", a cada km "Você em 2º de 3: Bia 131 metros à frente, Ana 200
metros atrás", "Ana entrou no desafio agora", "Bia cruzou a chegada em
13:40", "Ana está sem sinal há mais de um minuto", e na chegada a posição e
o tempo de cada um. **Achados no teste do motor**: a classificação da
chegada era feita num tempo de prova "infinito" (dizia 1º a quem chegou em
2º), e o aviso do quilômetro saía depois do "Chegada!".

Coberto por `teste-corrida-app.js` (38 checagens: esteira com relógio de
mentira e dois amigos, pausar, encerrar, o app que dormiu 30 s, 1 km pela Av.
Paulista com o GPS do Android, o pacote de volta, as falas com nome).
Testado no navegador com um retransmissor local: a página do Carlos no app
(`?app=android&corrida=1`), uma página `?modo=corrida` fazendo o papel do
serviço, e a Ana pelo navegador — a do Carlos espelhou a corrida do "app"
("1º de 2 · 0,1 km · 0:49", "Atrás de você: Ana, 120 m") e o "app" disse
"Valendo! Desafio de 3 km com Ana". **Não validado num aparelho**: o
`CorridaService` de verdade (GPS com a tela travada, a página escondida
rodando com a tela travada, a notificação).

### Sair do app não pausa, e o boletim fala tudo (`regraBoletimDesafio`, `boletimDesafio`)

Relato do dono, numa caminhada na rua: "toda hora que eu saio da tela do app
e volto, está pausado" e "não estou escutando nenhum feedback de tempo,
distância, desafio, dos amigos e os meus".

- **Sair do app não pausa mais.** Um salto de relógio maior que 5 s pausava
  a prova ("o app não acompanhou esse tempo"). Quem sai do app continua
  andando: hoje o tempo conta, a distância vem do GPS quando ele volta (o
  trecho sem sinal entra em linha reta, como no percurso), e na esteira pela
  velocidade. O relógio é o `Date.now`, não o `performance.now`, que pode
  parar com o Android dormindo. Só a simulação ignora o salto.
- **O boletim do desafio** sai do narrador (`narrarDesafio`), então vale na
  página e no app com a tela travada (`bl` no link do `CorridaService`):
  tempo, distância, o ritmo de agora, quanto falta, a posição com cada amigo
  pelo nome e o ritmo de quem está logo à frente e logo atrás. Segue os
  ajustes do boletim do aeróbico (`voz.boletim`, `boletimPor`), mas **sem
  ninguém ter escolhido é a cada minuto** (`BOLETIM_DESAFIO_PADRAO`), não 2:
  numa prova se quer ouvir mais. Por distância, ele substitui o aviso do km.
  O boletim por tempo espera 15 s sem fala (`n.ultFala`).
- **Chamar amigo durante a prova** ("📤 Chamar amigo para correr comigo
  agora"), além do convite antes (na sala) e do resultado depois (o fantasma
  👻). Quem entra no meio aparece na pista, comparado pelo tempo de prova.

Coberto por `teste-corrida-app.js` (52 checagens). No navegador: 70 s com o
relógio adiantado no meio da prova → 1:16 contados, sem pausa, e o boletim
falado.

**Depois, o dono: "o relógio deu mais de 2 km e o app 1,1".** Era a pausa: em
pausa o GPS é descartado e cada retomada abre um trecho novo, então a
distância andada fora do app sumia inteira. A regra virou do sistema todo:

- **Desafio, intervalado e Monster Run não pausam ao sair do app** (o
  intervalado e o motor zumbi ganharam `avancar(dt, salto)`: o tempo de fora
  conta, de segundo em segundo, para cada troca de bloco ficar registrada; sem
  `salto` continua o teto de 2 s). Do intervalado, a voz diz só o bloco de
  agora; do Monster Run, a perseguição de fora fica "não avaliada" (sem
  leitura), nunca derrota.
- **O Voltar não pausa, e sair da aba não desmonta a prova** (`vivos`,
  `marcarVivo`, `onVivo`, no raiz): com a prova correndo, a tela fica
  montada e escondida, e o topo de qualquer outra aba mostra "🏁 Desafio em
  andamento · voltar para ela". Antes o Voltar pausava, e trocar de aba
  perdia a prova inteira.
- **A aula guiada anda no relógio de parede** (`fimBlocoRef`): o
  `setInterval` atrasado em segundo plano fazia a aula andar mais devagar
  que o tempo.
- O percurso, o ▶ das séries e o descanso já contavam pelo relógio de parede.
- **A faixa "Tem versão nova" espera a prova acabar** (some com `vivos`):
  o Atualizar recarrega a página, e o dono perdeu uma prova assim.

**Mais dois relatos do mesmo teste:**

- **"Eu contra eu mesmo."** Sozinho na sala, a raia ("Você", andando) e a
  lista ("Fulano (você)", parada embaixo) pareciam duas pessoas. A raia
  passou a ter o nome, e a lista só aparece com mais gente (ou no fim).
  Abaixo de 1 km a distância aparece em metros: "0 km" depois de um minuto
  andando parecia que nada media.
- **A imagem do story de uma caminhada dizia "0 kg de volume".** Treino sem
  carga sai com os números dele (`linhasStoryCardio`, `cardioParaStory`):
  distância (a da rota, quando há), tempo, ritmo, calorias e a posição no
  desafio. O texto do resumo também (sem "0 repetições"), e a fala do fim.
  Musculação com aeróbico no fim ganha uma linha de aeróbico na imagem.
  Coberto em `teste-corrida-app.js` (58 checagens).

**"Com o celular travado, não escutei nada."** A prova rodava pelo navegador
(sem o 🔒 do app): com a tela travada, nada de voz nem de GPS. Não há conserto
para isso na página, então o que mudou é **ninguém mais correr assim sem
saber**:

- `AvisoTelaTravadaDesafio`, no Android fora do app (ou num app antigo, sem
  `?corrida=1`): "🔓 Não trave a tela nesta corrida", com o caminho (baixar,
  instalar por cima, abrir pelo ícone do app), na sala e durante a prova. E a
  voz diz o mesmo na largada, porque depois de travar não dá mais.
- **A volta da tela fala na hora** (`n.forcar`): o boletim sai assim que a
  página acorda, para a pessoa saber onde está.
- **Quem está na sala e quem largou** (`esperandoNaSala`, `quemCorreDesafio`,
  o 7º parâmetro de `narrarDesafio`): "Bia entrou na sala e ainda não
  largou", "Bia largou agora!", e em todo boletim e todo km "Ninguém mais
  largou: você está correndo sozinho" ou "Bia está na sala e ainda não
  largou". Só conta quem deu sinal nos últimos 3 min.
- **"O GPS ainda não marcou distância"** no boletim, quando passa de 30 s com
  menos de 5 m: silêncio sobre a distância parecia app quebrado.
Coberto em `teste-corrida-app.js` (64 checagens).

**Não está validado em aparelho**: dois celulares de verdade em redes móveis,
e os três retransmissores públicos (a sessão na nuvem não os alcança). Foi
testado com um retransmissor local e dois navegadores: sala por código,
largada, ultrapassagem narrada, previsão, link com fantasma, simulação até a
chegada, e o registro no histórico.

## Desafio entre amigos (`TelaGrupo`, aba `amigos`)

Pedido do dono: "deixe para multiplayers, assim pode enviar o desafio para
vários amigos e todos acompanhar os detalhes e resultados entre eles". O
"⚔️ Desafiar amigo" de antes (Histórico › Números) era um contra um: um link
`#desafio=` com os números de quem mandou, que o outro via num aviso e
acabava ali. Hoje o botão é **⚔️ Desafio entre amigos** e abre um grupo.

- **Quantos quiserem no mesmo desafio.** Quem cria dá um nome e convida; o
  convite é um link `#grupo=` (e o código de 6, igual ao da sala de corrida).
  Quem abre entra no grupo, escolhe o apelido (`corredor.apelido`, o mesmo
  do desafio de corrida) e aparece no ranking de **todos**.
- **Nove réguas** (`METRICAS_GRUPO`): treinos, dias treinados, minutos,
  volume, séries, km e recordes na semana, sequência e treinos no total. A
  frase de cima diz quem lidera e quanto falta (`fraseGrupo`). Empate divide
  a posição.
- **"Quanto mais feedback, melhor"** (pedido do dono, logo depois):
  - **O mural** (`eventosGrupo`, `aplicarMembrosGrupo`, `g.feed`, 40
    linhas): compara o que se sabia de cada um com o que acabou de chegar —
    quem treinou (com nome, minutos, volume e km), quem entrou, recorde de
    carga, marco de sequência (3, 5, 7, 10, 14, 21, 30...), quem passou quem
    e a liderança, na régua de treinos da semana. O que chegou depois da
    última visita (`g.visto`) aparece em negrito.
  - **A galera nesta semana** (`totaisGrupo`): treinos, horas, toneladas,
    séries, km, quantos já treinaram e quantos treinaram hoje.
  - **Você em cada ranking** (`minhasPosicoesGrupo`): a posição nas nove
    réguas e quanto falta para passar quem está logo acima.
  - **O cartão de cada um**: os sete dias da semana acesos (`ds`, bits de
    segunda a domingo), ✅ se treinou hoje, 👑 nas réguas que lidera, e,
    aberto, séries, recordes, o grupo que mais treinou (`gs`), a semana
    passada (`sa`) e o último treino com minutos, volume e km.
  - **📤 Mandar o placar no grupo**: o ranking em texto, com o link.
  - **O aviso ao abrir o app** (`sincronizarGrupoUmaVez` no raiz, ao abrir,
    ao voltar depois de 10 min e depois de cada treino): recebe os números de
    todos com a tela fechada, escreve no mural, e o que mexe comigo (`eu:
    true`: me passaram, passei alguém, liderança) vira um aviso com "Ver o
    ranking". Nunca no meio do treino.
  - **O Jarvis responde** "como estou no desafio?", "quem está ganhando?",
    "como está o ranking?" (`grupoDesafio`, `falaGrupo`): a posição, quanto
    falta para passar o de cima e em que outras réguas a pessoa lidera.
  - **Recorde na semana** é passar a maior carga daquele exercício até ali;
    o primeiro registro não conta, como em `recordesNovos`.
- **A semana é a do calendário** (segunda a domingo), igual para todos: com
  "últimos 7 dias" cada um teria uma régua. Número publicado numa semana que
  já passou (`sem`) vale zero na nova.
- **O mesmo retransmissor do desafio de corrida**, outra raiz de tópico
  (`treinolivre/grupo/v1/<CÓDIGO>/<id>`, `criarSalaAoVivo({ base })`), com
  `retain`: quem abre o grupo recebe os números de todos, mesmo de quem não
  está com o app aberto. Passa só apelido e números de treino.
- **Os números saem sozinhos depois de cada treino** (efeito no raiz,
  `publicarGrupoUmaVez`): sem isso o ranking só andaria quando cada um
  abrisse a tela. Só publica quando mudaram (`treinolivre:grupoPub`).
- **Só quem criou publica o nome** (`dono`): quem entra pelo código não sabe
  o nome e apagaria o de verdade com "Desafio ABCDE2".
- Os grupos ficam em `localStorage["treinolivre:grupos"]`, fora do registro
  principal e do backup (é estado social: entrar de novo pelo link refaz), e
  o id da pessoa em `treinolivre:grupoEu`.
- **Sem conexão, vale o link**: ele leva o ranking que quem mandou conhecia.
- Os links `#desafio=` já mandados continuam abrindo o aviso antigo.

### Corrida e caminhada, na rua e na esteira (`foco: "corrida"`)

Pedido do dono: "na esteira e caminhada e corrida na rua, faça a mesma coisa
de multiplayer". O desafio ganhou um **foco**, escolhido ao criar (🏋 Treinos
da academia ou 🏃 Corrida e caminhada), que viaja no link (`f: "c"`) e na
mensagem da sala. Ele decide as réguas que vêm primeiro (`metricasDoFoco`),
a régua do mural e do aviso (`reguaDoFoco`: `ts` ou `ks`), os totais da
galera, o cartão de cada um e a resposta do Jarvis.

- **Seis réguas de corrida** (`grupo: "cardio"`): km na semana, km na rua
  (`kr`), km na esteira (`ke`), minutos de aeróbico (`mc`), maior distância
  (`lg`) e **melhor ritmo** (`rp`, s/km, só de quem anda ou corre, de 1 km
  para cima). O ritmo é a régua em que **o menor ganha** (`menor: true`,
  `ordGrupo`): zero é "sem atividade" e fica atrás de todos, e o que falta
  é dito em "s/km" (`fmtFaltaGrupo`).
- **Onde foi** (`tipoCardioGrupo`): rua (percurso ou `mod` de rua), esteira
  (`mod` caminhada/corrida, ou a esteira antiga só com `vel`; acima de 7 km/h
  é corrida) ou outro aparelho. A última atividade (`uc`) vira frase no
  mural e no cartão: "Ana correu 5,2 km na rua em 28:30 (5:29 /km)"
  (`textoCardioGrupo`). O treino que foi só aquela corrida não aparece de
  novo como "treinou".
- **Correndo agora** (`ag`, `AO_VIVO_GRUPO`): no percurso da rua, no ▶ de
  uma série aeróbica e com a esteira (ou aparelho) conectada conduzindo a
  série, cada segundo passa por `AO_VIVO_GRUPO.tick`. A cada 15 s ele publica
  nos grupos (uma conexão por grupo, aberta na primeira vez) os meus números
  com `ag` — o que estou fazendo, km, tempo, velocidade. Quem está com o
  desafio aberto vê **🔴 Ao vivo agora**, e o mural escreve "Ana começou
  agora". Ao parar (fim do percurso, fim ou cancelamento do ▶, esteira que
  parou), `parar()` publica sem o `ag` e fecha. **O `ag` vale 2 minutos**
  (`agFresco`): retido no retransmissor, o "correndo agora" de quem fechou o
  app sem parar ficaria lá para sempre.
- **A voz no meio da corrida** (`falasAoVivoGrupo`, de 5 em 5 s, com a mesma
  folga de 8 s de silêncio que o resto): compara os meus km da semana, já com
  os desta corrida, com os de cada amigo (com os da corrida dele, se ele
  estiver correndo agora): "Faltam 400 metros para passar a Carlos", "Você
  passou a Ana nos quilômetros da semana!", "Bia passou você. Acelera!" (só
  quem está correndo agora passa alguém) e "Bia também está correndo na rua
  agora". Cada coisa uma vez (`est`), e **20 m de folga** para o GPS que
  treme não ficar passando e sendo passado. O ▶ conduzido pelo Android com a
  tela travada não fala isso (a página dorme).
- **🏁 Correr juntos ao vivo** no desafio de corrida leva ao *Desafio* de
  corrida (mesma distância ou mesmo tempo, posição ao vivo): um é o ranking
  da semana, o outro a prova de agora.

### Ao vivo e em horários diferentes, nos dois focos

Pedido do dono: "precisa funcionar no treino ao vivo e em treinos em momentos
de tempo separados". As duas pontas, para academia e para corrida:

| | Ao vivo (todos agora) | Em horários diferentes |
|---|---|---|
| Academia | `ag.t = "academia"` com séries (`se`) e volume (`vo`) do treino aberto: "🔴 Ana · treinando na academia (Peito) · 12 séries · 4,2 t"; a voz avisa quando eu passo alguém **no volume da semana**, contando o de agora dele | "Você passou o volume do último treino da Ana" (`ul.v`) |
| Corrida | o que já existia (`ag` com km) | a cada km meu, **no mesmo tempo da última corrida** de cada amigo: "na última corrida de Ana, eram 2,1 quilômetros: você está 200 metros atrás"; e "você passou os 5 km da última corrida da Ana" |

- **`falasFantasmaGrupo`**: só o que o amigo fez nos últimos 14 dias, e
  corrida com corrida, caminhada com caminhada, pedalada com pedalada
  (`classeCardio`). O tempo é comparado pelo **ritmo médio dele** (só o
  total, `uc.km`/`uc.s`, viaja na mensagem). Entre vários amigos, fala do
  que está mais perto de mim, e só de quem ainda corria naquele tempo. A
  diferença sai em dezenas de metros, e menos de 20 m é "empatado".
- **`falasAoVivoGrupo(…, regua)`**: "ks" na corrida, "vs" na academia, com
  a folga de 20 kg (o GPS que treme lá, a anilha aqui) e "falta pouco" abaixo
  de 300 kg ou 5% do meu volume.
- **Na `TelaSessao`** (`academiaAgora`, `tickAcademia`): cada série marcada
  publica na hora (`tick(a, true)`) e a frase vem 4,5 s depois, para não
  cortar a confirmação da série. De minuto em minuto renova o "agora" (que
  vale 2 min). Com o ▶ de uma série aeróbica ou a esteira conduzindo
  (`cardioNoGrupo`), quem fala ao grupo são eles. Sair do treino para o ao
  vivo.
- Trocar de tipo (academia para esteira no mesmo treino) recomeça o que já
  foi dito (`est.t`).

Coberto por `teste-grupo.js` (128 checagens). Testado no navegador: a Ana
marca três séries e o Carlos, com o desafio aberto, vê "🔴 Ana · treinando na
academia · 3 séries" e "Ana começou agora" no mural; antes, a esteira, com o
"faltam 400 metros".

Testado no navegador com dois
aparelhos e um retransmissor local: o Carlos cria um desafio de corrida, a
Ana entra pelo link e aperta o ▶ da esteira; ela ouve "Faltam 400 metros para
passar Carlos" e ele vê "🔴 Ana · correndo na esteira" e "Ana começou agora"
no mural. **Achado nesse teste**: o efeito que para o ao vivo quando a esteira
para lia a série conduzida antes de ela existir e derrubava a tela do treino.
**Não validado**: o percurso na rua com GPS de verdade e os retransmissores
públicos.

Testado no navegador com três
aparelhos num retransmissor local: criar, convidar pelo link, entrar com
apelido, e os três vendo o mesmo ranking ao vivo. **Não validado** nos
retransmissores públicos (a sessão na nuvem não os alcança).

## A esteira por Bluetooth (FTMS)

Pedido do dono: conectar o app à esteira, de um jeito fácil, e deixar o
intervalado conduzir a velocidade sem as mãos.

**Funciona pelo padrão aberto das máquinas de academia**: Fitness Machine
Service, `0x1826`, publicado pelo Bluetooth SIG — o mesmo caminho do Zwift e do
Kinomap. Nada aqui é engenharia reversa, e os bytes saem da especificação.

| O que | Onde |
|---|---|
| velocidade, inclinação, distância, tempo, bpm | `0x2ACD`, notificado ~1×/s |
| o que a máquina aceita de velocidade | `0x2AD4` (min, max, passo) |
| mandar velocidade / inclinação | `0x2AD9`, op `0x02` / `0x03` |
| parar | `0x2AD9`, op `0x08` com parâmetro `0x01` |

### A varredura é do navegador, e tem de ser

**Uma página não pode listar os aparelhos por perto**, e isso é de propósito:
seria um rastreador pronto. Quem lista é o navegador, na janela dele. O que dá
para fazer — e é o que muda a experiência — é **filtrar pelo serviço `0x1826`**,
para que só apareça máquina de academia e não o fone nem a TV do vizinho.
**E nunca reconecta sozinha. Esta é a decisão de segurança central do módulo,**
e veio do dono: academia tem uma bateria de esteiras iguais. A de ontem pode
ter outra pessoa correndo nela hoje — e o app não teria como saber. Ele veria
um aparelho conhecido, conectaria, e comandaria a velocidade de um estranho.

Por isso:

- **Não existe `reconectar()`.** Conexão é sempre um ato deliberado, no
  momento. Se um dia alguém for tentado a acrescentar: a pergunta é como o app
  saberia que a esteira conhecida é a que está na frente da pessoa. Não saberia.
- **Ao sair, o app devolve a permissão** (`device.forget()`), em vez de
  guardá-la para depois. O toque a mais na próxima vez é o preço, e é barato.
- **Conectar não é o mesmo que poder comandar.** Depois de conectar, a tela
  pede a confirmação: *"mude a velocidade no painel; se o número aqui mudar, é
  a sua"*. Só então o controle é pedido. Numa academia com dez máquinas iguais
  o nome no Bluetooth não distingue nada; o painel, sim.
- Se a esteira já estiver **andando** no instante da conexão, a tela avisa: é
  o sinal mais forte de que tem alguém nela.

### As regras de segurança, e por que cada uma existe

Mudar a velocidade de uma esteira com alguém em cima não é como mudar um campo
de formulário. Quem está correndo não consegue ler a tela, discutir nem recuar.

1. **O teto é da pessoa, não da máquina.** Antes de começar ela diz a velocidade
   máxima que aguenta, e `velocidadePermitida` toma **o menor** entre esse teto,
   o máximo da esteira e um padrão — nessa ordem. Nenhum treino passa disso.
2. **O app não liga nem desliga a esteira.** Quem começa e para é a pessoa, no
   painel. O app só muda a velocidade de uma esteira que já está andando.
3. **A troca vem anunciada duas vezes.** Onze segundos antes, a voz diz o que
   vem: *"Em 11 segundos, a esteira acelera para 12,3 por hora"*
   (`falaTrocaEsteira`, `AVISO_TROCA_MS`). A frase diz o **sentido antes do
   número** — "acelera" chega ao ouvido antes de "doze", e é o sentido que muda
   o que o corpo faz. Depois vem a contagem regressiva falada, 3-2-1, que só
   existe quando o app comanda: na rua o bipe basta, porque ali a troca é de
   esforço; na esteira a correia vai mudar debaixo do pé.
4. **A tela diz o que foi pedido.** Sem isso, uma esteira que recusa o comando
   calada deixaria a pessoa correndo no ritmo errado achando que o app cuidava.
5. **⏹ PARAR A ESTEIRA é um botão separado do Encerrar.** Na hora do aperto
   ninguém procura o botão certo. (O botão vermelho da própria esteira continua
   sendo o caminho mais rápido — este é o que está na mão.)
6. **No fim, desacelera para caminhada** (`VEL_DESAQUECIMENTO`) em vez de parar:
   largar alguém em 14 km/h é ruim, parar de repente com a pessoa correndo é pior.
7. **A velocidade encaixa no degrau da máquina.** Pedir 8,37 numa esteira de
   passo 0,1 é pedir algo que ela arredonda sozinha — e aí a tela mostra um
   número e a esteira faz outro.

### A história manda na correia (Monster Run)

O Monster Run na esteira ganhou as duas pontas: a esteira vira **fonte de
movimento** (`fonte: "esteira"` — a melhor leitura possível ali, melhor que
estimar por passos) e vira **a correia que a história conduz**.

- O comando segue a **fase**, não o evento narrativo (`kmhDaFaseZumbi`). Evento
  é quando a história tem algo a dizer; fase é o que está acontecendo com o
  corpo, e entre um e outro cabem trocas sem fala nenhuma.
- **A fase de aviso NÃO acelera.** Ali a história está dizendo que a ameaça
  vem; quem acelera antes da hora chega cansado na perseguição. A correia muda
  na transição, e a voz anuncia o ritmo durante o aviso.
- O alvo da perseguição já era calculado pelo motor (em m/s): o que mudou é
  que agora ele vira velocidade de verdade em vez de um número para a pessoa
  perseguir no painel.

### Métodos que só existem com a esteira comandada (`MODELOS_ESTEIRA`)

Os modelos do intervalado falam em **nível** ("forte", "leve") porque quem
ajusta a esteira é a pessoa, e pedir "11,3 km/h" a quem está correndo e precisa
achar o botão é pedir demais. Com o app comandando, a conta inverte: velocidade
exata deixa de ser incômodo e vira o próprio treino.

**O critério para entrar aqui é ser desconfortável ou impossível de fazer à
mão** — não "mais um modelo":

| Método | O que é |
|---|---|
| 🪜 Rampa | +0,5 km/h a cada minuto, sem teto, até você não segurar. É o teste incremental de laboratório, e só dá para fazer sozinho se a máquina obedecer ao relógio |
| 🌊 Onda | sobe e desce de meio em meio minuto, sem parar. Meio minuto é curto demais para alguém ficar mexendo no painel |
| 📶 Escada de velocidade | um minuto por degrau, subindo e descendo. Na pirâmide cresce o TEMPO; aqui cresce a VELOCIDADE |
| 🎰 Surpresa | o app muda quando quer, dentro do seu teto. Treina o que ritmo combinado não treina — e avisa por voz antes, sempre |

- Os blocos carregam **`dkmh`**: quanto a velocidade fica acima (ou abaixo) do
  ritmo confortável da pessoa. `alvoDoBloco` resolve isso; `alvoDoNivel`
  continua valendo para todo o resto.
- **Sem histórico não há velocidade para pedir.** Sem ritmo confortável medido,
  `alvoDoBloco` devolve `null` em vez de chutar um número para mandar a uma
  máquina.
- Eles **só aparecem na lista quando a esteira aceita comando**, e se ela sair
  de cena o app volta sozinho para um modelo que funciona sem ela. Oferecer uma
  rampa automática a quem vai ter de girar o botão a cada minuto é oferecer
  frustração.

### No treino comum de esteira, só leitura (`ConexaoEsteiraSessao`)

Pedido do dono: "deixa bem fácil, bem sugestivo". Até aqui a conexão só existia
no intervalado e no Monster Run, e quem começava "Corrida na esteira" pelo
atalho da tela inicial digitava velocidade e inclinação à mão sem saber que a
máquina podia dizê-las. Hoje o cartão de todo exercício de esteira abre com um
botão grande **📶 Conectar a esteira**, e a escolha da esteira na tela inicial
já avisa que ele existe.

- **Aqui a esteira é lida, nunca comandada.** `confirmar(true)` (o `soLer`)
  confirma sem pedir o controle: ninguém combinou, num treino comum, que o app
  mexeria na correia. O teste no navegador confere que nenhum byte é escrito.
- As regras de sempre continuam: conexão por toque, conferência no painel
  ("mude a velocidade; se o número mudar, é a sua"), aviso se ela já estiver
  andando, e nada de reconectar sozinha.
- **Só depois da confirmação** velocidade e inclinação da série pendente
  passam a seguir o painel (a do exercício da vez, senão a primeira de esteira
  com série por fazer). Grava só quando o número muda.
- **"✓ Anotar a série: 15 min · 2,6 km"** aparece depois de um minuto: grava o
  tempo da esteira e a velocidade **média** (a de agora mentiria sobre quem
  variou o ritmo) e marca. São dois passos (`anotarEsteira` + efeito) porque o
  `marcarSerie` lê a sessão do render: gravar e marcar juntos apagaria os números.
- No iPhone, em vez do botão, uma linha dizendo que a Apple não libera e que é
  só digitar o painel.
- **Achado no primeiro treino real com a esteira**: o dono anotou a 1ª série
  pela esteira, pôs 40 min na mesma linha e apertou ▶ — e a velocidade parou
  de acompanhar, porque só série pendente era seguida. Hoje **a série com o
  cronômetro rodando vem antes de tudo** (`serieDaEsteira`), e ▶ numa série já
  marcada a devolve a pendente: o fim do cronômetro chama `marcarSerie`, que
  **alterna**, e desmarcaria o treino de 40 min.
- **Cada anotação conta desde a anterior** (`baseEst`): o tempo e a distância
  do painel só crescem, e a 2ª série levaria os minutos da 1ª. Série marcada por
  outro caminho (✓, fim do cronômetro) também move a régua; painel zerado
  (esteira parada e religada) zera a régua. Sem série pendente, "Anotar" cria
  uma série nova no exercício de esteira.

### Tudo o que a esteira mede fica gravado

Pedido do dono: "aproveite o máximo de dados que a esteira tem, inclusive o
batimento". Na série que fecha (pelo "Anotar", pelo ✓ ou pelo fim do ▶),
entra o que a máquina mediu **desde a série anterior** (`extrasEsteira`,
`moverRegua`):

| Campo da série | De onde vem |
|---|---|
| `km` | os metros do painel — a distância exata, que vence a conta tempo × velocidade |
| `kcal` | as calorias que o painel marcou (o app continua mostrando a sua conta pelo ACSM, com o peso da pessoa; as duas aparecem) |
| `subida` | o ganho de elevação do painel, em metros |
| `bpm`, `bpmMax` | média e pico do batimento naquela série |

- **O batimento vem de dois lugares da esteira**: o campo de FC do FTMS
  (pegador com sensor) e o **serviço padrão de batimento** que muita esteira
  expõe ao lado (`sensorFc`, o mesmo 0x2A37 da cinta). **Zero é "sem as mãos
  no pegador"**, não um número: é descartado.
- **O batimento da esteira vale como o da cinta** (`onBpmEsteira` →
  `aoBpmEsteira` no raiz): aparece no treino e a média e o máximo vão para
  `historico[].bpm`. Com a cinta do app ligada, ela manda — duas fontes
  somadas dariam uma média de ninguém.
- **O que foi medido não se copia** (`moldeCardio`, coberto em
  `teste-cardio.js`): a sugestão da próxima vez e o "+ série" levam
  velocidade e inclinação, nunca km, kcal, bpm e subida. O km copiado venceria
  a conta da série nova, que nasceria com os quilômetros da antiga. Na rua o km
  é o que a pessoa digita, e fica.
- Onde aparece: o cartão da conexão (bpm, kcal, subida ao vivo), o
  `PainelCardio` ("❤ 153 bpm médio · máx 170", "90 kcal no painel da
  esteira"), o texto da série (`textoCardio`) e o cartão do histórico, que
  num treino de esteira mostrava "0 reps" e agora mostra distância, kcal,
  batimento e subida.

### Parar a esteira não pode apagar o treino (`criarOdometroEsteira`)

Achado no treino real do dono: 40 min programados no ▶, 42 caminhados, e ele
parou a esteira sem mexer no app. O fim do cronômetro já tinha marcado a série
com os 40 **planejados**, e o painel, ao parar, voltou a zero: tempo,
distância e batimento reais sumiram. Daí:

- **O odômetro** soma o painel por cima de cada reinício: quando tempo,
  metros, kcal ou subida *caem* (mais que uma folga pequena, para pacote
  atrasado não parecer reinício), o que havia vira saldo. Esteira que não
  manda distância tem os metros somados pela velocidade, com lacuna de no
  máximo 5 s (conexão que some não vira quilômetros), e o cartão diz
  "somada pela velocidade".
- **Um treino só, não dois** (`esteiraConduz`, `serieConduzida`). O dono
  desconfiou, com razão: o cartão contava o tempo do painel e, embaixo, o ▶
  da série contava os 40 minutos por conta própria — dois relógios para a
  mesma caminhada, e o de baixo era o gravado. Hoje, com a esteira confirmada
  e ligada, **a série é a da esteira**: no lugar dos minutos aparece o tempo
  dela desde a última anotação ("0:48 / 40 min"), os minutos da ficha viram
  meta, **o ▶ some** das séries de esteira, e um ▶ que já estava rodando é
  cancelado na confirmação. O cartão mostra "tempo da série" e "distância da
  série" — os mesmos números de baixo —, não o total do painel. A voz que o ▶
  dava (cada km, a metade, a meta) passou a seguir a esteira. Sem esteira
  conectada, o ▶ continua sendo o relógio.
- **Passar da meta não fecha a série**: a voz diz "Meta cumprida. Pode
  continuar". Quem decide quando acabou é a esteira parando.
  (`seguirEsteiraRef` ainda cobre o fim de um ▶, por segurança.)
- **Parar a esteira anota a série sozinha**, com o tempo real: o painel
  zerado, a conexão caindo (com a tela à vista), 15 s parado (0 km/h; nos
  outros aparelhos, pedal, passada e watts em zero), 15 s sem pacote nenhum
  com a tela à vista há mais de 5 s (a máquina parou de falar sem derrubar a
  conexão — `em`, a hora de cada pacote) ou o Desconectar. Sempre com pelo
  menos 1 minuto desde a anotação anterior.
- **Esteira desligada no botão** derruba o Bluetooth (`gattserverdisconnected`
  → `ligada: false`): conta como parada, e a série é anotada com o último
  pacote. Conferido no navegador.
- **Tela apagada não é esteira desligada** (`quedaBloqueio`, `telaApagou`).
  O Chrome do Android corta o Bluetooth da página que some da vista, e isso
  era lido como parada: a série fechava ("série anotada") com o dono ainda
  caminhando, e o resto virava outra série. Hoje a queda com a página
  escondida, ou nos 5 s depois de ela voltar, deixa a série **aberta e
  pausada**: o tempo fica congelado na linha da série, o ▶ não volta, a voz e
  o cartão dizem "nada se perdeu, reconecte" (o botão vira "Reconectar a
  esteira"), e há "Já terminei: anotar a série até aqui". Reconectada e
  confirmada (a confirmação continua obrigatória), a mesma série segue de
  onde estava, com o tempo de tela apagada junto — o painel não parou.
  `confirmouEst` lembra que a série é da esteira entre a queda e a nova
  confirmação (o `confirmada` da conexão nova começa falso). Conferido no
  navegador: 1:47, tela apagada, 2 min depois reconecta → 3:47, e uma série
  só de 247 s ao parar; e finalizar sem reconectar grava os 107 s.
- **"Finalizar treino" com a esteira andando** (`finalizar`, `finalizarPend`):
  anota a série aberta primeiro e só fecha o treino quando ela aparece feita
  na sessão — o `onFinalizar` do raiz lê a sessão dele, e chamar no mesmo
  instante gravaria sem a série.
- **O app fechado no meio da caminhada** (memória, bateria, recarga, sair da
  tela do treino — a conexão vive na `TelaSessao`): a cada 10 s vai um
  rascunho para `sessao.esteiraParcial` (tempo, km, kcal, subida, batimento e
  onde o painel estava). Ao reabrir o treino, ele vira a série, com um aviso
  verde "Recuperei a série". A régua recomeça **de onde o painel estava**
  (`painel`), senão a esteira, que continuou contando, levaria o tempo já
  recuperado de novo para a série seguinte; painel zerado nesse meio tempo
  (`reguaVelha`) volta a régua para zero. Anotar limpa o rascunho
  (`moverRegua`).
- Se a série já tinha sido marcada pelo ▶, o efeito das séries feitas troca o
  tempo planejado pelo medido (acima de 1 min) e recalcula a velocidade média.
- **Sair da tela do treino não quebra a caminhada** (2026-12-10c, relato do
  dono com o painel da esteira: 22 min numa caminhada só, e o app com cinco
  séries de 13, 3, 2, 2 e 2 min). Sair do treino para o Início ou para o
  Balance **desmontava a TelaSessao**: a conexão caía junto e, na volta, o
  rascunho (`esteiraParcial`) virava série feita — uma série nova a cada
  ida e volta. Hoje, com a esteira conduzindo, a tela **fica montada e
  escondida** (`onVivo`, `vivos.sessao`, o mesmo arranjo do Desafio e do
  Monster Run), e o Início mostra "🏃 Treino com a esteira em andamento ·
  voltar para ela". Duas travas a mais: o rascunho **só é recuperado quando a
  página é carregada de novo** (`ESTEIRA_RECUPEROU`, uma marca de módulo —
  é esse o caso que ele cobre, o app fechar no meio), e a queda do Bluetooth
  até **45 s** depois de a tela voltar (`VOLTA_BT_MS`) nunca fecha a série:
  o Chrome do Android corta o Bluetooth da aba que sai da vista e demora a
  devolver. No navegador, com `testes/esteira-falsa.js` e `testes/roteiro-esteira.js`:
  sair e voltar duas vezes no meio de uma caminhada deixou **uma** série
  aberta. **Não validado num celular.**
- **Sair do app nunca quebra a caminhada** (`offEst`, `retomar` na esteira,
  2026-12-11a, relato do dono com prints: conectado na esteira, a caminhada
  continuava saindo em 6 + 2 min a cada saída do app). Duas causas: a queda do
  Bluetooth com a tela à vista por mais de 45 s, ou a página recarregada pelo
  Android, **fechava a série**. Hoje:
  - **Toda queda com a série aberta e confirmada vira pausa** (`quedaBloqueio`),
    com a tela à vista ou não. A série só fecha pela esteira parando (15 s
    parada ou painel zerado, com a conexão viva), pelo Finalizar, pelo "Já
    terminei" ou pelo Desconectar. Sem pacote (`mudo`) também não fecha mais.
  - **O rascunho não vira série fechada**: na montagem da tela (página
    recarregada, aba descartada, saiu e voltou), a série volta **aberta** com o
    que já tinha medido (`offEst`: seg, m, kcal, subida, bpm), e o que a
    esteira contar soma por cima a partir de onde o painel estava (`baseEst` =
    `painel` do rascunho). `ESTEIRA_RECUPEROU` saiu. O Finalizar anota a série
    aberta mesmo sem reconectar.
  - **A volta sozinha da MESMA máquina** (exceção ao "não existe reconectar",
    decidida aqui pelo pedido do dono "não pode quebrar de forma alguma"): com a
    série pausada e a tela à vista, a cada 5 s, `btSessao.retomar(id, pedido)`
    tenta o mesmo objeto (`dispositivoAtual`) ou, depois de recarregar, o mesmo
    id pelo `navigator.bluetooth.getDevices()` (o rascunho guarda `dev`). Nunca
    outra máquina. **A confirmação é automática só se o painel continuou**
    (`painelQueda`: o tempo ou a distância do painel não voltaram para trás);
    painel zerado, a pessoa confirma como sempre. Só leitura, nunca comando.
    Ao desmontar com a série aberta, a permissão não é esquecida
    (`btSessao.manter`, `desconectar(false)`); o Desconectar continua esquecendo.
  - No navegador, com `testes/esteira-falsa.js` (agora com id): a queda com
    20 s de espera não fechou nada e a esteira voltou sozinha; e um rascunho de 6
    min recarregado virou 10 min na mesma série depois de a esteira contar mais
    4 min. **Não validado num celular** (o `getDevices` do Chrome do Android).
- **O perfil da caminhada** (`criarPerfilEsteira`, `lerPerfilEsteira`,
  `compactarPerfil`, `mediasDoPerfil`, campo `pf` da série, 2026-12-23a, relato
  do dono: saiu do app com a esteira conectada, a página reiniciou, e a série
  voltou sem a velocidade e a inclinação que ele variou). Cada trecho é
  `seg:vel:incl` em texto (até 60 trechos; vizinhos iguais juntam, e passando
  de 60 juntam os mais parecidos). O tempo de cada trecho sai do relógio do
  painel (`segundos`), não do redesenho da tela. Vai no rascunho
  (`esteiraParcial.pf`, com a `incl` média) e volta no reinício; a série grava
  a inclinação média do perfil (antes, a do último instante) e o `pf`.
  `medirCardio` soma o gasto trecho a trecho (escalado ao tempo da série),
  `textoCardio` mostra "variou 5–6 km/h, 0–8%", `juntarSeriesCardio` emenda
  os perfis e o `moldeCardio` não copia (é medido). No navegador:
  `testes/roteiro-esteira-perfil.js` (a esteira falsa manda inclinação com
  `incl`). **Não validado num celular.**
- **Juntar a caminhada partida** (`juntarSeriesCardio`, `itemComCardioJunto`,
  2026-12-10d, pedido do dono no meio do treino: "meu tempo total tem de bater
  e ficar só um tempo na esteira"). Botão "🔗 Juntar as N séries numa só" no
  painel do aeróbico (com 2 ou mais séries feitas de cardio). Tempo, distância,
  kcal, subida e passos **somam**; velocidade, inclinação, watts, nível e
  cadência são a **média pesada pelo tempo** (a média simples faria 2 min a 10
  km/h pesar igual a 20 min a 5); o batimento pesa pelo tempo medido
  (`bpmCob`) e o pico é o maior de todos. **Nada é inventado**: campo que
  nenhuma série tinha continua sem valor. Coberto em `teste-cardio.js`.
  **E no "Corrigir treino" também** (2026-12-10e, relato do dono depois da
  caminhada: "fui lá no histórico corrigir e não encontrei um lugar de juntar
  N séries em uma série só"). As séries gravadas no histórico **não têm o
  campo `feito`** (lá toda série já aconteceu), então as duas funções ganharam
  o segundo parâmetro `todas`; sem ele nada muda no treino, e a série juntada
  só recebe `feito` quando alguma das originais tinha. O botão fica no cartão
  do exercício aeróbico da `TelaEditarHistorico`, logo abaixo do total de
  minutos e km, e vale a partir de 2 séries de cardio.
- **Atualizar no meio do treino de ficha** (`soNoTreino`, 2026-12-10d,
  pedido do dono): a faixa de versão nova mostra o botão Atualizar durante um
  treino de sessão, com o aviso de que o treino continua salvo (a sessão é
  persistida e o rascunho da esteira guarda o que ainda não virou série; o que
  se perde é a conexão Bluetooth). **Percurso, prova, aula e intervalado
  continuam travando**: ali o que corre no relógio não volta. A atualização
  **automática** continua esperando o treino acabar.
- **O cartão mostra tudo o que a esteira manda**: ritmo, velocidade média,
  batimento (fresco, ou "— segure o pegador"), kcal, subida, MET, potência, e a
  linha "Nesta série" com tempo, km e ❤ média/pico/quanto foi medido. O
  quadro do batimento exige `d.bpm > 0`: o zero do pegador apaga o número mas
  deixa `bpmEm`, e o quadro mostrava vazio.

Coberto em `teste-fc.js` (reinício, distância pela velocidade, lacuna, pacote
relido) e conferido no navegador com a esteira falsa: 1 min programado, 85 s
andados, esteira parada → série com 85 s, km e batimento.

### O batimento em pedaços (`criarLeituraFc`, coberto por `teste-fc.js`)

Pedido do dono: "nem sempre estarei com as mãos onde capta o batimento".
Ninguém corre segurando o pegador, então o que chega são trechos. As regras:

- **Só leitura nova conta** (`bpmEm`, a hora em que o batimento chegou).
  Juntar os pacotes deixa o último número parado no objeto; somado a cada
  pacote, com as mãos fora do pegador, a média congelaria nele.
- **Cada leitura vale até a seguinte, no máximo 3 s.** A média é pelo tempo
  medido: quatro minutos sem as mãos não puxam a média nem a inventam.
- **Salto de mais de 20 bpm por segundo é ruído** do pegador mal tocado.
- **O pico é a maior mediana de três leituras seguidas**: um número solto não
  vira o recorde do treino.
- **A série guarda `bpmCob`**, a parte do tempo que foi medida, e a tela diz
  "medido em 40% do tempo" abaixo de 90%. No resumo de várias séries, cada
  média pesa pelo tempo medido nela.

### Sem esteira conectada (a maioria das academias)

Nem toda esteira tem FTMS, e o dono lembrou disso. Dois caminhos, nenhum
depende da máquina:

- **Passos e cadência pelo celular** enquanto o ▶ de uma série de esteira roda
  (`passosEst`, o mesmo `criarContadorPassos` do percurso). O toque no ▶ é o
  gesto que o iPhone exige para liberar o acelerômetro. **Celular parado no
  suporte não balança**: abaixo de 40 passos/min, ou com menos de 30 passos, ou
  em menos de meio minuto, nada é gravado — melhor do que um zero. Ficam
  `passos` e `cad` na série; o painel mostra "👣 2.410 passos · 159 por minuto".
- **"📟 Confira no painel da esteira"**: depois de marcar uma série sem
  conexão, uma linha opcional pede a distância e as kcal do painel. Quem muda a
  velocidade no meio da série erra a conta tempo × velocidade; a distância do
  painel corrige, porque o `km` digitado vence a conta (`medirCardio`).
- `cad` de esteira também é medida: o `moldeCardio` não a copia para a
  série seguinte (na escada, onde a cadência é o número do painel, copia).
- **Achado no teste**: o painel dividia os passos pelo minuto planejado da
  série, e não pelo tempo em que foram contados (91/min em vez de 159). Mostra
  a cadência gravada.

### Bicicleta, elíptico, escada e remo (o mesmo controle da esteira)

Pedido do dono: "replique esse controle da esteira para todos os outros
equipamentos". O FTMS é um serviço só (`0x1826`) com uma característica de
dados por aparelho, e cada uma tem o seu pacote — escrito byte a byte pela
especificação, como o da esteira:

| Aparelho | Característica | Leitor | O que vem |
|---|---|---|---|
| esteira | `0x2ACD` | `lerDadosEsteira` | velocidade, inclinação, distância, tempo, kcal, bpm |
| bicicleta | `0x2AD2` | `lerDadosBike` | velocidade, rpm (meias rotações), carga, watts, distância |
| elíptico | `0x2ACE` (flags de **3** bytes) | `lerDadosEliptico` | passos/min, nível, watts, inclinação, distância |
| escada (stepmill) | `0x2AD0` | `lerDadosEscada` | degraus/min, andares, subida |
| escada (degrau) | `0x2ACF` | `lerDadosDegrau` | andares, degraus, degraus/min |
| remo (e SkiErg) | `0x2AD1` | `lerDadosRemo` | remadas/min (meias), watts, distância, ritmo por 500 m |

- **Todos saem com os mesmos nomes** (`watts`, `cad`, `nivel`, `metros`,
  `segundos`...): o resto do app não sabe de que aparelho veio o número.
- **O perfil do exercício diz o aparelho** (`FTMS_DO_PERFIL`,
  `aparelhoDoEx`), e a conexão (`procurar(pedido)`) só aceita a
  característica dele: tocar numa bicicleta quando se pediu o elíptico é
  recusado com "este aparelho não é um elíptico", e a permissão é devolvida.
  Sem pedido (intervalado, Monster Run), continua sendo a esteira.
  **Comando, só na esteira**: nos outros o ponto de controle nem é aberto.
- **A escadaria de prédio** usa a conta da escada mas não tem Bluetooth
  (`semBluetooth: true` no exercício): nada de "Conectar a escada" ali.
- **Nível sem unidade**: cada fabricante escolhe a escala (8 ou 80 para o
  mesmo nível 8 do painel); acima de 40 é décimo (`nivelFtms`).
- **"Não disponível" não é número**: a especificação marca com 0xFFFF/0xFF, e
  lido como número uma esteira sem contador gravava **65.535 kcal** na série
  (e o odômetro somava isso como reinício). `energiaFtms` descarta. Esse
  defeito valia para a esteira desde o começo.
- Na série, **o que segue o painel ao vivo** é velocidade e inclinação na
  esteira e o nível nos outros; **watts e cadência entram no fim como média**
  (`criarMediaAparelho`): pelo tempo, só do tempo em movimento (zero é parado,
  não esforço), e menos de 10 s medidos não vira número. No ✓ o medido vence a
  sugestão da ficha.
- **O odômetro conta o tempo de quem se mexe** quando o painel não manda
  relógio (muita bicicleta não manda): velocidade, rpm ou watts acima de zero.
- Tudo o resto é o da esteira, sem código novo: um relógio só, a série fecha
  ao parar, a tela apagada não fecha nada, o rascunho de 10 s, finalizar
  anotando, o batimento em pedaços. O cartão (`ConexaoEsteiraSessao`, com
  `CARTAO_APARELHO`) diz o nome certo, o jeito de confirmar de cada um
  ("pedale ou mude a carga: se os números mudarem junto, é a sua") e mostra
  os números daquele painel. **Uma conexão por vez**: com a bicicleta
  conectada, o cartão da esteira diz isso em vez de mostrar números que não
  são dela (`outro`).
- **Entrada**: o azulejo da tela inicial virou **"Esteira e aparelhos"**, com
  as opções da esteira e, abaixo, bicicleta, spinning, elíptico, escada, remo
  e SkiErg (`iniciarEsteira` serve a todos). O guia do primeiro treino cita o
  aparelho certo.

Coberto por `teste-aparelhos.js` (26 checagens: os cinco pacotes, o 0xFFFF, a
escolha na conexão, a recusa do aparelho errado, pacote torto) e pelo
`teste-fc.js` (a média e o tempo de quem pedala). Conferido no navegador com
uma bicicleta falsa: 40 s a 200 W/90 rpm, 40 s a 120 W/70 rpm, parou de
pedalar → série de 83 s com 160 W, 80 rpm, nível 8.

### A varredura de erros (revisão independente + simulação)

Pedido do dono: "faça uma varredura de possíveis erros, simule e corrija".
Um revisor leu o fluxo inteiro só procurando defeito, e cada achado foi
simulado no navegador antes e depois do conserto:

1. **A esteira de um estranho entrava na série.** Conectada por engano e
   desconectada, ela anotava os 30 min dele como seus; e a conexão seguinte
   começava com esse tempo no odômetro. Hoje o odômetro só lê máquina
   **confirmada**, desconectar só anota máquina confirmada, e `confirmouEst`
   só sobrevive à queda da tela apagada.
2. **Desconectar contava a série duas vezes**: a régua não andava (o efeito
   das séries feitas saía cedo sem o `dado`), e o rascunho velho virava um
   falso "Recuperei a série" na volta. `anotarDaEsteira` move a régua na hora.
3. **Remover um exercício deslocava as séries**: a medição caía no exercício
   de baixo, até num de força. As chaves agora são o `uid` do item, no efeito
   e no rascunho.
4. **Um ✓ numa série que a máquina não conduzia** (remarcar uma feita,
   marcar uma digitada) levava o tempo em curso. Só a série conduzida no
   render anterior (`conduzidaAntes`) recebe o que a máquina mediu.
5. **Depois da última série planejada**, quem continuava andando ficava sem
   rascunho e sem voz. Hoje a máquina conduz uma série "a criar" (`serieAlem`),
   que o rascunho guarda e a recuperação cria.
6. **Os números da conexão anterior** apareciam na nova (batimento velho,
   distância congelada): `conectar` começa com `dado: null`.
7. **A máquina que para de mandar** sem derrubar a conexão nunca fechava a
   série: ver a regra dos 15 s sem pacote, acima.
8. **Uma gravação apagava a outra** quando chegavam juntas (o efeito que
   segue o painel escrevia a sessão inteira de uma cópia velha): é funcional
   agora, e não mexe em série já feita.

### O que pode dar errado, e o que o app faz

- **A esteira manda os números em pacotes alternados.** O padrão divide o que
  não cabe num pacote ("more data"), e muita esteira alterna dois: um com
  velocidade e tempo, outro só com distância. O gancho (`usarEsteira`)
  **junta** cada pacote no anterior. Substituindo, metade dos números sumia a
  cada meio segundo, o cartão mudava de altura e **a tela inteira tremia** —
  achado no celular do dono, no primeiro treino real. Medido no navegador: a
  altura do cartão alternava 782/770 px a cada pacote, e fica fixa juntando.
- **A esteira só conta e não aceita comando.** É comum, e continua valendo: a
  velocidade e a distância entram sozinhas, sem digitar. A tela diz isso.
- **A esteira recusa** (`Control Not Permitted` etc.): vira frase em português
  (`MOTIVO_FTMS`), não código de erro.
- **A esteira ignora o comando**: toda ordem tem prazo de 4 s. Sem isso a tela
  ficaria presa em "mandando…" para sempre.
- **A conexão cai**: o estado volta para desconectado e a tela avisa.
- **Recusa no meio do treino não derruba o treino.** Vira aviso; a pessoa ajusta
  no painel como sempre fez.

### O que não funciona, e não é escolha nossa

**No iPhone não funciona.** O Web Bluetooth existe no Chrome do Android e do
computador; a Apple não o oferece a nenhum site e disse que não pretende. É a
mesma limitação da cinta cardíaca. **A tela diz isso em vez de mostrar um botão
que não vai funcionar.**

**Nem toda esteira expõe FTMS.** Muita máquina de academia grande usa protocolo
próprio e só conversa com o app da marca. O jeito de descobrir é a esteira
anunciar o `0x1826` — e o filtro da busca já faz essa prova: se ela não aparece
na lista, não é compatível.

### Como isso foi testado sem uma esteira

`teste-esteira.js` (88 checagens) tem três partes. A primeira monta pacotes
**byte a byte a partir da especificação** e confere a leitura: é código de bits,
em que ler um campo na ordem errada não dá erro — dá número errado, que é pior,
porque aparece na tela com cara de verdade.

A segunda é uma **esteira de mentira** (`esteiraFalsa`), o mesmo molde que o
projeto usa para falar com o Jarvis sem microfone. Ela prova a coreografia que
é o risco real: pedir controle antes de comandar, casar cada resposta com a
ordem certa, e os três casos ruins — a que recusa, a que não responde e a que
só conta.

A terceira cobre os métodos de velocidade: que a rampa **só sobe**, que a onda
alterna sempre, que a escada é simétrica, que a surpresa com a mesma semente dá
o mesmo treino, e que a frase do aviso diz o sentido certo nos quatro casos
(acelera, reduz, vai para, segue em).

No navegador, a mesma esteira falsa foi injetada no lugar do `requestDevice` e o
treino rodou inteiro: conectar, pedir controle, `[0x02, 0x66, 0x03]` = 8,70 km/h
no primeiro bloco, `[0x02, 0x4C, 0x04]` = 11,00 no seguinte, e `[0x08, 0x01]` no
botão de parar. **O que só aparece assim**: a voz mandava "ajuste a esteira para
8,7" logo depois de o app ter ajustado. `textoAlvoFala` agora sabe se o app
comandou — e a diferença entre as duas frases é a diferença entre uma ferramenta
que cuida e uma que dá ordem.

## O espelho da academia (`guiaNoEspelho`, botão 🪞 no scanner)

Em academia cheia quase nunca há onde apoiar o celular de frente para quem
treina — **mas sempre há um espelho**. Apoiar o celular apontado para ele
resolve: a câmera vê o corpo inteiro, de longe, de qualquer canto da sala.

**Duas coisas mudam, e as duas vêm da mesma geometria.** No uso normal a
pessoa está de FRENTE para a câmera; no espelho ela está de COSTAS (ela olha
o espelho, e a câmera olha o reflexo dela).

1. **O lado dela passa a coincidir com o lado da imagem.** De frente, a mão
   esquerda aparece à direita do quadro, e por isso "o corpo tem de ir para a
   direita da imagem" vira *"ande para a sua esquerda"*. De costas é o
   contrário — e inverter errado manda a pessoa para fora do quadro, que é
   justamente o que o enquadramento existe para evitar.
2. **Os nomes de esquerda e direita saem trocados.** O reflexo é um corpo de
   verdade para o modelo de pose, e ele nomeia os lados pelo que vê: o que ele
   chama de ombro esquerdo é o ombro **direito** de quem está ali. Isso não
   muda a contagem (no alternado os dois lados são somados), mas muda o que a
   tela diz — e dizer "braço esquerdo" apontando para o direito é pior que
   não dizer nada.

**O que NÃO muda: a posição do corpo no quadro.** O espelho reflete a
profundidade, não a largura — quem anda para a direita da sala aparece andando
para a direita do quadro, com ou sem espelho. Por isso a **seta continua
saindo do mesmo cálculo**, e `guiaNoEspelho` devolve `seta` intacta. Inverter
a seta junto com o texto seria o erro fácil aqui.

- A escolha fica em `voz.espelho`: quem treina no espelho treina sempre no
  espelho, e reativar a cada série cansa.
- A dica ("sem espaço para apoiar o celular? aponte para o espelho") aparece
  só enquanto a pessoa se posiciona, e só com o modo desligado. Sem ela
  ninguém descobre o botão — e o modo serve justamente a quem não conseguiu
  apoiar o celular de frente.
- **Limite conhecido:** com outras pessoas no reflexo, o modelo segue um
  corpo só. A tela diz para preferir um pedaço do espelho sem gente atrás.

Coberto por `teste-espelho.js` (26 checagens), que cobra o sentido antes de
qualquer outra coisa.

## O que este aparelho suporta (`recursosDoAparelho`, Ajustes › Este app)

"O Jarvis não funciona no meu celular" é um sintoma com seis causas, e nenhuma
aparecia em lugar nenhum. As bandeiras já existiam espalhadas pelo arquivo
(`VOZ_OUVE`, `CARDIO_DISPONIVEL`, `ESTEIRA_DISPONIVEL`, `AVISO_DISPONIVEL`…),
cada uma escondendo um botão em silêncio — e quem ficava sem o recurso
concluía que o app estava quebrado.

- **A coluna que importa não é o nome da API: é o que se perde sem ela.** Uma
  lista de "Web Bluetooth: não" não ajuda ninguém; "a cinta e a esteira não
  vão conectar" ajuda. E a explicação só aparece no que **falta**: repetir o
  que funciona é encher a tela de texto que ninguém lê.
- **Gravar é o único que não dá para saber olhando: tem de tentar escrever.**
  Em janela anônima e em navegador embutido o `localStorage` existe e a
  escrita é recusada — que é exatamente o caso que derruba o app. Por isso é
  o único marcado como `grave`, e a leitura dele vence a de todos os outros.
- Recebe o ambiente por parâmetro em vez de ler o `window` direto. É o que
  permite ao teste simular um WebView, um iPhone e o navegador do Instagram
  sem ter os três na mão — e foi assim que a decisão sobre o app nativo
  (abaixo) deixou de ser palpite.
- Só mede quando a pessoa abre o cartão: a checagem de gravação escreve de
  verdade no armazenamento.

Coberto por `teste-recursos.js` (31 checagens).

## Óculos inteligentes e app nativo: o que foi apurado e decidido

Pedido do dono: usar os Ray-Ban Meta olhando para um espelho, com a câmera
dos óculos contando as repetições. **Não dá, e o motivo não é preguiça de
implementar.** Fica registrado aqui para não se refazer a pesquisa:

1. **A câmera dos óculos é exclusiva do SDK nativo.** O *Meta Wearables Device
   Access Toolkit* dá vídeo ao vivo — para app **iOS/Android** em Swift ou
   Kotlin. A plataforma de *Web Apps* da Meta recebe posição do aparelho,
   localização, movimento do Neural Band e entrada de texto. **Câmera e
   microfone não.**
2. **E os Web Apps nem rodam no Ray-Ban Meta comum**: são do Ray-Ban
   **Display**, o modelo com tela.
3. **A Meta ainda não abriu a publicação** de apps que usam o toolkit. Mesmo
   construindo, não haveria como distribuir.

**E transformar o Treino Livre num app nativo não resolveria.** A escolha da
embalagem decide tudo:

| | TWA | WebView |
|---|---|---|
| Histórico de quem já usa | preservado (compartilha o armazenamento do Chrome) | **perdido** (armazenamento separado) |
| Ponte para código nativo | não tem | tem — é o que os óculos exigiriam |

Ou seja: **a única embalagem que alcança os óculos é a que apaga o histórico
de todo mundo** — e num app em que os dados vivem só no aparelho, esse é o
pior risco que existe. Pior ainda: o WebView não é o Chrome, e justamente os
recursos centrais deste app são os que ele não garante (reconhecimento de
fala, que é serviço do navegador e não do Chromium; e Web Bluetooth, de que
dependem a cinta e a esteira).

**O que os óculos JÁ fazem hoje, de graça:** eles pareiam como fone Bluetooth
comum. O Jarvis fala no ouvido e o microfone deles ouve os comandos. Os óculos
podem ser a boca e os ouvidos; não podem ser os olhos.

**Se um dia a Meta abrir a publicação**, o formato certo não é transformar
este app: é um app nativo **separado** que só pega o vídeo dos óculos, roda o
MediaPipe ali e entrega os pontos do corpo — como a cinta cardíaca faz hoje.
O app web continua sendo o app; o nativo vira um sensor.

## Monitor cardíaco, e o que a web não alcança

**Funciona:** qualquer monitor que exponha o serviço padrão de frequência
cardíaca do Bluetooth (0x180D) — cintas peitorais Polar, Garmin, Wahoo e
sensores de braço. E, pelo mesmo caminho, a esteira que expõe o `0x1826`
(ver *A esteira por Bluetooth*). O navegador fala direto com o aparelho, sem app no meio e
sem servidor. A pessoa escolhe o dispositivo na janela do próprio navegador.
O batimento aparece no treino e a média e o máximo entram no registro (`bpm`).

**Pelo site, não funciona:** ler o Google Fit, o Health Connect ou o Apple
Health. São APIs de sistema operacional. **No Android, o app Android faz isso**
(ver *O app Android e o Health Connect*). No iPhone continua impossível: a
Apple não abre o Apple Saúde para site nenhum, e não há app nativo para iOS.

Os relógios que **transmitem** o batimento (Garmin, Polar, Coros, Amazfit,
Xiaomi, Huawei, cada um com o seu "transmitir FC" nos ajustes) conectam pelo
mesmo 0x180D da cinta e dão o número ao vivo. O Galaxy Watch e os anéis
(Galaxy Ring, Oura) não transmitem: os números deles chegam pelo Health
Connect, depois que o app da marca sincroniza.

## O app Android e o Health Connect (pasta `android/`, aba ❤ Saúde)

Pedido do dono: usar os dados do Samsung Health, do Google Fit, do relógio e
do anel. **Em português o Health Connect se chama "Conexão Saúde"** nas
Configurações do celular — buscar "Health Connect" não acha nada, e foi onde o
dono travou. Todo texto da tela que manda a pessoa até lá diz os dois nomes. Todos depositam no **Health Connect**, a central de saúde do Android,
e só um app instalado lê de lá. Então existe um APK — e ele **é o próprio
site**, aberto no Chrome em tela cheia (Trusted Web Activity), com uma parte
nativa pequena que só fala com o Health Connect.

**Por que TWA e não WebView**, e não mude isso sem pesar os três:
1. **Os dados de quem já usa estão no Chrome.** O TWA abre no Chrome (forçado
   em `Site.kt`, mesmo com outro navegador padrão) e enxerga o mesmo
   `localStorage`. Uma WebView começaria vazia: todo mundo perderia o histórico.
2. **Bluetooth da esteira e da cinta e o reconhecimento de voz** só existem no
   Chrome. A WebView não tem Web Bluetooth.
3. **O site continua sendo o app.** Publicar o `index.html` atualiza o app
   instalado; o APK só muda quando a parte nativa muda.

**O caminho dos dados** (sem servidor nenhum, como o resto):
- **Ida**: o botão 🔄 Sincronizar chama `intent://saude?d=…#Intent;scheme=treinolivre;package=br.com.treinolivre.app`.
  O `d` leva os treinos dos últimos 30 dias que ainda têm o que fazer lá
  (`treinosParaSaude`): ser gravados (`g`) ou buscar o batimento do relógio.
  **Tem de ser um toque**: o Chrome não abre outro app sem gesto.
- **Lá**: `SaudeActivity` pede a permissão (só na primeira vez), grava os
  treinos como `ExerciseSessionRecord` (`clientRecordId` = "treinolivre-" + id:
  mandar de novo substitui, não duplica) e `LeitorSaude.ler` junta 30 dias
  por dia (passos, distância, kcal ativas, batimento), sono, peso (120 dias),
  repouso, oxigenação (SpO2), VFC, atividades dos outros apps e o batimento **dentro da janela de cada
  treino** (`fcTreinos`). Cada parte só roda com a sua permissão.
- **Volta**: abre o site com `?app=android#saude=<base64url>`, numa tarefa
  nova (`CLEAR_TASK`): a página recarrega e lê o hash, como `#ficha=`.
  `lerPacoteSaude` confere campo a campo (é dado vindo de link);
  `juntarSaude` guarda em `saude` (persistido, **fora do backup**: é cópia);
  `batimentoNosTreinos` põe o batimento do relógio nos treinos **sem** `bpm`
  — o medido ao vivo (cinta, esteira) vale mais.
- **Ao abrir pelo ícone** (`AberturaActivity`): com a leitura já permitida,
  passa no Health Connect antes de abrir o site (no máximo 4 s, e no máximo uma
  vez a cada 10 min) e manda o pacote com `s: 1` (`silencioso`): sem aviso e
  sem trocar de aba. Só roda com o app fechado: aberto, o ícone traz a tarefa
  de volta e o treino em andamento não recarrega.
- **Erros voltam pelo mesmo link** (`erro`: `indisponivel`, `atualizar`,
  `sem-permissao`, `falhou`), e o site diz o que fazer (`ERROS_SAUDE`). Um
  erro não apaga o que já estava na tela.

**O convite para o app** (`CartaoAppAndroid`, pedido do dono): quem usa o
Treino Livre pelo navegador no Android não sabe que o app existe, e sem ele
não chegam relógio, Samsung Health nem óculos. Então, no Android fora do app
(`EH_ANDROID && !NO_APP_ANDROID`), o cartão aparece **logo abaixo do treino
de hoje** (é a exceção à regra da tela inicial, decidida pelo dono) e nos
Ajustes, no lugar do "Instalar na tela inicial" — que no Android daria um
segundo ícone igual sem o que importa. "Agora não" esconde por 7 dias
(`treinolivre:apkDepois`). Quem **já tem o app** (`temAppInstalado`) e abriu
o atalho antigo vê outra coisa: qual ícone usar e como apagar o atalho. O
botão é contornado, não de degradê: a ação principal da tela continua sendo
o treino.

**A tela** (`TelaSaude`, Histórico › ❤ Saúde): **em todo Android**, Sincronizar
e a hora da última leitura. Achado no celular do dono: o ícone que o Chrome
criou (o PWA) e o do APK são iguais, e ele abria o antigo, onde só havia o link
do APK. O botão chama `treinolivre://saude` de qualquer lugar; sem o app, o
Chrome cai no APK. Fora do app e sem dados ainda, o link do APK fica embaixo;
iPhone e computador, a explicação. Depois o batimento ao vivo (a cinta ou o
relógio que transmite), passos com anel e barras da semana (meta 8.000,
`META_PASSOS`), frequência cardíaca, sono (barras com a linha de 7 h), peso,
as atividades dos outros apps (`nomeAppSaude`; `semRepetir` junta a mesma caminhada gravada pelo Samsung Health e pelo Google Fit) e os números do próprio Treino
Livre, que valem em qualquer aparelho. **O peso do Health Connect entra no
`pesoCorporal`** quando é mais novo que a última pesagem daqui.

**O APK é montado pelo GitHub Actions** (`.github/workflows/android.yml`) a
cada push que mexe em `android/`, e só o do `main` vira versão (Release)
— é ela que `LINK_APK` baixa (`releases/latest/download/treino-livre.apk`).
**A sessão na nuvem não monta o APK**: `dl.google.com` (onde ficam o Android
SDK e as bibliotecas do Google) está fora da lista de rede dela. Compilar é
pelo Actions, e os erros se leem no log do job.

**A chave do APK.** Sem o segredo `ANDROID_KEYSTORE_B64` (o `.jks` em
base64) e `ANDROID_KEYSTORE_PASS` no repositório, o Actions gera uma chave e
a guarda no cache, que some depois de 7 dias sem uso. Chave nova obriga a
desinstalar o app antes de instalar a versão nova (os treinos ficam no
Chrome e não se perdem; as permissões do Health Connect sim). **Nunca suba o
`.jks`.**

**A chave está nos segredos desde 27/11/2026** (`ANDROID_KEYSTORE_B64` e
`ANDROID_KEYSTORE_PASS`, senha `treinolivre`). Até ali ela vivia só no cache
do Actions (o registro do App Android dizia `TEM_SEGREDO: nao`). Foi
**copiada** do cache por um fluxo de uso único, e não gerada de novo: chave nova
trocaria o app de todo mundo. Antes de gravar, ele conferiu a impressão digital
do cache contra o `assetlinks.json` (`9B:1E:D2:74:…:D4:23`); depois, um job
abriu a chave pelo segredo e conferiu a mesma impressão. **Nunca gere outra com
`keytool -genkeypair`.** Lição do fluxo: o Actions tira a foto dos segredos
quando a execução começa, então segredo gravado no meio de uma execução só
aparece numa execução (ou repetição) seguinte. **Falta:** o primeiro App
Android depois disso tem de dizer `chave: segredo do repositório` com a mesma
impressão; aí o `manter-chave.yml` pode ser apagado. O token temporário
(`TOKEN_SEGREDOS`, que expira em 3/12/2026) é para ser apagado pelo dono.
**Confirmado em 27/11/2026**: o App Android 202 saiu com `TEM_SEGREDO: sim`,
`chave: segredo do repositório` e a impressão `9B:1E:D2:74…D4:23`; o
`manter-chave.yml` foi apagado e o dono apagou o token.

**A barra de endereço.** Sem o `assetlinks.json` na raiz do domínio
(`carlosjr81.github.io/.well-known/`, que é **outro repositório**,
`carlosjr81.github.io`), o Chrome abre o app com uma barra de endereço e um ✕
que fecha tudo. O conteúdo desse repositório está pronto em `dominio/` (com a
impressão digital da chave atual, o `.nojekyll` sem o qual o Pages esconde o
`.well-known`, e um `index.html` que leva ao app). A sessão na nuvem não
consegue **criar** repositório na conta do dono (403): ele cria o
`carlosjr81.github.io`, público, e os arquivos de `dominio/` vão para lá.
**A chave não pode mudar**: desde 27/11/2026 ela está no segredo
`ANDROID_KEYSTORE_B64` (o `manter-chave.yml`, que mantinha o cache vivo, foi
apagado). O `android.yml` ainda cai numa chave de cache se o segredo sumir:
se um dia o registro disser `TEM_SEGREDO: nao`, o segredo foi apagado.

**Validado no celular do dono (Galaxy + Watch8, 21/10/2026)**: permissão,
leitura (passos, distância, kcal, batimento, repouso, SpO2, sono, peso,
atividades), gravação de 6 treinos e batimento do relógio em 4 deles, e a
volta para o site no meio de um treino em andamento (ele continua lá).
**Não validado**: VFC (o relógio dele não mandou nenhuma). Coberto por
`teste-saude.js` só o lado do site (o pacote, o resumo, o batimento nos treinos).

## Os óculos Ray-Ban Meta no Eyes Scan (👓, app Android)

Pedido do dono: usar a câmera dos óculos no Eyes Scan. **A câmera dos óculos
vê o que a pessoa vê, não a pessoa** — sozinha, ela não enxerga joelho,
quadril nem postura de quem os usa. O que faz valer é o **espelho da
academia**: olhando para ele, os óculos veem o corpo inteiro, e o modo 🪞 do
scanner já sabe ler o reflexo. Serve também para o personal ver o aluno.

**O caminho** (nada passa por servidor):
1. O 👓 do scanner (só no Android) sorteia uma chave (`novaChaveOculos`) e
   chama `treinolivre://oculos?k=<chave>` (`linkOculos`). Precisa de toque: o
   Chrome não abre outro app sem gesto. Sem o APK, o Chrome baixa o APK.
2. `OculosActivity` pede o Bluetooth do Android, registra o Treino Livre no
   app **Meta AI** (`Wearables.startRegistration`, uma vez) e a câmera dos
   óculos (`Wearables.RequestPermissionContract`), e passa ao `OculosService`.
   A tela some e o scanner volta para a frente, esperando.
3. `OculosService` (serviço em primeiro plano, `connectedDevice`) abre a
   sessão (`Wearables.createSession(AutoDeviceSelector())`), a câmera
   (`addCamera`, 504×896 a 15 quadros) e serve o quadro mais novo em
   **`http://127.0.0.1:47890/quadro.jpg?k=<chave>`**. Sem a chave, 403; o CORS
   é só do site do Treino Livre. Para sozinho quando ninguém pede quadro por
   20 s (o scanner fechou) ou pelo "Parar" da notificação.
4. A página (`abrirFluxoOculos`) desenha cada quadro num canvas e faz dele um
   vídeo (`captureStream`). **Para o resto do Eyes Scan é uma câmera como
   outra qualquer**: contagem, calibração, postura, espelho e enquadramento não
   sabem de onde a imagem veio. Fechar o scanner manda `/parar`.

**Decisões que parecem estranhas:**
- **A cor** (`CoresYuv`). A Meta não documenta o arranjo YUV do quadro
  decodificado. A primeira versão mandava só o brilho (preto e branco). A
  segunda adivinhava também a ordem (V acima de U em cena com gente) — acertou
  num dia e, no outro, com chão cinza e a tela laranja do celular na imagem,
  deixou a pele azul. Hoje os quadros decidem só a **estrutura** (em planos ou
  intercalado: bytes vizinhos quase iguais ou alternando), que é medida com
  segurança, e a ordem é **U primeiro** (o que os decodificadores do Android
  entregam). O **🎨 cores** da tela dos óculos inverte U e V, e a escolha fica
  guardada no aparelho (`cores_invertidas`).
- **O kit roda em modo de desenvolvedor**: `APPLICATION_ID` e `CLIENT_TOKEN`
  "0" no manifesto, e a pessoa liga o modo de desenvolvedor no app Meta AI.
  Publicar para todo mundo exige registrar o app no Wearables Developer Center,
  e a Meta diz que a câmera ainda não vale para publicação em produção.
- **O Chrome pede a permissão de rede local** ("acessar outros apps e serviços
  deste aparelho") na primeira vez: é o 127.0.0.1. A tela de espera avisa.
- **O app Android passou a exigir Android 10** (`minSdk 29`), o mínimo do kit
  da Meta. Quem tem Android 8 ou 9 continua com tudo pelo navegador.

**Primeiro teste no celular do dono (21/10/2026): parou em "Ligando a
conexão"** — a página nunca recebeu resposta do app. Os suspeitos: a
permissão de rede local do Chrome (no Chromium de teste ela vem negada por
padrão, e com ela negada o `fetch` ao 127.0.0.1 falha com "Failed to
fetch"), ou o serviço caindo ao abrir a porta (ela abria na linha principal
do Android; hoje abre numa linha própria, e uma falha vira aviso). Desde
então a espera mostra um **diagnóstico** (o app respondeu? o último erro, e a
permissão de rede local do Chrome, `permissaoRedeLocal`), tem **🔁 Tentar de
novo**, e o app mostra um aviso (Toast) a cada passo: serviço ligado,
procurando, conectando, imagem chegando, ou o motivo da falha. **Se for a
permissão de rede local e o Chrome não a oferecer dentro do app**, o caminho
seguinte é o canal de mensagens do próprio TWA (postMessage do Custom Tabs),
que não passa pela rede.

**O resultado do diagnóstico, e a troca de caminho.** No celular do dono os
óculos **bipavam** (a parte nativa ligava a câmera) e a página mostrava
"Failed to fetch" com a rede local "ainda não perguntada": dentro do app, o
Chrome barra o 127.0.0.1 **sem perguntar**. Por isso a imagem passou a ir pelo
**canal de mensagens do TWA** (`Canal.kt`, postMessage do Custom Tabs, Chrome
115+), que não é rede:
- O app abre o site com uma sessão sua (`CustomTabsClient` →
  `newSession` → `TrustedWebActivityIntentBuilder(...).build(sessao)`), e não
  mais pelo `TwaLauncher`. A cada página carregada (`NAVIGATION_FINISHED`) ele
  pede o canal (`requestPostMessageChannel`) e, pronto, manda "ola": é essa
  mensagem que entrega a porta à página. **Se a ligação com o Chrome falhar ou
  passar de 3 s, cai no `TwaLauncher` de sempre** — o app abre igual, sem o canal.
- O assetlinks do domínio ganhou `delegate_permission/common.use_as_origin`
  (é o que deixa o app falar como `https://carlosjr81.github.io`), e o
  manifesto declara o `PostMessageService`.
- **O ouvido do canal fica no primeiro script** (`CANAL_APP`), a única
  exceção ao "só dados ali": a porta chega quando a página termina de
  carregar, antes de o Babel acabar de compilar o app, e se perderia.
- **A origem da mensagem não é confiável como filtro.** Enquanto a validação
  do `use_as_origin` não chega ao aparelho (o Chrome guarda o assetlinks por
  até uma hora), a mensagem do app vem com a origem vazia, "null" ou
  `android-app://`. O primeiro filtro (só a origem do site) descartava a porta
  calado: no celular do dono, "Canal do app: não" com os óculos bipando. Hoje
  vale também a mensagem "ola" e as origens do app, o diagnóstico conta as
  mensagens vistas e de onde vieram, e o app avisa (Toast) cada etapa do
  canal: recusado, não confirmado, demorou, ligado.
- Protocolo: app → página `Q:<jpeg em base64>` (no máximo ~12 por segundo, a
  câmera em 360×640) e `E:<estado>`; página → app `vivo` a cada 5 s e
  `parar` ao fechar o scanner. O 127.0.0.1 continua como reserva.
- Testado no navegador fingindo o app (uma `MessageChannel` entregue à
  página): os quadros viram o vídeo sem nenhum pedido de rede, e o ✕ manda
  `parar`.

**E o canal também não chegou** ("mensagens vistas: 0", aberto pelo app).
O Chrome do celular do dono não entregou nem a rede local nem o canal do
TWA. Daí a solução que não depende do Chrome: **o Eyes Scan dos óculos roda
dentro do app**.
- O 👓 do site manda ao app os dados da série (`linkOculos(chave, extra)`:
  exercício, nome, grupo, repetições, peso, série, espelho, contar alto, auto)
  e **fecha o scanner do site**.
- `OculosActivity`, depois das permissões, abre a mesma página num navegador
  do próprio app (WebView) com `?modo=oculos`. O site, nesse modo
  (`MODO_OCULOS`), desenha só `TelaOculosNativa`: o `ScannerEyes` com
  `fonteOculos`, sem portaria, abertura nem treinos (o WebView não enxerga os
  dados do Chrome, e não precisa).
- O quadro passa pela ponte `window.OculosNativo` (`addJavascriptInterface`):
  `quadro()` devolve o JPEG mais novo em base64 (vazio se não há outro),
  `estado()`, `registrar(json)` e `fechar()`. Nenhuma rede.
- **Registrar** volta ao app de verdade pelo link `#oculosSerie=` (como a
  saúde volta por `#saude=`); o site guarda a série em
  `localStorage["treinolivre:oculosSerie"]`, abre o treino, e a `TelaSessao`
  a registra pelo mesmo `registrarDoScanner` do scanner (descanso, recorde e
  voz incluídos). Pendência com mais de 10 min é descartada.
- **`OculosActivity` mora na mesma tarefa do app** (sem `taskAffinity=""`).
  No celular do dono, com ela numa tarefa à parte, a volta do Meta AI (registro
  e permissão da câmera) caía no treino do Chrome e a tela dos óculos ficava
  escondida atrás — "autorizei e voltou para o treino". E a resposta "negado"
  do Meta AI não é final: ele pode devolvê-la antes do toque em Permitir, então
  o app confere a permissão de novo por 15 s antes de desistir.
- **Lento no primeiro teste.** A página pedia quadro a cada 66 ms depois de
  desenhar o anterior, o vídeo do canvas saía a 15 por segundo e os óculos
  mandavam 15 em JPEG 70. Hoje: pergunta a cada 25 ms (sem quadro novo a ponte
  devolve vazio), o base64 é decodificado pelo navegador (`fetch` de um
  `data:`), o canvas sai a 30, e os óculos mandam 24 por segundo.
- **Borrado na tela do celular** (relato do dono, com a voz já perfeita). A
  câmera dos óculos tem **foco fixo**: o kit da Meta (`StreamConfiguration`)
  só oferece qualidade (LOW/MEDIUM/HIGH), quadros por segundo e compressão —
  nada de foco nem exposição. O borrado era a LOW (360×640, escolhida no
  tempo do canal do TWA, que não aguentava mais) esticada na tela, mais o
  JPEG 60. Hoje: **HIGH** (720×1280), e MEDIUM (504×896) se os óculos
  recusarem; JPEG 82. Com o Bluetooth apertado o próprio kit baixa a
  qualidade. A página já acompanhava o tamanho do quadro. Ainda mole no
  celular dele: a banda do Bluetooth é dividida entre os quadros, então os
  óculos passaram de 24 para **15 por segundo** (mais dados por quadro;
  contar repetição não precisa de mais). A resolução e os quadros por
  segundo que chegam de verdade vão para o log (`TreinoLivre`), 4 s depois de
  a imagem chegar (no celular do dono: 720×1280 a 17).
- **Na tela, só aviso de erro.** Os avisos (Toast) de diagnóstico — "Canal:
  ligado ✓", "serviço ligado", "procurando", "imagem chegando", a resolução,
  "confirmado no Meta AI" — apareciam por cima da vinheta de abertura e da tela
  dos óculos (relato do dono). Foram para o log; ficam na tela só os que pedem
  uma ação (óculos não achados, câmera não liberada, conexão falhou).
- **Com os óculos, o 🪞 começa ligado** (pedido do dono). A câmera dos
  óculos só vê o corpo pelo espelho, então o modo espelho é o normal ali, e
  a escolha do scanner do celular não vale para a tela dos óculos. Desligar
  o 🪞 na tela dos óculos fica guardado (`treinolivre:oculosEspelho`, no
  armazenamento do WebView do app, que não é o do Chrome).
- **Com os óculos, o "andando" fica desligado** (`semAndar` no
  `criarContador`). A câmera vai na cabeça: cada olhada para o lado move o
  corpo inteiro na imagem, e o `deslocando` pausava a contagem com "🎯
  Andando" (visto no celular do dono, já com a imagem colorida).
- **A volta não recarrega a página.** Mesmo sem a vinheta, a volta fechava a
  tarefa e abria o site de novo, e o Babel compilando o app inteiro levava
  segundos de tela de carregamento ("achei que tinha travado"). Hoje o app
  reabre a página com a mesma sessão (`Site.abrir` dentro da
  `OculosActivity`): mesmo endereço, outro fragmento, e o Chrome só dispara
  `hashchange`. O raiz grava a série pendente e avisa a `TelaSessao` pelo
  evento `treinolivre:oculosSerie`. Se o Chrome recarregar mesmo assim, o
  caminho antigo (ler na abertura) continua valendo.
- **A volta não mostra a abertura.** Registrar recarrega a página (é assim
  que a série chega), e a vinheta do logo no meio do treino parecia o app
  reiniciando — relato do dono, no primeiro teste que contou as 12 certas.
  Com `#oculosSerie=` ou `#saude=` no endereço, a `Abertura` não roda — **menos
  quando o `#saude=` é a leitura automática de quando o app abre** (pacote
  `silencioso`): ali é a abertura do app, e a vinheta sumia do APK inteiro
  (relato do dono).
- **A entrada também não mostra nada do site.** Ao ligar os óculos apareciam a
  tela de carregamento do site, o vídeo vazio (que o WebView desenha como um
  "play" enorme em cinza) e o "Tentar de novo" do caminho antigo. Hoje o app
  cobre a página com uma tela preta própria, "👓 Ligando os óculos…", até a
  página chamar `OculosNativo.pronto()` (fase "pronto" do scanner) — ou 30 s.
  O `<video>` tem um `poster` transparente, e no modo óculos o diagnóstico,
  o "Tentar de novo" e a dica do espelho em baixo não aparecem.
- **A voz da contagem é a do Android.** O WebView não tem a voz do navegador,
  e a contagem em voz alta saía só no bipe. No modo óculos, o primeiro script
  troca o `speechSynthesis` por um que fala pela ponte (`OculosNativo.falar`,
  `calar`) com o `TextToSpeech` do Android, que toca no som do aparelho — com
  os óculos pareados, nos alto-falantes deles. Cada fala devolve o fim
  (`__fimFalaOculos`): a fila do técnico e o `aoTerminar` esperam por ele.
  Fica no primeiro script porque o `VOZ_FALA` é decidido ao carregar.
  O microfone (comandos do Jarvis) continua sem caminho no WebView.
- O app avisa a página que está vivo a cada 5 s enquanto ela carrega o
  reconhecimento (8 MB na primeira vez), senão o serviço desligaria os óculos.
- Canal do TWA e 127.0.0.1 continuam no código, sem uso no caminho principal.
- Testado no navegador com a ponte de mentira: a imagem chega, Registrar
  devolve a série pela ponte, e a volta com `#oculosSerie=` marca a série,
  começa o descanso e fala a confirmação.

**Funcionou no celular do dono (Galaxy + Ray-Ban Meta, 22/10/2026)**, depois
de pôr a tela dos óculos na mesma tarefa do app: imagem chegando, esqueleto e
enquadramento. Faltava a cor.

**Testado só no navegador**, com óculos de mentira (um servidor local que
manda quadros): os quadros viram o vídeo do scanner, o ✕ fecha e manda
`/parar`, e nada mais é pedido depois. O teste não pode usar o `intent://`
de verdade: no Chromium de computador ele abre uma janela que trava os
cliques. **Nada do lado nativo dos óculos foi visto num aparelho.**
`teste-saude.js` cobre a chave, o link e o endereço.

### Ligar a contagem sem tocar no celular (`ARMAR_TOQUE`, `voz.botaoFone`)

Pedido do dono: ligar a contagem pela câmera do celular ou pelos óculos sem
pôr a mão no celular, tocando nos óculos ou falando. **O toque na haste dos
óculos Ray-Ban Meta chega ao Android como o play/pause de um fone**, e o
"Botão do fone" (Ajustes do Jarvis) já sabia ouvir isso (`mediaSession` com um
áudio em silêncio tocando). Ele virou uma escolha de quatro: Nada, 🎙 Jarvis
(o `true` de antes), 📷 Câmera (`"camera"`, abre o contador do celular no
exercício da vez) e 👓 Óculos (`"oculos"`, só no Android).

- **Pela voz**: "Jarvis, câmera" já existia; "Jarvis, óculos" (`tipo:
  "oculos"`, testado **antes** do scanner: "câmera dos óculos" tem "câmera")
  manda a série ao app dos óculos sem abrir o scanner do celular
  (`ligarOculosSessao`, os mesmos dados do 👓 do scanner).
- **O Chrome pode barrar abrir outro app sem um toque, e a voz não é toque.**
  Então a voz tenta; se em 2,5 s a página continua visível, ela **arma o
  próximo toque na haste** (`ARMAR_TOQUE`, um minuto, ponteiro de módulo como
  o `ABRIR_GUIA`) e diz "toque uma vez na haste dos óculos". Armado, o áudio
  em silêncio e os atalhos de mídia entram mesmo com o botão do fone em Nada.
- **Se nem o toque na haste passar** (`doToque`), abre o contador do celular e
  diz para tocar no 👓 dele: a saída que sempre funciona fica à mão, em vez de
  um silêncio.
- **Não validado num aparelho**: se o Chrome deixa a voz ou o toque da haste
  abrir o app dos óculos. No navegador de teste os três caminhos (câmera,
  óculos, armado) chegam ao link com os dados da série.

## O Jarvis com a tela travada (🔒, app Android: `BolsoService`, bloco BOLSO)

Pedido do dono: o Jarvis ouvindo, falando e incentivando com o celular
travado no bolso. **Uma página não consegue**: com a tela travada o Chrome
suspende a página, e com ela o microfone, a voz e o relógio. Quem consegue é o
app Android, com um serviço em primeiro plano do tipo microfone.

**O caminho:**
1. O cartão **🔒 Jarvis com a tela travada** da tela do treino (só no Android)
   manda ao app uma cópia do treino (`snapshotBolso`: séries, nome,
   equipamento, se é de tempo, descanso e o recorde de cada exercício) por
   `treinolivre://bolso?d=` (`linkBolso`). É um toque: o Chrome não abre o
   app sem gesto, e o Android só deixa o serviço usar o microfone em segundo
   plano se ele foi ligado com o app à vista (`BolsoActivity` espera 0,7 s).
2. `BolsoService` só ouve com a tela **travada ou apagada** (`SCREEN_OFF`,
   `USER_PRESENT`, `KeyguardManager`). Destravada, quem ouve é o Jarvis da
   página: dois microfones brigariam. Na primeira travada diz "Jarvis no bolso.
   Estou ouvindo."
3. **Quem entende a frase é o próprio site**, aberto pelo serviço num WebView
   escondido com `?modo=bolso` (`MODO_BOLSO`: a página não desenha nada e
   expõe `window.bolso`). O motor (`criarBolso`) usa o mesmo
   `interpretarVoz`, `acharExercicio` e `alvoDaSessao`: não há um segundo
   cérebro do Jarvis para manter.
4. **O relógio é o do Android.** O motor devolve `descansoAte`, e o serviço
   agenda o aviso de 10 s e o fim (três bipes e a frase do `fimDescanso`).
   Uma trava de CPU (`PARTIAL_WAKE_LOCK`, até 4 h) impede o fim do descanso de
   chegar atrasado. O relógio da página dorme com a tela travada.
5. **A volta**: o que foi anotado são acontecimentos (`a` anotou, `x`
   desfez, `c` corrigiu, `o` observação), guardados no app (`pend`). Ao
   destravar, uma notificação "Toque para levar ao treino" abre
   `treinolivre://bolso?entregar=1`, e o app reabre a página com `#bolso=`
   (`lerPacoteBolso` confere campo a campo). O Android não deixa um serviço
   abrir tela sozinho, por isso a notificação. O **Trazer** do cartão faz o
   mesmo e ainda manda a cópia nova.
6. `aplicarEventosBolso` é **a mesma função nos dois lados**: o app aplica na
   cópia dele, a página no treino. Série marcada à mão no meio tempo não é
   apagada: a anotação vai para a próxima por fazer.

**Automático no app (`bolsoAuto`, `BOLSO_APP`)**, depois do primeiro relato do
dono ("não mudou nada" — e o APK novo nem tinha sido baixado). Ligar à mão
não bastava: o que mais se faz é marcar ✓ e travar a tela. Então, no app que
abre o site com `?bolso=2` (`Site.endereco`; guardado em
`treinolivre:bolsoApp`), **todo ✓ chama `treinolivre://bolso`** com a cópia,
a frase da confirmação (`f`), a do fim do descanso (`ff`) e o
`descansoAte`. O ✓ é toque, e o toque é o que deixa a página chamar o app.
- **Quem fala é o Android**, travado ou não: a página não narra o ✓ e fica
  quieta no fim do descanso que o app conduz (`descansoNoBolso`, comparado com
  o `fimDescanso`). Descanso começado pela voz da página continua sendo dela.
- A `BolsoActivity` não tem tela nem animação (`Tema.Bolso`, translúcido), e
  só espera 0,7 s na primeira vez (o microfone em segundo plano exige o serviço
  ligado com o app à vista).
- Sem `?bolso=2` a página não chama: um APK antigo sem o `bolso` faria o
  Chrome mandar à loja a cada ✓. O cartão manda baixar o app de novo.
- O treino aberto por um toque ("Começar") já manda a cópia
  (`navigator.userActivation`), para quem trava antes do primeiro ✓.
- "Desligar" no cartão desliga também o automático (`treinolivre:bolsoAuto`).

**Segundo relato do dono (2026-10-24c, app novo)**: falava travado, mas não
ouvia travado, e destravado o Jarvis da página ouvia mal (frases vazias).
- **O serviço podia seguir ouvindo com a tela livre**: só o aviso
  `USER_PRESENT` o fazia soltar o microfone, e os dois reconhecedores brigavam.
  Hoje ele confere de verdade (`telaLivre`: `isInteractive` e
  `isKeyguardLocked`) antes de cada escuta e a cada 2 s (`vigia`).
- **O reconhecedor do Google pode recusar ouvir para um app com a tela
  travada.** Três recusas seguidas (sem permissão, áudio, cliente, ocupado)
  trocam para o reconhecedor do próprio aparelho
  (`createOnDeviceSpeechRecognizer`, Android 12+), e de volta se ele falhar.
- **O diário do serviço** (`BolsoService.diario`, 40 linhas: ligado, página
  pronta, tela travada, microfone aberto, ouvi, respondi, cada erro com nome)
  vai junto na volta (`dg` no `#bolso=`) e aparece no diagnóstico do Jarvis
  ("🔒 Com a tela travada"). O **Trazer** volta sempre (`t=1`), mesmo sem
  nada anotado, para trazer o diário.

**O que ele faz com a tela travada**: anotar ("80 por 10", "30 de cada lado",
"prancha 45 segundos"), repete, corrige, apaga a última, observação,
descanso (começar, mais tempo, pular, quanto falta), próximo/anterior/ir para,
"como estou". A confirmação diz exercício, carga, série e descanso; o recorde
vem na frente ("Recorde no supino! 85 quilos, 3 a mais que o seu melhor"); o
fim do descanso chama com uma frase de ânimo que varia (`FRASES_BOLSO_VOLTA`)
e diz a próxima série e a anterior como referência. **Só na tela**: aeróbico,
câmera, óculos, finalizar, acrescentar exercício.

**A música do fone e dos óculos não pode ser tocada** (pedido do dono, depois
de a música parar e picotar com a tela travada):
- **A voz só pede o foco para abaixar a música, e só com música tocando**
  (2026-10-28p). Sem foco nenhum, a voz entrava por baixo do Spotify nos
  óculos com a tela travada e o dono não ouvia o Jarvis. Hoje, com música
  (`haMusica` ou vista no último minuto), a fala e os bipes do fim do
  descanso pedem `GAIN_TRANSIENT_MAY_DUCK` com uso de navegação (o mesmo do
  Google Maps sobre o Spotify) e devolvem no fim da fala (`pedirFoco`,
  `soltarFoco`): a música abaixa e volta, não pausa. Sem música, nada é
  pedido. A primeira versão pedia sempre, mas quem pausava a música de
  verdade era o reconhecedor (ver abaixo).
- **O reconhecedor não fica abrindo e fechando.** O do Google pega o microfone
  e o foco a cada vez que começa a ouvir; sem ninguém falando ele fecha em
  segundos e recomeça, e a música pausava e voltava o tempo todo. No Android
  13+ (`fonteExterna`) **quem grava é o app** (`AudioRecord`, que não mexe no
  foco nem no perfil do Bluetooth), mede o ruído de fundo (`piso`), e só
  quando o som passa de 2,5× o piso por 60 ms chama o reconhecedor, entregando
  o áudio por um cano (`EXTRA_AUDIO_SOURCE`), com meio segundo de antes para
  não perder o "Jarvis". Sessão de no máximo 12 s. Se o reconhecedor recusar o
  áudio de fora duas vezes, volta ao jeito antigo e o diário diz.
- No jeito antigo, **o bipe** a cada religada é abafado calando por 0,7 s os
  sons de notificação e de sistema (nunca a música).
- **No site, o que mexe na música é de propósito e opcional**: o "Toque no
  fone ou nos óculos" toca um áudio mudo para receber o play/pause do fone, e
  com isso vira o tocador ativo (a música pausa). Fica em "Nada" por padrão.

**Fechou o app, o Jarvis desliga** (relato do dono: "fechei o app e o Jarvis
continua falando"). O serviço sobrevivia ao app de três jeitos, e os três
foram fechados:
- **Tirar o app dos recentes** não chegava ao serviço: hoje `onTaskRemoved`
  encerra tudo (microfone, voz, descanso agendado). Travar a tela não tira o
  app da lista, então o uso no bolso continua igual.
- **O `START_STICKY`** fazia o Android religar o serviço depois de o processo
  morrer, com a cópia velha do treino: o Jarvis voltava a falar sozinho. Hoje é
  `START_NOT_STICKY`, e um início sem intent (o sistema religando) desliga.
  O mesmo guarda vale no `CorridaService` (sem corrida rodando, desliga).
- **Esquecido ligado**: 40 min sem ✓, sem fala ouvida e sem descanso ou ▶ pela
  frente (`OCIOSO_MS`, `ocioso`) desligam. E **finalizar ou descartar o
  treino** na página manda `parar` ao app (efeito no raiz, com o
  `treinolivre:bolsoAtivo`; o toque do Finalizar é o gesto que o Chrome exige).

**A música de outro app vence o microfone** (`musicaTocando`, relato do dono:
"a música para quando ponho o celular no bolso, volta quando o Jarvis fala e
para de novo quando ele termina"). O roçar no bolso passa do ruído de fundo e
abria o reconhecedor, e o do Google pede o foco do áudio a cada sessão mesmo
recebendo o áudio pelo cano (não se desliga de fora). Hoje, com
`isMusicActive` (e o Jarvis calado), o reconhecedor não abre: ele fala, mas só
ouve quando a música para ou a tela destrava. O diário diz quando calou pela
música. **A opção "🎵 Ouvir mesmo com música tocando" (`mu=1`) foi tirada
em 2026-11-01b**: o dono a deixou ligada, e com a tela travada a música
parava e só voltava enquanto o Jarvis falava (o reconhecedor do Google pega o
foco a cada escuta, e não há como impedir de fora). Pela regra dele, a música
nunca para; `bolsoComMusica` devolve sempre falso e apaga a escolha
guardada, e o cartão só explica. O APK não mudou: sem `mu` no link, a
`BolsoActivity` manda "0".

**A música é lembrada por 1 minuto** (`musicaVistaEm`, `olharMusica`;
relato seguinte do dono: "só toca música quando o Jarvis fala"). A guarda
acima olhava só o instante: o Jarvis terminava de falar, religava o microfone
em 0,3 s, a música (pausada pelo reconhecedor) ainda não tinha voltado, o
`isMusicActive` dava falso e o reconhecedor a pausava de novo — e pausada ela
nunca mais aparecia como tocando. Hoje a música vista no último minuto conta
como tocando, e ela é olhada também a cada 2 s pelo `vigia` e ao travar a
tela. Como o reconhecedor não abre nesse minuto, quem mantém a música vista é
o próprio tocador; só um minuto inteiro sem música (a pessoa pausou) devolve o
ouvido. A voz do Jarvis e os bipes saem no canal da música e não contam: o que
toca durante a fala e até 1,5 s depois (2 a 2,5 s depois dos bipes,
`somProprioAte`) é ignorado.

**Com música, nem o microfone do app** (2026-10-28l, o dono: "quando travo a
tela a música para ainda"). Gravar com o `AudioRecord` não pede foco, mas em
alguns fones Bluetooth abrir o microfone já troca o fone para o modo de
ligação, e a música para. Hoje, com música (a lembrada no último minuto), o
`ouvir` não liga o gravador e confere de novo a cada 3 s (`reOuvir`), e o
`vigia` desliga o gravador que já estava ligado quando a música começa. O
diário abre com "ligado (app de 2026-10-28p…)": é como se sabe, pelo
diagnóstico, se o APK instalado é o novo — a versão dos Ajustes é a do site.

**A música é olhada desde que o serviço liga** (`olheiro`, a cada 1 s;
2026-10-28m, "ainda está parando"). Antes ela só era olhada com a tela
travada, e quem trava logo depois do ✓ trava com o Jarvis falando a
confirmação, quando a música não pode ser vista (a voz sai no mesmo canal):
sem nada visto antes, o microfone ligava e a música parava. O diário diz "vi
música tocando" na primeira vez.

**O diário anota quando a música para** (`espiaoSom`, um
`AudioPlaybackCallback`; 2026-10-28n, depois de três consertos sem acabar com
o relato). Cada vez que a música toca ou para entra uma linha "♪ música
PAROU · tela travada, microfone do app desligado, reconhecedor fechado"
(`situacaoAgora`). A fala do Jarvis e os bipes não contam. **Música parando
com tudo desligado e o Jarvis calado quer dizer que o culpado não é o
`BolsoService`** (é o Chrome, o fone ou o tocador). O dono vê isso tocando em
Trazer no cartão 🔒 e abrindo o diagnóstico do Jarvis.

**O teste do dono que achou o culpado** (2026-10-28o, Spotify nos óculos Ray-Ban
Meta): com o cartão 🔒 em Desligar, travar a tela não parava a música; ligado,
parava na hora. Então é o `BolsoService`, e a música não estava sendo vista.
Hoje a música é vista de dois jeitos, e basta um (`haMusica`): o
`isMusicActive` e a lista de tocadores do aparelho com uso de mídia
(`activePlaybackConfigurations`, `USAGE_MEDIA`/`USAGE_GAME`). E nenhum
microfone abre antes de 2 s para olhar: ao travar a tela (`aoTravar`) e depois
de cada fala (`acabouFala`, era 0,3 s). Pedido dele, e a regra daqui em
diante: **o Jarvis fala sempre, a música nunca para; se for preciso, só o
microfone fica de fora**.

**Não validado num aparelho**: se o reconhecimento do Google aceita ouvir pelo
serviço com a tela travada em todo Android, se o bipe some, e o WebView
escondido no serviço. No navegador: a página `?modo=bolso` responde, o
cartão manda a cópia, e a volta `#bolso=` marca a série e fala.
Coberto por `teste-bolso.js` (41 checagens).

## O Galaxy Watch marca as séries (pasta `android/relogio`, `Relogio.kt`)

Pedido do dono (2026-11-11a): "confirmar a série, os pesos, verificar o tempo
de descanso e outras funções básicas na tela do relógio". **Um site não chega
ao relógio**: o Wear OS só conversa com um app instalado nele. Então há um
segundo APK, `treino-livre-relogio.apk`, montado pelo mesmo Actions e
publicado na mesma versão (Release), ao lado do `treino-livre.apk`.

- **O relógio é um controle do Jarvis da tela travada** (`BolsoService`), e
  não um segundo treino. Quem guarda a cópia do treino, conta o descanso e
  fala é o celular; o relógio mostra o painel e manda os toques. Por isso cada
  ✓ do relógio vira a série anotada pelo **mesmo motor** (`criarBolso`, que
  ganhou `painel(agora)` e `acao(c, agora)`) e volta ao treino da página
  pelos mesmos acontecimentos (`#bolso=`, `aplicarEventosBolso`), com o
  descanso, o recorde e a voz de sempre. Não há um terceiro lugar onde uma
  série possa ser gravada.
- **O caminho** (Wearable Data Layer, `play-services-wearable` 19, pelo
  Bluetooth; no Galaxy, pelo app Galaxy Wearable; nada de servidor):
  celular → relógio, o painel num dado sincronizado (`/treino/estado`, com
  `t` para o mesmo painel contar como mudança), publicado a cada cópia nova,
  série anotada (voz, ✓ da página, relógio), descanso começado e acabado; e os
  alertas `/treino/alerta` ("dez" e "fim" do descanso), que fazem o relógio
  vibrar com a tela apagada (`AlertaRelogio`). Relógio → celular, os
  botões numa mensagem (`/treino/acao`: `feito` com `ei`, `p`, `r`
  ou `sg`; `desfazer`, `mais` (+30 s), `menos` (−15 s), `pular`,
  `proximo`, `anterior`, `estado`), que o `OuvinteRelogio` do celular
  passa ao `BolsoService.acaoRelogio`. Sem o Jarvis 🔒 ligado, o celular
  responde `ativo: false` e o relógio diz como começar.
- **O mesmo applicationId e a mesma chave** (`br.com.treinolivre.app`): é a
  exigência do Wear OS para os dois conversarem. O módulo `:relogio` assina
  com o mesmo `TL_KEYSTORE`. Namespace `br.com.treinolivre.relogio`,
  minSdk 30 (Wear OS 3, Galaxy Watch 4), tela em Views sem Compose (sem
  dependência a mais).
- **A carga e as repetições são ajustadas no relógio** (− e +, **sempre de
  1 kg**: o passo pela carga, 1, 2,5 ou 5, parecia pular números a cada
  exercício; pedido do dono, 2026-11-12c. O passo vem do painel, `passo`) e vão junto do ✓; valor fora da
  faixa é ignorado (fica o combinado). Exercício de tempo ajusta os segundos;
  aeróbico se encerra no **■ TERMINEI** (2026-11-14a, relato do dono: "não
  encontrei o botão de finalizar a caminhada na esteira no relógio"): o
  relógio manda `terminar`, o motor marca a série e solta o acontecimento
  `f`, e a tela do treino faz o que o toque faria (`terminarAerobicoRef`):
  com a esteira conduzindo, anota o tempo dela (`anotarDaEsteira`); com o ▶,
  o tempo que passou; senão, a série como está. Onde a tela não está (a cópia
  do app, o `#bolso=`), `aplicarEventosBolso` só marca a série. No
  treino aberto a tela do relógio **não fica mais acesa o tempo todo**
  (2026-11-21e, pedido do dono: "a tela sempre ligada está consumindo muita
  bateria; a tela só liga quando olhar para o relógio"). De 18d a 21d o
  `FLAG_KEEP_SCREEN_ON` valia o treino inteiro. Hoje a tela apaga no tempo do
  relógio e **quem acende é o próprio relógio, ao levantar o pulso** (no Galaxy
  Watch, "Levantar o pulso para ativar"; um app não liga o sensor de gesto por
  conta própria). O app continua na frente: com a Tela sempre ligada do
  relógio, entra no modo ambiente (preto, a série e o descanso em minutos, o
  sensor da gelatina desligado); sem ela, a tela desliga e o "Mostrar último
  app: Sempre" do relógio traz o treino de volta. Ao acender, o painel que já
  estava guardado aparece na hora (nada é buscado antes). Só nos **15 s
  finais do descanso**, com a tela já acesa, ela não apaga (`acesoDescanso`,
  no `tique`): é quando se olha a contagem. O 🆘 do relógio ganhou "A
  bateria do relógio acaba rápido" com os ajustes. **Não validado num
  relógio.**
- **Os ajustes de Tela sempre sugeridos, e sozinhos quando dá** (2026-11-21f,
  pedido do dono: "deixe essas configurações sempre sugestivas; se der,
  configure automaticamente; senão abra a tela que preciso configurar").
  - **Sozinho** (`AjustesTela.aplicarSozinho`, a cada abertura da tela do
    treino): com a `WRITE_SECURE_SETTINGS` que o instalador dá pelo ADB, liga
    o acender ao levantar o pulso pelos nomes que o Android e o Wear OS
    conhecem (`secure wake_gesture_enabled`, `global tilt_to_wake`), **só se
    a chave já existe e está desligada**. O "Mostrar último app" da Samsung não
    tem nome público: para descobrir, o instalador anota no diagnóstico os
    ajustes de tela e de gesto do relógio (`anotarAjustesDeTela`: `settings
    list` filtrado por wake, wrist, tilt, raise, lift, last_app, ambient, aod,
    always_on...). Com esses nomes no diagnóstico do dono, dá para ligar
    sozinho também esses.
  - **No relógio**: a tela **🔋 Poupar bateria** (`AjustesTela`,
    `treinolivre://relogio-ajustes`): o que ligou sozinho, os dois ajustes
    (Levantar o pulso: ligado; Mostrar último app: Sempre), "⚙ Abrir os
    ajustes de Tela" (`ACTION_DISPLAY_SETTINGS`, senão os ajustes gerais) e
    "✓ Já ajustei". A tela do treino mostra o botão "🔋 Poupar bateria:
    ajustar a tela" até o "Já ajustei" (`telaAjustada`).
  - **No celular**: o `CartaoBateriaRelogio` no assistente do relógio e no
    cartão 🔒 do treino (com o relógio instalado), com "⚙ Abrir os ajustes de
    Tela no relógio" (`LINK_AJUSTES_RELOGIO`: o app do celular, a partir do
    170, abre a tela 🔋 no relógio pelo `RemoteActivityHelper`; antes disso
    o link atualiza o app do celular) e "✓ Já ajustei"
    (`treinolivre:relogioTelaOk`). **Não validado num relógio.**
- **A cópia leva agora o nome do treino e o `pulado`** (`snapshotBolso`):
  antes, o motor do bolso podia mandar para um exercício pulado no Treino
  Adaptado.
- **A série do relógio entra sozinha no treino do celular** (2026-11-11g,
  relato do dono: "quando clico em Feito, preciso confirmar a notificação no
  celular para dar baixa na série"). O Android não deixa o serviço trazer a
  tela para a frente, e o Chrome não deixa a página falar com o app (a rede
  local e o canal do TWA já falharam nos óculos). Então a página escondida do
  `BolsoService` publica os acontecimentos no **retransmissor do Desafio**
  (`salaBolso`, tópico `treinolivre/bolso/v1/<canal>/app`, com `retain`),
  **cifrados com AES-GCM** (`cifrarBolso`): o canal e a chave são sorteados
  uma vez por aparelho (`canalBolso`, `treinolivre:bolsoCanal`) e vão ao
  app no link do 🔒 (`ca=`); o retransmissor só vê bytes embaralhados. A
  tela do treino assina o tópico (efeito na `TelaSessao`, com o 🔒 ligado),
  decifra, aplica e acompanha o descanso que o app conduz
  (`descansoNoBolso`, a página fica quieta). **Cada acontecimento tem um id**
  (`k`, `marcarIdsBolso`), e a página guarda os que já aplicou
  (`treinolivre:bolsoVistos`, `novosEventosBolso`): o mesmo que volta
  depois pelo `#bolso=` não entra duas vezes, e a cópia seguinte leva os
  `vistos`, para o app também não aplicar de novo na cópia dele
  (`bolso.iniciar`). Com o canal, a notificação "Toque para levar ao treino"
  não aparece mais (`temCanal`); sem ele (site antigo), continua. O que a
  voz anotou com a tela travada vai pelo mesmo canal e entra ao destravar.
  Quem mantém a conexão viva com a tela travada é o Android
  (`manterCanal`, a cada 15 s). Sem o retransmissor (fora do ar, sem
  internet), o próximo ✓ da página traz tudo pelo `#bolso=`, como antes.
  É uma extensão da exceção do retransmissor, autorizada pelo dono ("eu
  autorizo tudo"). Conferido no navegador com um retransmissor de mentira: a
  série chega marcada, o descanso corre, e a mesma mensagem duas vezes vira uma
  série só.
- **O descanso termina junto no relógio e no celular** (2026-11-20z, relato
  do dono: "existe um delay entre a contagem regressiva no relógio e no
  celular"). O painel leva o fim do descanso na hora do celular
  (`descansoAte`, e `da` na cópia), e o relógio comparava com a hora
  dele: os dois relógios nunca estão acertados. Hoje o relógio mede a
  diferença (`medirDesvio`: a hora daqui menos o `agora` do painel, no
  menor valor visto, refeito a cada 30 min; o que sobra acima é a demora da
  entrega) e converte ao receber (`paraRelogio`); o que volta do relógio
  sozinho (`da` do pacote) é convertido de volta, e o "painel mais novo"
  do modo sem celular também usa a diferença. Só no app do relógio. **Não
  validado num relógio.**
- **O que muda no celular chega ao relógio** (2026-11-20y, relato do dono:
  "aumentei as séries e o peso pelo celular e não carregou no relógio; tive
  de ajustar lá também"). A cópia do treino só ia ao app no ✓ e no Começar
  (o link `treinolivre://bolso` precisa de toque, e um link a cada tecla do
  peso abriria a `BolsoActivity` no meio da digitação). Hoje a tela do treino
  manda a cópia nova **pelo mesmo canal cifrado** (`snapAgoraBolso`,
  `canalPagRef`), 1,2 s depois de qualquer mudança em `sessao.itens`, só
  quando ela mudou (`ultimaCopiaRef`), junto das confirmações (`ok`: a
  mensagem guardada no retransmissor é a última, e as confirmações não podem
  sumir). A página escondida troca a cópia do motor (`trocarCopia`: o que
  foi anotado lá e a tela ainda não aplicou entra por cima, e o descanso que o
  app conduz continua; só vale cópia mais nova que a última do app,
  `copiaTs`, porque a mensagem retida volta a cada reconexão), e o app
  pergunta a cada 2 s (`olharCopia`, `bolso.copiaNova`) e republica o
  painel do relógio. Sem canal, vale o próximo ✓. **Exige o app do celular
  novo** (o `olharCopia` é nativo). Coberto em `teste-bolso.js` (a carga e
  a série a mais no painel, o anotado no relógio que continua, sem duplicar,
  o descanso, cópia torta). No navegador, com um retransmissor de mentira
  dentro da página (o Chromium da sessão não abre conexão local): mudar o peso
  publica a cópia, e decifrada ela tem o peso novo. **Não validado no
  relógio.**
- **A entrega garantida** (2026-11-11k, relato do dono: "o relógio diz que
  anotou e a série não apareceu no app, nem o peso ajustado"). O canal pode
  falhar (sem internet, retransmissor fora do ar, a página atrás de outro app),
  então **a tela do treino confirma** o que aplicou (tópico `.../pag`, os
  ids cifrados), a página escondida guarda as confirmações e o serviço
  pergunta `bolso.semEntregar()` 5 s depois de cada série do relógio ou da
  voz (8 s depois de destravar). Faltou confirmação: com a permissão
  **"Aparecer sobre outros apps"** (`SYSTEM_ALERT_WINDOW`, pedida pelo link
  do cartão 🔒, `treinolivre://bolso?overlay=1`) o serviço abre a tela do
  treino com as séries (`entregarJa`, a exceção do Android para abrir tela
  de segundo plano); sem ela, a notificação de antes. O diário anota o estado
  do canal e o caminho usado. O cartão 🔒 mostra "⌚ Relógio → celular:
  ligado ✓ / ligando… / sem internet".
- **O relógio fica na frente com a tela apagada** (modo ambiente,
  `AmbientLifecycleObserver`, `androidx.wear:wear`; a tela virou
  `ComponentActivity`): no ambiente, só o exercício e o descanso em minutos
  ("~2 min", redesenhado uma vez por minuto); um toque acende tudo. Antes a
  tela apagava e o app ia para o segundo plano. **Mas o ambiente só vale com
  a "tela sempre ligada" do relógio ativa** (2026-11-12b, o dono: "ainda vai
  para o segundo plano"). Por isso, com o treino ativo, o relógio liga uma
  **atividade em andamento** (`TreinoNoPulso`: serviço em primeiro plano
  `specialUse` com a `OngoingActivity` de `androidx.wear:wear-ongoing`,
  categoria de exercício), que faz o Wear OS voltar ao app ao acender a tela e
  põe o ícone no mostrador. Pede a permissão de notificações (Wear OS 4+).
  Desliga com o fim do treino (o painel sem `ativo` ou com `fim`, lido
  também pelo próprio serviço) ou em 4 h. O guia diz também o ajuste do Galaxy
  Watch: Tela › Mostrar último app › Sempre.
- **◀ ▶ vão ao exercício com série por fazer** mais perto naquele sentido,
  dando a volta na lista (2026-11-11l, relato do dono: pulou o 1º, fez o 2º, e
  o ◀ não voltava ao 1º — voltava uma posição, caía num exercício já feito, e
  a vez andava de novo). Vale para a voz com a tela travada também.
- **A linha de cima do relógio** é só "N de M séries": o nome do treino
  quebrava em duas linhas e a de cima sumia na borda redonda (print do dono).
- **A instalação é sem loja**: Opções do desenvolvedor no relógio, Depuração
  ADB e por Wi-Fi, e um app instalador (Bugjaeger, Wear Installer 2) ou o
  `adb` do computador. Pedido do dono (2026-11-11b: "bem fácil e sugestivo,
  um botão Instalar app no relógio"): **⌚ Instalar o app no relógio**
  (`InstalarRelogio`, `PASSOS_RELOGIO`, `ABRIR_RELOGIO`) é um assistente
  de seis passos, cada um com o seu botão (baixar o app do celular, ligar o
  modo no relógio, abrir o instalador na Play Store, baixar o app do relógio,
  mandar, conferir), com o progresso guardado
  (`treinolivre:relogioPassos`). **Conferir** chama `treinolivre://relogio`
  (`RelogioActivity`): o celular pergunta ao relógio pela capacidade
  `treino_livre_relogio` (declarada em `relogio/res/values/wear.xml`) e
  volta com `#relogio=pronto|falta|semrelogio|erro`, que reabre o assistente
  com o resultado. **Conferir abre o app no relógio** (`Relogio.abrirNoRelogio`)
  e a resposta traz a hora (`status|agora`, "Conferido às …"): relato do
  dono, 2026-11-11i, "conferi e não faz nada" — o mesmo "pronto" de antes não
  mudava nada na tela. **O passo a passo é para quem não tem ajuda ao lado**
  (pedido do dono, 2026-11-11j): o assistente tem o passo "Relógio e celular
  na mesma rede" (o roteador do celular), cada tela descrita no "Instale com
  um toque", o cartão "Depois de instalado: como treinar" e o 🆘
  `PROBLEMAS_RELOGIO` (cada mensagem do instalador e o que fazer); a tela do
  instalador tem o mesmo 🆘. Mensagem nova no instalador ganha linha ali.
  Num app antigo, o link baixa o app novo. O app novo abre o
  site com `relogio=3` (`RELOGIO_APP`, `RELOGIO_APP_ATUAL`): o passo 1 já
  vem feito. O 2 (11c a 11j) instala no relógio mas não entrega a série
  sozinha: o passo 1 fica aberto com "versão anterior" (2026-11-11n; antes o
  "já é a versão nova" aparecia para ele). **2026-11-11o**: o nível só chegava
  quando o app abria pelo ícone; a volta do Conferir e do instalador abria
  "?app=android" sem ele, e o aviso não saía depois de atualizar. Hoje as duas
  voltas usam `Site.comFragmento` (os mesmos parâmetros do ícone e `apk=`,
  o número do build), e os Ajustes mostram "App Android N" (`NUMERO_APK`). **2026-11-11p**: o ícone
  traz de volta a aba do Chrome que já estava aberta, com o endereço do app
  antigo (`relogio=2`), e cada recarga regravava o 2 por cima do 3: os dois
  números guardam o maior já visto. Entradas:
  Ajustes › Conectar aparelhos, o guia `pulso`, a Central de Ajuda
  (`instalarRelogio`) e o cartão 🔒 do treino. **Quando o app do relógio
  estiver na Play Store, tudo isto vira um toque**: é o caminho para tirar o
  modo de desenvolvedor (Play Console, conta de US$ 25, com o app do celular
  e o do relógio na mesma ficha).
- **O instalador embutido** (pedido do dono, 2026-11-11c: "automatizar ao
  máximo"; ele escolheu, entre o instalador e a Play Store, os dois). O
  "Instalar no relógio agora" do assistente chama
  `treinolivre://instalar-relogio` (`InstaladorRelogio`, só na versão
  **direto**, `android/app/src/direto`): o app acha o relógio no Wi-Fi sozinho
  (NsdManager, `_adb-tls-pairing._tcp` e `_adb-tls-connect._tcp`, os
  anúncios da Depuração por Wi-Fi; os endereços do próprio celular ficam de
  fora; a descoberta da libadb não serve, ela só enxerga o próprio aparelho),
  pede só o **código de 6 números**, pareia, conecta, baixa o
  `treino-livre-relogio.apk` da última versão e instala
  (`exec:cmd package install -r -S <tamanho>`). A chave do celular (RSA, com
  certificado do Bouncy Castle) fica nos arquivos do app: depois do primeiro
  pareamento, atualizar é "Já pareei antes", sem código. Em 25 s sem achar,
  aparece o campo de endereço:porta. **O primeiro teste do dono
  (2026-11-11d) parou em "connect failed: ECONNABORTED"**: o celular não
  chegava ao relógio. Com o Wi-Fi sem internet, o Galaxy manda o tráfego pelos
  dados móveis, onde o endereço do relógio não existe. Hoje o instalador
  **baixa primeiro** (precisa de internet) e depois **prende o processo ao
  Wi-Fi** (`bindProcessToNetwork`, `prenderAoWifi`; solto no fim), diz se o
  relógio parece estar em outra rede (`mesmaRede`, pela máscara do Wi-Fi), e
  num erro de rede explica a saída garantida (`explicarRede`): o **Roteador
  Wi-Fi do celular**, com o relógio nele (Wi-Fi de empresa isola um aparelho do
  outro). No roteador do celular não há Wi-Fi como cliente e nada é preso. E
  como **o relógio usa uma porta para parear e outra para conectar**, sem o
  anúncio pela rede (mDNS) o app pede o segundo endereço, o da tela da
  Depuração por Wi-Fi depois de fechar o código (`enderecoCon`). **No segundo teste (2026-11-11e)**, já no roteador do celular, o relógio pareou (o "Já pareei antes" só aparece depois de um pareamento que deu certo) e o APK antigo, sem o campo de conectar, parou ali. Hoje: o `bindProcessToNetwork` só prende ao Wi-Fi quando o relógio está nele (`noRoteadorDoCelular`: com o celular no Wi-Fi e no roteador ao mesmo tempo, prender ao Wi-Fi tiraria o caminho até o relógio); parear e conectar têm prazo de 25 s (`comPrazo`); já pareado, o campo de conectar fica à vista; e a tela mostra a versão do app do celular, para o relato dizer se o APK novo foi instalado. **Terceiro teste (2026-11-11f)**: o celular chegou ao relógio (o endereço de conectar estava certo) e a biblioteca devolveu só "Connection failed" — o relógio recusou a conexão, quase sempre porque o pareamento não valeu (o primeiro campo tinha o endereço de uma janela de código velha). Hoje o app lê o erro de verdade guardado na biblioteca (`motivoDaConexao`, campo privado `mConnectionException`, por reflexão; nunca durante o prazo estourado, em que a conexão ainda segura a trava) e manda parear de novo com os dois campos preenchidos: um toque em Parear e instalar pareia, conecta e instala. **Quarto relato (2026-11-11h)**: instalado, o "Já pareei antes" voltava a pedir tudo. O pareamento vale, mas **a porta de conectar muda a cada vez que a Depuração por Wi-Fi é ligada**, e o anúncio pela rede nunca chegou no celular dele. Hoje o app guarda o endereço do relógio (`ultimoHost`, no pareamento e em cada conexão) e a última porta que deu certo (`ultimoCon`), tenta o digitado, o anunciado e o guardado, e por fim **procura a porta nova** (`acharPortas`: 30000 a 49999, 256 de cada vez, até 60 s; nas telas do dono as portas foram 38329, 39165 e 40149). **Um campo só, o código** (2026-11-20g, relato do dono com prints: o relógio mostrava 10.185.225.28:38835 para parear, e nos dois campos foi a 38891, a de conectar; o pareamento nunca aconteceu, e a conexão deu "Connection reset" porque o relógio tinha esquecido o celular): com o código, o app procura as portas abertas do relógio e **tenta parear em cada uma** (a anunciada pelo mDNS primeiro, a de conectar conhecida por último; parear na porta errada só falha, não gasta o código), depois conecta nas outras. O 6º número já começa (`TextWatcher`). **O diagnóstico do instalador** (2026-11-20h, pedido do dono: "monte um log que lhe direcione exatamente"): cada passo com a hora, e o que a tela não diz (versão do app, Android, as redes do celular, a impressão da chave e quando foi criada, o endereço que o relógio mandou, o que o mDNS anunciou, as portas abertas, cada tentativa de parear e conectar com a exceção inteira e as causas); **📤 Enviar o diagnóstico** manda tudo (ou copia). **O app do celular velho** (o mesmo relato: "Versão 2026-11-20g · App Android 100"; o site se atualiza sozinho, o APK não, e o instalador que rodou era o antigo): `APK_ATUAL` e `APK_INSTALADOR_MIN` no site (o `run_number` do App Android no main; **suba o `APK_ATUAL` a cada publicação que mexe em `android/`**); abaixo deles o assistente do relógio mostra "⬇ Primeiro, atualize o app do celular", os botões do relógio baixam o APK (`linkRelogio`) e os Ajustes dizem "há o N: atualizar". O endereço vira opcional e sem porta; o segundo campo saiu da tela. Os endereços vêm do mDNS, do digitado, do que o relógio manda (`dicaHost`: o instalador pede ao app do relógio logo que abre, antes de a janela do código cobrir a tela dele) e do último que deu certo. **Recusa de verdade** (o relógio atende e corta: reset, TLS, autenticação) devolve `recusou`: o `pareado` daqui vira falso, o modo automático para na hora (antes insistia 6 minutos) e a tela pede só o código. Pareado, o "Já pareei antes" vira o botão principal, com "não precisa abrir o código". **Quinto relato (2026-11-11m)**: celular em 192.168.0.171/24 e relógio em 10.112.157.28, redes diferentes, e o app tentou 25 s às cegas: a conferência da rede olhava só o endereço do pareamento, vazio no "Já pareei antes". Hoje ela usa o endereço que houver (pareamento, segundo campo, anunciado ou guardado) e, com redes diferentes, para na hora e mostra os dois endereços e o caminho (o mesmo Wi-Fi no relógio). **Validado no celular e no relógio do dono (11/11/2026, 19:31)**: com os dois no mesmo Wi-Fi, o instalador atualizou o app do relógio e o Conferir abriu o app no pulso. **Licença**: libadb-android pela
  Apache-2.0, e a spake2-java (do pareamento) é **LGPL-3.0**: exceção à regra de
  não usar copyleft, **decidida pelo dono**, só no APK direto, sem modificar a
  biblioteca, com o aviso no `LICENSE`. Não traga outra biblioteca copyleft
  sem falar com ele.
- **Duas versões do app Android** (`productFlavors`, dimensão `canal`):
  **direto** (o APK do GitHub, com o instalador) e **loja** (o pacote da Play
  Store: a política da loja proíbe instalar app por fora dela; ali o mesmo botão
  abre a página do app na Play Store do relógio, `src/loja`). O Actions monta
  `:app:assembleDiretoRelease`, `:relogio:assembleRelease`,
  `:app:bundleLojaRelease` e `:relogio:bundleRelease`, e com o segredo
  `PLAY_SERVICE_ACCOUNT_JSON` publica os dois AAB no teste interno
  (`internal` e `wear:internal`, `r0adkll/upload-google-play`, rascunho até a
  variável `PLAY_STATUS`). O relógio usa `versionCode` 1.000.000 + o número
  do build: na loja, celular e relógio na mesma ficha precisam de números
  diferentes. **O que só o dono faz** (conta de US$ 25, documento, chave de
  serviço, a primeira versão à mão, o teste fechado de 12 pessoas por 14 dias)
  está em `loja/LEIA-ME.md`, e os textos da ficha em `loja/ficha-da-loja.md`.
- **O visual do relógio** (`Palco.kt`, pedido do dono, 2026-11-13a: "chame
  a atenção das pessoas ao redor, além de quem usa"). Um anel colorido gira na
  borda da tela redonda (`Palco`, uma View desenhada à mão, sem biblioteca):
  no treino, **uma fatia por série** (as feitas no degradê da marca, a da vez
  piscando); no descanso ele **esvazia** passando por um degradê contínuo do
  tempo (2026-11-18a, pedido do dono: "mais gradiente para demonstrar o tempo
  passando"; antes eram três degraus, verde, amarelo nos 10 s e vermelho nos
  3 s): `Cores.doDescanso(fração)` vai de verde-água a verde, lima, amarelo,
  laranja e vermelho. **O anel inteiro fica numa cor só, a do momento**, com
  um brilho mais claro da mesma cor girando (2026-11-18b, o dono: a cor
  seguinte não pode aparecer antes de o tempo chegar nela; a 18a pintava o
  degradê todo no anel), e o número, o rótulo, a luz do fundo, **os
  contornos do −15/+30, o Pular e o selo da série** têm a mesma cor
  (`pintarDescanso`; fora do descanso voltam às de sempre). **Nos 10
  últimos segundos a tela inteira pisca** na cor do momento (`piscada`), e
  **nos 5 últimos é a festa** (2026-11-18c, pedido do dono: "ficar louco de
  cor para avisar que está chegando a hora"): tela, anel, número e botões
  trocam juntos entre as cores de `Cores.FESTA` (o fim do descanso e a
  marca: vermelho, laranja, amarelo, rosa, roxo) a cada `FESTA_MS`, com
  ondas saindo do centro e o número pulsando a cada segundo. Todos leem o
  mesmo relógio (`SystemClock.uptimeMillis`), e o tique da tela anda a
  60 ms nos 10 últimos segundos: as cores trocam no mesmo instante. Com o
  "+30 s" alongando o
  anel em vez de reenchê-lo (`anotarTotal`); procurando o celular, um arco
  girando; no fim, dourado. Fundo com uma luz na cor do momento. Botões em
  pílula com degradê (o ✓ FEITO na cor da marca; **dourado** quando a carga
  ajustada passa do recorde, `rec` do painel, com "🏆 NOVO RECORDE!"). A cada
  série que entra no celular (do pulso, da voz ou do ✓ de lá), um clarão com
  duas ondas e "✓ SÉRIE FEITA" (`celebrar`, uma segunda instância do
  `Palco` por cima, sem pegar toque), com vibração; "🏆 RECORDE!" e "🎉
  TREINO COMPLETO!" têm vibração própria. **No modo ambiente nada disso**: fio
  cinza parado, fundo preto (tela OLED). A animação só roda com a tela à vista
  (`vivo`, ~30 quadros por segundo). **Não validado num relógio**: compilado
  pelo Actions, conferido só no código.
- **Tudo se atualiza sozinho** (2026-11-22g, pedido do dono: "sempre que houver nova atualização, ele já atualiza automaticamente relógio e app do celular"):
  - **O site** (`podeAtualizarSo`): achada a versão nova, aplica sozinho em 1,2 s com "⬆ Atualizando sozinho…", só fora de treino, prova (`vivos`), resumo animado e janela, numa das abas de consulta e com a página à vista. No treino, a faixa diz que entra quando ele acabar. Recarregou e continuou velha (o Pages servindo a cópia velha): não tenta de novo por 10 min (`treinolivre:autoAtualizou`). O `atualizarApp` deixou de apagar `treinolivre-voz`, `-midia` e `-falas` (90 MB da narração a cada versão).
  - **O app do celular** (`AtualizaSozinho.kt`, só na versão direta; na loja é um vazio): um `JobService` (`TrabalhoAtualizar`) confere a cada 3 h e ao abrir o app (no máximo 1×/h) o número do "latest" (o desvio `…/android-N/…`), baixa a versão nova em silêncio (`files/auto.apk`, uma vez por versão) e instala **só com a tela apagada e sem Jarvis do bolso, corrida ou instalador do relógio** (instalar fecha o app); senão tenta de novo em 15 min. No Android 12+ vai sem perguntar (`USER_ACTION_NOT_REQUIRED`: vale porque quem instalou a versão de antes foi o próprio app); quando o Android ainda pede (a primeira vez, ou app instalado pelo navegador), `StatusAutoAtualizar` põe a notificação "versão N pronta: toque para atualizar". Sem "instalar desta fonte", uma notificação por dia leva ao `AtualizarApp`.
  - **O relógio** segue o caminho de antes (`CelularAtualizado` → `talvezAtualizar`), agora **só com a tela do celular ligada** (a instalação do celular acontece de madrugada, e a tela de atualizar acenderia no pulso de quem dorme); a conferida de 3 em 3 h pergunta a versão do relógio com o celular em uso. Exige o relógio já pareado uma vez (o código de 6 números).
  - **Não validado num aparelho** (a instalação sem toque e o job de verdade).
  - **Nunca no meio de um exercício** (2026-12-06d, regra do dono: "quem estiver
    fazendo qualquer exercício não pode perder o progresso"). No site,
    `EXERCICIO_ATIVO` (`marcarExercicioAtivo`; o `marcarCardioAtivo` entra nele, e a
    aula guiada marca "aula") e `temPercursoVivo()` somam ao `algoVivo`: a
    atualização sozinha espera, e durante o exercício a faixa não mostra o botão
    Atualizar (no treino, diz que entra quando acabar). No Android,
    `AtualizaSozinho.seguro` também barra com o `GpsService` ligado, com a aba à
    vista, e com uso nas últimas 2 h (`SEM_USO_MS`; `Canal.marcarUso` a cada
    aparecer/sumir da aba e na `AberturaActivity`). **Atividade nova com progresso
    na tela entra no `marcarExercicioAtivo`.**
- **Atualizar com um toque** (pedido do dono, 2026-11-13b: "a atualização é
  complicada demais para os usuários comuns; só cliques"). O caminho antigo
  (Instalar no relógio agora → Já pareei antes, com a Depuração por Wi-Fi
  ligada à mão) virou automático:
  - **O celular sabe a versão do relógio**: a cada abertura, a tela do relógio
    manda `/treino/versao` (o `versionCode` dele); o `OuvinteRelogio`
    guarda em `relogio`/`versao` e responde `/treino/celular` com o do
    celular (0 na versão da loja, que a Play Store atualiza). O site recebe
    `rv=` (o número do relógio, `RELOGIO_NO_PULSO`); celular mais novo que o
    relógio (os dois saem no mesmo build) = `RELOGIO_DESATUALIZADO`.
  - **Onde aparece**: "⬆ Atualizar o relógio" no topo do assistente de instalar
    (sempre que já foi instalado; em destaque com versão nova), a linha "⬆ O
    app do relógio tem versão nova" no cartão 🔒 do treino, e **"⬆ Atualizar o
    app" no próprio relógio** (dourado, embaixo).
  - **O modo automático do instalador** (`treinolivre://instalar-relogio?auto=1`,
    `LINK_ATUALIZAR_RELOGIO`): já pareado, esconde os passos e mostra só o
    andamento; abre no relógio a **tela de atualizar** (`PreparaAtualizacao`,
    `treinolivre://relogio-atualizar`, pelo `RemoteActivityHelper`) e tenta
    de novo a cada falha por até 6 minutos, com o arquivo baixado uma vez só.
    Sem pareamento, cai no passo a passo de sempre (o código é uma vez só).
  - **A tela de atualizar no relógio** pede a rede Wi-Fi (`WifiDoRelogio`,
    `requestNetwork`: com o Bluetooth, o Wear OS deixa o Wi-Fi desligado),
    **liga a Depuração ADB e a por Wi-Fi ela mesma** (`adb_wifi_enabled`,
    com `WRITE_SECURE_SETTINGS`) e manda o endereço do relógio ao celular
    (`/treino/atualizar` → `Relogio.dicaHost`, o primeiro endereço que o
    instalador tenta, e onde ele procura a porta). Sem a permissão, um botão
    "Abrir as opções" leva às Opções do desenvolvedor.
  - **A permissão** só se dá pelo ADB: ao instalar, o celular roda `pm grant
    br.com.treinolivre.app android.permission.WRITE_SECURE_SETTINGS` e
    desliga a Depuração por Wi-Fi de novo (`settings put global
    adb_wifi_enabled 0`: na próxima vez o relógio liga sozinho). A permissão
    fica até o app ser desinstalado. **Então a primeira atualização para esta
    versão ainda precisa da Depuração por Wi-Fi ligada à mão; da seguinte em
    diante, é só o toque.**
  - Pelo relógio: o "⬆ Atualizar o app" abre a tela de atualizar, que manda o
    endereço; o celular abre o instalador sozinho com "Aparecer sobre outros
    apps", ou mostra a notificação "⌚ Atualizar o app do relógio" (um toque).
  - **O relógio acha a própria porta** (2026-11-18b, o dono, com print de um
    endereço digitado errado, "192.168.176..28": "sem precisar digitar IP").
    A tela de atualizar, com a depuração ligada, bate em cada porta de 30000
    a 49999 **no próprio endereço** (porta fechada responde na hora, ali é
    rápido; o app do relógio ganhou a permissão INTERNET) e manda as abertas
    em `/treino/portas` ("ip|p1,p2"; caminho à parte porque o celular
    antigo lê o `/treino/atualizar` inteiro como endereço). O celular guarda
    em `Relogio.dicaPortas`, espera até 20 s por elas e tenta essas primeiro.
    **Já pareado, abrir o instalador é sempre o modo automático**: os campos
    de endereço só aparecem se falhar. O endereço digitado é limpo
    (`limparEndereco`: ponto dobrado, vírgula, espaço) e, se não for
    endereço:porta, ignorado com aviso. A primeira vez continua pedindo o
    código de 6 números: é a segurança do Android, sem jeito de pular.
  - **Sem toque nenhum** (2026-11-18e, pedido do dono: "quando a atualização
    for para o celular e o relógio, já busque o relógio e atualize sem
    apertar mais nada"). O celular atualizado (`CelularAtualizado`,
    `MY_PACKAGE_REPLACED`) pergunta a versão ao relógio
    (`/treino/qual-versao`, que o `AlertaRelogio` responde sem abrir
    tela); sem resposta em 9 s (o app do relógio antigo não sabe responder),
    abre o app no relógio, que diz a versão ao abrir. Toda versão que chega
    passa por `Relogio.talvezAtualizar`: relógio mais velho, celular já
    pareado e nenhum treino em andamento → abre a tela de atualizar no
    relógio, que puxa o instalador automático. No meio do treino espera: o
    `BolsoService` chama de novo ao encerrar. Uma tentativa a cada 3 h por
    versão (`autoVersao`, `autoEm`). O instalador abre sozinho só com
    "Aparecer sobre outros apps"; sem ela, é a notificação de um toque.
  - **Não validado num relógio**: o `adb_wifi_enabled` escrito pelo app, o
    `requestNetwork` do Wi-Fi, a tela aberta pelo celular, a procura da
    porta no próprio relógio e a atualização sem toque.
- **Os relógios e celulares Xiaomi** (avaliação de 2026-11-20e, pedido do
  dono, que vai testar um 13T Pro com um relógio Xiaomi; o relatório inteiro
  está em **`android/XIAOMI.md`**). Só o **Xiaomi Watch 2 e o 2 Pro** são Wear
  OS (têm Play Store) e instalam o app do relógio; ligam ao celular pelo **Mi
  Fitness**. Os Watch S (S1 a S5), Redmi Watch e Smart Band rodam o Xiaomi
  Vela (HyperOS), que só aceita "quick apps" em JavaScript, distribuídos por
  parceria com a Xiaomi: o app no pulso ali seria um segundo app, do zero, e
  depende dela. Com eles vale a Conexão Saúde (o Mi Fitness grava quando
  sincroniza) e o batimento ao vivo nos que transmitem (Watch S4 41 mm, Smart
  Band 10; a 9 não). No assistente do relógio: "Xiaomi Watch 2 / 2 Pro"
  (Wear OS, `app: "Mi Fitness"`) e "Xiaomi Watch S, Redmi Watch, Smart Band"
  (`xiaomi: true`, o cartão de quem não instala, com o caminho do Mi Fitness);
  as tabelas `COMPAT_CELULAR` e `COMPAT_RELOGIO` dizem o mesmo. O "Testar a
  conexão" do celular (`FundoActivity`) mostra os botões do app que liga o
  relógio que estiver instalado (`COMPANHEIROS`: Galaxy Wearable, Mi Fitness,
  Pixel Watch, Wear OS; o manifesto os declara em `<queries>`).
- **Xiaomi e outros celulares que barram o segundo plano** (2026-11-19a,
  relato do dono: Galaxy S26 + Watch 8 perfeito; **Redmi Note 13 Pro+ com
  Galaxy Watch 6** instalou e o relógio ficou em "Procurando o celular…").
  O relógio chama o celular por mensagem, que o Google Play Services entrega
  acordando o `OuvinteRelogio`; Xiaomi (MIUI/HyperOS), Oppo, Realme, Vivo,
  Huawei, Honor e outras barram esse acordar sem o **Início automático**.
  - **Com o treino aberto, o `BolsoService` também ouve** por um ouvinte vivo
    no próprio processo (`OuvidoRelogio.ligar`, `MessageClient.addListener`),
    que nenhuma marca barra. A mensagem pode chegar pelos dois caminhos: o
    corpo do antigo `onMessageReceived` virou `OuvinteRelogio.tratar`, e
    `OuvidoRelogio.primeiraVez` (nó, requestId, caminho, tamanho) só deixa
    passar uma vez.
  - **Abrir o app pelo ícone sem treino** publica o painel "desligado"
    (`AberturaActivity`): o painel vai do celular ao relógio, caminho que
    ninguém barra, e o relógio sai do "Procurando" para "Comece o treino".
  - **A tela que leva ao Início automático** (`FundoActivity`,
    `treinolivre://relogio-fundo`): os atalhos de cada marca (Segurança do
    Xiaomi, ColorOS, Vivo, Huawei, Honor, Asus) e a bateria sem restrição, com
    as configurações do app de reserva. Abre sozinha no fim da instalação do
    relógio nessas marcas (uma vez, `fundoVisto`). O site sabe a marca pelo
    `fab=` (`Site.endereco`, `FABRICANTE_APP`, `CELULAR_BARRA_FUNDO`) e
    mostra o cartão "📱 Celular Xiaomi: falta um passo" no assistente do
    relógio; o 🆘 ganhou "O relógio fica em Procurando o celular".
  - **O relógio diz o que fazer**: pediu o estado, o celular está conectado e
    nada voltou em 8 s (`semResposta`) → o aviso fala do Início automático.
  - **Testar a conexão** (2026-11-19b, o dono: "fiz todas as configurações e
    ainda não conectou"). A `FundoActivity` virou a tela de diagnóstico de
    todo Android (o cartão "🔎 Testar a conexão com o relógio" do assistente
    aparece sempre): pergunta os nós conectados (`NodeClient`; vazio =
    Bluetooth, Galaxy Wearable ou Play Services), manda `/treino/ping` e
    espera 8 s o `/treino/pong` do `AlertaRelogio` (sem resposta = o app do
    relógio falta ou está velho). O texto diz o que fazer em cada caso.
  - **O relógio dizia o motivo errado**: o "Celular desconectado" era escrito
    e o `mostrar()` o apagava na hora com "Abra o Treino Livre no celular".
    Hoje `semNo`, `semPlay` e `semResposta` (com o nome do celular
    conectado) ficam guardados, e o relógio chama o celular de novo a cada
    10 s enquanto não chega painel (`chamarDeNovo`).
  - **Quais marcas funcionam** (`COMPAT_CELULAR`, `COMPAT_RELOGIO`, o
    "📋 Quais celulares e relógios funcionam" do assistente): relógio Wear OS
    3+ com celular Android com os serviços do Google; Xiaomi, Oppo, Vivo,
    Asus, Huawei com Google pedem o Início automático; Huawei sem Google,
    iPhone, Galaxy Watch 3 (Tizen) e Apple Watch não.
  - **"Nenhum celular conectado" no Redmi** (2026-11-19c, foto do dono com o
    relógio na versão 19b): o `NodeClient` do relógio não vê celular nenhum,
    então a falha é na ligação do Galaxy Wearable / Google Play Services, antes
    do Treino Livre. No Xiaomi esses apps também são barrados em segundo plano:
    o relógio, o teste do celular (com botões para o Galaxy Wearable e a
    bateria dele e do Google Play Services) e o 🆘 mandam liberar o Galaxy
    Wearable, o plugin do relógio, o Samsung Accessory Service e o Google Play
    Services, e lembram que relógio de outro celular precisa ser restaurado.
  - **Validado no Redmi Note 13 Pro+ com o Galaxy Watch 6 (19/11/2026)**:
    depois de liberar o Galaxy Wearable, o plugin do relógio, o Samsung
    Accessory Service e o Google Play Services no Xiaomi, o relógio conectou e
    marcou as séries ("funcionou tudo", o dono).
    E no Galaxy S26 Ultra com o Watch 8 continuou funcionando com a 19c.
- **Outras marcas** (2026-11-13a): o assistente de instalar começa com **"Qual
  é o seu relógio?"** (`MARCAS_RELOGIO`, guardado em
  `treinolivre:relogioMarca`): Galaxy Watch, Pixel Watch e "outro com Wear
  OS" mudam o caminho do modo de desenvolvedor (5 toques na Versão do software
  no Galaxy; 7 no Número da versão nos outros) e o do Wi-Fi
  (`passosRelogioDa`), e o nome do app que liga o relógio ao celular nas
  mensagens (`comAppDoRelogio`). Garmin, Amazfit, Huawei, Polar, Coros e
  pulseiras não instalam app de fora: o cartão leva ao batimento ao vivo e à
  Conexão Saúde. Apple Watch: o cartão diz que não dá. Quem já tinha começado
  a instalar entra como Galaxy Watch.
- **A hora ao segurar a tela** (`HoraGeleia.kt`, pedido do dono,
  2026-11-20d e 20f: "durante o treino não vejo a hora"). **Enquanto a pessoa
  segura a tela** (380 ms parado, `SEGURAR_MS`, em qualquer lugar, até em cima
  de um botão), aparece a hora; **ao soltar, volta o treino**. Não é um toque:
  a primeira versão (20d) usava um toque num lugar vazio, e o dono pediu
  segurar, porque um toque é comando do treino. Ao completar o tempo, o
  `dispatchTouchEvent` manda um ACTION_CANCEL ao que está embaixo (o botão
  não dispara, a rolagem para) e engole o resto do gesto; arrastar antes disso
  é rolar a tela e não conta. **O desenho é o da máscara que o dono mandou**:
  quatro números enormes (horas em cima, minutos embaixo) vazando da tela, com
  um contorno preto entre um e outro, e uma bolha translúcida com o dia. A fonte
  é a **Bodoni Moda Black Italic** (OFL, `res/font`, crédito no `LICENSE` e o
  texto em `android/relogio/FONTE-OFL.txt`): a da Samsung não é livre, e esta
  foi a mais parecida entre as livres (Abril Fatface, Playfair, Rozha, Gloock,
  DM Serif ficaram de fora). Os números são esticados na largura (`LARGURA`
  1,18) e endireitados um pouco (`INCLINACAO`); o tamanho e as posições
  (`TAMANHO`, `COLUNAS`, `LINHA_CIMA`, `LINHA_BAIXO`) saíram de sobrepor
  os números à foto do modelo num protótipo em canvas. **A esfera** ("a fonte
  parece montada sobre uma esfera"): os números são desenhados numa camada
  (`camada`, um Bitmap do tamanho da tela) e a camada é curvada por
  `drawBitmapMesh` (`malha`, 28×28): o ponto à distância d do meio vai para
  d + `ESFERA`·(sin(dπ/2) − d), com `ESFERA` 0,6; a borda ganha sombra e o
  alto à esquerda um brilho, só nos números (SRC_ATOP). A camada só é
  redesenhada quando a geleia muda (`chave`). O preenchimento é o degradê da
  marca, um só para a tela inteira. **A geleia**: cada número entra de um em
  um, passa do ponto e treme achatando e esticando (`sx = 1 − w`, `sy = 1 +
  w`), preso no canto perto do meio; os minutos dão um tremidinho a cada
  segundo; ao soltar, se achatam e somem. **A bolha e a bolinha laranja** ficam
  onde estão no modelo: o dia da semana em cima e o dia embaixo; no descanso,
  "DESCANSO" e o tempo que falta, na cor dele (`infoDaHora`); a bolinha pulsa
  a cada segundo. **No modo ambiente a hora fica na tela**, parada, só no
  contorno cinza, com o descanso em minutos na bolha. Horas em 12 ou 24 h
  conforme o relógio. **Não validado num relógio**: compilado pelo Actions.
  **Depois do teste no pulso (2026-11-20l)**: funcionou, mas os números vazavam
  da tela e não dava para ler a hora, e o dedo ficava na frente. Hoje os quatro
  números cabem inteiros (`TAMANHO` 0,34, `ESFERA` 0,25, `COLUNAS` com a linha
  de baixo um pouco à direita por causa do itálico; conferido num protótipo em
  canvas com a fonte e a esfera de verdade), o dia vai numa linha só em cima
  ("SEX.  20", ou "DESCANSO 0:45"), e **ao soltar o dedo a hora fica 2 s**
  (`FICA_MS`, `soltar`); um toque nesse meio tempo a fecha e não chega ao
  botão embaixo (`engolir`). **A pressão ao soltar** (2026-11-20m, pedido do
  dono: "ação e animação para ver as horas antes de voltar ao treino"; ele
  sugeriu balanço ou pressão pontual, e foram as duas): no ponto em que o dedo
  saiu, a esfera afunda e volta passando do ponto, amortecendo (`deformar`: os
  pontos da malha puxados para ali por uma gaussiana de 0,38 da tela, força
  0,32·e^(−3,4t)·cos(2π·2,3t)), e a tela toda estica e achata (±7%, 1,7 vez
  por segundo) até parar em 1,6 s. A malha viva só é refeita enquanto dura. Um
  fio no degradê da marca corre na borda e se apaga nos 2 s (o tempo até o
  treino voltar), e o pulso sente um "tum-tum" curto.
  **O desenho virou o do modelo azul** (2026-11-20n, o dono: "preencha melhor a
  tela igual ao modelo"): cada número com a mesma altura (`ALTURA` 0,45 da
  tela; a Bodoni tem algarismos de alturas diferentes, e cada um é escalado),
  retos (`INCLINACAO` 0,2 desfaz o itálico, `LARGURA` 1,3), encostados numa
  cruz preta fina no meio (`CRUZ_ESQ`/`CRUZ_DIR`, `LINHA_CIMA`/`LINHA_BAIXO`),
  vazando pelas bordas, esfera leve (0,2), e a bolha do dia de volta onde está
  no modelo. Conferido num protótipo em canvas com a fonte e a esfera de
  verdade (10:27, 23:59, 08:48). **2026-11-20o** (o dono: "pode ser melhor
  ocupada, e 3,5 s depois de soltar, com a animação nesse período"): `ALTURA`
  0,48, `LARGURA` 1,38, a cruz mais fina, esfera 0,22 (0,53 e 1,5 também foram
  provados e deixavam o 3, o 5 e o 9 irreconhecíveis); `FICA_MS` 3,5 s, e a
  geleia segue o tempo todo: o afundar amortece em ~1,5 s e depois um balanço
  leve continua, parando nos últimos 0,4 s antes de a hora sair. **2026-11-20p** (o dono: "pode
  ser melhorado um pouco, ajuste esse tamanho"; no print, os números cortados
  no meio da geleia): `ALTURA` 0,44, `LARGURA` 1,3, esfera 0,2, e a geleia
  com metade da força (o afundar e o balanço esticavam os números para fora
  da tela).
- **O visual do resumo na tela do treino** (2026-11-22e, pedido do dono): a
  letra de letreiro do app (Rammetto One, convertida do `fonte-resumo.woff2`
  para `res/font/letreiro.ttf`, OFL em `android/relogio/LETREIRO-OFL.txt`)
  no nome do exercício, nos números da carga, das repetições e do tempo e no
  descanso, por `TextoJogo` (o contorno preto **atrás** do preenchimento,
  inclinado, e o degradê amarelo-laranja-rosa nos números); a linha de cima em
  ciano (#4DEBFF), o selo da série e o ✓ FEITO / ■ TERMINEI na mesma letra, e o
  fundo do `Palco` no roxo-escuro do resumo (#0B0418), não no preto (o modo
  ambiente continua preto). **A bolinha laranja da hora saiu**: no mostrador
  ela avisa notificação, e ali não avisava nada (pedido do dono). **Não
  validado num relógio.**
- **A hora é uma bola de água** (2026-11-20r, o dono: "uma esfera muito
  gelatinosa, quase uma água, onde o número está projetado em cima e se
  move"). Os números são uma figura colada na esfera: o ponto d da figura
  vai para a bola em d + água (`aguaX`, `aguaY`), então a água desliza
  e os números correm sobre a curva, apertando na borda; estica e achata
  (`estica`); e até `ONDAS` (4) ondas andam pela superfície a 1,1 raio por
  segundo, cada uma com um afundar no ponto em que nasceu. Molas moles
  (k 38, ~1 Hz, uns 3 s para acalmar). A bola chega caindo com uma onda do
  meio; soltar o dedo afunda ali e solta onda; o braço (`empurrar`, pelo
  `aoTranco` da Gelatina) e o pulso inclinado (`gravidade`, pelo
  `aoInclinar`, `PENDE_AGUA` 0,07) mexem a água. A malha (36×36) é refeita
  a cada quadro enquanto a hora está à vista. As molas da tela do treino
  (`Gelatina`) ficaram mais moles também (k 60). Conferido num protótipo em
  canvas com a fonte e a mesma conta. **Não validado num relógio.**
- **A tela inteira é uma esfera de gelatina** (`Gelatina.kt`, 2026-11-20q,
  pedido do dono: "todo o layout nesse estilo de esfera gelatinosa, com
  variação pelo acelerômetro: chacoalha, balança, sofre pressão"). Um
  FrameLayout envolve o palco, a rolagem e a frente (a comemoração e a hora
  ficam fora). No Android 13+ um shader AGSL (`RuntimeShader`, como
  `RenderEffect`) curva o conteúdo com a conta da hora (`ESFERA` 0,13,
  menor por causa do texto), escurece a borda e põe um brilho; molas
  sub-amortecidas movem o meio (a borda fica presa): a **gravidade** do
  acelerômetro faz pender (`PENDE` 0,035 do raio), o **tranco** do braço
  (o que sobra da gravidade filtrada) empurra pela inércia e estica/achata,
  o **toque** afunda no ponto do dedo, e `sacudir` (cada série, mais forte
  no recorde e no fim) chacoalha. O toque é corrigido pela mesma conta
  (`fonte`), sem a pressão. Shader que não compila cai no jeito antigo; no
  Wear OS 3 a física move e estica a view (translation/scale). Ambiente:
  sensor desligado, sem efeito; parado, o quadro para de ser pedido.
  Conferido só num protótipo em canvas com a mesma conta sobre um print do
  relógio. **Não validado num relógio.**
- **O relógio abre junto com o celular** (2026-11-20p, pedido do dono:
  "chamar sempre o relógio quando a tela do celular estiver no Treino Livre").
  `Relogio.chamarRelogio` (no máximo uma vez por minuto) abre a tela do
  treino no relógio ao abrir o app (`AberturaActivity`) e a cada cópia do
  treino que a página manda ao `BolsoService` com a tela do celular ligada
  (cada ✓). Na atualização, o instalador pede a tela de atualizar a cada 12 s
  enquanto espera o endereço (o pedido com o relógio apagado se perdia), e o
  relógio com a tela do treino aberta abre a de atualizar sozinho ao receber
  `/treino/progresso`. **Não validado num relógio.**
  **2026-11-20s** (o dono: "o app do relógio não está abrindo junto"): o
  `AberturaActivity` só roda com o app aberto do zero, e voltar pelos
  recentes ou pelo ícone não passava por ele. Hoje o callback da sessão do
  Chrome (`Canal`, `TAB_SHOWN` e `NAVIGATION_FINISHED`) chama o
  relógio sempre que a aba do Treino Livre aparece (só no caminho com a
  sessão; o `TwaLauncher` de reserva não tem callback). No relógio, a
  tela chamada (`relogio-tela`) acende a tela (`setTurnScreenOn`):
  apagado, ela abria por trás do mostrador. O resultado de cada chamada fica
  em `relogio`/`chamada` e no log, e o "Testar a conexão" ganhou "⌚
  Abrir o app no relógio agora" com a resposta. A hora ao segurar ficou
  5 s depois de soltar (`FICA_MS`).
- **O relógio em outro Wi-Fi** (2026-11-20t, diagnóstico do dono: Xiaomi em
  192.168.1.x, Galaxy Watch em 192.168.5.x, o roteador do celular ligado, e o
  instalador repetindo a mesma mensagem a cada 30 s para sempre). Hoje a
  rede diferente é um resultado próprio (`"rede"`, `redeRelogio`): o
  instalador para, diz no celular e no relógio qual Wi-Fi escolher (o nome do
  Wi-Fi do celular, `nomeWifi`, com `ACCESS_WIFI_STATE` e a localização;
  e o roteador do celular, se ligado, `roteadorLigado`) e espera até 10 min
  (`esperarRede`, `conferirRede` a cada 2 s): o relógio manda o endereço
  a cada 5 s e a cada troca de rede, e o primeiro que o celular alcança
  (`alcancavel`, inclui o roteador do celular) continua a instalação
  sozinho. No relógio, a etapa `rede` mostra o texto, "📶 Abrir o Wi-Fi"
  (`ACTION_WIFI_SETTINGS`) e "Wi-Fi trocado: avisando o celular". **Não
  validado num aparelho.**
- **O celular se atualiza sozinho** (2026-11-20k, relato do dono: o site
  dizia "há o 143: atualizar", ele baixava, instalava e continuava no 141).
  O APK 143 publicado estava certo (mesma assinatura, `1.143` no
  manifesto, o link `latest` levando a ele): o que falhava era a pasta
  Downloads, com vários `treino-livre (1).apk` de mesmo nome, e o aberto era
  um velho. Hoje: **`AtualizarApp`** (`treinolivre://atualizar-app`, só na
  versão direta; na loja abre a Play Store) baixa a última versão para dentro
  do app com a porcentagem, confere o número pelo caminho do `latest`
  (`android-N`), e entrega ao instalador do Android pelo `PackageInstaller`
  (permissão `REQUEST_INSTALL_PACKAGES` só no `src/direto/AndroidManifest.xml`;
  a primeira vez pede "Permitir desta fonte"). O release ganhou o mesmo APK com
  o número no nome (`treino-livre-N.apk`), e o `LINK_APK` aponta para ele
  (`APK_ATUAL` sai do número escrito no `LINK_APK`: **a cada publicação que mexe em `android/`, suba os dois números do link**): **o arquivo
  `treino-livre-N.apk` só existe do 145 em diante**, e nos minutos entre o site
  publicar e o Actions terminar o link dá 404. Do 145 em diante
  (`linkAtualizarCelular`), "atualizar" chama o `AtualizarApp`. E o
  instalador do relógio, sem anúncio na rede nem endereço do relógio, **procura
  entre os aparelhos ligados** nas redes do celular (`aparelhosNaRede`: bate
  numa porta fechada de cada endereço de redes /22 a /29, fora dos dados
  móveis; "recusado" é aparelho vivo; até 8), soltando o Wi-Fi antes para o
  roteador do celular ficar ao alcance.
- **A porta certa primeiro** (2026-11-21m, diagnóstico do dono: "está
  demorando", parado em "Conectando ao relógio (10.185.225.28:33195)"). O
  relógio manda as portas abertas dele (três ali), só uma é a de conectar, e
  cada porta errada esperava os 15 s do prazo. Hoje o instalador sonda cada
  uma antes (`sondarAdb`: um "CNXN" do ADB numa conexão à parte, 1,5 s; a de
  conectar responde STLS) e tenta primeiro as que responderam como ADB, depois
  as mudas; as que responderam outra coisa ficam de fora (`ordenarPorSonda`,
  que devolve a lista inteira se nada servir). A sonda vai no diagnóstico.
  **Não validado num relógio.**
- **"Há o 170" e "já está na mais nova" ao mesmo tempo** (2026-11-21g,
  print do dono). O push no `main` publica o site e dispara o Actions juntos:
  por uns 4 min o site já anuncia o N (`APK_ATUAL`) e o "latest" do GitHub
  ainda é o de antes, e o `AtualizarApp` dizia "Você já está na versão mais
  nova". Hoje o link leva a versão anunciada (`atualizar-app?v=N`,
  `linkAtualizarCelular`), e o app, vendo o "latest" abaixo dela, diz "A
  versão N está saindo agora" e confere de 20 em 20 s (até 12 min), sem cache
  (`useCaches = false`). O app 168 e anteriores não sabem esperar: neles,
  tentar de novo depois de uns minutos.
- **O painel da atualização** (2026-11-20j, relato do dono com o
  diagnóstico: o relógio parado em "O celular está instalando…" e o celular
  com uma linha "Conectando…" para cada uma de **mais de mil portas**). A
  busca de portas do relógio antigo batia no próprio endereço sem dizer a rede,
  e o Wear OS mandava pelo Bluetooth do celular, que aceita toda conexão. Hoje:
  o relógio procura em **127.0.0.1** (a depuração escuta em todos os endereços
  dele; o pedido nem sai do aparelho), confirma pela rede Wi-Fi
  (`WifiDoRelogio.rede`, `socketFactory`) e não manda lista com mais de 6;
  o celular descarta lista com mais de 6 ao receber (`/treino/portas`) e o
  `acharPortas` dele descarta mais de 12; o endereço guardado de outra rede
  fica de fora (`alcancavel`: no relato, 192.168.176.28 de outro dia, com o
  relógio em 10.185.225.28); e as tentativas de conectar têm teto
  (`maxTentativas`: 12 com código, 10 pareado, **4 sem pareamento**, e aí já
  pede o código). **O painel**: no celular, a porcentagem grande, a barra e as
  etapas (✓ feito, ▶ agora, ✗ onde parou: baixar, achar, parear, conectar,
  enviar e instalar, pronto), por `andar(pct, etapa, texto)`, com o
  download e o envio medidos em bytes; o mesmo vai ao relógio por
  `/treino/progresso` ("pct|etapa|texto", `Relogio.progresso`, a cada
  1,2 s ou na troca de etapa). No relógio (`PreparaAtualizacao`), tudo no
  centro: um anel na borda (`AnelAtualizacao`) com a porcentagem no meio,
  a etapa e a lista (Wi-Fi, depuração, porta, celular trabalhando, instalado);
  os primeiros 15% são do relógio, o resto do celular. **Nunca parada
  calada**: sem notícia do celular em 45 s (ou 90 s no meio) diz o que fazer e
  mostra "Tentar de novo"; com "codigo" mostra "Abrir a Depuração". O app do
  relógio antigo não tem o painel: a primeira atualização para esta versão
  ainda é pelo código. **O painel do celular** (2026-11-20n: "não está bem
  enquadrado"): o mesmo anel do relógio (`AnelPct`) com a porcentagem no
  meio, o painel no meio da tela quando é só ele, e a tela fora das barras do
  Android (o Android 15 desenha por baixo delas, e o título saía cortado);
  a tela de atualizar o celular (`AtualizarApp`) ganhou a mesma moldura.
- **Botões com ação** (2026-11-20i, pedido do dono: "mais ação nos botões
  da configuração do relógio com o celular, e em todos os botões do
  relógio"). No relógio, todo botão (`botao()` da `TelaRelogio`) afunda no
  toque, vibra 18 ms e volta com mola (Overshoot); o clique segue igual. No
  celular, `Acao.vivo` faz o mesmo nos botões do instalador e do "Testar a
  conexão" (`FundoActivity`), e `Acao.pulsar` faz o principal respirar
  (os pulsos param enquanto o dedo aperta: os dois mexem na escala). No site,
  as telas de conectar (`InstalarRelogio`, `GuiaConectar`) têm a classe
  `vivo` (o toque afunda e acende) e `vibrarToque`; o botão de cada passo, o
  de atualizar o relógio e o de baixar o app pulsam (`btn-pulsa`). Movimento
  reduzido desliga o pulso e o afundar.
- **A tela de cada relógio** (2026-11-20f, pedido do dono: "adapte a tela para
  cada modelo de relógio"). Pelo `isScreenRound` e pela largura: na redonda,
  a margem de 13% deixa a borda para o anel; na quadrada ou retangular (Oppo
  Watch, alguns Fossil e Mobvoi), 5%. O texto da tela do treino acompanha o
  tamanho (`escala` = largura em dp ÷ 225, entre 0,84 e 1,15: o Galaxy Watch
  de 44 mm é o padrão, o de 40 mm e o Pixel Watch ficam um pouco menores). A
  hora: na redonda, o desenho num quadrado do menor lado; na retangular, os
  números ocupam a tela toda na proporção dela. As pulseiras (Smart Band,
  Galaxy Fit) e os relógios sem Wear OS não rodam o app (ver `android/XIAOMI.md`).
- **Sem o celular, o relógio segue sozinho** (`SemCelular.kt`, pedido do
  dono, 2026-11-17b: "acabou a bateria do celular e o treino no relógio não
  deu continuidade"). Cada painel leva a **cópia do treino** (`copia`, montada
  por `copiaRelogio` no motor do bolso: cada exercício com uid, nome, tempo,
  aeróbico, descanso, recorde, pulado, bi-set e as séries), e o relógio a
  guarda. Sem o celular, ele anota com **as mesmas regras do motor**
  (`alvoDaSessao`, sem descanso antes do drop, entre os parceiros do bi-set
  e depois da última série), conta o descanso, vibra aos 10 s e no fim
  (era o celular que avisava), e guarda tudo (`semCelular` no aparelho: o app
  pode ser reaberto no meio). Mostra "📴 Sem o celular: o relógio anota
  sozinho (N para entregar)".
  - **Quando entra**: um toque sem celular conectado, um ✓ sem resposta em 6 s
    ou respondido "sem treino" (o mesmo toque é aplicado no relógio), ou o
    botão **⌚ Continuar no relógio**, que aparece quando o celular voltou sem o
    Jarvis ligado (o `desligado` com `semJarvis`, do `OuvinteRelogio`). Não
    entra sozinho nesse caso porque "sem treino no celular" também é quem tocou
    em Finalizar treino lá.
  - **Cada série leva um id** (`k`) desde o toque: o ✓ que ficou sem resposta e
    foi anotado no relógio não entra duas vezes se o celular o tiver recebido
    (`vistosK` no motor; `vistos` da página).
  - **A entrega**: a cada 10 s o relógio procura o celular e manda
    `/treino/sem-celular` (`{ ev, foco, da }`). O `OuvinteRelogio` guarda
    (`relogioPend`, `guardarDoRelogio`) e responde `/treino/sem-celular-ok`
    com os ids e se o Jarvis está ligado. Ligado, `incorporarRelogio` passa
    pelo motor (`bolso.deFora`) e segue o caminho de sempre (canal cifrado ou
    `#bolso=`); o painel novo devolve o relógio ao celular. Sem o Jarvis, uma
    notificação "⌚ Toque para levar ao treino" (`avisarRelogio`) leva pelo
    `#bolso=` (`tirarPendentes` junta o `relogioPend`), e a próxima cópia
    da página também o incorpora.
  - **Painel velho não tira o relógio do modo sem celular**: só um painel com
    `agora` depois da hora em que ele ficou sozinho, ativo e com tudo entregue.
  - O aeróbico sem o celular só marca a série (não há esteira nem ▶ para medir).
  - Coberto por `teste-bolso.js` (a cópia, o id que volta, o que entra, os
    vistos). **Não validado num relógio**: o `SemCelular` foi conferido só no
    código e compilado pelo Actions.
- **O relógio abre sozinho** quando o treino começa no celular (pedido do
  dono, 2026-11-11b: "sempre que estiver usando o app no celular ele já abre
  também no relógio"): o `BolsoService`, ao ligar, chama
  `Relogio.abrirNoRelogio` (`RemoteActivityHelper`, de
  `wear-remote-interactions`), que abre `treinolivre://relogio-tela` em
  todo relógio conectado com o app. Uma vez por treino (o serviço liga no
  Começar ou no primeiro ✓, e desliga no Finalizar).
- Coberto por `teste-bolso.js` (o painel, o ✓ com a carga ajustada, o
  recorde, +30/−15/pular, desfazer, próximo, prancha, valor absurdo, pulado,
  fim). **Não validado num relógio**: a sessão na nuvem não monta APK, e nem
  um Galaxy Watch de verdade nem o emulador de Wear OS foram usados.

## O coração no treino, pela curva do relógio (`analiseCoracao`, `CoracaoNoTreino`, 2026-11-21j)

Pedido do dono: "use os dados do relógio na saúde do celular para registrar o
batimento durante o treino e o cárdio, e mostre dados interessantes". Antes
vinham só a média e o máximo (`fcTreinos`). Ao vivo não dá pela Conexão
Saúde (o Samsung Health grava depois); chega na próxima sincronização, que o
app faz sozinho ao abrir.

- **A curva** (`LeitorSaude.curvaFc`, app Android): as medidas do
  `HeartRateRecord` do começo do treino até **3 min depois do fim** (a
  recuperação), em blocos de pelo menos 15 s, no máximo ~180, com 0 onde não
  houve medida. Vai no `#saude=` como `c: { ini, p, v }` (`v` em texto
  separado por vírgula) e fica no registro em `fcRelogio`
  (`batimentoNosTreinos`): **também no treino que já tem o batimento da
  cinta** (o da cinta continua sendo o `bpm`). Sem a média do relógio, a
  média e o pico saem da curva (`resumoCurvaFc`).
- **Quais treinos vão buscar** (`treinosParaSaude`): os de sempre e, nos 3
  primeiros dias, o que ainda não tem a curva (sem relógio ela nunca vem, e o
  link não pode crescer para sempre).
- **A hora de cada série** (`t`, um efeito na `TelaSessao`, guardado no
  histórico pelo `finalizarSessao`): a série é marcada por muitos caminhos
  (✓, voz, câmera, relógio, esteira), e o efeito carimba toda série vista por
  fazer que ficou feita. Série que já veio feita (treino reaberto) não ganha
  hora inventada.
- **A leitura** (`analiseCoracao`, bloco puro "O CORAÇÃO NO TREINO" dentro
  do da saúde): médio, pico (e % da máxima), mínimo, **tempo em cada zona**
  (`ZONAS_FC`, FC máxima pela idade do Corredor; sem idade, a de 35 anos e
  nunca abaixo do pico visto, dito na tela), **TRIMP** bloco a bloco,
  **recuperação** (o mais alto dos 2 últimos minutos menos o batimento ~1 min
  depois), **o que mais puxou o coração** (o batimento no minuto e meio antes
  de cada série, por exercício) e a **deriva** (só no aeróbico de 20 min ou
  mais: a segunda metade sobre a primeira). O repouso é o do Corredor, senão o
  do relógio (`saude.repouso`).
- **Na tela**: "❤ O coração no treino" em cada treino do histórico, fechado
  numa linha (médio, pico, zona em que mais ficou); aberto, o gráfico com as
  faixas das zonas e a recuperação tracejada, as zonas, a recuperação, o top 3
  e a deriva. Medido em menos de 60% do tempo: a dica de ligar "Medir
  continuamente" no Samsung Health (ou começar um exercício no relógio). Sem
  curva, no app Android e num treino de até 3 dias, "⌚ Buscar o batimento do
  relógio deste treino". Em ❤ Saúde, "⌚ O coração nos treinos": os últimos 8
  com médio, pico e quanto desceu, e a média da recuperação.
- **No resumo animado** (`dadosCoracaoResumo`, cena `coracao`, depois do
  aeróbico): a arte do coração em realidade aumentada (`desenharCoracaoAR`, uma
  função só para a tela, `CenaCoracaoAR`, e o vídeo do story, numa caixa de
  1080×1120 que no vídeo vai de y 370 a 1470). Um coração anatômico desenhado
  à mão no canvas (corpo, átrios, aorta com os três ramos, veia cava, tronco
  pulmonar, coronárias, gordura no sulco, fibras, brilho úmido), **batendo no
  batimento médio do treino** com o "tum-tum" (`batidaCoracao`); em volta, a
  mira (anéis girando, cantos, linha de varredura, a onda a cada batida, grade
  de pontos) e até quatro marcadores com linha até o coração (pico, zona em que
  mais ficou, esforço, recuperação ou mínimo); embaixo, o número médio subindo
  e o monitor com o **ECG ilustrativo** (`ondaEcg`, dito na tela: o relógio
  não mede ECG) por cima da curva de verdade. Sem a curva, a cena aparece com
  a média e o pico da cinta. Forte (bônus e carimbo vermelho) com 3 min na Z5
  ou 20 min em Z4 e Z5. O perfil de FC chega ao resumo pelo `FC_PERFIL`
  (ponteiro de módulo posto pelo raiz, como o `TEMA_APP`). No vídeo, 4,8 s
  sem narração. Conferido no navegador (tela e um quadro do vídeo). **Não
  validado num celular** (o desempenho do canvas a 30 quadros).
- **Os sinais vitais no resumo** (2026-11-21k, pedido do dono: "coloque os
  dados cardíacos, respiratórios, tudo o que tiver disponível no resumo
  animado"). O app Android lê também a **respiração** (`RespiratoryRateRecord`)
  e o **VO2máx** (`Vo2MaxRecord`): permissões novas, pedidas na próxima
  sincronização à mão. Em cada treino, `outrosDoTreino` junta o que o relógio
  mediu na janela (respiração média e máxima, oxigênio médio e mínimo, passos,
  calorias ativas e distância), que vai no `x` do `fcTreinos` e fica no
  registro em `vitaisRelogio`; o dia a dia ganhou `resp` e `vo2`.
  `dadosVitaisResumo` monta a cena `corpo` ("Seus sinais vitais", depois do
  coração) com até 8 números, os do treino primeiro e depois os do dia do
  treino (FC de repouso e VFC com a média de 30 dias, o
  VO2máx, a respiração e o oxigênio da noite, os passos do dia); só aparece com
  dois ou mais. A saúde chega ao resumo pelo `SAUDE_RESUMO` (ponteiro de
  módulo, como o `FC_PERFIL`). A arte (`desenharCorpoAR`, a mesma caixa e
  o mesmo canvas do coração, `CenaCoracaoAR`): um corpo em holograma com o
  esqueleto do Eyes Scan, os **pulmões respirando** no ritmo medido (16 por
  minuto sem medida), o coração batendo, a plataforma de projeção girando, a
  varredura descendo e cada marcador ligado ao lugar do corpo de onde o número
  vem. Coberto em `teste-saude.js` (o pacote novo e o registro). No
  navegador: a tela e um quadro do vídeo. **Não validado num aparelho** (a
  permissão nova e o que o Galaxy Watch grava de respiração e VO2máx).
  **As placas das duas cenas seguem o visual de jogo** (`placaJogo`,
  `numeroJogo`, pedido do dono: "mantenha a identidade visual"): sombra dura,
  moldura no degradê da marca com brilho rosa, e o número no letreiro
  inclinado, contorno preto atrás e degradê amarelo-laranja-rosa. Placa nova
  de canvas no resumo usa as duas. **O sono não entra no resumo** (2026-11-21l,
  pedido do dono), e as duas cenas são calculadas e desenhadas dentro de
  `try`: dado estranho do relógio nunca derruba o resumo nem tira as cenas
  de sempre ("não era para retirar, era só para adicionar").
- **Informação geral, não exame**: a tela diz isso, e as frases não falam em
  "normal" nem "anormal" (a queda de 12 bpm é a referência dos estudos, dita
  como "boa recuperação").
- Coberto por `teste-saude.js` (o pacote, a curva torta, a cinta mantida,
  as zonas, a cobertura, a recuperação, o exercício que mais puxou, a
  deriva). No navegador: o cartão aberto e a aba Saúde. **Não validado num
  aparelho** (o `readRecords` do Health Connect e a densidade de medidas do
  Galaxy Watch fora de um exercício).

## O passo a passo de conectar (`GuiaConectar`, `GUIA_CONECTAR`)

Pedido do dono, depois de um dia inteiro ligando relógio, app Android e óculos
pelo celular dele: "coloca todas as dicas para ficar fácil para os usuários".
Cada item (app Android, relógio e anel Samsung, outros relógios, batimento ao
vivo, esteira, óculos, Jarvis no fone) tem os passos e um "Se travar" com o
que deu errado de verdade.

- **Os nomes são os que o celular em português mostra.** "Conexão Saúde", e
  não "Health Connect": foi buscando o nome em inglês que o dono travou. O
  caminho do modo de desenvolvedor do Meta AI (⚙ → Informações do app → 5
  toques na versão) saiu das telas dele.
- **Os textos são dados** (`GUIA_CONECTAR`, no primeiro script), com `**x**`
  para negrito (`textoGuia`). Mudou um caminho no Android ou no Meta AI, muda
  o texto ali, sem mexer no componente.
- **Abre no item que a pessoa veio procurar**: "🔌 Passo a passo" na aba
  ❤ Saúde (relógio), "Como ligar a cinta" no batimento ao vivo, e o cartão
  "Conectar aparelhos" nos Ajustes (todos fechados). Quem abre está a vários
  níveis do raiz: `ABRIR_GUIA` é um ponteiro de módulo, como o `CONTROLE_AULA`.
- Não vai para a tela inicial (regra dela).

**A dica aparece onde a pessoa tropeça**, não só no guia (pedido do dono:
"ele vai tentar, não vai conseguir, e ali mesmo ele vai ter a dica"):

| Onde trava | O que aparece ali |
|---|---|
| Fechou a lista do Bluetooth sem achar a cinta | aviso com o que conferir (eletrodos, modo de transmitir de cada marca, Bluetooth e Localização) + **🔌 Como resolver** |
| Fechou a lista sem achar a esteira | `est.dica` (cinza, não é erro) embaixo do botão + "Como conectar o aparelho" (`AvisoConexaoAparelho`) |
| Microfone negado ou ocupado | aviso com o caminho da permissão + Como resolver |
| Sincronizou e nenhum número veio | a frase do Samsung Health sem permissão de **gravar** na Conexão Saúde |
| Os óculos não ligaram | o app volta com `#oculosErro=<codigo>` (`bluetooth`, `kit`, `registro`, `camera`, `erro`) e o guia abre nos óculos com "O que aconteceu" (`OCULOS_ERROS`). Antes a tela só fechava com um aviso de 3 s |
| Sem imagem na tela dos óculos | o que conferir no Meta AI, com os nomes de agora |

`avisarComGuia(msg, id)` é o `avisar` com o botão do passo a passo. Fechar a
lista do Bluetooth quase sempre é não ter achado o aparelho nela: por isso o
`NotFoundError` deixou de ser silêncio.

## Foto do aparelho (exercício do usuário)

Academia tem três máquinas de remada que não estão em catálogo nenhum, e o
dono precisa registrar as três separadamente. A resposta é ele fotografar o
aparelho: nenhuma figura de banco de dados identifica *aquela* máquina.

- A foto vai para a **mesma loja do IndexedDB das fotos de progresso**, com
  chave `exfoto-<id>`. Abrir um segundo banco obrigaria a subir a versão do
  IndexedDB que já está no aparelho de todo mundo, sem necessidade.
- `customEx[].foto` é só um booleano. A imagem nunca entra no `localStorage`.
- Reduzida para **720px e qualidade 0,72** (a de progresso é 1080 e 0,82): a
  foto só precisa ser reconhecível de relance e vão ser dezenas delas.
- `FOTOS_EX` guarda o endereço resolvido. Sem esse cache, cada render criaria
  um `objectURL` novo — vazamento garantido, já que a mesma foto aparece na
  lista, na miniatura da sessão e na demonstração. **Ao trocar a foto é
  obrigatório chamar `esquecerFotoEx`**, senão a tela mostra a imagem antiga.
- **`BotaoVariacao` é o que torna isso viável.** Cadastrar a segunda e a
  terceira máquina parecida pelo formulário inteiro é o que faz a pessoa
  desistir. A variação copia grupo, músculos, equipamento, passos e dica, e
  sugere o nome seguinte (`proximoNomeVariacao`: "Remada baixa" → "Remada
  baixa 2"). Sobra fotografar e salvar.
- O formulário leva `key={base.id}` para **remontar** a cada base: sem isso o
  React reaproveita a instância e a foto da máquina anterior fica pendurada na
  nova.
- A foto é gravada **antes** de o exercício entrar na lista. Ao contrário, uma
  falha deixaria um exercício prometendo uma imagem que não existe.
- **O backup em arquivo leva as fotos** (`fotosEx`). É o único dado do app que
  não existe em lugar nenhum além daquele aparelho.
- Ficha recebida por link chega com `foto: false`: a imagem não cabe num link,
  e marcar o contrário deixaria um exercício prometendo o que nunca vai ter.

## O movimento animado (`MovimentoAnimado`, `POSES_EXERCICIO`, pasta `exercicios-svg/`)

Pedido do dono (2026-11-04a), com o anúncio de um app pago de GIFs 3D: "os
avatares dos exercícios mostrando os músculos trabalhados diretos e indiretos e
os movimentos da execução; veja no GitHub se algo ajuda".

- **O que foi apurado no GitHub**: não existe acervo aberto de animações 3D
  de exercício. Os GIFs que circulam (ExerciseDB, o "exercises-dataset" de 1.300
  GIFs, o do Kaggle) são de uso educacional ou sem licença clara: **não use**.
  Os 3D do anúncio são produto pago de outra empresa: **não copie**. O que serve
  é o **Everkinetic** (github.com/everkinetic/data, **CC BY-SA 4.0**, a mesma
  licença das imagens do wger, que aliás vêm dele): 289 exercícios com **duas
  posições** cada (início e força), em SVG. E o `react-body-highlighter` (MIT)
  confirmou a ideia do mapa, que o app já tinha desenhado à mão.
- **O palco** (`MovimentoAnimado`, no lugar da figura branca do wger em
  `ImagemExercicio`): fundo escuro com brilho na cor do grupo, o desenho em
  traço claro (`invert(1)` + `mix-blend-mode: screen`, sem mexer no arquivo) e
  as duas posições se revezando em 2,4 s (`mvPoseA`/`mvPoseB`, a de força
  segura mais), com a fase escrita (INÍCIO / FORÇA). Ao lado, o corpo
  (`CorpoMusculos`, frente e/ou costas conforme os músculos) com o **direto em
  vermelho com brilho, pulsando junto da posição de força** (`mvPulso`), e o
  **indireto em amarelo**. Movimento reduzido: fica parado na posição de força.
- **O mapa grande** (`MapaMuscular`) virou duas `SilhuetaMusculos`
  (as mesmas formas de antes), e o direto ganhou o brilho (`brilho-direto`).
- **Os desenhos moram no repositório**, `exercicios-svg/<id>-a.svg` e
  `-b.svg` (92 pares, 3,2 MB; o original arredondado em uma casa decimal, o
  traço não muda). Não por CDN: o jsDelivr nem é alcançado pela sessão na
  nuvem, e assim funciona offline. O `sw.js` guarda cada um **quando é aberto**,
  no cache de mídia (preservado entre versões): ninguém baixa os 3 MB de uma vez.
- **`POSES_EXERCICIO`** (primeiro script) diz o par de cada exercício: **96
  casados à mão**, título por título (o automático por nome acertou 53 e errou
  vários). Funcional e mini band continuam com o boneco próprio; exercício sem
  par continua com a imagem do wger.
- **O limite, dito ao dono**: o desenho é traço, então o músculo não acende
  **em cima** da figura como no 3D do anúncio: acende no corpo ao lado, no
  mesmo compasso. Pintar o músculo na própria figura exigiria um desenho
  separado por músculo para cada exercício (um 3D próprio, feito no Blender
  com um boneco livre), fora do alcance de uma sessão sem build.
- **Todos os exercícios se mexem desde 2026-11-04b** (pedido do dono:
  "coloque a animação nos outros também"). Três camadas, nesta ordem
  (`ImagemExercicio`): a foto do aparelho que a pessoa tirou; o **desenho
  do Everkinetic** (`POSES_EXERCICIO`, 193 exercícios: os exatos e, com
  **"~" na frente**, a **variação parecida**, outra pegada ou outro aparelho
  do mesmo movimento, e a tela avisa "Desenho de uma variação parecida"); e o
  **boneco do app** (`bonecoDoExercicio`: os funcionais e os de mini band
  pelo `func`, `BONECO_EXERCICIO` para os 48 que o acervo não tem, e
  `BONECO_CARDIO` pelo perfil do aeróbico), branco e com brilho, no mesmo
  palco e no mesmo compasso. Os bonecos novos estão em `POSES_EXTRA` (prancha,
  hollow, giro, canivete, nórdico, swing, parede, pino, caminhada, corrida,
  bike, remo, nado…); os "band-*" aparecem sem o elástico quando o exercício
  não é de mini band. **A segunda passada foi conferida numa folha com as duas
  posições de cada um**, e 21 casamentos foram recusados por ensinarem outro
  movimento (face pull, elevação em Y, terra sumô, rosca de punho, búlgaro,
  nórdicos, push press, seal row...): esses foram para o boneco. A figura do
  wger sobra só para exercício que não tenha nenhum dos dois (hoje, nenhum do
  catálogo; o `teste-poses.js` cobra isso).
- Crédito embaixo de cada animação, em Ajustes › Créditos, no `LICENSE` e no
  `exercicios-svg/LEIA-ME.md`. Coberto por `teste-poses.js` (os pares
  existem, nenhum sobrando, sem script dentro, a licença e o crédito). O
  `navegador.js` passou a servir os `.svg`.

## Imagens de demonstração

O endereço de cada figura está no objeto `IMAGENS_WGER` (id do exercício → URL em
wger.de). **Não há consulta de rede em tempo de execução.**

Antes o app chamava `https://wger.de/api/v2/exercise/search/` a cada abertura de
exercício. Esse endpoint foi removido da API e responde 404 — o resultado era que
nenhuma imagem aparecia.

Ao adicionar exercícios:

- O campo **`en` deve ser o nome exato em inglês na base wger**. É o que permite
  achar a figura.
- Para regenerar o mapa: baixe `/api/v2/exerciseimage/` e
  `/api/v2/exercise-translation/` (filtrando `language === 2`) e cruze pelo campo
  `exercise`.
- **Aceite o casamento só quando os nomes tiverem praticamente o mesmo conjunto
  de palavras.** Imagem errada ensina o movimento errado. Na dúvida, deixe sem
  figura: todo exercício tem botão de vídeo do YouTube como alternativa.
- Hoje: 177 dos 322 exercícios com imagem do wger. Os 12 movimentos funcionais e os 25 de mini band
  não têm figura lá e usam o boneco desenhado (`POSES_FUNCIONAIS`), que é melhor
  para eles do que uma foto parada seria.

Os créditos ao wger e a licença CC BY-SA 4.0 ficam no rodapé e sob cada imagem.
Mantenha.

## Compartilhamento

Sem servidor, o conteúdo viaja dentro do próprio link, em base64 no hash:

| Hash | Conteúdo |
|---|---|
| `#ficha=` | uma ficha (`{v, n, i, x}`) |
| `#prog=` | um programa com todas as fichas (`{v, pn, fs, x}`) |
| `#desafio=` | números do amigo para comparar (`{nm, t, s, v, w}`) — o antigo, só lido |
| `#grupo=` | o desafio entre amigos: código, nome e o ranking conhecido (`{c, n, m}`, base64 de URL) |
| `#atalho=` | atalhos do ícone do app (`livre`, `historico`) |

`b64Codificar`/`b64Decodificar` produzem exatamente o mesmo formato do antigo
`btoa(unescape(encodeURIComponent(...)))`. **Não mude a codificação**: links já
compartilhados por aí precisam continuar abrindo.

## Engajamento

- **Sugestão de carga** (`sugerirCarga`) — ao iniciar uma ficha, o peso já vem
  preenchido com o da última vez. Se todas as séries fecharam as repetições
  combinadas, sobe um passo (`PASSO_CARGA`: 1 kg abaixo de 20, 2,5 kg até 60,
  5 kg acima). É sobrecarga progressiva sem o usuário consultar nada.
  **Quando as repetições não fecham** (2026-11-25b, relato do dono: "era
  supino 100 × 12, aguentei 100 × 4; o próximo não pode pedir 100 × 12 de
  novo"): faltaram até 2 (10 de 12), fica a carga e a meta é completar
  (dupla progressão, `FOLGA_DUPLA_PROGRESSAO`); faltaram mais, a carga é
  refeita pelo 1RM estimado da série mais forte (Epley, a do `est1RM`; as
  repetições que sobravam, `rir`, entram na conta) para as repetições da
  ficha com a reserva da semana do ciclo (`cargaParaReps`, `RESERVA_SEMANA`:
  3, 2, 1, 1; sem ciclo, 2), sempre para baixo no degrau da anilha e nunca
  acima do usado. 100 × 4 com meta de 12 → 75 kg. Vale para todos os
  exercícios de carga; isometria e aeróbico seguem como eram. O treino mostra
  "↓ 75 kg: na última vez saíram 4 de 12 com 100 kg" (`baixou`,
  `repsFeitas`, `alvo`), o quadro do ciclo conta quantos desceram
  (`meso.desce`) e o Jarvis diz o porquê. **A semana leve do ciclo**
  (`ciclo.s === 5` no registro) não vira a régua do treino seguinte
  (`ultimaExecucaoValida`), e nela a carga sugerida é uns 10% menor
  (`cargaDeload`), como o `MESOCICLO` sempre prometeu e não fazia. A rampa do
  aquecimento acompanha a carga nova. Coberto em `teste-medalha.js`.
  **O plano de volume série por série** (2026-11-25c, pedido do dono:
  "ajuste peso e reps extraindo o máximo de volume que eu aguentar, segundo o
  histórico e os estudos"). `planoDeSeries` monta carga e repetições de cada
  série: a faixa da ficha (`faixaReps`: "8-12" é 8 a 12, "12" é 10 a 12), a
  primeira no topo dela com a carga sugerida, as seguintes na mesma carga
  enquanto o cansaço previsto deixa ficar na faixa (as repetições descem com
  ele) e, quando cairia abaixo, a **série de recuo** (back-off): a carga desce
  para voltar ao topo da faixa. O cansaço é o da própria pessoa
  (`fadigaDoExercicio`: o 1RM estimado de cada posição de série ÷ o da
  primeira, mediana das últimas 4 vezes; sem histórico, 2,5% por série). Cada
  série guarda a sua meta (`meta`, `recuo`), que vai ao histórico, e a
  sugestão seguinte sobe quando todas fecharam a meta delas e a primeira
  bateu o topo (`bateuSerie`). O histórico passou a guardar também o `drop`
  (antes se perdia, e o drop contava como série de trabalho na sugestão).
  O treino mostra "📈 plano de volume: 100×12 · 90×12 · 90×11 · 85×12".
  **Só a série e as repetições** (2026-11-25d, pedido do dono: "não quero
  marcar nada além das séries e repetições; faça a conta você"). A pergunta
  "Sobraram quantas na série?" (o `rir`, de 2026-11-22b) saiu da tela, do
  histórico e das contas. A sobra é deduzida: passou da meta de todas as
  séries por 3 ou mais, sobe dois degraus (até três, pelo 1RM estimado);
  fechou certinho, um degrau; não fechou, as regras acima. **Não volte a
  pedir esforço marcado à mão sem falar com ele.**
- **Recorde à vista** — durante o treino, cada exercício mostra o recorde de
  carga e como foi na última vez.
- **Celebração** (`Celebracao` + `Confete`) — dispara ao bater recorde de carga
  durante a série e ao subir de nível ao fim do treino. Puro DOM/CSS, sem
  biblioteca (a CSP dos artifacts e o modo offline não permitiriam CDN extra).
- **Nível** (`nivelDe`) — pontos vêm de treinos, tonelagem, sequência e
  recordes, para não premiar só quem levanta muito nem só quem aparece sempre.
- **33 conquistas** em 5 categorias (`CATEGORIAS_CONQUISTA`).
- **Meta semanal** — anel de progresso, semana começando na segunda.
- **O que treinar hoje** (`recuperacaoMuscular`) — dias desde a última vez de
  cada grupo.
- **Séries da semana por grupo** (`seriesSemanaisPorGrupo`) — compara com a
  faixa de 10 a 20 séries (`FAIXA_SERIES`), a referência mais citada para
  hipertrofia. É um guia, e o texto na tela diz isso: não vire prescrição.
- **Fotos de progresso** — o registro que mostra mudança quando a balança não
  mostra. Reduzidas para 1080px em JPEG antes de guardar.
- **Busca de exercícios** (`buscarExercicios`, coberta por `teste-busca.js`) — as
  três buscas (aba Exercícios, editor de ficha e "adicionar" no treino) usam a
  mesma função. Pedido do dono, no meio de um treino: "ombros" não trazia o
  desenvolvimento no Smith, porque só o nome era olhado. Hoje cada palavra pode
  casar com o nome (12 se for a primeira palavra, 10 no resto), o apelido de
  `APELIDOS_EXERCICIO` (8), o grupo ou o músculo **principal** pelos
  `CONCEITOS_BUSCA` ("braço", "barriga", "bumbum", "posterior", "gêmeos",
  "aeróbico"...) (6), o equipamento ou o nome em inglês (4). **Precisa**: todas
  as palavras têm de casar ("ombro smith" traz só ombro no Smith), e músculo
  secundário não conta — o supino trabalha ombro, mas quem busca "ombro" não
  quer o supino. A exceção é glúteo em "perna", com nota 2, depois dos de
  perna. Prefixo vale ("omb" já acha) e plural é singular. Conceito novo entra
  em `CONCEITOS_BUSCA`, não num `if` na tela.
- **Séries por músculo, com o indireto** (`VolumeRecomendado`, bloco puro
  `VOLUME FRACIONADO`, coberto por `teste-volume.js`, 22 checagens). Pedido
  do dono: "quanto de abdômen eu treino indiretamente? Quero ver se a divisão
  está adequada ou se estou sobrecarregando algum músculo". A conta por grupo
  só via o músculo principal: o supino era 1 de peito, e o tríceps e o ombro
  sumiam. A régua é a das **séries fracionadas** (Pelland, Schoenfeld e
  colegas, 2024): principal vale 1, ajudante vale ½ (`PESO_INDIRETO`), lidos
  do `musc` (`p` e `s`) de cada exercício; sem `musc`, conta 1 para o
  músculo do grupo (`MUSCULOS_DO_GRUPO`). Aquecimento, drop e aeróbico fora,
  como na conta por grupo. A faixa de 10 a 20 vale **por músculo**.
  - **Esta semana ou a média de 4 semanas** (`volumeFracionadoPeriodo`): a
    média é o que diz como a divisão está (na terça o glúteo "não treinou"), e
    divide só pelas semanas desde o primeiro treino. Abre na média quando há
    treino antes desta semana.
  - **"O que olhar na sua divisão"** (`alertasVolume`): músculo acima de 20 (e
    se o indireto sozinho permite cortar diretas), músculo só de carona
    ("Abdômen: nenhuma série direta, mas 4 indiretas valem ~2"), e os pares
    desequilibrados (empurrar × puxar, frente × trás da coxa, mais de 2×).
  - Também no **resumo do fim do treino** ("💪 Por músculo (indireto vale ½)"),
    no **resumo animado** ("De carona: Abdômen 2", tela e vídeo) e no
    **Jarvis** ("quantas séries de abdômen essa semana" diz o indireto).
  - O cartão por grupo continua embaixo, como "só as diretas": é a régua do
    Jarvis, do ranking dos amigos e do `recuperacaoMuscular`.
- **O plano para equilibrar a divisão e a periodização** (`PlanoAjuste`, bloco
  puro `PLANO DE AJUSTE E PERIODIZAÇÃO`, em `teste-volume.js`, 34 checagens no
  total). Pedido do dono: "sugira um treino para os músculos menos treinados,
  mesmo os indiretos, e a melhor periodização — diária, semanal, quinzenal".
  - **O alvo por músculo** (`ALVO_MUSCULO`) fica perto do volume mínimo que
    faz crescer (MEV, tabelas do RP): 10 para peito, dorsal, quadríceps e
    ombro; 8 para os médios; 4 a 6 para lombar, antebraço, oblíquos, trapézio
    e abdômen, que recebem muito indireto. Ponto de partida, e a tela diz.
  - `planoAjuste`: o que falta (séries a mais, em **2 dias por semana**, no
    máximo 6 por dia) e o que sobra (acima de 20, cortar diretas). As
    sugestões (`exerciciosPara`) favorecem os **clássicos** de cada músculo
    (`CLASSICOS_MUSCULO` — sem eles, saía "arranco com halter" para ombro), o
    que a pessoa já faz, o isolado para músculo pequeno, e evitam o que carrega
    um músculo que já sobra.
  - **"Criar … ajustado"** (`criarProgramaAjustado`, `aplicarPlanoNasFichas`):
    um programa **novo**, cópia do de agora (o da ficha treinada por último),
    com os exercícios na ficha que já treina o grupo (o segundo dia na ficha
    com menos séries) e os cortes em rodízio, nunca abaixo de 2 séries. O
    antigo fica intacto. A confirmação lista cada mudança.
  - **A periodização é a que a pesquisa sustenta**: volume semanal por
    músculo, 2×/semana (Schoenfeld 2016/2017), **ondulação diária** de
    repetições (`DIAS_ONDULACAO`: pesado 6–8, moderado 8–12, leve 12–15, a
    ficha N do programa em rodízio; Rhea 2002, Grgic 2017) e **mesociclo de 5
    semanas** (`MESOCICLO`: base −1 série, acúmulo, acúmulo, pico +1, deload
    metade, com a reserva descendo de 3 para 0–1; modelo RP, deload por Bell
    2023). Quinzenal não tem apoio, e a tela explica.
  - **Ligado de verdade**: o programa ajustado guarda `meso.inicio` (a
    segunda-feira da criação); `comecarSessao` monta as séries da semana
    (`seriesNaSemana`; aeróbico e isometria fora) e põe `sessao.meso`, que
    a tela do treino mostra ("📅 Semana 3 de 5 · Acúmulo · Dia leve, 12 a 15
    repetições…"). A ficha guarda as séries de base. Depois da 5ª o ciclo
    recomeça (`semanaDoMeso`).
  - Conferido no navegador: plano, programa criado, e o treino abrindo na
    semana 1 com uma série a menos por exercício.
  - **Quando e como trocar** (`transicaoAjuste`, pedido do dono: "por semana?
    último dia da semana? dia sim, dia não?"). A regra do fisiculturismo
    baseado em evidência: programa novo começa no **início de um mesociclo**,
    numa **segunda-feira**, e com **deload antes** quando há cansaço
    acumulado. Nunca no meio da semana (duas contas de volume na mesma
    semana) nem ficha por ficha em dias alternados (não dá para ver qual das
    duas funciona). Pelo histórico:
    - **4 semanas puxadas seguidas** (com pelo menos 60% das séries de
      costume) ou **carga parada** (subiu em menos de 25% dos exercícios
      comparando os últimos 14 dias com as 4 semanas antes,
      `progressoRecente`): semana leve com a ficha de agora a partir da
      próxima segunda (`programa.deload`: metade das séries, dia leve, banner
      "Semana leve antes da troca"), e a troca na segunda seguinte;
    - **progredindo**: termine a semana e troque na próxima segunda; a semana 1
      (base) é a transição.
    - **Os dias** (`AGENDA_POR_FREQUENCIA`), pela mediana de treinos por
      semana: 2 = seg e qui; 3 = seg, qua, sex (dia sim, dia não, 48 h); 4 =
      seg, ter, qui, sex; 5 e 6 seguidos. Perdeu um dia: segue a ordem das fichas.
    - **A frequência entra no acréscimo**: ficha feita 2× por semana recebe
      metade das séries (`aplicarPlanoNasFichas(..., vezes)`), e
      `volumeDasFichas` confere que, depois do ajuste, **todos os 15
      músculos chegam ao mínimo** (ou diz quais não).
    - O ajustado guarda `meso.inicio` na data da troca, e o `fichaDeHoje`
      passa a preferir as fichas dele quando começa (as cópias têm os mesmos
      nomes das antigas; coberto em `teste-inicio.js`).
    Coberto em `teste-volume.js` (43 checagens). Conferido no navegador: a
    troca para 02/11 com a semana leve antes, e o treino antigo abrindo, na
    semana leve, com metade das séries.
  - **Primeiro o que já está nas fichas** (`exerciciosConhecidos`,
    `PESO_CONHECIDO`; pedido do dono: "priorize os exercícios que eu já
    tenho nas fichas: já tenho os equipamentos e conheço a execução; se não
    tiver, monte a melhor sugestão"). A nota da sugestão soma 10 para o
    exercício das fichas do programa em uso, 6 para o de outra ficha e 3 para
    o que aparece nos últimos 40 treinos — 10 passa de qualquer clássico (+4).
    Sem nenhum conhecido para aquele músculo, vale o clássico. No ajustado,
    as séries vão **para a ficha que já tem o exercício** (somadas ao item que
    existe, sem duplicar), e o segundo dia segue para outra ficha do grupo.
    A tela diz de onde vem cada sugestão: "(já na ficha B - Pernas)", "(na
    sua ficha X)", "(você já fez)" ou "(novo para você)". Coberto em
    `teste-volume.js` (50 checagens).
  - **A confirmação travava a tela** (relato do dono, com print): com a lista
    de mudanças, o texto passava da altura do celular e os botões ficavam
    fora da tela, sem rolagem — nada respondia e nada era criado. Hoje **toda
    janela de confirmação** tem altura máxima da tela, o texto rola por
    dentro e os botões ficam sempre à vista. A do ajustado diz primeiro
    quando começa e depois a lista inteira ("O que muda (17)"), com o botão
    "Criar". `pedirConfirmacao` aceita um objeto (rótulos, `positivo`).
    Conferido no navegador em 390×700: o botão aparece e o programa é criado.
  - **Em áudio, e o ajustado já criado** (`falaAnaliseAjuste`,
    `falaCienciaAjuste`, `falarLongo`; pedido do dono). Dois botões:
    "🔊 Ouvir a análise e o ajuste" e "🔊 Ouvir por que muda (o estudo)". O
    texto é falado, não lido: sem "~" nem parênteses, datas por extenso. É
    dito **um pedaço por vez** (`falarLongo`, `partesDaFala`, até ~180
    letras), o seguinte só no fim do anterior, com um relógio de segurança
    para o `onend` que não chega. **A primeira versão mandava as 40 frases
    em fila de uma vez, e no celular do dono não saiu som nenhum**: o Chrome
    do Android descarta fila longa calado (no Chromium de teste falava). É o
    mesmo encadeamento do resumo animado, que funciona no celular dele. A
    parte dita aparece escrita (`legenda`, "3/21 · ..."), e trocar de áudio
    ou parar desliga o encadeamento (`pararFalaLonga`) e ignora o fim da
    fala cortada (`vezRef`). **E continuou mudo no celular dele.** Hoje
    o `falarLongo` não chama `cancel()` colado no `speak()` (no Chrome do
    Android isso pode levar junto a fala nova, calada): só cala o que está no
    ar, com 150 ms de respiro, e chama `resume()` antes (`retomar`), para a
    voz que ficou parada com o app atrás. Ele **confere se a fala começou**
    (`aoComecar`, o `onstart`; sem ele, o `speaking` aos 3 s; o `onend`
    depois de 0,6 s também conta): não começou ou deu erro (`aoErro`), tenta
    de novo **uma vez com a voz padrão do celular** (`vozPadrao`, sem
    `u.voice`). Falhou de novo: a legenda fica com "⚠ A voz do celular não
    falou (motivo)", o texto inteiro e onde conferir a voz no Android. A
    legenda diz "⏳ Ligando a voz…" e "🔊 Falando": o próximo relato já diz
    em qual passo parou. **E deu "synthesis-failed" no celular dele**
    (2026-11-08b): o `falarLongo` mandava cada pedaço com `fila` (sem
    cancelar) e com `resume()` antes, e no Chrome do Android pausar e
    retomar não funcionam direito. Hoje cada pedaço sai **exatamente como o
    resumo animado fala** (que funciona no celular dele): `jarvisFalar` só
    com voz, velocidade e animado, sem fila e sem `resume()`, e o primeiro
    pedaço no próprio toque, sem relógio no meio. Falhou um pedaço, ele é
    repetido uma vez com a voz padrão do celular, no tom e no ritmo normais
    (e esses valem para o resto); no meio da fala, um pedaço que falha duas
    vezes é pulado em vez de calar tudo. Conferido no navegador com três vozes de mentira
    (a que fala, a muda e a que só fala sem voz escolhida), com
    `--esperar 8000` (opção nova do `navegador.js`).
    Para testar a voz no navegador:
    `node testes/navegador.js --antes voz-falsa.js --mostrar "window.__falado"`. E a pergunta do
    dono, "preciso gerar um ajustado toda semana?": **não**. Com um programa
    com `meso` no primeiro ciclo (ou começando na próxima segunda), o cartão
    diz que as séries mudam sozinhas por semana e as repetições por treino, que
    os exercícios ficam os mesmos nas 5 semanas, e que a análise nova é no fim
    do ciclo; a análise fica atrás de "Ver a análise das últimas semanas", e o
    criar vira o discreto "Criar outro treino ajustado mesmo assim". Coberto em
    `teste-volume.js` (62 checagens).
  - **Para quem não é treinador** (pedido do dono: "de uma forma otimizada
    para os usuários mais básicos entenderem"). O cartão virou **"🧭 Seu
    treino está equilibrado?"**: uma frase de resposta ("5 músculos estão
    treinando pouco e 2 treinando demais") e três passos numerados — **o que
    muda** (uma linha por músculo: "faça 4 séries a mais por semana de X",
    "tire 2 séries"), **quando começar** (datas e os dias com a ficha de
    cada um) e **como o treino novo funciona** (as 5 semanas em palavras de
    academia, `MESOCICLO_FACIL`) —, e o botão "✨ Criar o treino novo".
    Mesociclo, acúmulo, reserva, números ~x de y, as outras opções de
    exercício, os motivos e as fontes ficam em "🔬 Ver os detalhes e a
    ciência por trás". **Palavra de treinador não vai para a frente do
    cartão**: quem precisa dela abre os detalhes. O cartão de músculos virou
    "💪 Quanto cada músculo trabalhou", com a conta explicada pelo supino e a
    citação atrás de "De onde vem essa conta?". No treino, o aviso do ciclo
    diz o que fazer ("Semana normal: tente pôr um pouco mais de peso...",
    `sessao.meso.facil`) e as repetições do dia; a confirmação e o "Pronto"
    viraram tópicos com datas.
- **Filtro por equipamento** (`FAMILIAS_EQUIP`) — responde "só tenho halteres em
  casa". Um exercício pode cair em mais de uma família, e isso não é problema.
- **Duplicar ficha e programa** — ao copiar, os ids de `conjunto` são regerados
  para a cópia não compartilhar bi-set com o original.
- **Jarvis** — o treino inteiro sem tocar no celular. Ver a seção própria.
- **Escola do Jarvis** — praticar os comandos sem gravar nada. É o que resolve o
  problema de um assistente de voz que ninguém sabe o que dizer para ele.
- **Wake Lock durante o descanso** — sem isso o navegador suspende o áudio com o
  celular no bolso e o aviso de fim nunca toca.

## Jarvis (comandos por voz)

Digitar peso e repetição entre uma série e outra, com a mão suada, é o maior
atrito do app. O Jarvis tira isso do caminho: a pessoa fala, ele anota, marca a
série, começa o descanso e chama de volta no fim.

Roda inteiro na Web Speech API do navegador — **sem servidor e sem chave de
API**, que é o que o projeto permite. Em troca, a qualidade é a do navegador:
boa no Chrome (Android e computador), irregular no iPhone. Por isso **todos os
campos continuam digitáveis**: o Jarvis é atalho, nunca o único caminho.

### Como o comando chega até a ação

1. `criarOuvinte` entrega a frase (`SpeechRecognition`, pt-BR, contínuo).
2. `normalizarFala` tira acento e pontuação, junta sinônimos (`quilos|kg` →
   `kg`) e chama `numerosPorExtenso` (`quarenta e cinco` → `45`).
3. `depoisDeJarvis` corta tudo até o nome. Aceita variantes (`jarves`, `javis`,
   `charles`) por distância de edição — o reconhecimento erra o nome o tempo todo.
   No celular, num ginásio, sai com mais estrago do que num teste de mesa: a
   tolerância é de **duas** letras, e ele também tenta juntar duas palavras
   vizinhas, porque às vezes o nome volta partido em "jar vis".
4. `interpretarVoz` devolve `{ tipo, ... }`.
5. `tratarFala` (no componente raiz) resolve o que é global (ajuda, desligar,
   começar um treino) e manda o resto para `acoesVoz.current.executar`, que a
   `TelaSessao` pendura numa ref durante o render.

### Regras que não são óbvias

- **A palavra de ativação é obrigatória**, com uma exceção: 15 segundos depois
  de um comando *aceito*, dá para emendar o próximo sem repetir o nome. A janela
  **não** se renova em "não entendi", e fecha na primeira frase que não é
  comando — senão a conversa da academia inteira vira anotação.
- **O alvo segue o exercício em que a pessoa está** (`alvoDaSessao`, com o foco
  `focoEi`). É o que permite dizer só "Jarvis, 80 por 10". Enquanto o exercício
  do foco tem série pendente, é ele; acabou, o próximo da lista **depois** dele;
  só então os que ficaram para trás. No bi-set, a vez é do parceiro com menos
  séries feitas. **O foco muda em qualquer toque na série** (`upSerie`), não só
  pela voz: antes era a primeira série pendente da ficha inteira, e quem pulava o
  hack e marcava a flexora no ✓ ouvia "próxima: agachamento no hack" a cada
  série — e o que ditasse sem dizer o aparelho iria parar no hack. Coberto por
  `teste-alvo.js`. O cartão alvo ganha anel rosa e uma
  faixa dizendo o que falar: voz sem retorno visual é um salto no escuro.
- **"de cada lado"** vira `2 × valor + barra`, e a barra só entra em exercício
  cujo equipamento tem "barra" (e não "barra fixa"). O peso da barra é ajustável
  (`voz.barra`, padrão 20) porque academia de bairro tem barra de 10 kg. **A
  resposta sempre diz a soma em voz alta** — é assim que o erro aparece na hora.
- **A confirmação repete o que foi entendido** (exercício, carga, repetições).
  Não é enfeite: o reconhecimento erra, e ouvir o número de volta é o que
  permite corrigir antes de perder a série.
- **Enquanto o Jarvis fala, o microfone é ignorado** (`jarvisFalandoAte`). Parar
  o reconhecimento a cada resposta faria o Android apitar o treino inteiro.
### A frase chega em pedaços (o defeito mais caro até aqui)

O diagnóstico de um treino real mostrou o Android entregando **uma** frase em
vinte pedaços, cada um marcado como `isFinal`:

```
"anota" → "anota aí" → "anota aí cadeira" → "anota aí cadeira abdutora"
→ "... 90" → "... 90 kg" → "... 90 kg 12" → "... 90 kg 12 repetição"
```

Agir em cada pedaço é agir vinte vezes na mesma frase, e sempre na versão
incompleta. `acumularFrase` junta os pedaços e só entrega quando a frase para
de crescer (1,1 s sem novidade, ou o fim da sessão).

- **`mesmaFrase` compara por palavras, não por prefixo de texto.** O
  reconhecedor *revisa* o fim da frase enquanto escuta ("90 kg 12" virou "90 kg
  de repetição"), e aí o prefixo deixa de bater. A regra é: mesma frase quando
  as palavras iniciais coincidem até a penúltima.
- **Continuação do que já foi tratado é ignorada** (1,2 s após a entrega). Sem
  isso acontecia uma cascata: o pedaço seguinte chegava enquanto ele respondia,
  era lido como "falou por cima", calava a resposta e virava um comando novo —
  que fazia ele falar de novo. Uma frase virava sete anotações.
- **O prazo é curto de propósito.** Com 2,5 s, ditar "40 por 15" duas vezes
  seguidas — a coisa mais comum do treino — perdia a segunda série.
- **Pedaço que não é comando não fecha mais a janela de 15 s.** Era o que matava
  o comando inteiro: "anota" (o primeiro pedaço) não é comando, fechava a janela
  aberta pelo "Jarvis" ditado segundos antes, e a frase completa chegava depois,
  já trancada do lado de fora.

### Os dois modos de escuta (`voz.modo`)

**Este é o ponto mais importante da implementação.** No Android, `continuous =
true` não é contínuo: o sistema encerra a sessão a cada silêncio. Religar emite
o bipe de início do reconhecedor, e o que a pessoa ouve é **um bipe atrás do
outro**. Pior: cada religada corta a frase no meio, então pergunta longa
("qual a sugestão de treino para hoje?") nunca chega inteira. Comando curto às
vezes passa, o que faz o defeito parecer aleatório.

| Modo | Como funciona | Quando |
|---|---|---|
| `continuo` (padrão) | `continuous = true`, religa no `onend` | Computador e celulares que aguentam |
| `toque` | `continuous = false`, uma sessão por comando, sem religar | Android que apita ou corta frases |

O app **troca sozinho** quando detecta o sintoma: 6 encerramentos seguidos sem
nenhuma frase, em menos de 15 segundos (`aoTumulto`). A janela de tempo importa
— seis encerramentos espaçados ao longo do treino são o comportamento normal de
quem fica calado entre as séries, e trocar de modo ali seria errado. Quando
troca, aparece um aviso explicando que os bipes eram do aparelho.

Duas armadilhas na interface do modo `toque`, as duas já corrigidas:
- A sessão acaba junto com o comando, então `vozAtiva` vira `false`. Se a faixa
  de resposta dependesse de estar ouvindo, **a resposta escrita sumiria no
  mesmo instante** em que aparece.
- Pelo mesmo motivo o "?" do painel não pode depender de estar ouvindo, ou a
  ajuda some entre um comando e outro.

Trocar de modo com o microfone ligado exige reabrir a sessão: `continuous` só
pode ser definido antes de `start()`.

### Interromper e o eco da própria voz

Enquanto ele fala, o microfone ouve a voz dele voltando. Antes, **tudo** o que
chegava nessa janela era descartado — e a pergunta que a pessoa emendava na
resposta sumia sem deixar rastro. Agora `ecoDaPropriaVoz` compara o que chegou
com o que ele está dizendo (`jarvisDizendo`): se a maior parte das palavras
bate, é eco e é descartado; se não bate, é a pessoa falando por cima — ele cala
e escuta. Religar o reconhecedor também espera ele terminar de falar, senão no
Android o bipe toca por cima da própria resposta.

### Diagnóstico (`ModalDiagnosticoJarvis`)

"Ele não responde" é um sintoma com cinco causas possíveis e nenhuma aparece na
tela. `DIARIO_JARVIS` guarda as últimas 40 frases que chegaram ao microfone e o
que foi decidido com cada uma ("ignorado (conversa)", "precisa do nome dele",
"eco da própria voz", "entendido: consultar o recorde"). A tela é copiável.

**Lista vazia depois de falar é a resposta**: o problema é o microfone, não o
entendimento. Entradas: o "?" do painel e Ajustes › Jarvis.

- **O navegador encerra o reconhecimento sozinho** depois de alguns segundos de
  silêncio, mesmo com `continuous`. O `onend` religa, com freio (mais de 10
  religadas em 10 s dá um respiro de 2,5 s), e um relógio de 4 s confere, porque
  o `onend` nem sempre dispara.
- **O microfone só liga por gesto** — toque no botão flutuante ou em "Treinar"
  com `voz.preferido`. A única exceção é voltar de uma recarga no meio do treino:
  a permissão já foi dada antes e o treino está correndo.
- **`conferirRecorde` devolve a frase do recorde** em vez de falar. Ditar a série
  e comemorar são duas falas, e uma cancelaria a outra.
- **Nome falado sai sem parênteses** (`nomeFalado`): "Crossover baixo (polia
  baixa)" lido em voz alta é um trava-língua, e convida a repetir algo que o
  reconhecimento não casa.
- **Tom animado** (`voz.animado`, padrão ligado): `pitch` 1.22, ritmo um pouco
  acima e interjeições que giram sem repetir a anterior (`animo`).

### Falar não é ouvir (`narrarVoz`, campo `voz.narrar`)

**Quem treina com o celular no bolso e fone bluetooth não vê frase nenhuma na
tela.** Até aqui, metade das confirmações do app só existia escrita — e a outra
metade só saía com o microfone ligado, porque estava amarrada a `vozAtiva`.

São duas coisas diferentes: `voz.falar` é ele **falar**, `vozAtiva` é ele
**ouvir**. `narrarVoz` fala sem depender do microfone, e `voz.narrar` liga os
avisos do treino:

- **Série anotada** — "Série 2 de 3 anotada. Descanso de um minuto e meio."
- **Fim do descanso** — "Descanso fechado. Próxima: série 1 de agachamento sumô."
- O recorde, quando acontece.

**O próximo exercício é dito na troca** (`falaProximoExercicio`,
`comecoDoExercicio`, no bloco do bolso; 2026-11-28o, pedido do dono): ao
marcar a última série de um exercício, a confirmação termina com "Próximo
exercício: X. N séries de R repetições, com P quilos" (só as séries de
trabalho; carga ou repetições variando, "começando com"; aquecimento por
fazer, "primeiro o aquecimento"; aeróbico, os minutos), e o fim do descanso
repete. Vale na página, na frase que vai ao app no ✓ e no motor do bolso.
Coberto em `teste-bolso.js`.

`textoDuracao` existe para isso: "90 segundos" é como se escreve, "um minuto e
meio" é como se fala.

Fica separado de `contarAlto` (a contagem do scanner) de propósito: em academia
cheia a pessoa pode querer um e não o outro.

**Com a tela apagada, o Android cala a síntese de voz da página, mas o som
continua** — os bipes dos últimos segundos chegavam e a frase do fim do
descanso, não. Então, com a tela apagada, a frase fica guardada
(`falaPendente`) e é dita quando a tela acende (até 3 minutos depois), e o que
avisa na hora é a `melodia(TOQUE_VOLTA)`: três notas subindo, duas vezes,
repetidas 15 s depois se a pessoa não voltou. **As notas são agendadas no relógio
do Web Audio**, e não em `setTimeout`: com a tela apagada o navegador atrasa todo
timer para no mínimo um segundo, e a melodia sairia picotada.

**E a notificação** (`avisarEmSegundoPlano`) cobre o que a voz não cobre. **No
Android ela só sai pelo service worker** (`registration.showNotification`):
`new Notification()` lança "Illegal constructor" lá, e o erro era engolido — o
aviso nunca chegava justamente no aparelho em que mais importa. Quem perdeu o
aviso com a tela apagada e nunca respondeu à permissão vê, na faixa do descanso,
o botão "🔔 Ativar aviso": é o momento em que a pergunta faz sentido.
 com a
tela apagada ou o app atrás de outro, o navegador pode engolir o áudio. Ela só
dispara quando o app **não** está na frente, senão vira aviso duplicado, e a
permissão é pedida nos ajustes por quem foi procurar isso — e não numa janela no
meio do treino de quem está levantando peso.

### O botão flutuante sai da frente (`PainelJarvis`, campo `botaoVoz`)

A queixa era sempre a mesma: o botão cobre o ✕ do exercício, o ✓ da série, o
número do descanso. Duas respostas, porque o problema tem duas metades:

- **Ler o que está atrás**: parado e sem ouvir por 4 segundos, ele fica
  translúcido (0,34) e encolhe. Um toque o traz de volta inteiro — **e só
  isso**: translúcido, o primeiro toque acende e o segundo liga o microfone
  (`acordou` no `inicioRef`). É o combinado dos botões fantasma (ver Eyes Scan).
- **Clicar no que está atrás**: arrastar o botão para outro lugar. A posição é
  guardada em `botaoVoz` (`{ lado, y }`) — quem o tirou da frente uma vez não
  quer encontrá-lo de volta no caminho na próxima abertura. Ao soltar, ele
  **encosta na borda mais perto**: largado no meio da tela voltaria a cobrir
  conteúdo, que é o problema que se está resolvendo.

O rótulo embaixo diz **"arraste p/ mover"** enquanto o botão nunca foi movido, e
volta a dizer "Jarvis" depois. Capacidade que ninguém descobre não existe.

**Dois defeitos de gesto, os dois achados testando:**

1. **Capturar o ponteiro no `pointerdown` engolia o toque.** Com a captura na
   caixa, o navegador manda o clique para o ancestral comum e não para o botão —
   o microfone deixava de ligar. Mas capturar só no primeiro movimento perde o
   arrasto rápido, que sai de cima do botão antes do primeiro `pointermove`.
   A saída é capturar desde o `pointerdown` **e resolver o toque no `pointerup`**,
   deixando o `onClick` só para o teclado.
2. **A marca de "foi arrasto" tinha prazo de 60 ms.** O clique que chegasse
   depois disso passava, e arrastar o botão ligava o microfone junto, toda vez.
   Hoje a marca fica de pé até o próximo `pointerdown`, e o `onFocus` a limpa
   para o teclado continuar funcionando.

O ícone é SVG (`IconeMicrofone`), não emoji: emoji muda de desenho em cada
aparelho e nunca combina com o resto da interface.

### Perguntas sobre o histórico

`responderConsulta` responde **em qualquer tela**, com ou sem treino aberto —
perguntar "qual meu recorde no supino" não devia exigir um treino em andamento.
O componente raiz tenta primeiro a `TelaSessao` (que tem o contexto do exercício
da vez) e, quando ela devolve `null`, cai aqui.

| Pergunta | Tipo | De onde sai a resposta |
|---|---|---|
| "qual meu recorde no supino" | `recorde` | `recordesPorExercicio` |
| "quanto fiz da última vez" | `ultimaVez` | `ultimaExecucao` |
| "o que eu treino hoje" / "quero treinar peito" | `sugestaoHoje` | `recuperacaoMuscular` + a ficha que mais cobre os grupos |
| "já posso treinar costas" | `recuperacaoGrupo` | `recuperacaoMuscular` |
| "quantas séries de peito essa semana" | `seriesGrupo` | `seriesSemanaisPorGrupo` + `FAIXA_SERIES` |
| "quando foi meu último treino" | `ultimoTreino` | histórico + `statsTreino` |
| "qual meu nível" / "minha sequência" / "minha meta" | `progresso` | `calcularEstatisticas` + `nivelDe` |
| "quanto eu peso" / "minha cintura" | `medida` | `medidas`, comparando com a medição anterior |

Comandos de sessão acrescentados depois dos testes em treino real:

| Comando | Tipo | O que faz |
|---|---|---|
| "vai para o leg press" / "você pulou o X" | `irExercicio` | foca aquele exercício; se não estiver na ficha, entra no fim |
| "repete" / "mais uma igual" | `repetir` | anota outra série com os mesmos números da anterior |
| "quanto falta de descanso" | `tempoDescanso` | lê o cronômetro em voz alta |
| "observação: banco na altura 4" | `observacao` | guarda o texto na obs do exercício (usa `c.cru`, com acentos) |
| "corrige para 50" | `corrigir` | muda a carga da última série marcada, sem desfazer |
| "bora" (sozinho) | `boraTreinar` | começa a ficha que ele sugeriu para hoje |

`boraTreinar` só casa com a frase **inteira** ("bora", "partiu treinar"):
dentro de uma frase maior, "bora" é empolgação, não comando.

Fora dos comandos, a voz também entra em dois momentos: o **resumo falado ao
finalizar** (séries, volume, comparação com o treino anterior, recordes e
conquistas — chega enquanto a pessoa guarda a anilha, que é quando o número
significa algo) e a **isometria**, que avisa "metade" e "faltam 10 segundos" —
numa prancha a pessoa está de cara para o chão e não vê a tela.

`grupoDito` traduz como se fala ("barriga", "bumbum", "braço") para o id do
grupo. **A ordem das regras importa**: as perguntas com grupo citado vêm antes
de `tempo`, senão "quanto tempo faz que treinei peito" viraria "tempo de treino".

### Ajuda falada

"Jarvis, quais são os principais comandos?" responde **falando** (`AJUDA_FALADA`)
e abre a lista na tela. Quem pergunta está com o celular no bolso e as mãos no
ferro: uma lista na tela sozinha não serve. São quatro comandos na resposta, não
trinta — o resto fica na tela. Com assunto ("como funciona o descanso?") ele
explica só aquele, e aí não abre modal nenhum.

A detecção não é uma lista fechada de frases: quem pede ajuda pergunta de mil
jeitos, então ela procura sinais (`ajuda`, `comandos`, `o que você faz`, `como
funciona`) e depois o assunto.

### Escola do Jarvis (`EscolaJarvis`, aba `escolaVoz`)

Ler uma lista de comandos não ensina ninguém a falar com o app. Na escola a
pessoa fala de verdade, e **nada é gravado**: a frase passa pelo mesmo
`interpretarVoz` e o resultado vira texto na tela ("Entendi: 80 kg × 10"). Errar
ali é de graça.

- São 9 lições (`LICOES_JARVIS`), cada uma com `diga`, `porque`, `confere(c, ctx)`
  e `resumo(c, ctx)`. `ctx` traz `{ comNome, barra, ex }`.
- A lição 2 exige que a pessoa **não** diga o nome dele — é como se aprende a
  janela de 15 segundos.
- O raiz desvia as frases para cá antes de qualquer roteamento, pelo
  `acoesEscola.current.receber(bruto, corpo, comNome)`.
- Tem campo de texto que passa pelo mesmo interpretador: serve para iPhone,
  navegador sem reconhecimento, e para conferir se uma frase sua seria entendida.
- **O botão flutuante some nesta tela** (`escondido`): ele cobria o "Próxima
  lição". O estado do microfone aparece no cabeçalho da própria escola.

Entradas: "Jarvis, modo treino", o botão no modal de ajuda e o botão em Ajustes.

### O que os diagnósticos de treino real ensinaram

Cada linha aqui saiu de um treino de verdade, não de um teste de mesa.

- **O verbo vem conjugado de todo jeito.** "pare", "pararam", "interrompeu",
  "parou" — a lista curta de `pular o descanso` deixava tudo passar, e a frase
  caía na regra de **começar** o descanso. Fazer o contrário do pedido é o pior
  erro possível, e acontecia justamente com quem estava com pressa. Daí a
  constante `PARADA`, longa de propósito. O guarda `!/\d+\s*(min|seg)/` protege
  "descanso de 2 minutos para o supino".
- **O nome na frente aparece e some entre uma revisão e outra.** O reconhecedor
  entregou "Jarvis ir para o próximo exercício" e "ir para o próximo exercício"
  no mesmo segundo; `mesmaFrase` comparava "jarvis" com "ir", concluía que eram
  frases diferentes, e o comando era executado **duas vezes** — pulando um
  exercício. Por isso `semNomeNaFrente` tira o nome antes de comparar.
- **Pedir para ir a um exercício específico** foi tentado de quatro jeitos num
  treino só ("ir para o X", "você pulou o X", "você pulou um exercício X por
  quê") e nenhum existia. Virou `irExercicio`, que vem **depois** de
  `proximo`/`anterior` para não roubar "ir para o próximo exercício", e exige
  que a frase não tenha "série" para não roubar "mais uma série de X".
- **O nome dele vira James, Travis, Charlie, Jorge e "jogos".** Todos colhidos
  de diagnósticos — "jorge" fica de fora da distância de edição, então entra na
  lista `APELIDOS_JARVIS`.
- **"Acabei de fazer a quarta série com 108 kg, 12 repetições, anota aí" era lido
  como finalizar o treino**, por causa do "acabei". Só não encerrou o treino no
  meio porque o nome tinha chegado como "Jorge". Frase que fala de série, ou que
  tem número com kg, repetições ou "por" (`ditaSerie`), nunca finaliza.
- **Uma palavra isolada não é um pedido.** "nenhum comando mesmo" abria a ajuda
  porque bastava a palavra "comando". Agora precisa de quem pergunta junto.

### Ouvir no barulho da academia

A Web Speech API quase não dá controle sobre a captação. O único ganho real
disponível é usar as **alternativas**: o reconhecedor manda vários palpites
(`maxAlternatives = 5`) e, com música alta, o certo raramente é o primeiro.
`tratarFalaInterno` testa todos e fica com o que vira comando — preferindo o
que traz o nome dele. O diário registra quando um palpite alternativo venceu.

Fone com microfone ajuda muito (microfone perto da boca, longe da caixa de
som) e some com o problema do eco, porque a resposta sai no fone. Em Bluetooth
há um efeito colateral fora do nosso alcance: enquanto o microfone está ligado,
o Android troca para o perfil de chamada e a música perde qualidade — nesse
caso o modo "Toque e fale" é melhor. Isso está dito na ajuda do app.

### Vocabulário

`APELIDOS_EXERCICIO` traduz o jeito da academia ("agacho", "extensora", "leg")
para o id. `acharExercicio` procura **primeiro entre os exercícios do treino de
hoje** e só depois nos 322: quem fala "supino" no meio do treino quer o supino
que está na ficha. Na pontuação, quem acerta mais palavras do nome ganha de quem
acerta uma só — sem isso "rosca direta" perdia para "Rosca 21".

**O reconhecedor estraga justamente a palavra que diferencia.** Num treino real,
"cadeira extensora" chegou como "cadeira estensora": só "cadeira" casou, e a série
foi parar na **cadeira abdutora**, que ganhava o empate por ter o nome mais curto.
Daí três regras:

- `PALAVRAS_DE_APARELHO` ("cadeira", "mesa") dizem o tipo de aparelho e não qual
  é: **sozinhas não escolhem exercício**. Sem outro sinal, a série vai para o
  exercício da vez.
- `quaseIgual` aceita a palavra estragada ("estensora", "extensão", "x tensora")
  valendo metade, e **a exata sempre ganha da parecida** — "adutora" e "abdutora"
  estão a uma letra uma da outra.
- **Dentro da ficha só vale palavra exata.** Com só a abdutora na ficha,
  "adutora" casaria com ela por parecença em vez de buscar a adutora no catálogo.

### Como testar sem microfone

Não dá para falar com o app num teste automatizado. O caminho usado foi montar
uma cópia do `index.html` com `SpeechRecognition` e `speechSynthesis` falsos,
expondo `window.dizer("Jarvis, anote 80 por 10")` e `window.__falado`. Assim o
fluxo inteiro — interpretação, estado, descanso, recorde e resposta falada — roda
de verdade. Vale refazer esse molde antes de mexer no interpretador.

## A Central de Ajuda (`CentralAjuda`, `AJUDA_APP`, o ? do topo)

Pedido do dono (2026-10-30c): "deixe tudo mais profissional... dicas de uso,
dicas de resolver problemas... altamente sugestivo para os usuários".

- **O ? fica no cabeçalho de todas as telas** (`Header`, `onAjuda`), ao lado
  do tema e da engrenagem. Abre por cima de tudo (como o `GuiaConectar`), e
  qualquer tela abre num assunto com `abrirAjuda(id)` (`ABRIR_AJUDA`, ponteiro
  de módulo pelo mesmo motivo do `ABRIR_GUIA`). O botão pequeno do Jarvis
  (os comandos de voz) virou um **balão de fala**: dois "?" confundiam (pedido
  do dono, 2026-10-30d).
- **Os ícones do topo, da barra de baixo e do Jarvis são SVG desenhados aqui**
  (`Icone`, `TRACOS_ICONE`: casa, haltere, prancheta, histórico, ajuda, sol,
  lua, engrenagem, comandos), em traço, na grade de 24, com `currentColor`.
  Emoji e símbolo de fonte (⌂ ▤ ◷ ⚙) mudavam de desenho em cada aparelho e
  saíam borrados. A aba de agora ganha uma pílula atrás do ícone. Ícone novo
  entra em `TRACOS_ICONE`, desenhado à mão (não copie de pacote de ícones
  sem conferir a licença). Em 2026-10-30e chegaram às telas internas: a grade
  "Outros jeitos de treinar", o Começar, as Fichas (novo, montar, livre,
  treinar, editar, ordem, duplicar, levar, enviar, excluir), as abas do
  Histórico e os botões de cada treino. `ComIcone` põe ícone e texto lado a
  lado dentro de um botão; `CHEIOS_ICONE` são os pintados por dentro (o play).
- **O rodapé** (2026-10-30f, pedido do dono: "o item selecionado merece mais
  destaque"): fundo de vidro (`--barra`, `--barra-sombra`, nos dois temas, com
  `backdropFilter`), um fio no degradê da marca no alto, e a aba de agora numa
  **pílula no degradê `GRAD` com o ícone branco**, brilho, a marquinha no alto
  da barra e o nome em negrito. Só a cor do ícone mudando não se via no sol.
- **O conteúdo é dado, no primeiro script**: `AJUDA_CATEGORIAS` (nove),
  `AJUDA_APP` (cada item com `cat`, `titulo`, `resumo`, `passos`, `dicas`
  e `ir`), `ATALHOS_APP` e `DICAS_RAPIDAS`. **Os nomes dos botões têm de ser
  os da tela** ("+ Nova ficha", "↩ Reabrir treino", "📶 Conectar cinta ou
  relógio"): mudou um rótulo, mude a ajuda. Função nova ganha item aqui.
- **Toda resposta termina num botão que leva até lá** (`ir.destino`): uma aba,
  `historico:<secao>`, `guia:<id>` do passo a passo de conectar, `backup`,
  `atualizar` ou `diagVoz`. O raiz traduz no `onIr`. Dica que só explica é
  meia dica.
- **A busca** (`buscarAjuda`) exige todas as palavras (sem acento), vale mais no
  título e no resumo, e põe os problemas na frente quando a frase parece de
  problema ("não", "parou", "sumiu").
- **Resolver problemas** reúne o que os relatos do dono ensinaram (o Jarvis
  que não ouve, a música, o Bluetooth, os treinos "sumidos" por outro navegador,
  o nunca limpar os dados sem backup).
- **Nos Ajustes, o índice no topo** (`aj-<id>` em cada cartão, `scrollIntoView`)
  e o "❓ Ajuda e dicas". **Nas Fichas**, o treino em uso (o da `fichaDeHoje`)
  vem marcado e é o único com o botão em degradê (regra das cores: um primário
  por tela). A `BemVindo` aponta para o guia rápido, e a ajuda do Jarvis para
  o "como resolver".

## As cinco funções de 2026-11-22a (no visual do resumo animado)

Pedido do dono: "implemente as 5 ideias e mantenha a identidade visual que adotamos no resumo animado; o que puder entrar no resumo animado, adicione". As cinco usam a letra de letreiro (`FONTE_JOGO`, `VIDEO_FONTE_JOGO`), o contorno preto atrás (`Contorno`, `numeroJogo`, `textoJogo`), as placas (`placaJogo`) e o fundo escuro da marca (`FUNDO_JOGO`).

- **📷 A foto com os números** (`FotoComNumeros`, `desenharFotoNumeros`, `infoFotoDoTreino`, `infoFotoDoAno`, `ABRIR_FOTO_NUMEROS`, ponteiro de módulo como o `ABRIR_GUIA`). Um canvas de 1080×1920 com a selfie (câmera da frente) ou a foto da galeria cobrindo a tela, ou a arte do resumo (`desenharCenaArte` parado) sem foto; três modelos (`MODELOS_FOTO`: placar, letreiro, missão); o traçado do percurso (`desenharTracado`) na corrida. Entradas: o fim do treino, o histórico (ao lado do resumo animado) e o fim do resumo animado (com `d.fotoInfo` na retrospectiva). Compartilhar é o `compartilharImagem` de sempre. A foto não é guardada.
- **🌅 Como o corpo acordou** (`notaDisposicao`, `FAIXAS_DISPOSICAO`, `CartaoDisposicao`, `LinhaDisposicao`, `AnelNota`). VFC (peso 0,4) e repouso (0,3) da última noite (até 20 h) contra a média da própria pessoa em 30 dias (pelo menos 3 medidas), e o sono das últimas 14 h (0,3); com menos de duas partes, não há nota. Faixas: 70+ descansado, 45+ em ordem, abaixo pedindo calma (manda procurar o médico se algo estiver fora do normal). **Informação geral, nunca "liberado"** (ver *A defesa legal*). Aparece na aba ❤ Saúde, numa linha no cartão do treino de hoje, no relógio (`corpoParaRelogio` põe `cp` na cópia do bolso; o painel leva `cp` e o relógio mostra "🌅 Corpo 78 · descansado" no lugar de "0 de N séries") e no resumo animado (cena "Como seu corpo acordou", pela saúde do dia do treino). **O sono entra na conta, mas não aparece no resumo** (pedido do dono, 2026-11-21l).
- **🎁 A retrospectiva do ano** (`retrospectivaAno`, `cenasRetrospectiva`, `anoDaRetrospectiva`, `CartaoRetrospectiva`). As cenas são dos tipos que o resumo já desenha (abre, numero, grupos, recordes, texto, superacao, nivel, fecho), na tela e no vídeo do story: o `ResumoAnimado` aceita `d.cenas` prontas. O ano é o do calendário; na primeira quinzena de janeiro, o que acabou. Em Histórico › Números sempre (a partir de 3 treinos no ano), e **na tela inicial só em dezembro e na primeira quinzena de janeiro**, com "Agora não" para o ano (`treinolivre:retroDepois`): decisão de 2026-11-22a, outra exceção pequena à regra da tela inicial.
- **❤ O coração no descanso, no relógio** (`CoracaoNoDescanso.kt`). O sensor de batimento do próprio relógio (`BODY_SENSORS`, pedido junto com o das notificações; uma vez só), ligado só com a tela do treino aberta e um treino ativo. Base: o mais baixo do treino; pico: o mais alto dos 20 s antes do descanso; pronto: voltar a 35% do caminho entre os dois (no mínimo base + 10), depois de 15 s de descanso. Na tela, embaixo do tempo: "❤ 128 → 105", e "❤ 104 · PRONTO ✓" com duas vibrações curtas. O ✓ seguinte leva `fr` (os segundos até o pronto), que o motor do bolso põe no acontecimento, `aplicarEventosBolso` grava na série, e o `finalizarSessao` leva ao histórico; com duas séries ou mais, o resumo tem a cena "Coração pronto entre as séries" (a mediana). Sem o celular (`SemCelular`), o `fr` não vai. **Não validado num relógio.**
  - **À vista no relógio e no celular** (2026-11-22f, o dono: "onde está a recuperação do coração entre as séries? Faça aparecer no relógio e no celular; pode mesclar o tempo de tela"). Antes a linha só aparecia com leitura fresca e a permissão dada uma vez: sem ela, nada na tela. Hoje:
    - **No relógio, o número grande alterna** (`mostrarCoracao`): 5 s o tempo do descanso, 3 s o coração ("❤ 128", com "CORAÇÃO → 105" em cima e "⏱ 1:12" embaixo); quando volta, 4 s em verde ("CORAÇÃO PRONTO ✓", "voltou em 42 s"). Nos 10 últimos segundos e no ambiente, só o tempo. Sem a permissão, a linha diz "❤ Toque: ver o coração voltar" e pede de novo (recusada duas vezes, abre os ajustes do app, `fcRecusas`); sem leitura, "❤ medindo…".
    - **O relógio manda o batimento ao celular** (`enviarFc`, `{a: "fc", b, alvo, pk, pr, s}` no `/treino/acao`, a cada mudança, no máximo a cada 3 s; mensagem solta, sem modo sem celular). O `Relogio.tratar` não desliga o relógio por um "fc" sem o Jarvis ligado; o `BolsoService` passa a `bolso.fc` (sem diário, sem refazer o painel), e a página escondida publica no canal cifrado junto dos acontecimentos (`fcDoRelogio` confere campo a campo).
    - **No celular, a faixa do descanso** mostra "❤ 128 bpm → volta a 105" com a barra da volta, e "coração recuperado · voltou em 42 s"; a voz diz "Coração recuperado." uma vez por descanso. Sem relógio, **o celular mede sozinho** com a cinta ou a esteira (`criarRecuperacaoFc`, a mesma régua do relógio), e a série seguinte guarda o `fr` (no efeito da hora da série, declarado depois do que fecha o descanso). Sem batimento nenhum, uma dica discreta com "Conectar" e ✕ (`treinolivre:dicaFcDesc`).
    - Coberto em `teste-bolso.js` (a conta, os 15 s, a leitura absurda, o pacote do relógio). No navegador, com uma cinta de mentira: "voltou em 16 s", e a série 2 com `fr` 17. **Não validado num relógio.**
  - **A arte do coração do resumo no descanso** (2026-11-22g, pedido do dono: "aquele coração batendo e pulsando no resumo ficou bem legal; use essa ideia no app e no relógio"). No celular, `CoracaoRecuperando` (junto do `desenharCoracaoAR`): o `desenharCoracaoAnatomico` do resumo batendo no `batidaCoracao` do batimento de agora, a mira (anel tracejado girando, tracinhos, varredura), o anel da volta (do pico ao alvo, azul; verde com ✓ quando volta), a onda de cada batida; o número em letreiro (`Contorno` + `NUMERO_RESUMO`) e o ECG **ilustrativo** (`ondaEcg`) correndo embaixo, a 30 quadros só com a página à vista. No relógio, `CoracaoArte.kt`, o mesmo desenho portado (o `corpoCoracao`, os vasos, átrios, coronárias e o brilho). **Não validado num relógio.**
  - **No relógio, atrás dos dados, não alternando** (2026-11-22h, pergunta do dono: "alternar as telas do coração e do treino, ou pôr a recuperação ao fundo?"). Alternar (22f/22g) deixava o tempo fora da vista 3 de cada 8 s e obrigava a esperar a vez do coração; atrás, os dois se leem num relance e nada pula. `fundoFc` fica entre o `Palco` e os dados (78% da tela, no meio, dentro da gelatina); `atualizarFundoFc`: no descanso, opacidade 0,5 (0,62 quando volta), com o anel da volta e 30 quadros; na série, 0,16, sem anel, a 15 quadros; sem leitura, sem permissão, no fim do treino ou no ambiente, some. O anel tracejado da mira saiu no relógio (a borda já tem o do descanso). A linha embaixo do tempo diz "❤ 128 → 105" e "❤ 104 · PRONTO em 42 s ✓". O número grande é sempre o tempo.
- **🔥 As reações dos amigos** (`EMOJIS_REACAO`, `reagirTreino`, `lerReacoesLista`, `reacoesRecebidas`, `reacoesDoTreino`). Cada pessoa publica, junto dos números dela no grupo, as reações que DEU (`re`: alvo, a hora do treino `ul.d`, o emoji, um comentário de até 60 letras), guardadas em `treinolivre:reacoes` (21 dias, 30 no máximo). Uma por treino: outro emoji troca, o mesmo de novo desfaz. O `eventosGrupo` escreve no mural as novas, e a que veio para mim é `eu: true` (o aviso ao abrir o app). No cartão de cada amigo, os botões e o "💬 Comentar"; no meu, as que recebi. No resumo animado, a cena "A galera reagiu" (tipo recordes com `icone`). Sem servidor novo: o mesmo tópico do grupo.

Coberto por `teste-retrospectiva.js` (a retrospectiva e a foto), `teste-saude.js` (a nota), `teste-grupo.js` (as reações) e `teste-bolso.js` (o `fr`). No navegador: a aba Saúde com a nota, a retrospectiva na tela, os três modelos da foto, as cenas novas do resumo e o reagir no desafio. **Não validado num celular nem num relógio.**

## O visual de jogo no app inteiro e as ideias menores (2026-11-22b)

Pedido do dono: "melhore a identidade visual de todo o app baseado no resumo animado" e "implemente as ideias menores".

- **O visual**, por variáveis e pelo objeto `S` (sem mexer tela por tela): fundo `--fundo-app` (o preto puxado para o roxo, com duas luzes da marca), `--card-grad` e `--sombra-card` nos cartões, `--topo` (o cabeçalho translúcido com desfoque), rótulos `S.label` em `--rotulo` (ciano no escuro, petróleo no claro), títulos `S.logo` e botões principais `S.btn` na letra de letreiro (`FONTE_LETREIRO`, literal porque o `S` nasce antes do `FONTE_JOGO`), e `S.numero`/`.num-jogo` para número grande. Botão afunda no toque (CSS global, fora do movimento reduzido). A fonte é pré-carregada no `<head>`. O `NUMERO_RESUMO` desliga o `filter` herdado do `S.logo` (o `Contorno` já faz a sombra). As regras de *A cor significa alguma coisa* continuam.
- **🏋 A calculadora de anilhas** (`anilhasPara`, `falaAnilhas`, `CalculadoraAnilhas`, `ABRIR_ANILHAS`): as anilhas comuns (25 a 1,25), da maior para a menor; o que não fecha é **sobra dita**, nunca arredondada calada. Botão "🏋 Anilhas" nos exercícios de barra (não barra fixa) e a voz ("anilhas para 100 quilos", `tipo: "anilhas"`, antes da ajuda), com a barra do Jarvis (`voz.barra`).
- **💪 O esforço da série** (`rir` na série: quantas sobravam, 0 a 3+): a linha "Sobraram quantas na série N?" embaixo das séries, para a última feita. `sugerirCarga`: tudo fechado com 3+ sobrando em todas sobe dois passos (`folga`); fechado com alguma no limite (0) segura (`noLimite`); sem esforço em todas, a regra de sempre. Vai ao histórico.
- **🏅 A medalha do mês** (`desafioDoMes`, `medalhasDoAno`, `CartaoDesafioMes`, `MedalhaMes`; o `Medalha` é o do fim do resumo): 12 treinos, ou 30 km para quem teve mais da metade dos treinos dos 60 dias anteriores com 1 km ou mais. No resumo, a cena "Desafio de <mês>" no treino que fechou a meta (com ele ganha, sem ele não).
- **🔥 A sequência com folga** (`sequenciaComFolga`, `CartaoSequencia`): um dia sem treino por semana (segunda a domingo) não quebra; hoje ainda não conta como falta. **A sequência de dias seguidos de antes (`est.streak`) não mudou**: ela entra no nível e nas conquistas.
- **🏟 O ranking da academia**: o foco `academia` do Desafio entre amigos (`f: "a"` no link e na sala), que conta como o de treinos, com nome e convite próprios.
- **🎞 O vídeo da evolução** (`cenasEvolucaoFotos`): as fotos de progresso (até 8, espalhadas) viram cenas do tipo `foto` (novo, na tela e no vídeo do story, que espera as imagens), com a data e o peso de perto, e a diferença na balança. `VOZ_RESUMO` leva a voz do raiz para o painel das fotos.
- **📱 O widget do celular** (`WidgetTreino.kt`, `res/layout/widget_treino.xml`): o último painel que o Jarvis do bolso publicou para o relógio (`Relogio.publicar` guarda uma cópia), ou "Bora treinar?" com a nota do corpo; um toque abre o app. **⌚ O bloco do relógio** (`BlocoTreino.kt`, Tiles 1.4 + ProtoLayout 1.2 + Guava): o último painel que a tela do relógio recebeu (`ultimoPainel`), e "▶ ABRIR". **Não validados num aparelho.**
- O aviso da sequência à noite no relógio ficou de fora (precisaria de um agendamento no app do relógio).

Coberto por `teste-medalha.js` (anilhas, esforço, medalha, sequência). No navegador: os dois temas, a calculadora, o esforço da série, os cartões da medalha e da sequência, as cenas da evolução.

## A repaginada do acabamento (2026-11-28q)

Pedido do dono: "deixar tudo mais profissional, mais sofisticado, sem mudar a
identidade visual". Feita pela base que todas as telas usam, sem mexer tela por
tela:

- **A letra do texto é a Inter** (`fonte-texto.woff2`, 48 KB, SIL OFL em
  `fonte-texto-OFL.txt`, no `sw.js`; `FONTE_TEXTO`, `@font-face "Texto
  App"`). Os títulos, os botões principais e os números continuam no letreiro
  (`FONTE_LETREIRO`). `button, input, select, textarea` herdam a letra.
- **Os pesos desceram um degrau** no arquivo inteiro (900 → 800, 800 → 700):
  na Inter o 900 e o 800 ficavam pesados demais. Texto novo: 700 para
  destaque, 800 só para número grande.
- **Variáveis novas**: `--superficie`, `--superficie2` (o fundo dos botões
  secundários e do topo), `--brilho-marca` (a sombra do botão principal) e
  `--foco` (o anel dos campos com o toque, por CSS). Bordas mais discretas,
  sombra dos cartões em camadas, cartões com 20 de raio e 18 de respiro.
- **As janelas por cima** (fundo escuro em tela cheia) ganharam desfoque.
- O cartão do Body Balance (fundo escuro fixo) tem o texto claro nos dois temas.
- Conferido no navegador nos dois temas: início, fichas, histórico, Balance,
  treino, exercícios, ajustes, ajuda e uma confirmação. **Não validado num
  celular.**
- **O visual futurista** (2026-11-28r, pedido do dono: "futurista, profissional,
  automatizado e sofisticado"):
  - **A borda acesa do cartão** mora no `--card-grad`: o fundo em
    `padding-box` e um degradê da marca em `border-box`, com `S.card`
    de borda transparente. Cartão que troca o `background` tem de trocar o
    `borderColor` junto (todos os de hoje trocam), senão fica sem borda.
  - **A grade de painel** está no `--fundo-app` (linhas de 1 px a cada 46).
  - **Os cartões entram subindo** (`--anim-card`, `cardEntra`) e **um brilho
    cruza o botão principal** a cada 5,5 s (`--anim-brilho`, `btnBrilho`, a
    primeira camada do `backgroundImage` de `S.btn`). As duas são variáveis
    para o movimento reduzido zerar (`:root { --anim-card: none }`). Botão que
    troca o fundo com `background:` perde o brilho, de propósito.
  - **Sem desfoque nos cartões**: em 180 cartões pesaria na rolagem e na bateria.

- **O relevo** (2026-11-28y, pedido do dono: "tudo aparente ter níveis de
  relevo: botões, telas, menus, letras"). Três níveis, por variáveis nos dois
  temas: **afundado** (`--afundado`, sombra por dentro: `S.input`,
  `S.inputMini` e, pelo CSS, todo input, textarea e select; o foco soma o
  `--foco`), **saliente** (`--relevo-btn` e a face `--btn-face`:
  `S.btnGhost`, `BOTAO_TOPO` e, pelo CSS, **todo botão com borda
  `solid` que não tem `boxShadow` próprio**, que afunda no toque com
  `--relevo-btn-baixo` e translateY) e **elevado** (`--sombra-card` mais
  funda, `--relevo-topo` no cabeçalho). O `S.btn` ficou com a borda de baixo
  mais grossa; o `S.logo` usa `--titulo-relevo`; o texto todo herda
  `--texto-relevo` do `S.app` (1 px de sombra). **Texto em degradê
  (`backgroundClip: "text"` com cor transparente) precisa de
  `textShadow: "none"`**: a sombra herdada é pintada por cima do degradê e
  o título fica lavado (achado no tema claro). Botão que escolheu a própria
  sombra fica com a dele.

## O jeito de falar da academia (`FRASES_MAROMBA`, 2026-11-22c)

Pedido do dono: "frases e jargões do mundo fitness e bodybuilder, e frases icônicas de grandes celebridades" (citou Renato Cariani, Ronnie Coleman, Jorlan Vieira, Waldemar Guimarães, Jay Cutler, Felipe Franco e Toguro).

- **Um objeto de dados no primeiro script** (`FRASES_MAROMBA`: anotou, volta, fimEx, aula, tecnico, cobranca, lembreteTitulo, fecho e os carimbos do resumo), que **soma** às listas de antes (`ANIMO_ANOTOU`, `ANIMO_VOLTA`, `FRASES_BOLSO_*`, `FRASES_AULA`, `FRASES_TECNICO.animo`): nada saiu. `fraseDoDia` (a mesma o dia todo: o lembrete e a meta da semana) e `sorteiaFrase` (o resumo). O lembrete em segundo plano do `sw.js` tem uma lista curta própria (o service worker não vê o app).
- **Os bordões entram como gíria, SEM o nome de ninguém** ("Birl!", "Tá saindo da jaula o monstro!", "Hora do show!", "Ajuda o maluco que tá doente!", "Yeah buddy!", "Light weight, baby!", "Ain't nothing but a peanut!"). Dois motivos, ditos ao dono: usar o nome de uma pessoa real num produto comercial pede a autorização dela (Código Civil, art. 18, e o direito de imagem), e frase atribuída a alguém tem de ser conferida palavra por palavra (de vários dos citados não há frase conhecida que se possa confirmar, e frase inventada na boca de alguém é pior que nenhuma). **Para pôr nomes**: a autorização por escrito de cada um, e a frase exata.
- **Cada bordão no seu momento** (2026-11-22d, com as frases que o dono mandou): `bordaoDoMomento` escolhe, nessa ordem, o do recorde (no `conferirRecorde`), o do trapézio (`ehTrapezio`, ao anotar pela voz), o da série mais pesada que a anterior e o da última série (os dois no fim do descanso, depois do "Próxima: …"); e o começo do treino fala um de `FRASES_MAROMBA.inicio` (com o jeito animado). "Olhou, sorriu, é transer, tio" ficou de fora: o sentido não ficou claro e parece piada de sexo, falada em voz alta na academia; o dono decide.
- **Regras** (cobradas no `teste-medalha.js`): sem palavrão; sem remédio, "bomba" ou anabolizante; nada que mande treinar com dor (o aviso de saúde manda parar); sem promessa de resultado; a cobrança com humor, nunca humilhando.

## Navegação e telas

Cinco abas na barra inferior (`Início`, `Exercícios`, `Fichas`, `Histórico` e, desde
2026-11-25a, `Balance`, o Jarvis Body Balance) e
telas internas roteadas pela mesma variável `aba`: `assistente`, `funcional`, `novoExercicio`,
`escolaVoz`,
`editarTreino`, `editarHistorico`, `sessao`, `ajustes`.

**A tela inicial é enxuta de propósito.** Ela já teve 14 cartões e virou uma
parede — o que afastava justamente quem chegava pela primeira vez. Hoje ela
responde só "o que eu faço hoje": avisos, começar agora, o que treinar hoje, uma
faixa compacta de progresso e o último treino. **Resista a acrescentar cartão
aqui**; o lugar do resto é:

- **Histórico › Números** — nível, meta, conquistas, story, desafio, séries da
  semana por grupo, e os gráficos.
- **Histórico › Corpo** — medidas e fotos de progresso.
- **Histórico › ❤ Saúde** — o Health Connect (app Android) e o batimento ao vivo.
- **Ajustes** (engrenagem no cabeçalho) — tema, som, descanso padrão, meta,
  lembrete, backup e créditos. Os ajustes finos do Jarvis (como ouve, fone,
  jeito de falar, voz, velocidade, barra) ficam fechados atrás de "⚙ Ajustes da
  voz" (`vozAberta`): eram dois terços da página e empurravam o backup para
  longe da vista.

### O treino de hoje (`fichaDeHoje`), e os outros jeitos em grade

Pedido do dono: "facilite tudo para as pessoas não ficarem com dúvidas e
desistirem". Olhando a tela de quem chega, o defeito era claro: cartão de
instalar, boas-vindas, **seis fichas do mesmo tamanho** e **sete botões
coloridos um embaixo do outro**. Ninguém dizia o que fazer primeiro.

- **O app escolhe a ficha e diz por quê** (`fichaDeHoje`, coberto por
  `teste-inicio.js`): a que tem o dia de hoje no nome ("Sexta - Pernas"), senão
  a que vem depois da última feita no mesmo programa (A → B → C → A), senão a
  primeira. Um botão grande, "▶ Começar este treino", com o número de
  exercícios e o tempo aproximado. As outras fichas ficam atrás de "Escolher
  outra ficha", a um toque.
- **Quem instala hoje encontra um programa de iniciante** (`FICHAS_INICIANTE`,
  `prog-iniciante`): três fichas de cinco exercícios de máquina, A/B/C. As
  `FICHAS_PADRAO` (o avançado de seis dias) continuam só para quem já as tinha:
  trocar a ficha de quem treina com ela seria mexer no treino de alguém sem
  pedir. "Aparelho novo" é não haver nada gravado em `treinolivre:v1` (`novo`
  na carga). Embaixo do botão, para quem nunca treinou: "Quer outro objetivo ou
  mais dias? Monte o seu — são 3 perguntas" (o assistente).
- **Ordem da tela**: o treino de hoje primeiro, depois as boas-vindas, depois o
  instalar. A primeira coisa da tela é o que fazer; a explicação vem em seguida.
- **Os outros jeitos de treinar** (assistente, livre, funcional, rua, esteira,
  intervalado, desafio, Monster Run) viraram uma **grade de dois**, cada um com
  uma linha dizendo para que serve. Modo novo entra no vetor `jeitos`, não
  como mais um botão solto.
- **🏃 Esteira** (pedido do dono: "senti falta da esteira"): a esteira era só um
  exercício dentro das fichas, e quem ia à academia só para correr não achava
  por onde começar. O azulejo abre a escolha — correr, caminhar, caminhada
  inclinada — e `iniciarEsteira` começa uma sessão comum com aquele exercício
  só (os minutos vêm do `padrao`, velocidade e inclinação da última vez). O guia
  do primeiro treino troca "digite o peso" por minutos, velocidade e ▶
  quando o treino é só de tempo (`soTempo`).
- **O histórico vazio tem botão** ("▶ Fazer meu primeiro treino"): tela vazia
  sem caminho é tela onde a pessoa desiste.

## Treino em andamento

- **Só o exercício da vez fica aberto** (o `alvo`, e o parceiro dele no bi-set).
  Os outros viram uma linha com o nome e "3 séries", "2 de 3 feitas" ou "✓
  feito". Acabou um, abre o seguinte sozinho, porque o alvo anda. Tocar numa
  linha abre o cartão **e muda o foco** (`setFocoEi`): abrir um exercício é
  dizer que é ele agora, e a voz passa a anotar ali. Quem abriu à mão fecha no
  ▴ (`abertos`). Antes eram treze cartões com três séries cada, tudo aberto.

- **Miniatura + demonstração** — cada exercício da sessão mostra a figura ao lado
  do nome; tocar abre `ModalDemonstracao` por cima, com imagem, músculos, passos,
  dica e botão de vídeo. Antes era preciso sair do treino para consultar isso.
- **Substituir exercício** (`alternativasPara` / `substituirExercicio`) — para
  quando o aparelho está ocupado. Lista o mesmo grupo muscular, com os de mesmo
  equipamento primeiro, e exclui os que já estão no treino. As séries são
  mantidas em quantidade; a carga volta a ser sugerida a partir do histórico.
- **Bi-set e tri-set** — itens vizinhos com o mesmo `conjunto` ganham borda e
  rótulo, e o descanso só dispara depois da série do **último** do grupo.
  No editor de ficha, o botão "juntar com o de baixo" liga e desliga.
- **Descanso por exercício** — controle na própria linha do exercício, além do
  seletor no editor de ficha.
- **A última série do treino não abre descanso** (`treinoSemPendente`,
  2026-11-12d, relato do dono: a contagem abria e só no fim dela o app via que
  tinha acabado). Pelo ✓ e pela voz: sem série por fazer (exercício pulado não
  conta), o descanso que estivesse correndo fecha e a fala diz "Treino
  completo! Toque em Finalizar treino". O motor do bolso e do relógio já fazia
  isso.
- **A ficha muda com o treino** (`mudancasNaFicha`, coberto por
  `teste-ficha.js`). Pedido do dono, ao reorganizar a ficha avançada: trocar
  os exercícios no próprio treino e que a troca fique na ficha. Antes só obs e
  descanso voltavam; o exercício trocado voltava a ser o antigo na vez
  seguinte. Hoje, ao finalizar com a lista diferente da ficha (trocou, tirou,
  acrescentou ou mudou a ordem), o app pergunta, listando o que mudou:
  **Salvar na ficha** ou **Só hoje**. Para saber o que mudou, a sessão guarda
  `origem` (a posição na ficha) e `trocadoDe` (o exercício de antes do ⇄).
  Item que veio da ficha mantém séries e repetições de lá: série a mais feita
  hoje não vira regra sem pedir. Bi-set que ficou sem vizinho é desfeito. O
  modal ganhou `labelNao`/`onNao` para isso; tocar fora dele não finaliza.
- **O treino vira ficha** (`fichaDoTreino`, `virarFicha`, coberto por
  `teste-ficha.js`). Pedido do dono: a ficha da semana estava montada nos
  treinos livres dos últimos dias, sem jeito de guardá-los. Dois caminhos:
  **📋 Virar ficha** em cada treino do histórico (menos rua, Monster Run,
  desafio e intervalado), e a pergunta ao **finalizar um treino livre** com
  dois exercícios ou mais ("Salvar como ficha" ou "Agora não"; a frase da
  ficha salva entra no resumo, por `nota` no `guardarTreino`). A ficha leva
  as séries que valeram (aquecimento fora) e as repetições que mais
  apareceram; o nome sugerido são os dois grupos com mais séries ("Treino de
  Peito e Tríceps"); o programa sugerido é o da ficha treinada por último. O
  modal ganhou `escolha` (um seletor, lido por `escolhaRef`).
  **Um nome só, para o treino e a ficha** (pedido do dono): o campo é "Nome do
  treino e da ficha", e salvar renomeia também o registro do histórico (ou dá
  o nome ao treino que está sendo finalizado). Não é cosmético: `fichaDeHoje`
  casa o histórico com as fichas **pelo nome**, e um "Treino livre (quinta)"
  nunca contaria como a ficha feita. No treino livre, o nome no cabeçalho é
  tocável ("✎ dar nome", `editandoNome`); no treino de ficha não, pelo mesmo
  motivo. Nome dado à mão vence a sugestão pelos grupos.
  **Achado no navegador**: a ficha nova sumia ao finalizar, porque o
  `finalizarSessao` regravava `treinos` a partir da cópia do render, que
  ainda não a tinha. Gravação que pode vir logo depois de outra é funcional
  (`setTreinos((prev) => ...)`).
- **Levar a ficha para outro treino** (`levarFicha`, botão "📂 Levar para
  outro treino" em cada ficha). Pedido do dono: pôr a ficha nascida do treino
  livre no Avançado, ou num treino que ainda vai criar. **Copiar** deixa nos
  dois (cópia com `clonarItens`, bi-set próprio: mudar uma não muda a outra);
  **Mover** só troca o `programaId`. "+ Criar um treino novo…" pede o nome na
  hora (`pedirTreinoNovo`), e o mesmo vale no "virar ficha", que antes só
  sabia criar um "Meus treinos" sem nome escolhido. Depois de levar, a tela
  abre o treino de destino.
- **A ordem das fichas no treino** (`moverFicha`, ▲ ▼ em cada ficha, coberto
  por `teste-ficha.js`). A ordem é a de `treinos` filtrada pelo programa, e é
  a que `fichaDeHoje` segue (A → B → C): mudar a ordem muda a sugestão da
  tela inicial, e a tela diz isso. A troca é com a vizinha do **mesmo**
  programa — a vizinha na lista inteira pode ser de outro treino, e a seta não
  faria nada visível. As fichas ganharam número (1., 2., 3.).
- **↕ Ordem dos exercícios** (`moverPara`, `limparConjuntos`, coberto por
  `teste-ficha.js`). Pedido do dono: as setas pequenas no meio dos cartões do
  editor ninguém achava. Hoje há **↕ Ordem** em cada ficha da lista e **↕ Mudar
  a ordem** no editor: a lista vira uma linha por exercício, com ▲ ▼ grandes e
  a posição para escolher (o último vai ao topo num toque). Bi-set que ficou
  sem vizinho perde a marca.
- **Drop set** (`ehDrop`, `pesoDoDrop`, `inserirDrop`, `dropsNoFim`, coberto
  por `teste-ficha.js`). Pedido do dono. O drop é uma série com `drop: true`
  logo depois da que ele continua. No treino, **↓ Drop** emenda um na última
  série feita (uns 20% a menos: degrau de 1 kg abaixo de 20, 2,5 kg acima) e
  para o descanso se ele já tinha começado; marcar uma série com drop por fazer
  logo depois **não abre descanso** e a voz diz "Agora o drop: X quilos". O
  número da série pula os drops (1, ↓, 2), e tocar no ↓ tira o drop. Na ficha,
  **Drops** (—/1/2/3) põe os drops depois da última série ao começar o treino
  (`montarSeries(..., drops)`).
  **O que o drop NÃO conta**: série da semana (`seriesSemanaisPorGrupo`), a
  sugestão de carga (`sugerirCarga` — mais leve de propósito, faria a carga
  nunca subir) e o número de séries da ficha (`fichaDoTreino` grava `drops`
  à parte, `mudancasNaFicha` conta só as de trabalho). **Conta** no volume.
- **↕ Mudar a ordem no meio do treino** (`reordenarSessao`, na `TelaSessao`).
  Pedido do dono, com o treino aberto: "não achei o botão de trocar a ordem
  na ficha que estou usando" — o ↕ só existia no editor e na lista de fichas.
  O ↕ está no topo da lista, ao lado do "+ Adicionar exercício" e em cada
  quadro de exercício (aberto ou fechado); o do quadro abre a folha com aquele
  exercício marcado (`ordenandoSessao.uid`).
  A folha tem ▲ ▼ e a posição; as séries feitas vão junto. O
  que guarda **índice** acompanha o exercício que andou (o foco do Jarvis,
  `focoEi`, e o cronômetro da isometria, `crono.ei`); a troca em curso e a
  anotação da esteira pendente são canceladas. Ao finalizar,
  `mudancasNaFicha` já pergunta se a ordem nova fica na ficha.
- **📋 Copiar exercícios para outra ficha** (`copiarItensPara`, coberto por
  `teste-ficha.js`). No editor, **📋 Copiar** marca exercícios e os manda para
  o fim de outra ficha (de qualquer treino) ou de uma nova no mesmo treino. Cada
  cópia ganha uid e bi-set próprios; bi-set com só um lado marcado vira solto; o
  exercício que o destino já tem não entra de novo, e o aviso diz quais. O
  `salvarTreino` virou funcional: copiar e depois salvar a ficha aberta não pode
  desfazer a cópia.
- **↩ Reabrir o treino finalizado** (`sessaoDoRegistro`, `reabrirTreino`,
  coberto por `teste-ficha.js`). Pedido do dono: "fechei o treino achando que
  tinha que ir embora, e posso ficar mais". No resumo do fim e no cartão do
  **último** treino do histórico, até 12 horas (`REABRIR_MS`: a sessão mais
  velha que isso é descartada ao carregar), sem outro treino aberto, e não para
  rua, Monster Run, desafio e intervalado. O Finalizar guarda a sessão inteira
  em `localStorage["treinolivre:ultimaSessao"]` (sem o `esteiraParcial`, que
  viraria uma série recuperada a mais): reabrindo, volta tudo, até as séries por
  fazer, com o `inicio` original. Sem a cópia (outro aparelho), volta o que o
  registro tem, tudo marcado, com a ficha achada pelo nome. O registro sai do
  histórico até o novo Finalizar; recordes, nível e conquistas se ajustam
  sozinhos.
- **Os números do editor de ficha deixam o campo vazio enquanto se digita**
  (2026-11-20c, relato do dono montando a ficha de um aluno: o "1" dos minutos
  da esteira não saía, porque apagar virava 1 na hora e não dava para digitar
  40). O número é conferido ao sair do campo e no Salvar (`numFicha`; vazio
  volta para 30 min no aeróbico, 12 repetições e 3 séries na musculação).
  **Aeróbico de uma série não mostra descanso** (o "auto 1:00" confundia), e
  trocar musculação por aeróbico (ou o contrário) no ⇄ troca também séries,
  repetições/minutos e descanso para os do tipo novo.
- **⇄ Trocar no editor de ficha**: o exercício novo entra no mesmo lugar, com
  as séries, repetições, descanso e bi-set do antigo; sem busca, a lista
  mostra o mesmo grupo. Antes era tirar e acrescentar, e o novo ia para o fim.

## Montar pela ciência e o reajuste automático (`montarProgramaLiteratura`, `reajusteAutomatico`, `CartaoAutoAjuste`)

Pedido do dono (2026-11-20a): "na parte que o app monta o treino, use a
literatura adequada, igual nos treinos ajustados; uma vez no ajuste da
literatura, o treino é sempre reajustado automaticamente pelo histórico, sem
nenhuma ação; e na própria ficha o botão de manter sempre se ajustando". Os
dois blocos puros ficam no bloco do plano de ajuste (cobertos por
`teste-montar.js`, 132 checagens).

- **O "Montar pra mim" deixou as listas fixas** (`SPLITS`, apagado: com 3
  dias era Peito/Tríceps, Costas/Bíceps, Pernas/Ombros, cada músculo 1×
  por semana e 3 séries em tudo). `montarProgramaLiteratura(objetivo, dias,
  nivel, catálogo)` usa a régua do ajuste:
  - **Divisão pela frequência 2×** (`DIVISOES_MONTAR`): 2 e 3 dias corpo
    inteiro; 4 superior/inferior; 5 superior, inferior, empurrar, puxar,
    pernas; 6 empurrar/puxar/pernas 2×. O assistente ganhou 6 dias.
  - **Volume por músculo** em séries fracionadas: `ALVO_MUSCULO` ×
    `FATOR_NIVEL` (iniciante 0,8, intermediário 1,1, avançado 1,4; teto 18).
    Os músculos são preenchidos na ordem `ORDEM_MUSCULOS_MONTAR`
    (grandes primeiro), descontando o indireto que já veio dos compostos.
    Braço, ombro, posterior, panturrilha e abdômen têm pelo menos 4 séries
    diretas (`DIRETO_MINIMO_MONTAR`): só de carona, a ficha do iniciante
    saía sem tríceps.
  - Necessidade de 3 séries ou mais vai em 2 dias, pelo menos 2 por dia e no
    máximo 6 do músculo por sessão (`PLANO_SERIES_SESSAO`). Limite da
    sessão por nível (`LIMITE_SESSAO`: 6/7/8 exercícios, 20/24/26 séries;
    com 2 dias, um exercício e 4 séries a mais).
  - **Composto antes do isolado** nos grandes (`COMPOSTO_PRIMEIRO_MONTAR`:
    sem isso o quadríceps do iniciante começava na extensora); iniciante
    prefere máquina e polia e repete o mesmo exercício nos dois dias;
    avançado prefere barra e halter e varia o exercício entre os dias. Só
    musculação de academia (sem aeróbico, funcional, mini band, isometria).
  - Ordem do dia: compostos, isolados, abdômen no fim. Repetições
    (`REPS_OBJETIVO`): hipertrofia 8/12, força 5/10, definição 10/15.
  - O programa nasce com `meso` (semana 1 agora, `ciclo: 1`),
    `autoAjuste` (a caixa do assistente, ligada por padrão), `diasSemana`,
    `nivel` e `objetivo`.
- **O reajuste automático** (`reajusteAutomatico(fichas, histórico, ...)`),
  a cada mesociclo novo: um efeito no raiz vê `semanaDoMeso.ciclo` passar de
  `meso.ciclo` nos programas com `autoAjuste` e reajusta as fichas **no
  lugar** (nunca com um treino aberto; uma vez por ciclo, `autoFeitoRef`),
  com um aviso listando as mudanças. Músculo por músculo, pelo planejado das
  fichas (`volumeDasFichas` com `vezes` = dias ÷ fichas) e pelo 1RM
  estimado de cada exercício, as últimas 5 semanas contra as 5 antes
  (`desempenhoPorMusculo`; sinal misturado sem subida conta como queda):
  - abaixo do mínimo: completa; acima de 20: corta;
  - carga caiu: −2 séries (se não ficar abaixo do mínimo);
  - carga parou com 70% ou mais dos treinos feitos: +2, **até o mínimo + 6**
    (`FOLGA_VOLUME`: o ganho por série cai, o cansaço não; sem esse teto o
    volume subia até 20 em todo mundo empacado);
  - carga subiu: fica; menos de 60% dos treinos: nada sobe pela carga parada
    (a frase fala de constância);
  - adutor, lombar, oblíquo, antebraço e trapézio sem série direta na ficha
    não ganham exercício (`MENORES_REAJUSTE`): a pessoa escolheu não
    treiná-los à parte.
  - Aplicado com `aplicarPlanoNasFichas(..., teto)`: com o teto, a série
    vai só para a ficha que já treina o grupo (ou o grupo afim,
    `GRUPOS_AFINS`: bíceps no dia de costas), tudo numa ficha quando ela é
    feita 2× por semana, exercício novo com pelo menos 2 séries, e mais de 6
    num exercício passa para outro (`TETO_SERIES_EXERCICIO`). Achado no
    navegador: sem isso, o leg press ia para a ficha de superior com 1 série.
  - **Sem treino do programa nas últimas 4 semanas**: o ciclo recomeça pela
    semana de base (volta com segurança).
  - Cada ajuste fica em `programa.ajustes` (os 6 últimos; os 3 primeiros com
    `antes`, as fichas de antes, para **Desfazer**), com os motivos.
- **O botão** (pedido do dono, com print da lista): "🔁 Atualizar sozinho pela
  ciência" em cada cartão de treino da aba Fichas (liga e desliga), e dentro do
  treino o `CartaoAutoAjuste` (semana do ciclo, próxima reanálise, último
  ajuste com "Ver por quê", Reanalisar agora, Desfazer o último, Desligar,
  `AvisoSaude`). Ligar num treino **sem ciclo** usa `transicaoAjuste`:
  aplica a primeira análise já, e o ciclo começa na próxima segunda (ou depois
  de uma semana leve, se o histórico pede). Ligar num treino que já tem ciclo
  só marca o ciclo de agora como analisado. O "treino ajustado" já nasce
  ligado.
- Conferido no navegador: o assistente com 4 dias de iniciante, o reajuste
  disparando sozinho ao abrir o app (ciclo 2, 40 treinos de carga parada), o
  liga e desliga na lista e o ligar com a semana leve antes. **Não validado num
  aparelho.**

- **À vista que está sendo ajustado** (2026-11-20b, o dono: "precisa ficar
  mais claro que está sendo ajustado semana a semana pelo histórico e pela
  literatura"). O quadro do topo do treino virou "🔁 Treino ajustado pela
  ciência" com "O que o app ajustou para hoje": as **séries** (pelo ciclo:
  `sessao.meso.seriesTxt`), a **carga** (pelo histórico: quantos
  exercícios sobem, `sessao.meso.sobe`, do `sugerido.subiu`), o
  **volume** (a próxima e a última reanálise, `proxima`, `ultimo`) e o
  **tempo** quando foi ajustado. O cartão "Seu treino de hoje" diz "🔁
  Ajustado pela ciência · semana N de 5", e o interruptor da lista diz o que
  muda por semana, por treino e por ciclo.

## Telas limpas: o principal à vista, o resto no toque (`Info`, `Revelar`, `LinhaCompacta`, 2026-12-05c)

Pedido do dono: "as telas ainda estão muito poluídas; deixe tudo mais clean, e
quando precisar de informação ela deve aparecer de forma inteligente; otimize todo
o sistema assim". Três moldes, logo depois do `BemVindo`, que **toda tela nova
usa**:

- **`Info({ rotulo, children })`**: o título à vista e um ⓘ; a explicação abre ali
  mesmo no toque (`.fade-in`). Texto explicativo de mais de uma linha não fica
  solto na tela: vai num `Info`.
- **`Revelar({ rotulo, rotuloAberto, children })`**: o "⋯ Mais opções" discreto que
  abre um grupo de ações. Ação que não é do dia a dia (renomear, duplicar, enviar,
  excluir, juntar, extra, ajustar ao tempo) mora atrás dele.
- **`LinhaCompacta({ icone, titulo, diz, acao, onAcao, href, onFechar })`**: um
  convite numa linha, no lugar de um cartão com botão em degradê (instalar, apoiar).
- `AvisoSaude mini`: uma linha ("não substitui o médico nem o profissional de
  Educação Física. Ler ›") que abre o aviso inteiro; só onde o cartão está desligado.

Onde foi aplicado: Início (Começar + "Outra ficha" + "⋯ Mais opções"; `BemVindo`
em três pílulas; instalar, apoio e app Android numa linha; 4 jeitos e "Ver todos";
"O que treinar hoje" com ⓘ; saiu o rodapé tracejado), Fichas (um "Novo treino" e
"⋯ Outras formas de montar"; o treino adaptado lá dentro, ou à vista com registros;
fichas e treinos com o principal à vista e o resto em ⋯; ajuste automático e ênfase
desligados numa linha com ⓘ), Balance (missões no resumo, janelas só as de agora e
"Ver as N janelas" com os avisos e os mitos, água com "Por quê", "Hoje tem treino?"
com ⓘ), Ajustes (descanso, Jarvis, aparelhos, backup e "Vim de outro app" com ⓘ;
um só botão em degradê, o backup) e o treino (descanso com ⓘ, a ordem num link, o
aquecimento com ⓘ). **Nenhuma função saiu**: tudo continua a um toque.
Cuidado: `font: "inherit"` num estilo apaga o `fontWeight` e o `fontSize` que vêm
antes; nos moldes novos use `fontFamily: "inherit"`. **Não validado num celular.**

## Como você vai usar e o passo a passo (`PERFIS_USO`, `passosDoPerfil`, `ComeceAqui`, 2026-12-05b)

Pedido do dono: "teremos usuários novos que são instrutores, alunos, donos de
academia e nutricionistas; que ninguém fique com dúvidas, mesmo quem usa pela
primeira vez; telas limpas e intuitivas". Antes, todos caíam na tela de quem
treina sozinho, e o caminho do aluno e do profissional ficava num cartão fechado
dos Ajustes. Bloco puro `COMO VOCÊ VAI USAR` (antes do `SecaoProfAluno`),
coberto por `teste-uso.js` (29 checagens).

- **A pergunta** (`EscolhaPerfilUso`, no topo do Início, no raiz): só com
  `algumaParteProf()` e nunca para o dono. Os públicos são os das partes que o
  dono abriu (`perfisDeUso`): porta fechada, ninguém vê nada novo. A escolha
  fica em `treinolivre:perfilUso`.
- **O que aconteceu vence a escolha** (`perfilInferido`, `perfilDeUso`): vínculo
  ativo é aluno (mesmo quem escolheu "sozinho"), e quem pediu o acesso é
  profissional da área do pedido (`treinolivre:usoProf.tipo`, gravado por
  `gravarUsoProf` no `CartaoProfissional`, no `sincronizarAluno` e na área).
- **O passo a passo** (`passosDoPerfil`, `ComeceAqui`): cada passo se marca pelo
  que aconteceu (vínculo, `recebeu` = programa `deProf` ou `metasNutri`,
  primeiro treino, comida anotada, `souProf`, e da área do profissional
  `usoProf.alunos`, `envios`, `grade`, `mural`, `convite`). O da vez fica em
  `blocoRelevo` com a explicação e o botão (`ir`: comecar, codigo, pedir,
  area, balance); os que dependem da aprovação ficam travados. Pronto, some.
  "Esconder" grava `treinolivre:comeceEscondido`.
- **O caminho até os Ajustes** (`irParaSecaoProf`, `ABRIR_SECAO_PROF`): abre a
  seção e rola até o código (`aj-treinador`) ou até o pedido (`aj-sou-prof`,
  com o formulário já aberto e o tipo do perfil escolhido).
- **Os Ajustes**: "Como você usa o app" com "Ver o passo a passo" e "Trocar"; a
  seção virou "Treinador, nutricionista, academia ou aluno"; o cartão que não é
  do jeito da pessoa fica recolhido num link (`Recolhido`).
- **A Central de Ajuda**: "por-onde" (Primeiros passos), e um item para
  treinador, nutricionista, academia e aluno, com os caminhos novos
  (destinos `perfilUso` e `areaProf:codigo`/`areaProf:pedir`).
- **Quem treina sozinho**: nada muda (o `BemVindo` continua).
- Ainda sem tradução para o inglês.
- No navegador, com o cenário: a pergunta (Bia), o passo a passo do treinador até
  o formulário aberto, a Ana com 1 de 4 e as metas logo abaixo, o João esperando
  a conferência, e o dono sem nada novo. **Não validado num celular.**

## A ênfase em músculos (`aplicarEnfase`, `CartaoEnfase`, `JanelaEnfase`, 2026-12-05a)

Pedido do dono: "quero desenvolver melhor bíceps e pernas; na minha própria
ficha, o app dar a ênfase necessária para esses músculos aumentarem e atingirem a
simetria com os outros". Bloco puro `🎯 A ÊNFASE EM MÚSCULOS` (logo depois do
`reajusteAutomatico`), coberto por `teste-enfase.js` (72 checagens).

- **A ciência** (o treino de especialização): mais volume só para o prioritário
  (`alvoEnfase`: o mínimo + 8, entre 14 e 20; 16 no iniciante; Schoenfeld 2017,
  Pelland 2024), os outros na **manutenção** (`manutencaoMusculo`: 60% do
  mínimo, acima do terço de Bickel 2011), o prioritário em 2 ou 3 dias
  (Schoenfeld 2016) e **primeiro no treino** (Simão 2012), em fases de
  `FASE_ENFASE_SEMANAS` (8).
- **As escolhas** (`OPCOES_ENFASE`, até `MAX_ENFASE` = 3): "Pernas inteiras" é
  quadríceps, posterior, glúteo e panturrilha (escolhida, as quatro ficam
  marcadas e não contam à parte).
- **O corte paga as séries novas**: o que entra sai dos outros, uma série de cada
  vez do que está mais acima da manutenção, nunca abaixo dela. **O teto**: o que
  dá para tirar + 20% das séries da semana; muitos músculos de uma vez (pernas
  inteiras e bíceps) não cabem na faixa toda, cada um sobe na proporção
  (`reduzido`) e a tela diz que escolher menos vai mais longe.
- **Um prioritário de cada vez** (`aplicarEnfase`): o corte primeiro, depois cada
  músculo pela `ORDEM_MUSCULOS_MONTAR`, olhando o volume de agora, em duas
  voltas. Somar tudo de uma vez passava de 20 (o stiff é posterior e glúteo).
  Exercício de músculo prioritário nunca perde série (`plano.proteger` no
  `aplicarPlanoNasFichas`), e o teto de 6 por exercício vale com `{ livre: true }`
  (o teto sem restringir as fichas de destino: a ênfase quer o músculo em outros
  dias).
- **A ordem** (`priorizarEnfase`): o exercício do prioritário vai para o começo
  da ficha; bi-set anda junto; o aeróbico do aquecimento continua primeiro.
- **Na própria ficha, com desfazer**: grava pelo `gravarReajuste` (a entrada
  leva `enfaseMudou` e `enfasePrev`, e o `desfazerAjuste` devolve a ênfase de
  antes). O programa guarda `enfase = { ids, musculos, inicio, fim, nivel, em }`.
- **O reajuste automático respeita**: com `opc.enfase`, o prioritário mira a
  faixa da ênfase, os outros a manutenção (sem as +2 da carga parada), e o plano
  protege os prioritários.
- **No fim das 8 semanas**: "➕ Mais 8 semanas", "🔄 Trocar os músculos" ou
  "⚖️ Voltar ao equilíbrio" (`aplicarEquilibrio`: os outros de volta ao mínimo;
  os prioritários ficam onde estão, até 20, para manter o ganho). "Encerrar a
  ênfase" faz o mesmo antes do fim.
- **O acompanhamento** (`acompanhamentoEnfase`): por músculo, as séries por
  semana na ficha, as feitas (média das semanas inteiras desde o começo, até 4;
  na primeira, esta), a carga (o melhor 1RM estimado de cada exercício desde o
  começo contra as 5 semanas antes) e a medida (`MEDIDA_DO_MUSCULO`: braço,
  coxa, quadril, peito; sem medida, nada inventado).
- **Nada de promessa**: a tela diz que cada músculo responde num ritmo próprio e
  que a genética pesa, e leva o `AvisoSaude` (o teste cobra).
- No navegador: a janela com bíceps e pernas inteiras (39 → 48 min com 5
  músculos), o cartão com o acompanhamento, o desfazer e o encerrar. **Não
  validado num celular.**

## Ajustar ao tempo do dia (`ajustarFichaAoTempo`, `ajustarSessaoAoTempo`, `JanelaTempo`)

Pedido do dono (2026-11-20b): "um dia o treino vai durar mais de 2 horas e eu
só tenho 1 hora: o ajuste por tempo redesenha o treino sem perder
performance, para um dia específico ou para sempre". Bloco puro `AJUSTE AO
TEMPO` (depois do tempo estimado), coberto em `teste-tempo.js`.

- **A ordem do corte é a da literatura de treino curto** (Iversen e colegas
  2021; descanso: Schoenfeld 2016, Singer 2024; bi-set: Robbins 2010),
  parando assim que cabe (`planejarTempo`, que mede com a mesma conta do
  tempo estimado):
  0. o aeróbico encolhe até 10 min;
  1. bi-set de músculos que não competem (`PARES_TEMPO` primeiro: peito e
     costas, bíceps e tríceps, quadríceps e posterior), nunca com o básico
     pesado de barra;
  2. descanso curto onde custa pouco (`DESCANSO_CURTO_TEMPO`: isolado
     60 s, composto 90 s, pesado 2 min);
  3. séries: isolados e músculos pequenos primeiro, nunca abaixo de 2; o drop
     sai antes; os compostos por último;
  4. só então sai um exercício, primeiro o isolado cujo músculo outro que
     fica já trabalha.
- **O ritmo da pessoa** (`ritmoDaFicha`: relógio de verdade ÷ conta, entre
  0,85 e 1,6): quem demora mais que a conta recebe corte maior.
- **Só hoje**: antes de começar ("⏱ Tenho menos tempo hoje" no cartão do dia,
  "Ajustar ao meu tempo" em cada ficha) o treino começa redesenhado
  (`comecarSessao(treino, conferido, tempoMin)`), e no meio do treino ("⏱
  ajustar ao meu tempo" embaixo do "faltam") mexe só no que falta, **sem
  mudar a ordem** (a voz e o foco seguem a posição): o que sai fica "pulado
  hoje" (`puladoTempo`). `sessao.tempoAlvo` guarda o pedido. Como a
  lista de exercícios não muda, o Finalizar não pergunta se salva na ficha.
- **Para sempre**: a ficha recebe o corte e `tempoMax`. Com ele, todo treino
  dessa ficha é conferido ao começar (até a semana mais forte do ciclo cabe) e
  o reajuste automático corta de novo o que passar do tempo. "Tirar o limite"
  na janela.
- A prévia antes de começar usa as séries desta semana do ciclo
  (`fichaSemana`), e a janela diz "Nesta semana do ciclo".
- Conferido no navegador: a janela no cartão do dia, o "Só hoje" abrindo o
  treino com o tempo e o quadro do ajuste. **Não validado num aparelho.**

## Faltei um dia: juntar treinos (`juntarFichas`, `JanelaJuntar`, 2026-11-23a)

Pedido do dono: "quando eu faltar um dia, juntar 2 ou 3 fichas num treino só,
sem perder o desenvolvimento da semana e sem deixar o treino extremamente
extenso; pontual, não entra na ficha; com os principais exercícios, nas
metodologias que já usamos". Bloco puro no fim do `AJUSTE AO TEMPO`, coberto
em `teste-tempo.js` e `teste-inicio.js`.

- **A escolha** (`juntarFichas`): o mesmo exercício das duas fichas entra uma
  vez (com o maior número de séries); por grupo muscular fica o **principal**
  (`ORDEM_TIPO_JUNTAR` pelo `tipoDescanso`: básico pesado, composto,
  isolado; no empate, o que vem antes na ficha), até 2 nos grupos grandes
  (pernas até 3) e 1 nos pequenos (`LIMITE_JUNTAR`), primeiro um por músculo
  principal (frente e trás da coxa) e depois completa; compostos até 4
  séries, isolados até 3; aeróbico um só, no fim, até 15 min. A ordem: pesados,
  compostos, isolados, abdômen, aeróbico. Depois, o `planejarTempo` de
  sempre encaixa no tempo do dia (bi-set de músculos que não competem,
  descanso curto, séries). O que sustenta: manter a intensidade do principal de
  cada músculo segura o ganho numa semana apertada (Bickel 2011, Iversen 2021).
- **O tempo** sugerido (`tempoSugeridoJuntar`): a ficha mais longa + 15 min,
  entre 45 e 90; a pessoa escolhe de 45 min a 2 h. As séries são as da semana
  do ciclo (`fichaDaSemanaJuntar`, a mesma conta da prévia do ⏱).
- **Pontual**: o treino é uma sessão com `treinoId` "junto-…" e
  `juntas` (os nomes das fichas). Nenhuma ficha muda, o Finalizar não pergunta
  se salva na ficha nem se vira ficha, e o histórico guarda `juntas`. O
  `fichaDeHoje` segue depois da ficha juntada mais adiantada no programa.
- **Entradas**: "🔗 Faltei um dia: juntar com outro treino" no cartão do treino
  de hoje (já marcada a ficha do dia), "🔗 Faltei um dia: juntar fichas num
  treino só" dentro de cada treino em Fichas, e a Central de Ajuda. A janela
  mostra o treino que sai, o tempo (e o das fichas separadas), os grupos, o
  que saiu ou encurtou e o `AvisoSaude`. Com um treino aberto, não abre.
- No navegador: A + B em 75 min (8 exercícios, ~1 h 12 contra ~1 h 57 das
  fichas separadas), o treino começando e o histórico com `juntas`, sem
  mexer nas fichas. **Não validado num aparelho.**

## Jarvis Body Balance: comida, água e o balanço de energia (aba `balance`, 2026-11-25a)

Pedido do dono: "um pilar do sistema": o controle da alimentação que entende se
o dia está gerando **bulking ou cutting**, foto do prato, a integração com o
relógio para marcar comida e água a toques, o corpo que enche por cor, o
limite claro, o aeróbico que compensa, o acompanhamento diário, semanal e
mensal, a compensação nos dias seguintes, a ciência, os dados do relógio e do
sono (e a opção de digitar quando não houver). **Uma aba própria na barra de
baixo** ("Balance", ícone `balanca`), e tudo cruzado com o resto do app.

- **O que os apps elogiados fazem e foi trazido** (pesquisa de 2026-11-25): o
  gasto medido pelo próprio corpo (a ideia do MacroFactor), a base de
  alimentos (aqui a TACO, em porções caseiras), a foto (Cal AI, Lose It). **A
  foto não é "reconhecimento mágico"**: o teste do NIH de 2026 com MyFitnessPal,
  Lose It, Cal AI e Appediet achou 250 a 345 kcal a menos por refeição, quase
  sempre na gordura. Aqui a foto é o **método do prato**: a pessoa marca o que
  tem e quanto do prato ocupa (⅛ a ¾, prato P/M/G), o app converte em gramas
  (`gPrato` de cada alimento) e pergunta do óleo e do molho. **Desde
  2026-11-27z há também a leitura pela IA** (ver *A foto do prato lida pela
  IA*), acima do método do prato, que continua para quem não quer mandar foto.
- **Os dados** (primeiro script): `ALIMENTOS_BR` (571 alimentos: mais 43 árabes e italianos em 2026-11-30f e mais 83 em 2026-11-30e (peixes, comida japonesa, doces e tortinhas, cebola e outras verduras, kcal pelos macros e a tradução em `TEXTOS_EN`); 419 desde 2026-11-28a e 26 sucos em 2026-11-28n, pedido do dono: "tudo que pode compor um prato no Brasil, de todas as regiões"; os novos têm as kcal saídas dos macros (4/4/9) e a tradução em `TEXTOS_EN`, e a grade do método do prato ganhou uma busca, porque mostrar ~100 alimentos de prato não cabia. Antes eram 210 alimentos e suplementos: farinhas de arroz, mandioca, trigo, aveia, milho, amêndoas, coco e linhaça, polvilho e amido; maltodextrina, dextrose, waxy maize, palatinose, gel, hipercalórico, whey isolado, caseína, albumina, proteína vegetal, creatina, BCAA, glutamina e outros; mais carboidratos, proteínas, frutas, doces, pratos e bebidas; o campo `b` são palavras a mais para a busca, e `GRUPOS_ALIMENTO` são os filtros por grupo na janela de anotar, que `teste-balance.js` cobra que cubram todo `cat`. Antes eram 58 alimentos brasileiros,
  porção caseira, kcal e macros pela TACO; `liq` para as bebidas, `alc`
  para o álcool), `RAPIDOS_RELOGIO`, `CORES_BALANCE` (proteína #FF4D6D,
  carbo #FFB21A, gordura #B05BFF, álcool/outros #8A8F9E, água #35E0F0),
  `REFEICOES_BALANCE` (pela hora), `OBJETIVOS_BALANCE` (perder/CUTTING,
  ganhar/BULKING, recomposição, manter, com o ritmo e a proteína) e
  `FONTES_BALANCE` (Mifflin 1990, Helms 2014, Iraki 2019, Morton 2018, ISSN
  2017, Hall 2011, Westerterp 2004, Nedeltcheva 2010, Spiegel 2004, EFSA 2010,
  Compendium 2011, TACO).
- **As contas** (bloco puro `JARVIS BODY BALANCE: AS CONTAS`, depois do
  `diaLocal`, coberto por `teste-balance.js`):
  - repouso pela Mifflin-St Jeor (`tmbMifflin`); o gasto do dia
    (`gastoDoDia`) = repouso + atividade + 10% do que comeu. **Atividade**:
    com o relógio, as calorias ativas da Conexão Saúde do dia (`saude.dias[].kcal`;
    num dia em andamento, o maior entre o medido e a média dos 14 dias inteiros);
    sem ele, o fator da rotina (sentado 1,2, em pé 1,35, ativo 1,5) + os treinos
    daqui (`kcalTreinosDoDia`: aeróbico pelo `medirCardio`, força a 5 MET,
    sempre acima do repouso) + os passos;
  - a meta (`metaDoDia`): cutting com déficit pelo ritmo (0,5 a 1% do peso por
    semana, até 25% do gasto), bulking com superávit (0,25 a 0,5%, até 20%),
    recomposição −5%, manter = gasto; **piso** no repouso e em 1.200/1.500;
    proteína 2,2 (cutting e recomp), 1,8 (bulking), 1,6 g/kg (manter); gordura
    ≥ 25% e ≥ 0,6 g/kg; o resto carboidrato; água 35 ml/kg + 500 ml por hora de
    treino;
  - **o gasto pelo corpo** (`gastoPeloCorpo`): com 14 dias anotados e 3
    pesagens em 10 dias ou mais, a média do que comeu menos a inclinação do
    peso (a reta de mínimos quadrados, não a média móvel, que atrasa: com ela
    o teste dava 2.288 para 2.550 de verdade) × 7.700. A meta usa metade dele;
  - o dia julgado pela direção do objetivo (`statusDoDia`): no cutting passar é
    o erro, no bulking faltar também; menos de 2 itens ou 300 kcal não é julgado;
  - passou hoje (`compensacaoDeHoje`): minutos de caminhada rápida (4,3 MET) ou
    corrida leve (8,3 MET) que gastam o excesso, até 60 min, o resto nos
    próximos dias; **o plano de 3 dias** (`planoCompensacao`): no máximo 10% da
    meta a menos por dia, nunca abaixo do piso, o resto em caminhada (até
    40 min); no bulking, faltando, um lanche a mais (até 10%);
  - **o que a pessoa está fazendo de verdade** (`faseReal`): o saldo médio
    contra o gasto vira BULKING / CUTTING / MANUTENÇÃO, em kg por semana e % do
    peso, conferido pela tendência da balança (`tendenciaPeso`, média de 10%
    ao dia) e avisado quando vai contra o objetivo;
  - o sono (`sonoDoDia`): a noite do Health Connect que terminou no dia, ou a
    digitada (5 a 9 h); o conselho (`conselhoSono`) cita o músculo perdido na
    dieta com sono curto (Nedeltcheva) e a fome (Spiegel).
- **A tela** (`TelaBodyBalance`, antes da `TelaSaude`): o primeiro acesso é
  "Configure em 30 segundos" (objetivo, sexo, idade, altura, peso: a idade vem
  do Corredor e o peso da última pesagem, aqui ou da balança na Conexão Saúde).
  Depois, **Hoje · Semana · Mês · Perfil**:
  - Hoje: **os dois corpos** (`CorpoBalance`, SVG próprio com `FormaCorpo`):
    o da comida enche de baixo para cima nas cores dos macros (proporcionais às
    kcal de cada um), com onda e pontinhos de LED; cheio até a cabeça (a linha
    META) é a meta. **Chegou**: faixa "🎯 META DO DIA ATINGIDA" e os efeitos de
    LED em festa (`TelaoFesta`); **passou**: contorno vermelho pulsando e
    "⚠ LIMITE PASSADO: +N kcal". O da água enche de ciano. Depois: + Comida,
    📷 Foto do prato, 💧 +250 ml, os macros, o balanço (gastou, comeu, déficit ou
    superávit, de onde veio cada número), a compensação (com "🗺 Caminhar na
    rua" e "🏃 Esteira"), o lanche que falta no bulking, o plano de 3 dias, o
    sono e a lista por refeição (◀ ▶ muda de dia);
  - Semana: as barras de seg a dom na cor do acerto com a meta tracejada,
    acerto %, saldo, dias na meta, peso, e "o que você está fazendo de verdade";
  - Mês: o calendário colorido (tocar abre o dia), o acerto e o saldo;
  - Perfil: o objetivo e o ritmo, o corpo, a rotina, "⌚ Mandar metas e
    favoritos ao relógio", as fontes e o aviso (ver abaixo).
  - A janela de anotar (`JanelaComida`): 🔎 Buscar (os mais usados primeiro),
    📷 Foto (método do prato), ✏️ Manual (só as kcal já bastam: entram como
    "outros"), 💧 Água. O aviso de anotado é um balão que some (o `avisar` do
    app abre uma janela, e seria uma por comida).
  - **Porções × vezes, ou os gramas da balança** (`quantidadeComida`,
    2026-11-25f, pedido do dono: "às vezes marco na hora, às vezes o dia
    inteiro de uma vez; e peso na balança"). Escolhido o alimento: 🥄 Porções
    (os números ou "outra" digitada) ou ⚖️ Pesei (gramas, ou ml na bebida, de
    cada vez), e "Quantas vezes no dia?" (1× a 5×, − e + até 20). O `q` do
    item são as porções totais; o item guarda também `vz`, `gm` e o texto
    `qtx` ("1,5 porções × 4 vezes = 6 porções (180 g)"), que a lista do dia
    mostra.
  - **Corrigir o que já foi anotado** (`itemEditado`, `JanelaEditarComida`,
    2026-11-25g, pedido do dono). Tocar num alimento da lista do dia abre
    a correção: porções ou gramas × vezes (com o alimento da tabela), ✏️
    Valores (os totais à mão: grava `q` 1 sem o `a`, para não multiplicar
    de novo), a refeição, e 🗑 Tirar do dia (dois toques). Mantém id, hora e
    quem anotou; o item guarda o modo (`md`) para abrir do mesmo jeito.
  - **A meta fica parada enquanto se come** (2026-11-25h, conferência pedida
    pelo dono). A meta usa `totalMeta` (repouso + atividade com os treinos +
    a digestão de quem come o que gasta, `(tmb + atividade) / 9`), e não a
    digestão do que já foi comido, que subia a meta em 10% de cada comida. O
    gasto pelo corpo entra como **correção do viés** (`corpo.vies`: o gasto
    medido pelo peso menos a média da conta nos mesmos dias; metade dele,
    `ajusteCorpo`), e não mais misturado à média, que deixava só 65% do treino
    do dia. O cartão "O balanço do dia" mostra a soma inteira até a meta.
  - **O Body Balance nas estatísticas publicadas** (2026-11-25i, pedido do
    dono). As contas da aba viraram uma função pura, `contasDoBalance` (a
    tela usa ela também), e `resumoBalanceDia` dá o dia de um treino. O raiz
    põe `BALANCE_RESUMO` (ponteiro, como o `SAUDE_RESUMO`, depois do
    `pesoCorporal`), e `balancoParaResumo(t)` faz a conta com cache. Entra
    no resumo animado (cena "Body Balance do dia": comeu, meta, gasto,
    déficit ou superávit; e "Body Balance na meta" entre as vitórias), na
    imagem do story (uma linha 🍽) e na foto com os números (Déficit ou
    Superávit). Dia sem anotação (menos de 2 itens e 300 kcal) ou perfil sem
    configurar não aparece.
- **Os dados ficam no aparelho**: `nutricao` no registro principal
  (`{ perfil, dias: { "AAAA-MM-DD": { itens, agua, aguaEv, sono } }, vistos }`,
  `lerNutricao` confere e guarda 400 dias), no backup em texto e em arquivo. A
  foto do prato não é guardada.
- **O relógio** (pedido do dono: "marcar com simples toques, sem pegar o
  celular"):
  - **o ícone abre a tela dividida** (`InicioRelogio`, `TelaDividida`):
    TREINO em cima (com "● em andamento" quando há treino), COMIDA & ÁGUA
    embaixo, os efeitos de LED passando. O celular abrindo o treino
    (`relogio-tela`) e o bloco continuam indo direto ao treino;
  - **a tela de comida e água** (`ComidaRelogio`): o anel do dia (as kcal nas
    cores dos macros, a água por dentro, vermelho pulsando ao passar), 💧 +200 e
    +500, os rápidos (os mais usados que o celular mandou, ou
    `ComidaPulso.PADRAO` = `RAPIDOS_RELOGIO`, com os números da tabela: o teste
    confere), ↩ Desfazer e "Ir para o treino". Passou da meta: vibra e diz os
    minutos de caminhada;
  - **a fila**: cada toque é um acontecimento com id (`k`), guardado no
    relógio até o celular confirmar (`/treino/comida` → `/treino/comida-ok`,
    também pelo `AlertaRelogio` com a tela fechada); o desfazer de algo já
    mandado vai como `tipo: "desfazer"` com a referência;
  - **no celular** (`Comida`, `ComidaActivity`): o `OuvinteRelogio` guarda a
    fila (`prefs comida/pend`), confirma e põe a notificação "⌚ Do relógio:
    💧 +500 ml · 1 alimento — toque para levar"; a fila vai ao site no
    `#comida=` (a notificação, `treinolivre://comida?entregar=1`) e na abertura
    do app (`AberturaActivity`, junto do `#saude=` como `&comida=`). Ela só sai
    da fila quando a página diz que viu (os `vistos` do estado): entregar duas
    vezes não duplica (`aplicarComidaDoRelogio`), perder sim;
  - **a volta ao relógio**: a cada anotação no app (um toque) e no botão do
    Perfil, `treinolivre://comida?d=` publica o estado de hoje (meta, o que
    entrou, macros, água, objetivo e os favoritos) no `/treino/comida-estado`
    (DataItem). Só no app novo (`?comida=1` no endereço, `COMIDA_APP`) e,
    sozinho, só com o relógio conhecido (`RELOGIO_NO_PULSO`);
  - na página, a chegada vira "⌚ N anotações do relógio entraram no Body
    Balance ▶".
- **O que nunca escrever**: plano alimentar, dieta prescrita, "personal". O
  Perfil diz que é ferramenta de registro e informação geral e que o plano
  alimentar é do nutricionista (Lei 8.234/1991); gestantes, menores e quem tem
  doença seguem o profissional. A tela tem o `AvisoSaude`. O teste cobra.
- Coberto por `teste-balance.js` (140 checagens). No navegador: o primeiro
  acesso, o Hoje com os dois corpos, a Semana, o Mês, a foto do prato com 4
  alimentos e óleo (~898 kcal), e o `#comida=` com 3 toques do relógio entrando
  e o corpo passando da meta. **Não validado num aparelho**: o relógio (a tela
  dividida, a de comida, a fila) e a parte nativa do celular foram só
  compilados pelo Actions.

### A foto do prato lida pela IA (`LeituraIAPrato`, `lerPratoPelaIA`, `FOTO_IA`, 2026-11-27z)

Pedido do dono, com o print do Gemini estimando os gramas do prato dele pelo
tamanho do prato: "quero isso na hora que envio a foto no app, e que já
preencha o que eu comi". No Balance › Anotar › 📷 Foto, o quadro
"✨ Ler o prato pela foto" vem antes do método do prato.

- **Quem lê é o Gemini pelo Firebase AI Logic** (provedor Gemini Developer
  API, plano Spark), por REST, sem o SDK: `firebasevertexai.googleapis.com/
  v1beta/projects/<projeto>/models/<modelo>:generateContent`, com a chave
  pública (`x-goog-api-key`) e o token da conta (`Authorization: Firebase`).
  Sem conta aberta (porteiro desligado ou sem login), não há leitura.
  **Ligar é passo do dono no console** (`firebase/LEIA-ME.md`); desligado, o
  Google responde 403 e a tela diz "ainda não foi ligada". A sessão na nuvem
  alcança o endereço: depois de ligado, dá para conferir com um pedido de
  texto (sem foto) e acertar `FOTO_IA.modelos` (o 404 passa para o seguinte).
- **A IA só diz o que é e quanto pesa**: a resposta é JSON com esquema
  (`pedidoPratoIA`: o catálogo inteiro vai no pedido, com os ids), conferida
  campo a campo (`lerRespostaPratoIA`: gramas de 1 a 1.500, até 12 itens,
  id que não existe e sem kcal sai). **As calorias saem da tabela do app**
  (`itensDaLeituraIA`, em gramas, `md: "gramas"`, `de: "foto-ia"`); só o
  que não está no catálogo entra com os valores da IA, marcado "(estimado
  pela foto)" e refeito na proporção se a pessoa mudar os gramas.
- **Nada é anotado sem conferir**: a lista vem com os gramas editáveis, o ✓
  de cada item, o aviso do que a IA não teve certeza e o lembrete do óleo e
  do molho (o teste do NIH de 2026: foto erra para menos, na gordura). Um
  toque em "✓ Anotar N itens no dia".
- **A foto vai ao Google e não é guardada pelo app**: a tela e a
  `privacidade.html` dizem isso (no plano gratuito o Google pode usar os
  pedidos para melhorar os modelos). Quem não quer, usa o método do prato.
- Entraram no catálogo os do prato do dono que faltavam: lombo e pernil de
  porco assados, batata palha, melão, gelatina e gelatina diet.
- Coberto por `teste-balance.js`. No navegador, com uma IA de mentira: a
  foto vai com o token, a lista aparece (arroz 160 g, lombo 100 g, batata
  palha 35 g, ovo, melão, gelatina, ~763 kcal) e os seis itens entram no dia.
  **Ligado pelo dono em 28/11/2026** e testado daqui com a foto real do almoço
  dele (arroz, lombo, batata palha, ovo, melão, gelatina): o
  `gemini-3.5-flash-lite` acertou os seis em 2 s; o `gemini-3-flash-preview`
  e o `gemini-3.8-flash` passaram de 55 s; os 2.5 deram 404 (aposentados).
  Cada modelo tem prazo (`FOTO_IA.prazoMs`, 30 s) e o seguinte é tentado.
  Para testar outro modelo: um `generateContent` de texto com a chave e o
  `Referer` do site oficial. **Não validado num celular.**

### O aparelho pela foto (`pedidoAparelhoIA`, `ExercicioPorFoto`, 2026-12-10a)

Pedido do dono: "implementar via foto um exercício de forma mais prática, apenas
tirando a foto do aparelho de musculação ele já inclui o exercício e a série na
ficha... via IA busca no catálogo, encontra o exercício, o músculo que trabalha,
inclui corretamente na ficha com todas as informações necessárias".

- **A regra que manda aqui: a IA só identifica o aparelho e aponta no
  catálogo.** Quem diz o que o exercício é — grupo, músculo principal e
  ajudante, descanso recomendado, boneco da execução, apelido do Jarvis —
  continua sendo o cadastro daqui. Deixar a IA inventar o músculo seria pôr na
  ficha um dado que nenhuma tela consegue conferir depois, e o mapa muscular,
  as séries da semana e o "parou de treinar" saem todos dele. **Não troque isso
  por "a IA diz o músculo".**
- **O bloco puro** (`APARELHO_IA`, `listaExerciciosIA`, `pedidoAparelhoIA`,
  `lerRespostaAparelhoIA`, logo antes do `itensDaLeituraIA`): o catálogo
  inteiro vai no pedido como `id = nome (grupo, aparelho)`, e o texto manda
  olhar encosto, assento, apoios, alavancas, polias, curso do movimento e placa
  de carga para separar as máquinas parecidas (extensora e flexora, supino e
  desenvolvimento, remada e puxada, adutora e abdutora). A resposta é até 4
  candidatos, cada um com o motivo.
- **Conferida campo a campo**, como todo dado de fora: id que não existe casa
  pelo nome (sem acento, sem caixa), repetido entra uma vez, grupo que não é
  dos `GRUPOS` vira o do músculo principal, músculo fora dos `MUSCULOS` sai, e
  texto com `<` ou `>` não passa. Sem nada aproveitável, a tela diz o erro
  (`ERROS_FOTO_IA.aparelho`).
- **A máquina que não está no catálogo vira um exercício seu** (o `novo` da
  resposta, `criarExercicioDaFoto` no raiz): nome, grupo, músculos, equipamento,
  passos e dica da IA, **com a foto que acabou de ser tirada** como a foto do
  aparelho (`guardarFotoEx`, reduzida a 720 px, antes de o exercício entrar na
  lista — ao contrário, uma falha deixaria um exercício prometendo uma foto que
  não existe). É o caso das três remadas da academia que não estão em catálogo
  nenhum. Só é criado com o toque, e só quando nenhum id do catálogo serviu.
- **Entra pelo objeto, não pelo id** (`addExObj` no editor, `addExercicioObj`
  na sessão): o exercício criado ainda não está em `todos` no render em que
  vai para a ficha. As séries e as repetições são as do app (3×12; aeróbico 1
  série com os minutos do `padrao`, e o campo diz "Minutos"), editáveis na
  tela antes de confirmar; o descanso é o `descansoDoItem` de sempre.
- **Onde fica**: o botão "📷 Não sabe o nome? Fotografe o aparelho" em
  **Adicionar exercício** (editor de ficha) e em **+ Adicionar exercício**
  (dentro do treino), e o item na Central de Ajuda. Só com a IA ligada
  (`FIREBASE_ACESSO.apiKey`), como a ficha de papel.
- **Vale o App Check APLICADO**: daqui da sessão a IA não responde, então o
  teste com o Gemini de verdade é no celular do dono.
- Coberto por `teste-exercicio-foto.js` (47 checagens). No navegador, com a IA
  de mentira (`testes/ia-aparelho-falsa.js`, que também abre o editor e dispara
  a foto): a cadeira extensora entrando na ficha com 3×12 e o descanso 1:30, a
  esteira entrando com 1×30 minutos, a máquina de adutores virando exercício
  próprio com foto, e o mesmo caminho dentro do treino. **Não validado num
  celular**, nem com o Gemini de verdade.

### A IA errou o aparelho: ler o que está escrito nele (2026-12-10c)

Relato do dono, com dois prints: um **pec deck fotografado de trás e de cima**
virou "graviton", e os candidatos (puxada e mergulho assistidos) não tinham
nada a ver com a máquina. O catálogo tinha os dois exercícios certos
(`peck-deck` e `peck-deck-inverso`): o defeito era a leitura.

- **O que está escrito na máquina vale mais que o formato** (`escrito` no pedido e na resposta):
  quase toda máquina traz um adesivo com o nome do exercício ou o músculo (na
  foto dele, "PEITORAL"), e a IA nem olhava. O texto lido volta e aparece na
  tela ("📋 Na máquina está escrito: **PEITORAL**"): é a prova que a pessoa
  confere num relance.
- **O mesmo aparelho, usado ao contrário**: o pedido manda listar também o
  exercício do aparelho sentando ao contrário ou mudando a pegada e o assento
  (o voador faz voador e voador invertido — o "fluxo inverso" que ele queria).
- **A foto de trás, de cima ou de lado**: o pedido diz que aí vale o escrito e
  o desenho das alavancas, e que a certeza é baixa.
- **A saída manual fica na própria janela** (`Revelar` com `aberto`, `buscarExercicios`):
  "🔎 Não é nenhum desses? Procure pelo nome", que nasce aberta quando nada foi
  achado. O escolhido à mão segue o mesmo caminho (séries, repetições,
  descanso). Antes, errando, a pessoa fechava a janela e recomeçava pela busca.
- Coberto em `teste-exercicio-foto.js` (94). **Não validado num celular**
  (a leitura com o Gemini de verdade é lá: daqui o App Check barra).

### A varredura da foto do aparelho, e os 17 aparelhos novos (2026-12-10b)

Pedido do dono: "aja preventivamente e solucione os possíveis erros que possam
acontecer nesta função; amplie o catálogo de aparelhos."

- **17 aparelhos no catálogo** (322 exercícios): graviton (puxada e mergulho
  assistidos), puxada atrás da nuca, remada baixa com barra reta, extensão
  lombar na máquina, voador invertido (peck deck inverso), encolhimento no
  Smith, corda naval, cadeira flexora sentada, leg press vertical, panturrilha
  no Smith, adução em pé (multi-hip), salto na caixa, rosca Scott na máquina,
  rolo de punho, hand grip e a cadeira romana. Cada um com `musc`, `passos`,
  `dica`, `en`, o desenho em `POSES_EXERCICIO` (ou o boneco em
  `BONECO_EXERCICIO`) e o apelido da academia em `APELIDOS_EXERCICIO`.
  **Aparelho novo entra nos quatro lugares**, senão o `teste-poses.js` reprova
  e a busca pelo nome da academia não acha.
- **O que foi consertado antes de acontecer** (cada um com teste):
  - **A foto que não é de academia**: a IA dizer que não viu aparelho e ainda
    listar exercícios é alucinação — sem `aparelho`, a leitura inteira é
    descartada. Antes, a foto de um prato podia pôr supino na ficha.
  - **A imagem que o navegador não abre** (HEIC do iPhone, arquivo corrompido,
    PDF escolhido na galeria): `reduzirImagem` tem try próprio e lança
    `imagem`, com mensagem que não culpa a IA.
  - **As mensagens de erro nasceram na foto do prato** e mandavam "marque o
    prato abaixo", que não existe nessa tela. `textoErroIA(e, saida)` tira a
    saída do prato e põe a da tela. **Mensagem nova não repete a saída no
    texto base** (visto no navegador: o aviso dizia duas vezes).
  - **Dois toques no confirmar**: trava por `ref`, não por estado — o segundo
    toque acontece antes de o React redesenhar.
  - **Fechar enquanto cria**: o ✕ e o toque fora esperam, senão o exercício
    nascia e a ficha ficava sem ele.
  - **A mesma máquina fotografada duas vezes** não cria dois exercícios iguais
    (`criarExercicioDaFoto` procura pelo nome normalizado).
  - **O `novo` com nome de exercício que já existe** vira esse exercício: nada
    de uma cópia do supino na lista da pessoa.
  - **A foto velha** é descartada no começo de cada leitura: uma falha no meio
    criaria o exercício com a imagem da tentativa anterior.
  - **"Já está na ficha"** aparece no candidato que a ficha (ou o treino) já
    tem. Adicionar continua valendo — pode ser de propósito.
  - **Isometria não pede repetições**: quem conta os segundos é o cronômetro
    do treino.
  - **A tradução da frase inteira**: a mensagem chega na tela como base + saída
    num nó só, e o dicionário precisa dela inteira (a regra do "nunca meia
    frase"). O teste cobra isso de cada erro.
- **O pedido ficou mais estrito**: diz os grupos e os músculos que o app
  conhece, manda o nome em português sem traduzir do inglês, trata aparelho que
  serve para vários exercícios (polia, Smith, estação) e manda **não inventar
  exercício** quando a foto não é de academia.
- Coberto por `teste-exercicio-foto.js` (80 checagens) e `teste-busca.js` (os
  19 nomes de academia). No navegador: a foto que não é de academia, o HEIC que
  não abre, o duplo toque entrando uma vez só, a mesma máquina duas vezes com um
  custom só, e o "já está na ficha". **Não validado num celular.**

### A IA em mais lugares, e o App Check (`chamarIA`, `APP_CHECK`, 2026-11-28c)

Pedido do dono: "aproveite a ligação com a IA e amplie a capacidade do app".
Escolhidos os usos em que a IA **lê** o que existe (comida, rótulo, ficha) e o app
confere pela própria tabela, e **nenhum** em que ela orientaria treino, dieta ou
remédio (ver *A defesa legal*): ali a IA seria o profissional que o app não é.

- **Uma chamada só** (`chamarIA(partes, config)`): o token da conta, o
  App Check, o prazo por modelo, a troca de modelo e os erros
  (`ERROS_FOTO_IA`). Uso novo chama ela.
- **✍️ Escreva o que comeu** (`EscreverComidaIA`, no topo do 🔎 Buscar;
  `pedidoComidaEscritaIA`): a frase vira a lista no mesmo esquema da foto, e
  a mesma conferência (`ConferirIA`, que a foto também usa).
- **📷 Ler o rótulo** (`BotaoRotuloIA`, no ✏️ Manual; `pedidoRotuloIA`,
  `lerRespostaRotuloIA`): os valores por porção, ½ a 3 porções, e o aviso
  quando a conta 4/4/9 não fecha com as kcal (vírgula lida no lugar errado).
- **📷 A ficha de papel ou o print** (`LerFichaIA`, botão "Tenho a ficha no
  papel ou num print" dentro de um treino em Fichas; `pedidoFichaIA`,
  `lerRespostaFichaIA`): exercícios na ordem, séries e repetições como
  escritas, casados com o catálogo; abre no **editor de ficha**, e só o Salvar de
  lá grava. O que não está no catálogo fica de fora, com o aviso.
- **O App Check** (`APP_CHECK = { siteKey, appId }`, `tokenAppCheck`): o
  dono ligou a proteção em **Aplicado** no console em 28/11/2026, e a partir daí
  **toda chamada voltou 401 "App Check token is invalid"** (conferido daqui).
  Sem o SDK: o reCAPTCHA Enterprise (`www.google.com/recaptcha/enterprise.js`,
  na CSP) dá um token, trocado em
  `content-firebaseappcheck…/apps/<appId>:exchangeRecaptchaEnterpriseToken` pelo
  do App Check, que vai no `X-Firebase-AppCheck` (guardado ~1 h). **Com o
  `APP_CHECK` vazio nada é mandado**: só funciona com a proteção em
  "Desaplicado". O passo a passo do dono está no `firebase/LEIA-ME.md`; quando
  ele mandar o ID da chave do reCAPTCHA e o ID do app da Web, eles entram no
  `APP_CHECK` e a leitura precisa ser conferida de novo daqui.
- **Preenchido em 27/11/2026 (2026-11-28g)**: chave "Treino Livre site"
  (`6LeymjUu…lleg`, Web, domínio carlosjr81.github.io) e o app da Web
  `1:668153886319:web:80b2484a05fd6421107f9a`. Conferido daqui: o Google
  responde "App attestation failed" a um token falso (o app está registrado com
  o reCAPTCHA Enterprise). O crachá que falha ao carregar não barra a chamada:
  ela vai sem ele, e só a proteção aplicada a recusa. **Falta o dono voltar a
  Firebase AI Logic para Aplicado** e conferir no celular (a sessão não alcança
  o google.com para testar o reCAPTCHA de verdade).
- **O crachá tem prazo** (2026-11-28h, relato do dono: a foto ficou em "Lendo
  o prato…" para sempre na 28g). A espera pelo reCAPTCHA não tinha prazo: hoje
  são 8 s no total (`comPrazoAC`; o `ready`, 6 s), e falhou, a leitura segue
  sem o crachá e não tenta de novo por 10 min. O motivo fica em `ERRO_APPCHECK`
  e `treinolivre:appcheckErro`, e aparece na mensagem "barrou a leitura"
  (Motivo: …). A renovação da conta também ganhou 15 s. O `sw.js` deixa passar
  o `www.gstatic.com/recaptcha/`. No navegador, com um reCAPTCHA que nunca fica
  pronto: a lista apareceu em 6,5 s.
- **O motivo à vista** (2026-11-28i): com o crachá falhado na última hora,
  a lista da IA (foto e escrita) mostra `AvisoAppCheck` com o motivo e
  "Copiar para o Claude" (versão, motivo e o navegador). A 28h foi conferida
  no celular do dono: a foto do prato leu os 6 itens (~660 kcal). A frase "A
  IA viu" passou de 80 letras cortadas no meio para até 160, cortando numa
  palavra inteira.
- **"✕ Não anotar"** (2026-11-28j, pedido do dono: só havia o Anotar): a
  lista da IA (`ConferirIA`, prop `onDescartar`) descarta a leitura; na foto,
  some também a imagem, e a janela de anotar continua aberta.
- **A lista que veio com 1 item** (2026-11-28k, relato do dono: "A IA viu"
  descreveu o prato inteiro e só o arroz entrou). Não reproduzido daqui (o
  `flash-lite` e o `3-flash-preview` leram os 6 itens), então a leitura ficou
  tolerante: o id que não existe casa pelo nome do catálogo, `peso` e
  `quantidade` valem como gramas, o que não dá para contar vai para `fora` (e a
  tela diz "Ficou de fora (anote pelo Buscar)"), e com a lista menor que a
  descrição, ou algo de fora, o `lerPratoPelaIA` pede de novo uma vez e fica
  com a leitura mais completa.
- **O App Check foi APLICADO pelo dono em 27/11/2026** (Firebase AI Logic:
  "Básico: aplicado"; a proteção contra repetição ficou **Desativada** de
  propósito, porque o app reaproveita o crachá por até 1 h). A foto da 28k no
  celular dele leu os 6 itens sem a linha 🛡 (o crachá chegou). **Daqui da
  sessão a IA não responde mais** (os testes não têm crachá): o teste de
  modelo novo é no celular do dono. O prazo de 21/01/2027 deixou de valer.
- **Histórico**: antes da chave, o dono tinha desaplicado a proteção (a IA
  voltou sem token, com o Google prometendo aplicar sozinho em 21/01/2027).
  Isso foi resolvido: a chave e o app entraram no `APP_CHECK` (28g) e a
  proteção foi **aplicada de novo** e conferida no celular do dono (a foto da
  28k leu os 6 itens, ~715 kcal, com a proteção valendo).
- O `sw.js` deixa a IA, o App Check e o reCAPTCHA passarem direto.
- Coberto por `teste-balance.js` (o JSON embrulhado, o texto com teto, o
  rótulo que confere e o que não confere, a ficha com o que não existe).
- **Conferido com o Gemini de verdade (28/11/2026, `gemini-3.5-flash-lite`)**:
  a escrita (pão, manteiga, ovo mexido, café com leite, 1,2 s), o rótulo (90
  kcal, confere) e a ficha (os 6 exercícios casados). A ficha veio sem o campo
  `reps`: desde a 28f as séries e as repetições também saem do texto lido
  ("4 x 8-10"), e o nome chega limpo. No
  navegador, com uma IA de mentira: escrever (pão, manteiga e ovo, ~591 kcal),
  o rótulo da pasta de amendoim preenchendo o Manual, e a ficha abrindo no
  editor com o supino e o aviso do tríceps francês. **Não validado com o Gemini
  de verdade** (o App Check passou a barrar antes do teste) **nem num celular.**

### A foto do resumo com filtros e edição pela IA, e mais gíria (`FILTROS_FOTO`, `EditorFotoResumo`, 2026-11-28d)

Pedido do dono: filtros, estilos, roupas, itens, pessoas e ambiente na foto do
resumo; "pegar os números do crachá automaticamente"; e vozes mais naturais,
mais vocabulário e "os jargões de famosos com a voz deles, ou dublado".

- **Os filtros** (`FILTROS_FOTO`, `aplicarFiltroFoto`): canvas no aparelho
  (`ctx.filter`, uma cor por cima com modo de mistura, vinheta), sem internet
  e sem mandar a foto. A **original fica guardada** (`resumo-foto-original`,
  `trocarFotoResumo(blob, deFiltro)`): o filtro sempre parte dela.
- **A edição pela IA** (`EDICOES_FOTO_IA`, `editarFotoIA`, modelos de imagem
  em `MODELOS_IMAGEM_IA`, `chamarIA(..., { partes, modelos })`): estilo,
  ambiente, roupa, itens, pessoas fictícias e o pedido escrito, com prévia antes
  de usar. **Regras em toda edição** (`REGRAS_EDICAO_IA`): rosto, identidade e
  forma do corpo ficam como estão (o resumo mostra quem treinou, e um corpo
  inventado seria resultado inventado), nenhuma pessoa real ou famosa, nenhuma
  marca ou personagem, nada sexual. O pedido escrito passa por
  `pedidoEdicaoBarrado` (corpo, rosto, nudez, "famoso"); nome próprio de
  famoso não dá para listar, e fica com a regra mandada e o filtro do Google.
  **Os modelos de imagem exigem o App Check APLICADO** (testado em
  28/11/2026: os três da lista respondem 403 "To access this model, you must
  enforce Firebase App Check"). Então a edição pela IA só funciona depois do
  passo 2 do dono (a chave do reCAPTCHA e o ID do app no `APP_CHECK`) e de
  voltar a proteção para Aplicado; até lá a tela mostra o erro da edição, e os
  filtros no aparelho continuam. Os modelos de texto (prato, escrita, rótulo,
  ficha) funcionaram com ele desaplicado.
- **O crachá do App Check não dá para pegar daqui**: criar a chave do reCAPTCHA
  e ler o ID do app pedem a conta Google do dono no console, e a sessão não
  alcança nem o console nem a hospedagem do Firebase (`treino-livre.firebaseapp.com`
  responde 000 pelo proxy). Dito a ele: desaplicar já, ou mandar os dois IDs.
- **Vozes de famosos: recusado, e dito ao dono.** Copiar ou imitar a voz de uma
  pessoa real num produto é usar a voz dela sem autorização (Código Civil, art.
  20, e o direito de imagem que já barrou os nomes em *O jeito de falar da
  academia*), e induz quem ouve a achar que ela participa do app. Com a
  autorização por escrito de alguém, a voz dela pode entrar. O que foi feito: o
  vocabulário cresceu (mais 40 frases de gíria, sem nome, nas mesmas regras) e
  a voz natural fica para quando a IA voltar: gerar uma vez as frases fixas com
  a voz de IA do Gemini, numa voz original e expressiva, e tocar pelo mesmo
  caminho do `vozes/indice.json` do Monster Run.
- **Os universos** (2026-11-28e, pedido do dono: "estilo Minecraft, GTA, Star
  Wars, Simpsons, heróis e vilões"): **só o gênero, com nomes genéricos** (Mundo
  de blocos, 8 bits, Desenho de TV, Cidade do crime, Galáxia distante, Herói,
  Vilão, Filme clássico), a mesma regra do visual de jogo e das paródias:
  nome, logo, personagem e visual próprio de franquia não entram (marca
  registrada e direito autoral num app que cobra). Filtros no aparelho com
  pixel (`pixel`: a foto encolhida e esticada sem suavizar), poucas cores
  (`niveis`) e grão (`grao`); na IA, o grupo "Universos", e a regra manda
  tudo original. O teste reprova nome de franquia nos pedidos prontos.
- **Câmera ou galeria** (`CameraOuGaleria`, 2026-11-28e, relato do dono: "só
  abre a câmera"): o `capture="environment"` força a câmera no Android, então
  há dois botões (com e sem ele) na foto do prato, no método do prato e no
  rótulo.
- Coberto por `teste-foto-ia.js` (os filtros, o crivo, as regras, a palavra
  "laboratório" que o crivo lia como "ator"). No navegador: os 16 filtros num
  canvas, e os dois botões na foto do prato. **Não validado num celular, e a edição
  pela IA não foi testada com o Gemini de verdade.**
- **Primeiro teste no celular, com a proteção aplicada (2026-11-28l)**: a
  edição pela IA voltou "muitos pedidos" (429). O `chamarIA` agora passa ao
  modelo seguinte no 429 e guarda o motivo do Google (`ULTIMO_ERRO_IA`, o
  modelo, o código e o começo da mensagem), que a tela da edição mostra como
  "Detalhe para o Claude": é por ele que se sabe se é cota zero do plano
  grátis para imagem ou só pressa. O filtro "Mundo de blocos" (o dono: "muito
  ruim": era a foto só pixelada e escurecida) ganhou relevo de cubo em cada
  bloco (`relevo`: luz em cima e à esquerda, sombra embaixo e à direita) e
  mais cor; o 8 bits ficou mais fino (150).
- **A edição pela IA está DESLIGADA (2026-11-28m, decisão do dono)**. O
  detalhe do Google foi "You exceeded your current quota, please check your
  plan and billing": no plano Spark a cota dos modelos de imagem é zero. Com o
  Blaze, cada edição custaria uns US$ 0,04 do cartão do dono (e a leitura do
  prato passaria a ser cobrada, em frações de centavo). Ele escolheu desligar:
  "o importante é a leitura do prato". `EDICAO_IA_LIGADA = false` esconde a
  aba "✨ Editar com IA"; os filtros continuam. **Não religue sem falar com
  ele**: se um dia voltar, com o Blaze, um teto de gasto no Google Cloud e um
  limite de edições por pessoa por dia (ou só para quem paga).

### As categorias dentro do objetivo (`CATEGORIAS_BALANCE`, `SilhuetaCategoria`, 2026-11-28s)

Pedido do dono: "cutting, bulking e manutenção estão genéricos demais; criar
subcategorias (modo praia, modo atleta, corredor de rua bem seco, modo open no
bulking) ou as categorias do campeonato, homem e mulher, com as silhuetas
aproximadas de como a pessoa ficaria; quem já escolheu escolhe de novo, quem não
escolheu passa por tudo de uma vez". Fiz os dois.

- **Os dados** (primeiro script): `CATEGORIAS_BALANCE`, `tipo` estilo
  (praia, corredor, atleta, open só no ganhar) ou palco (Men's Physique,
  Classic Physique, Bodybuilding (Open) para homem; Biquíni, Wellness, Figure,
  Women's Physique para mulher), com `obj`, `ritmo`/`prot`/`gord` por
  objetivo, a gordura de referência (`bf`) e a `forma` da silhueta sobre
  `FORMA_BASE`. **Nome genérico da categoria, nunca o nome de um campeonato**
  (Olympia é marca: o teste procura).
- **A conta** (`metaDoDia`, `categoriaDoPerfil`): a categoria muda a
  proteína (teto 2,4 g/kg) e o piso da gordura (nunca abaixo de 20% das kcal;
  continua o de 0,6 g/kg), e escolher a categoria põe o ritmo de partida dela
  (`ritmoDaCategoria`, sempre um dos `ritmos` do objetivo, que a pessoa pode
  mudar). Tudo dentro das faixas que o Balance já usava (Helms 2014, Iraki 2019).
- **O palco não ganha conta de competição**: `AVISO_PALCO` diz que no dia do
  campeonato a gordura fica bem mais baixa, que isso é condição de um dia, e que
  semana de pico, corte de água e dieta de competição são do nutricionista e do
  médico. **Não acrescente isso ao app.**
- **A silhueta** (`SilhuetaCategoria`, SVG feito aqui; anatômica desde
  2026-11-28t, pedido do dono: "mais realista, com a musculatura, a definição,
  o percentual de gordura e a vasodilatação"): o corpo pelos números da forma
  (`contornoMembro`, `curvaFechada`), com trapézio, deltoide, peitoral,
  serrátil, abdômen, oblíquos, bíceps, antebraço, quadríceps e panturrilha. **O
  que aparece sai da gordura da categoria** (`bfDaCategoria`, o meio da faixa
  `bf`; `corpoPelaGordura`: `def`, `abd`, `veias`, `gordura`; a mulher na
  mesma régua 8 pontos acima): abdômen some perto de 20% (homem), veias abaixo
  de ~13%, e a gordura incha e alisa o contorno. Pele neutra, bermuda (e top
  com cabelo na mulher), sem rosto, e sempre com `AVISO_SILHUETA`. Na
  categoria escolhida, `FaixaGordura` mostra a faixa numa régua (palco,
  definido, fitness, média). Referência visual, não medida.
  **Em músculos, de frente e de costas** (2026-11-28u, pedido do dono, com
  pranchas de anatomia como referência: "ajusta a musculatura, o volume
  muscular"): cada músculo é um fuso (`fusoMuscular`) ou um contorno, com as
  fibras na direção dele (`ANGULOS_FIBRA`, `anguloFibra`, um padrão por
  ângulo), sobre a base clara dos tendões e fáscias; `lado="costas"` desenha
  trapézio, infraespinhal, dorsal, eretores, glúteos, tríceps, posteriores e
  gastrocnêmio. A gordura borra os músculos (`feGaussianBlur`), põe uma
  camada de pele por cima e apaga o abdômen; as veias aparecem com ela baixa.
  Sunga de pose (e top na mulher). **Desenho próprio**: as pranchas mandadas
  pelo dono são de livro de anatomia e não entram no app. A categoria
  escolhida aparece de frente e de costas lado a lado.
- **Escolher de novo**: `perfil.sub`. A tela (`TelaBodyBalance`) só abre as
  abas com a categoria valendo para o objetivo e o sexo de agora; sem ela volta à
  configuração ("✨ Escolha a sua categoria"). Trocar de objetivo apaga o
  `sub`. As contas fora da tela (`contasDoBalance.completo`: resumo, missões,
  relógio) não exigem a categoria: os números de quem ainda não escolheu
  continuam aparecendo no resto do app.
- Coberto por `teste-balance.js` (485; 538 em 2026-11-29f). No navegador: a escolha com um perfil
  antigo, a categoria abrindo o Hoje, e o Perfil com a silhueta e o aviso do
  palco. **Não validado num celular.**

### O que compõe cada cor do corpo (`composicaoDoCorpo`, `PainelComposicao`, 2026-12-22b)

Pedido do dono, com print dos dois corpos do Balance: "ao clicar nas cores, detalhe
todos os alimentos que compõem aquele grupo; um dashboard de tudo o que compõe esse
resultado". Bloco puro **O QUE COMPÕE CADA COR DO CORPO** (o `aguaDoItem` foi para
dentro dele), coberto por `teste-balance.js`.

- **O toque**: o `CorpoBalance` ganhou `onToque` e `ativo`; o toque cai na faixa
  pela altura (acima do que encheu, a faixa mais perto), e as outras faixas ficam
  apagadas enquanto o painel está aberto. A legenda virou botões. O corpo azul abre
  os líquidos. `corPainel` na tela.
- **A conta** (`composicaoDoCorpo(m, dia, receitas, meta)`, m = p, c, g, alc ou
  agua): sai do `valorItem`, então a soma bate com o corpo. "Álcool e outros" leva
  também o anotado só em kcal (o mesmo resto do `kcalMacros`). Os líquidos: as
  bebidas (`liq`), a água do copo de cada shake (`aguaDoItem`), a água pura
  (`dia.agua` menos a madrugada e os copos) e a madrugada. O mesmo alimento vira uma
  linha só (`vezes`); a refeição é o `r` do item ou a da hora.
- **O painel**: o total, a meta daquele macro (passou: verde só na proteína e nos
  líquidos, âmbar no carbo e na gordura), a lista do maior para o menor (tocar abre
  a correção do item), a divisão por refeição e as leituras.

### O painel dos macros (`painelDoMacro`, `PainelMacro`, 2026-11-28v)

Pedido do dono, com print do "Macros do dia": "que vire um dashboard: tocar em
proteína dá insights do que comer para bater a meta; passou, o que deveria ter
comido, evitado ou trocado. Para todos os parâmetros". Bloco puro **O PAINEL
DOS MACROS** (antes do `DIF_MACRO`), coberto por `teste-balance.js`.

- **Cada barra é um botão** (`BarraMacro` com `onToque`/`ativo`), e o
  painel abre logo embaixo dela (`macroPainel`, um aberto por vez).
- **Faltando** (`opcoesParaMacro`): fontes do catálogo em que o macro é a
  maior parte das calorias (`FONTE_MINIMA`: proteína 30%, carbo 55%, gordura
  60%), com pena para quem carrega os macros que já estão cheios, bônus para
  fibra, proteína junto e as `FONTES_PREFERIDAS` (comida do dia a dia), uma
  por família de nome, no máximo 2 por grupo no carbo e 1 suplemento. Quantidade
  que fecha a falta, até 3 porções, em unidade quando o alimento é contado; diz
  quanto cobre e se passa das calorias de hoje. **Fica de fora**
  (`serveDeOpcao`): doce, lanche, farinha crua, prato pronto, álcool, bebida
  (menos na proteína), suplemento que não é proteína completa (BCAA, colágeno,
  glutamina), verdura como fonte de carbo, e gordura fora do grupo gordura e
  das preferidas. Carbo abaixo no cutting aparece como opcional (é a sobra).
- **Passou** (`quemMaisPesou`, `trocasParaMacro`): o que mais pesou (com a
  parte de cada um), "metade de X teria tirado Y g", e as trocas: o mesmo peso
  de outro da mesma família ou grupo com menos daquele macro, **sem subir as
  calorias** e sem tirar a proteína do prato (fora da proteína); no carbo de
  prato, **metade por verdura** (`VERDURAS_TROCA`). Proteína acima não tem
  troca: não atrapalha (a mesma leitura do `lerMacro`).
- **Repartido nas refeições que restam** (`planoDoMacroNoDia`,
  `refeicoesQueRestam`, 2026-11-28w, pedido do dono: "distribuído no dia que
  ainda falta, não acumulado nem desordenado"). Só hoje (`agoraH`): as
  refeições cuja janela (`REFEICOES_BALANCE.ate`) ainda não passou, nos
  horários de `HORARIOS_REFEICAO` (a de agora diz "agora"), a ceia uma hora
  antes de dormir (e fora se cair a menos de 1h30 do jantar); a falta é
  dividida pelo `PESO_REFEICAO` (almoço e jantar pesam mais), e pouca falta
  não se espalha (`MINIMO_REFEICAO`: tira a refeição de menor peso até cada
  uma ter o mínimo). Os alimentos saem do `CARDAPIO_REFEICAO` (o que combina
  com cada horário), um que cubra a parte sozinho e um segundo só se faltar
  algo que valha a pena; a unidade arredondada não passa muito da parte. O
  "+ Anotar" fica na refeição de agora; a lista solta vira "Outras opções".
- **O ⇄ de cada sugestão** (`ItemTrocavel`, `trocasPorTextura`,
  `texturaAlimento`, `porcaoDoMacro`, 2026-11-28x, pedido do dono: "botões
  de trocas para todos os paladares: sólidas, líquidas e pastosas, em todos os
  locais que der"). No plano do dia e nas outras opções: três abas
  (`TEXTURAS_ALIMENTO`), até 4 em cada, na quantidade que soma o mesmo do
  macro (pastoso e líquido até 300 g ou ml, o pó em até 3 doses, e a tela diz
  quanto cobre quando é menos), "Voltar" desfaz. Líquido é `liq`, bebida,
  nome que começa por leite/shake/suco/vitamina e os pós (whey, caseína,
  malto...); pastoso é iogurte, cottage, purê, mingau, requeijão, ricota,
  açaí, abacate e pasta de amendoim. `serveDeTroca` abre também suco
  integral, água de coco e malto no carbo, e barra bebida com açúcar,
  refrigerante, refresco, chá e néctar.
- "+ Anotar" em cada opção (só hoje), pelo `anotarDoCatalogo`.
- **Nada manda comer**: o teste procura "coma", "deve", "dieta", "prescri".
- No navegador: proteína faltando (6 opções), carbo que passou (o que pesou e 3
  trocas). **Não validado num celular.**

### O painel do balanço do dia (`painelDoBalanco`, `PainelBalanco`, `blocoRelevo`, 2026-11-28z)

Pedido do dono, com print do "O balanço do dia": "que esta parte também abra
detalhes em forma de insights e dashboard, e melhore o relevo desta área e de
todas as parecidas". Bloco puro **O PAINEL DO BALANÇO DO DIA** (antes do dia
sem treino), coberto por `teste-balance.js`.

- **Os três números são botões** (`balancoPainel`, um aberto por vez), e o
  painel abre embaixo da grade. **Tudo sai do mesmo `x` dos `cb.dias`** do
  quadro: o painel nunca diz um número diferente do de cima.
- **Gasto**: as partes (repouso, movimento e treino, digestão, ajuste do corpo)
  somam o gasto usado, com %; o treino do dia; a comparação com a média dos dias
  anotados antes; a fonte (estimado manda ao relógio); hoje é previsão.
- **Comeu**: por refeição (`it.r`, senão a refeição da hora do item), por
  macro (`kcalMacros`), os 3 que mais pesaram, a meta (hoje "ainda cabem"),
  a média dos dias anotados, gordura acima de 40% das kcal, álcool.
- **Saldo**: comeu × gastou × meta em barras, o equivalente em gordura
  (`KCAL_POR_KG_GORDURA` 7.700, dito como estimativa), o alvo do objetivo
  (meta − gasto) contra o dia, e a soma da janela com o ritmo em kg/semana.
- O gráfico dos últimos 7 dias (`GraficoSeteDias`; no saldo, barras para cima
  e para baixo do zero; dia sem anotação vira traço) e as leituras em blocos.
- **Nada manda comer** (o teste procura "coma", "deve", "dieta", "prescri").
- **O relevo dos blocos de número** (`blocoRelevo(cor, ativo)`,
  `--relevo-bloco` nos dois temas): face com degradê da cor, luz em cima,
  borda de sombra embaixo, brilho da cor; aberto, afundado e 2 px abaixo. Vale
  no balanço, na Semana do Balance, em Seus números, no corpo, na corrida, na
  galera do desafio e no placar do Monster Run. **Quadro novo de números usa o
  `blocoRelevo`.**
- No navegador, com 7 dias de dados: os três painéis. **Não validado num celular.**

### O que passou da meta (`painelDoExcesso`, `PainelExcesso`, 2026-11-29f)

Pedido do dono, com print do "⚠ LIMITE PASSADO": "quero clicar neste aviso e ele
abrir um dashboard que explique o que ultrapassou a meta". Bloco puro **O QUE
PASSOU DA META** (antes do `painelDoBalanco`), coberto por `teste-balance.js`.

- O aviso vira botão (só quando passou; a "meta atingida" continua só aviso) e
  abre o painel logo embaixo (`verExcesso`).
- **O que mostra**: cada macro contra a meta (g, e a diferença), "Os macros
  acima da meta" em kcal (`culpados`, maior primeiro), **o que entrou depois
  de a meta encher** (pela hora `t` de cada item; do item que cruzou, só a
  parte que passou; sem hora em algum item, não inventa), o que mais pesou no
  dia, as refeições, e as leituras: quanto passou e em %, o macro que mais
  passou, a proteína abaixo que compensou (por isso a soma dos macros pode ser
  maior que o excesso), o que significa pelo objetivo (no déficit, se continuou
  abaixo do gasto; no ganho, até 10% é normal e acima vira gordura, Garthe
  2013; manter e recomposição, a média da semana) e a caminhada que gasta perto
  disso (`compensacaoDeHoje`).
- "Álcool e outros" só a partir de 30 kcal (o resto é arredondamento).
- Nada manda comer (o teste procura).

### O dia fechado mantém a régua de quando era hoje (2027-01-01a)

Relato do dono, com print do Balance › Mês: "eu batia a meta todo dia e agora
vários dias aparecem sem bater". A causa: o `gastoDoDia` tinha duas réguas.
Com `hoje`, o piso da rotina e dos passos e a média dos dias; com o dia fechado,
só o que o relógio mediu. Simulado com os números dele, a meta do mesmo dia caía
de 50 a 550 kcal (mais com a rotina "ativo") quando o dia acabava, e o verde
virava vermelho. Hoje o `calcDia` passa `hoje: true` para todo dia: o dia é
julgado com a conta que guiou a pessoa. O treino corrigido depois continua
mudando a meta. O ajuste do corpo do dia fica guardado em
`nutricao.dias[d].ajusteVisto` (posto pela tela do Balance, lido no
`comMeta`, guardado pelo `lerNutricao`): uma pesagem nova não muda os dias que
passaram. Se a régua de hoje passar do gasto real, quem corrige é o próprio
ajuste do corpo. Coberto em `teste-balance.js` (o teste reprova o código antigo).

### Cada dia com o que o app sabia naquele dia (2027-01-01b)

Relato do dono depois da 01a: "todos os dias de dezembro estavam verdes e agora não
estão mais". O código do Balance não tinha mudado em dezembro; o que mudava eram os
dados: a média do relógio (14 dias), a média dos passos e o ajuste do corpo (a
tendência da balança) eram os de HOJE e valiam para todos os dias. A semana de
festas e as pesagens novas baixavam a meta do dia 16/12. Hoje, no
`contasDoBalance`, cada dia usa `mediasAte(d)`, `mediaPassosAte(d)` (os 14 dias
antes dele) e `corpoAte(d)` (os 28 dias anotados antes dele e as pesagens até o
fim dele); a janela calculada é de 63 dias (`todos`) para os 35 mostrados terem
os 28 antes. `corpo` (o do painel) é `corpoAte(hoje)`. O `ajusteVisto` guardado
continua vencendo. **2027-01-01c, o que sobrou**: (1) o viés é medido contra `gastoFechado` (a régua
do dia fechado, `hoje: false`), como sempre foi; contra a régua de hoje ficava
mais negativo. (2) `juntarSaude` soma as leituras (`dias` por data, 120; `peso`
por hora, 240): cada leitura trazia 30 dias e apagava o resto. (3) O
`LeitorSaude` manda 60 dias de totais (`DIAS_DIA`, o teto do `lerPacoteSaude`).
**Conta nova que dependa de médias ou da balança é calculada
no dia de referência, nunca "agora" para todos.**
**2027-01-01e**: o mesmo no modo preparação (`corpoPrepAte(ref)`, `inicioPrepAte`):
o `corpoPrep` era o de hoje para todos os dias, e ao completar os 21 dias o bônus dos
estudos sumia também dos dias que já tinham passado.
**2027-01-01f** (auditoria pedida pelo dono): o peso do Perfil (`perfil.kg`) valia para
sempre. Hoje `kgAte(fim)` dá o peso de cada dia pela pesagem mais nova até ele (Corpo ou
`saude.peso`), a não ser que o Perfil tenha sido digitado depois (`kgEm`); o repouso, o
treino, a meta, a proteína e a água de cada dia usam esse peso (`kgD`, `tmbD`).
**2027-01-01g**: o Mês navega por mês (◀ ▶, `mesVer` na tela, do primeiro mês anotado até o
atual). `contasDoBalance({ mesVer })` estica a janela até 28 dias antes do mês escolhido e
devolve `diasMes`, pelas mesmas contas dos últimos 35 dias. Coberto em `teste-balance.js`
(a versão de antes reprova).

### Nada conta duas vezes no gasto (`parcelaDoRegistro`, `coberturaDaJanela`, 2026-12-06v)

Pedido do dono: "cuidado para não duplicar o gasto calórico durante o treino,
pegando os gastos do treino e do relógio ao mesmo tempo; na esteira conectada e
no relógio; use essa premissa para todos os exercícios".

- **`kcalTreinosDoDia` conta cada minuto uma vez**: cada registro vira uma
  parcela (`parcelaDoRegistro`) com a janela de `intervaloDoRegistro` e uma
  prioridade: 3 a atividade do relógio (`relogio.kcal`), 2 a janela do relógio
  no treino (`vitaisRelogio.kcal`), 1 a conta do app. Na ordem da prioridade (e,
  no empate, mais kcal por minuto primeiro), a parte da janela já coberta
  (`coberturaDaJanela`) sai na proporção, nas kcal, nos minutos e nos passos.
- **O painel da esteira (`s.kcal`) nunca entra no gasto**: `medirCardio` usa a
  equação do ACSM (acima do repouso). O `s.kcal` é só exibido (resumo, cartão).
- **O agregado do relógio não leva o que o app estimou**: o app só grava
  `ExerciseSessionRecord` na Conexão Saúde, sem calorias (`LeitorSaude.kt`).
  E o `gastoDoDia` tira o treino do medido antes de pôr por cima (`noMedido`).
- **Regra**: fonte nova de gasto de treino entra como parcela com janela e
  prioridade, nunca somada solta.
- **A máquina conectada vence tudo** (2026-12-06w, pedido do dono: "conectado
  na esteira, os dados mais precisos são os dela"). A série anotada pela
  esteira ou aparelho conectado leva `ap: "1"` (`extrasEsteira`, guardado no
  `finalizarSessao`), e `parcelasDoRegistro` faz dela uma parcela de
  prioridade 4 na janela dela (`t` menos a duração; sem `t`, no fim do
  treino). O gasto dela é o ACSM com a velocidade, a inclinação e a distância
  medidas e o peso da pessoa (o `s.kcal` do painel continua só exibido). O
  relógio (`relogio`, `vitaisRelogio`) perde a parte da janela da máquina; a
  conta do app do mesmo treino já tirou as séries da máquina
  (`parcelaDoRegistro(…, semMaquina)`) e não é descontada de novo
  (`semAsMinhas`).
- Coberto em `teste-balance.js` (duplicado, esteira + relógio, vitais, metade
  da janela, horas diferentes) e no `teste-invariantes.js` ("duplicar um
  registro nunca soma o gasto de novo").

### O cartão do treino mostra o gasto inteiro (`kcalTreino` no `CardTreino`, 2026-12-07a)

Relato do dono, com print: 170 min de pernas e costas com 3 km no fim, e o
cartão do Histórico dizia "154 kcal". Era só o aeróbico (`resumoCardio`, que
ainda preferia as kcal do painel). Hoje o número é `kcalTreinosDoDia([h], …)`,
a mesma conta do Balance (acima do repouso, sem contar nada duas vezes), com
"~" e o rótulo "kcal do treino (N do aeróbico)" (2026-12-07b: "kcal · N do aeróbico" parecia ser tudo do aeróbico). Coberto em `teste-balance.js`.

### Quem não tem relógio (`kcalPorPasso`, `metMusculacao`, `mediaPassos`, 2026-12-06u)

Pedido do dono: "para quem não tem relógio, ache a melhor solução que chegue perto dos valores mais precisos; a grande maioria talvez não tenha". A conta estimada (`estimada` no `gastoDoDia`) usa agora:

- **O passo pelo ACSM** (`kcalPorPasso`): 0,1 ml O2/kg/m acima do repouso (0,0005 kcal/kg/m) × passada de 41,4% da altura (sem altura, 0,72 m). 90 kg e 1,93 m: 0,036 kcal/passo. Era 0,04 × kg/75 para todos.
- **O medido vence o declarado**: os passos fora dos treinos menos os da rotina (`PASSOS_DA_ROTINA`) podem ser **negativos** (andou menos que a rotina diz), nunca tirando mais que metade da base (celular na mesa). Hoje vale o maior entre os passos de agora e a média dos 14 dias inteiros sem os passos dos treinos (`mediaPassos`, 3 dias ou mais); sem média, os passos de hoje só somam. O piso é 10% do repouso.
- **Os passos digitados** (`dia.passos` em `nutricao.dias`, guardado pelo `lerNutricao`): o cartão "👣 Passos" no Balance › Hoje aparece quando a Conexão Saúde não trouxe os passos do dia (iPhone, ou Android sem eles). `passosDoDia` usa o do celular primeiro.
- **A musculação pela densidade** (`metMusculacao`, Compendium 2024): 3,5 MET com 12 séries por hora ou menos, 6 com 36 ou mais (20 séries/h ≈ 4,3). Era 5 fixo, que passava do que o relógio mede. Vale para todo mundo sem `vitaisRelogio`.
- **O peso corrige mais sem relógio**: o ajuste do corpo (`corpo.vies`) vale de metade até inteiro em 28 dias anotados (`pesoCorpo`); com relógio continua metade.
- Coberto em `teste-balance.js` e no `teste-invariantes.js`. No navegador: o cartão dos passos no Balance. **Não validado num celular.**

### A saúde sozinha (`SaudeAutoActivity`, `SaudeSozinha`, `SAUDE_AUTO_APP`, 2026-12-06s)

Pedido do dono: "sincronize tudo automaticamente". Antes, o Health Connect só chegava ao site ao abrir pelo ícone (`AberturaActivity`) ou com o toque em Sincronizar.

- **O app lê sozinho com a aba à vista**: o `Canal` chama `SaudeSozinha.talvezLer` no `TAB_SHOWN`/`NAVIGATION_FINISHED` e de 15 em 15 min (`REPETIR_MS`) enquanto `aVista`. Ele abre `treinolivre://saude-auto` (`SaudeAutoActivity`, transparente, `Tema.Bolso`): o Health Connect só deixa ler com o app à frente. Precisa de "Aparecer sobre outros apps" (abrir tela do segundo plano) e respeita 10 min entre leituras (`saude/ultima`, marcado ANTES de ler: a navegação da entrega dispara o `NAVIGATION_FINISHED` de novo).
- **Entrega sem recarregar**: `Site.abrir` com a mesma sessão troca só o fragmento (`#saude=…&comida=…`, com `s: 1`), e o `aoHash` do raiz chama `receberSaudeHash` (calado, sem trocar de aba). A comida do relógio vai junto; sem leitura, a comida segue pelo `Comida.entregarSePuder` de sempre.
- **Nunca com `GpsService`, `CorridaService` ou `BolsoService` ligados** (`SaudeSozinha.ocupado`): a página sai da tela por um instante, e ali o Chrome corta o Bluetooth e o GPS.
- **Sem a permissão de sobrepor**, a página pede num toque (`SAUDE_AUTO_APP`, `saudeauto=1` no endereço): `pointerup` com o relógio lido há mais de 15 min, 0,7 s depois do toque (o que o toque faz acontece antes), uma vez a cada 15 min (`treinolivre:saudeAutoEm`), nunca com sessão, `EXERCICIO_ATIVO` ou percurso vivo, e só depois da primeira sincronização (`saude.em`).
- Exige o APK novo (o `saudeauto=1`). No navegador, com o Firebase de mentira: o `#saude=` por hashchange entrou (8.765 passos) e o endereço voltou limpo. **Não validado num celular.**

### A auditoria do gasto: nada conta duas vezes (`PASSOS_DA_ROTINA`, `vitaisRelogio`, 2026-12-06r)

Pedido do dono depois das versões l a q (feitas noutra conta): "audite se não estamos duplicando ou inflando o gasto". Simulado com `gastoDoDia` e achadas três inflações, todas corrigidas:

- **Os passos contavam duas vezes no estimado** (e o estimado virou piso na 06p): a caminhada entrava em `treino.kcal` e os passos dela de novo, e os passos do dia a dia comum já estavam no fator da rotina. Num dia de 900 kcal medidas, com a caminhada de 410 dentro, o app usava 1.634 (+734). Hoje `kcalTreinosDoDia` devolve `passos` (os de dentro dos treinos a pé: `numDe(s.passos)` ou 110/160 por minuto, `relogio.passos`, `vitaisRelogio.passos`; `PERFIS_A_PE`) e só soma `passos − passos do treino − PASSOS_DA_ROTINA[rotina]` (4/7/10 mil, Tudor-Locke 2011).
- **O piso da rotina só vale hoje** (dia em andamento) **ou com o relógio medindo menos da metade do estimado** (ficou na mesa). Num dia inteiro medido, vale o medido.
- **Treino com `vitaisRelogio.kcal` usa a medida do relógio** naquela janela, não os 5 MET do app (que passavam do medido e entravam por cima do dia típico). Como o medido do dia tem esse número dentro, tirar (`medidoTreino`) e pôr de volta fecha sem sobra.
- Conferido sem problema: `ativasDoDia` é o maior (não a soma) entre o agregado e as atividades; `LeitorSaude` lê calorias **ativas** (sem o repouso); as atividades do mesmo horário em dois apps contam uma vez; o registro `hc-` do relógio é tirado do medido antes de entrar.
- **Limite que fica**: musculação sem o relógio sincronizado ainda usa a conta do app (5 MET) até a sincronização trazer a medida.
- Coberto em `teste-balance.js` e na seção 6 do `teste-invariantes.js` ("SEM INFLAR").

### Faltou e passou não são a mesma cor (`status.dir`, 2026-12-06q)

Pedido do dono, depois de os dias do mês virarem amarelos quando o gasto foi
corrigido (a meta subiu ~600 kcal e o mesmo prato passou de 101% para 79% dela):
o amarelo não distinguia **faltou** de **passou**, e num cutting são opostos —
passar atrapalha a gordura, faltar demais atrapalha o músculo.

- `statusDoDia` ganhou `dir` ("faltou"/"passou"), o `nome` virou "perto
  (faltou)" e a cor se divide: #FFD23F (amarelo claro) para a falta, #FFB21A
  (laranja) para o excesso. **O `id` continua "perto"**: as missões, os
  filtros, o resumo animado e o `resumoDias` leem ele, e mudar o id quebraria
  os quatro.
- `resumoDias` conta `pertoFaltou`, `pertoPassou`, `errouFaltou` e
  `errouPassou`; a legenda do mês só mostra as que existem.
- A legenda das cores do gráfico da semana explica os dois tons.

Coberto em `teste-balance.js` (a direção, as cores diferentes, o id intacto, o
resumo). No navegador: "✅ 1 na meta · 🟡 3 perto (faltou) · 🔴 1 passou".

### As invariantes do Balance (`teste-invariantes.js`, piso da rotina, 2026-12-06p)

Pedido do dono, depois de três relatos seguidos do mesmo feitio: "avalie todos
os erros possíveis e haja preventivamente". Os três (a caminhada que não abria
o carboidrato, o gasto que caiu, o movimento travado em 226) tinham a mesma
forma: **um número errado, calado, descoberto só por um print**. Os testes de
exemplo não pegavam nenhum, porque conferem um caso de cada vez.

**`testes/teste-invariantes.js` não confere exemplos: confere propriedades**,
sobre centenas de combinações de peso, objetivo, relógio, médias e treinos.
25 invariantes, cada uma um defeito que já aconteceu ou o irmão dele:

1. Acrescentar um treino nunca baixa o gasto; treino maior nunca vale menos.
2. O relógio medir mais nunca baixa o gasto (no dia em andamento).
3. Nada conta duas vezes: a atividade nunca passa do teto das fontes.
4. Nenhum jeito de treinar soma zero (os 14 perfis de aeróbico sem o painel,
   musculação, isometria, aula, funcional, mini band, relógio, importado).
5. Nenhum perfil de aeróbico vale MET 1 (gente parada).
6. A projeção do dia típico nunca colapsa.
7. A meta fecha: proteína×4 + carbo×4 + gordura×9 = as kcal.
8. Gasto maior nunca dá meta menor; a gordura nunca abaixo de 0,6 g/kg.
9. As partes do painel somam o total do cartão.
10. O dia nunca vale menos que o agregado nem que a atividade do relógio.

**Dois defeitos que ela achou de cara, os dois corrigidos:**

- **O relógio apagava a rotina.** `gastoDoDia` tinha dois ramos: o do relógio
  e o estimado (fator da rotina + passos + treino). Bastava `ativas > 0` para o
  estimado ser abandonado — mesmo com o relógio medindo pouco (começo do dia,
  celular na mesa, saiu sem o relógio). **Era a causa do "Movimento e treino
  226" do dono**, num dia de 6.511 passos: a estimativa daria 784. Hoje a
  estimativa é **piso** nos dois ramos (`estimada`, `conta.usouPiso`), e o
  painel diz "pela sua rotina e pelos seus passos". No caso dele o gasto foi de
  2.704 para 3.161.
- **A meta não fechava.** Com `c = max(0, ...)`, em quem é pesado e caiu no
  piso, a proteína e a gordura mínimas sozinhas passavam das kcal: o carbo ia a
  zero e `p*4 + g*9 > k`. Os três macros na tela não somavam o número grande.
  Hoje, se estourar, `k = p*4 + g*9` (e `noPiso`): o piso de verdade é o que
  cabe a proteína e a gordura que o corpo pede.

**A régua que fica**: conta nova no Balance entra com a invariante dela. Teste
de exemplo prova que um caso funciona; invariante prova que nenhum caso quebra —
e é ela que pega o defeito antes do print do dono.

### A conta do movimento fica à vista (`ga.conta`, 2026-12-06o)

Depois de três rodadas deduzindo o gasto do dono a partir de prints, o painel
passou a dizer a conta: `gastoDoDia` devolve `conta` (a base, o medido hoje, a
média sem treino e de quantos dias ela saiu) e o painel escreve "O movimento é
o dia típico fora do treino (X kcal, a média de N dias do relógio) mais o treino
de hoje (Y kcal)". Com menos de 3 dias inteiros no relógio, a linha diz que a
média ainda não existe e que vale só o medido hoje — o caso de quem acabou de
conectar, e a explicação de um movimento baixo.

**A régua que fica**: número do Balance que sai de uma projeção diz de onde
saiu. Sem isso, nem quem usa nem quem conserta consegue separar "a conta está
errada" de "o relógio não mandou os dados".

### O dia típico não pode colapsar (`TETO_TREINO_NO_DIA`, 2026-12-06n)

Relato do dono, com o print: a média dos 7 dias em **3.297** kcal de gasto e o
dia mostrando **"Movimento e treino 226"** — o que o relógio tinha medido até
aquela hora. Era um defeito **introduzido na 12-06k**, e é o que fez o gasto
dele cair de 2.845 para 2.704 (a 12-06k chegou ao celular entre os dois prints).

- **A causa**: `mediasAtivas.semTreino` descontava, de cada dia, o treino
  calculado pelo app (`kcalTreinosDoDia`) das calorias ativas medidas pelo
  relógio. **São duas réguas diferentes**: 90 min de musculação a 5 MET com
  107 kg dão 674 kcal na conta do app, e o relógio mediu 600 no dia inteiro.
  `Math.max(0, 600 - 674)` = **0**. Quem treina longo todo dia zerava todos os
  14 dias, a projeção do dia típico ia a zero, e `base = max(medido, 0)` virava
  o medido puro.
- **A correção**: `TETO_TREINO_NO_DIA` (0,6). O desconto de um dia nunca passa
  de 60% das calorias ativas dele — o resto do dia (andar, trabalhar, as
  tarefas) sempre existe, e atribuir todo o movimento ao treino é dizer que a
  pessoa ficou deitada o resto do dia.
- **A régua que fica**: nunca descontar uma conta do app de uma medida do
  relógio sem teto. As duas não têm a mesma escala, e a subtração vai a zero
  justamente em quem mais treina.
- O teste reproduz o número do print: com 14 dias de 600 kcal ativas e 90 min
  de musculação por dia, o código anterior devolvia **226** e o novo devolve
  240 (40% de 600). Coberto em `teste-balance.js`.

### A leitura velha do relógio, e o dia que valia menos que a caminhada (`ativasDoDia`, `relFora`, 2026-12-06m)

Relato do dono, com o print do detalhe do gasto: caminhou 4,43 km (57:57,
410 kcal no relógio) e o gasto previsto **caiu** de 2.845 para 2.704. O
detalhe entregou a causa: "Movimento e treino · medido pelo relógio **226**" e
"🛌 Sem treino registrado neste dia". A caminhada não existia para o app.

- **O agregado do dia chega atrasado, e valia menos que a própria atividade.**
  A Conexão Saúde entrega os dois: `saude.dias[].kcal` (o total do dia) e
  `saude.atividades[].x.kcal` (cada atividade). Os dois saem do mesmo
  `ACTIVE_CALORIES_TOTAL`, mas o agregado do dia pode vir atrás. O app usava só
  ele. **`ativasDoDia(saude, dia)`**: o maior entre o agregado e a soma das
  atividades do dia (`atividadesDoRelogio`, sem a mesma gravada por dois apps,
  3 min de folga). Sem dupla contagem: quem soma o treino por cima
  (`gastoDoDia`) já tira antes o que está no medido (`noMedido`).
- **A leitura velha deixou de ser silenciosa.** Com a fonte do relógio e
  `saude.em` com 90 min ou mais, o painel do gasto diz a hora da última leitura
  e manda sincronizar. Era o que faltava: o app mostrava números de antes da
  caminhada sem dizer que eram de antes.
- **O que o relógio mediu e não virou treino aparece** (`relFora` no `calcDia`,
  pelas atividades do dia que não cruzam nenhum registro do histórico): "⌚ O
  relógio mediu Caminhada de 58 minutos (410 kcal) fora do histórico. Já conta
  no gasto do dia."
- **Conferido no navegador que o caminho automático funciona**: com a atividade
  no pacote, o `resolverComRelogio` cria o `hc-` e o gasto sobe sozinho. No
  celular do dono ele não rodou porque `saude.atividades` ainda não tinha a
  caminhada — a leitura automática é no máximo uma a cada 10 min, com prazo de
  4 s, e ele abriu o Balance antes dela.
- **A régua que fica**: todo número do Balance que depende do relógio diz
  **quando** foi lido. Número velho sem data é o que gerou três rodadas de
  diagnóstico.
- Coberto por `teste-balance.js` (o agregado menor que a atividade, o agregado
  maior, a mesma caminhada em dois apps). No navegador: o aviso da leitura de
  3 h atrás e a linha da atividade fora do histórico (movimento de 226 para
  900). **Não validado num celular.**

### Nenhum treino some do gasto (`medirCardio` sem painel, `MIN_POR_SERIE`, 2026-12-06l)

Pedido do dono, depois da 12-06k: "faça essa mesma conferência com todos os
tipos de exercício que pode somar no gasto calórico; veja qual mais não está
sendo calculado". Um diagnóstico rodou o `kcalTreinosDoDia` de verdade sobre
**um registro de cada formato que as telas gravam** (30 casos: musculação,
isometria, esteira, esteira conectada, percurso na rua, bicicleta com e sem
watts, elíptico, escada, remo, corda, natação, trilha, aula guiada, funcional
livre, mini band, intervalado, desafio, Monster Run guiado e medido, o
registro do relógio, aquecimento aeróbico, e cada um deles **sem o número do
painel**). Dois davam **zero**:

- **A esteira sem velocidade e sem distância** (`{ segundos, mod }`: o ▶ de uma
  série de tempo com o painel em branco, e o Monster Run guiado na esteira).
  Era a **única** modalidade sem média de reserva: `medirCardio` caía em
  `met = 1` (gente parada), a conta "acima do repouso" dava 0 **e** os minutos
  entravam no `minCardio`, então o ramo de força (5 MET) também não pegava
  nada. Meia hora sumia inteira. Hoje vale a média do Compendium, igual à rua:
  3,5 MET na caminhada e 9,8 na corrida, com `estimado: true`. Bicicleta,
  remo, escada, corda, natação, elíptico, trilha e a rua já faziam isso.
- **O treino importado de outro app sem a coluna de duração** (`duracaoMin: 0`,
  o único caminho que grava zero: todas as telas põem piso de 1). Hoje, sem
  duração, os minutos de força saem das séries (`MIN_POR_SERIE` = 3).

**A régua que fica**: aeróbico sem o número do painel vale a média publicada da
modalidade, nunca MET 1; e todo registro com série tem minutos. Ao criar uma
modalidade nova em `medirCardio`, o ramo sem medida é obrigatório.

**Os que subestimam, e ficaram como estão** (dito ao dono): a aula guiada, o
funcional livre e o circuito de mini band gravam `{ segundos }` sem `mod`, ou
`{ peso, reps }`, e caem no ramo de força a 5 MET — burpee e polichinelo são
uns 8 MET. Corrigir pede um MET por exercício no catálogo. Não é zero, é
conservador.

Coberto por `teste-cardio.js` (a esteira sem painel, a corrida sem painel, e a
equação do ACSM continuando a mandar quando há velocidade) e `teste-balance.js`
(o treino importado sem duração).

### A caminhada tem de aparecer no gasto (`mediaSemTreino`, `medidoTreino`, 2026-12-06k)

Relato do dono, com print do Balance: "depois da caminhada na rua, a barra do
carboidrato não baixou em função do gasto calórico da caminhada". **Era defeito,
e só acontecia com o relógio no pulso.**

- **A causa.** `gastoDoDia` fazia
  `base = hoje ? max(medido, mediaAtivas) : …` e depois
  `atividade = max(base, treino.kcal)`. Num dia em andamento o medido do
  relógio ainda é pequeno, então vencia a **média de 14 dias** — que já traz os
  treinos dos outros dias dentro. O treino de hoje entrava num `max` contra ela
  e **perdia sempre**: o mesmo dia com e sem a caminhada dava o mesmo gasto, a
  meta (que sai do gasto) não mudava, e o carboidrato — que é a **sobra**
  (`k − p·4 − g·9`) — não abria nada. O teste novo reprova o código antigo com
  a diferença em **0**.
- **A correção.** A média passou a ter duas formas (`mediasAtivas`): a de
  sempre e a **média sem o treino de cada um daqueles dias**
  (`mediaSemTreino`, descontando o `kcalTreinosDoDia` de cada dia). O gasto
  virou **a projeção do dia típico fora do treino, mais o treino de hoje por
  cima**: `base = max(medido − noMedido, mediaSemTreino)` e
  `atividade = base + treino.kcal`. **Nada conta duas vezes**: o que o relógio
  já mediu do treino sai antes, em `noMedido`.
- **`medidoTreino`** é o treino que está dentro das calorias ativas do relógio,
  separado do `treino` de propósito: é o que faz o "mesmo dia sem o treino"
  (`gastoSem`, o espaço que ele abre) tirá-lo **também** do medido. Antes o
  `gastoSem` zerava `ativas` e comparava com a média — com a média vencendo os
  dois lados, o espaço dava zero e o cartão nem aparecia. Hoje a diferença
  entre os dois gastos é exatamente o treino.
- **O que não mudou**: sem relógio (`fonte: "estimado"`) a conta é a de sempre;
  o dia fechado com medição continua valendo o medido; e o app continua sem
  dizer "queimou X, pode comer X" (ver *O ESPAÇO QUE O TREINO ABRE*).
- Coberto em `teste-balance.js` (o mesmo dia com e sem a caminhada, a conta sem
  contar duas vezes, o espaço igual ao treino). Simulado com os números do
  print do dono (107 kg, cutting 0,6%, média 900, caminhada de 250 kcal): a
  meta subiu 278 kcal e o carboidrato **52 g**. **Não validado num celular.**

### Ajustes do Body Balance (2026-11-25k e 25l)

- **Hoje só é julgado quando acabar** (2026-12-06a, relato do dono com print do
  mês: "o dia nem acabou, não pode prejudicar o resultado"). Na Semana e no Mês,
  o dia de hoje fica fora do `resumoDias` (acerto, dias na meta, saldo), a
  célula do calendário fica tracejada sem a cor do `statusDoDia`, e a barra
  da semana fica neutra (`aberto`). A meta de hoje ainda sobe com o treino e
  os passos. O cartão Hoje continua mostrando o andamento.

- **Os dois números do balanço dizem contra o quê comparam** (2026-11-25l,
  relato do dono: o quadro dizia "71 de superávit" e o cartão de baixo "você
  passou 826"). Os dois estavam certos e mediam coisas diferentes: o saldo é
  **comeu − gastou**, e o passou/faltou é **comeu − meta** (que já tem o
  objetivo dentro; a diferença entre os dois é exatamente o `meta.delta`).
  Hoje o quadro diz "Superávit · vs gasto", logo abaixo entram as duas linhas
  ("▲ N kcal a mais do que você gastou" e "▲ N kcal acima da meta (X)", ou
  "✓ Na meta do dia" com até 50 kcal de folga), e a compensação diz "passou N
  kcal **da sua meta**". Nenhuma conta mudou.

- **A refeição é escolhida ao anotar** (pedido do dono: anotou o dia todo de
  uma vez e tudo caiu em "Lanche da tarde"). A `JanelaComida` tem os chips de
  refeição (`ref`, padrão `refeicaoDaHora`), passados ao `adicionar`; quem
  lança o dia inteiro marca a refeição certa de cada alimento.
- **O "Aeróbico na semana" do resumo mostra os minutos feitos** (pedido do
  dono: caminhada leve abaixo de 3 MET dava "0" na meta da OMS e parecia que
  não tinha feito nada). `cenaSemanaCardio` usa `semanaMin` como número; a
  linha de baixo diz quanto conta como moderado (OMS, vigoroso vale dobrado).
- **O "Body Balance do dia" vem logo no começo do resumo animado** (pedido do
  dono: quer ver de cara se bateu a meta de déficit/superávit), antes do ciclo
  e dos números, não mais no fim.
- **O gasto pelo corpo prefere a pesagem da manhã** (em jejum, oscila menos) e
  o `CartaoPreparo` diz quantos dias faltam para o corpo assumir a conta (ou o
  que falta: dias anotados, pesagens, intervalo).

### Os avisos das janelas, e marcar à mão (2026-11-26m)

Pedido do dono: "crie notificações para lembrar das melhores janelas de
consumo; esses lembretes têm que estar no celular e no relógio". E, vendo
a primeira versão: **"preciso ter a chance de dizer que consumi a cafeína
antes do treino, mesmo que eu não tenha anotado na hora exata; corrija isso
para todos"**.

**1. Marcar à mão vale em TODAS** (`acertoDaJanela(…, mao)`,
`dia.janelas`, o botão "✓ consumi, só não anotei").

- Ele está certo, e a primeira versão estava errada: **quem sabe o que
  consumiu é a pessoa, não o app**. Antes, cafeína e creatina não tinham
  placar ("o app não mede") e as outras só contavam o que fosse anotado na
  hora — quem toma o café e registra à noite ficava sem a janela.
- As duas que o app não mede têm `placar: "mao"`: **só** contam marcadas.
  As outras aceitam a marcação por cima do que foi medido.
- **Medido e declarado continuam separados na tela** (`mao`, "marcado por
  você"): os dois contam, e a diferença fica visível. A marcação fica em
  `nutricao.dias[dia].janelas` (no backup, com o resto do Balance), e id
  que não existe é descartado na leitura.

**2. Os avisos** (`avisosDoDia`, `avisoDeAgora`, `Janelas.kt`,
`JanelaReceiver`, `/treino/janela`).

- **São três caminhos, porque cada um alcança um aparelho diferente**, e o
  plano do dia é o mesmo nos três: o site calcula (é quem sabe as contas do
  Balance e a hora do treino) e os outros só mostram.
  1. **App aberto**: o efeito no raiz confere a cada 5 min e ao voltar do
     segundo plano, e chama o `avisarEmSegundoPlano` de sempre.
  2. **App fechado, pelo navegador**: o plano fica em `/config-janelas`, no
     cache `treinolivre-config` (o service worker não enxerga o
     `localStorage` nem refaz conta nenhuma), e o `periodicSync`
     `janelas-nutriente` escolhe o que ainda vale. **Plano de ontem não
     vale hoje** (as janelas saem do treino daquele dia): o `sw.js` confere
     a data antes de mostrar, e `/janelas-enviadas` impede o mesmo aviso
     duas vezes no dia.
  3. **App Android**: o mesmo plano vai no pacote que **já sai num toque**
     (`treinolivre://comida?d=`, campo `jan`) e vira alarme. Intent sem
     gesto o Chrome barra — por isso não há link novo.
- **`setAndAllowWhileIdle`, não `setExact`**: o exato pede a permissão
  `SCHEDULE_EXACT_ALARM` no Android 12+, e alguns minutos de folga não
  mudam nada numa janela de 40 minutos. O teste cobra que o manifesto não
  peça essa permissão.
- **No relógio**: o `JanelaReceiver` manda `/treino/janela` ("título|corpo"
  pronto) e o `AlertaRelogio` vibra duas vezes curtas (não é urgência como
  o fim do descanso) e mostra a notificação. Nada é decidido lá.
- **O que nunca vira aviso**: janela já cumprida (ou marcada à mão), janela
  presa a um treino que não houve, e qualquer uma durante um treino — ali a
  tela é do treino, e aviso de comida no meio da série é interrupção.
- **E nenhum cobra**: o de depois do treino abre com "sem pressa: você tem
  até 21:30", com o prazo de verdade. O teste gera as frases e procura
  "atrasado", "já passou da hora", "você deve", "precisa comer".
- O link do app ganhou `janelas=1`: APK antigo não recebe o plano.
- **O plano vai sozinho** (2026-11-27f, pedido do dono: "consegue fazer isso
  por mim?", sobre o toque em "Mandar ao relógio"). O
  `sincronizarComidaRelogio` sem relógio pareado (`RELOGIO_NO_PULSO`) também
  sai quando a assinatura do plano do dia (dia + ids e horas dos avisos,
  `treinolivre:janelasMandadas`) mudou; sai vazio só para cancelar o que foi
  agendado antes (avisos desligados). Disparam: abrir o Balance (o
  `puxarRelogio` da troca de seção, com a guarda de 15 s) e mudar avisos,
  horário do treino ou hora de dormir (`mandarDepois`, no render seguinte,
  ainda dentro do toque que o Chrome exige). Sem avisos e sem relógio, nada sai.
- **A semana inteira agendada** (2026-11-27g, pedido do dono: "faça isso
  acontecer de forma automática", sem abrir o Balance todo dia). O pacote leva
  `jan7` (`avisosAdiante`: os próximos 6 dias pelo `treinoPlanejado` e pela
  hora de dormir, sem nada comido, e sem a proteína espalhada, que depende do
  dia). No Android, `Janelas.agendar` agenda hoje e os 6 dias, cada um com o
  código `NOTA_BASE + dia × 10 + id` (hoje continua com o código de antes),
  guarda o plano em `janelas/plano`, e `JanelasAoLigar` (BOOT_COMPLETED,
  QUICKBOOT_POWERON, MY_PACKAGE_REPLACED; permissão RECEIVE_BOOT_COMPLETED)
  agenda de novo ao ligar o celular. O `JanelaReceiver` cala com o Jarvis do
  treino ligado (`BolsoService.instancia`): nunca aviso no meio do treino.
  **Não validado num aparelho.**
- **O número do APK não é sequencial, e adivinhá-lo quebra o link** (achado
  aqui: o `LINK_APK` dizia 197 quando o release já era o 199, e o desta
  publicação saiu 201). Ele é o `run_number` do workflow **App Android**,
  que conta TODOS os disparos — e como cada publicação é empurrada para o
  branch **e** para o `main`, cada uma consome dois números. **Mexeu em
  `android/`: publique, espere o Actions terminar, LEIA o `tag_name` do
  release mais novo e só então acerte o `LINK_APK`** (é de lá que o
  `APK_ATUAL` sai). Palpite vira erro no botão de atualizar.
- Coberto por `teste-balance.js` (321 checagens). No navegador: o
  interruptor, a hora de dormir, e marcar a cafeína à mão levando o placar
  de 4/6 a 5/6. **Não validado num aparelho**: o alarme, a notificação e o
  aviso no pulso foram conferidos só no código, e o APK é montado pelo
  Actions.

### Os pães (categoria `pao`, 2026-11-27k)

Pedido do dono: "uma variação de pães: normal, mini pães, mini pão de cenoura,
de laranja, de mandioca, de mandioquinha, e aonde mais der". A categoria nova
`pao` (filtro "🥖 Pães" no `GRUPOS_ALIMENTO`) recebeu os que já existiam
(francês, de forma integral, sírio, torrada; com "carbo" no `b`, para a busca
por "carbo" continuar achando) e 22 novos, todos com `un`/`unG` (contados em
unidades). Médias de padaria e de rótulo, com os macros fechando as kcal; sem
`ig` onde não há valor publicado. Duas combinações no Montar (mini pães de
mandioquinha com requeijão, bisnaguinha com requeijão) e os nomes em inglês.
Coberto em `teste-balance.js` (a seção, as unidades, "aipim" e "batata baroa").

### A leitura da água (`leituraAgua`, `FAIXAS_AGUA`, `CartaoAgua`, 2026-11-27i)

Pedido do dono: "só tem bater a meta ou não; não sei o que acontece se eu
passar muito, ou não bater por pouco, ou por muito". Bloco puro **A LEITURA DA
ÁGUA** (antes do fim do Body Balance), coberto por `teste-balance.js`.

- **Seis faixas** pela fração da meta: bem abaixo (< 60%), abaixo (60–85%),
  quase lá (85–100%), na meta (100–120%), um pouco acima (120–150%), bem acima
  (≥ 150%). Cada uma com `diz` (o que quer dizer para o corpo) e `faca`.
- **Hoje, o ritmo**: o dia acordado vai das 7h até uma hora antes de dormir
  (`perfil.dorme`); abaixo da meta, a faixa é medida contra o **esperado até
  agora** (`FAIXA_NO_RITMO` quando está em dia; senão abaixo ou bem abaixo
  contra o esperado), e a tela diz quantos ml por hora fecham o dia. Achado no
  ensaio: de madrugada, sem isso, o cartão dizia "bem abaixo" com o dia
  começando.
- **O excesso** é dito como o que é: o rim elimina uns 0,8 a 1 L por hora, e o
  risco é beber muito em pouco tempo (hiponatremia, Hew-Butler 2015). Sintoma
  sério pede atendimento. Nenhuma frase cobra (o teste procura).
- Fontes na tela: ACSM (Sawka 2007), EFSA (2010), Armstrong (1994, cor da
  urina), Hew-Butler (2015). Quem tem doença nos rins ou no coração segue o
  médico.
- Os textos têm tradução em `idioma-en.js`.
- **O efeito no shape** (2026-11-27j, pedido do dono): cada faixa tem `shape`
  (`ef`: ajuda, neutro, piora, cuidado; `EFEITOS_SHAPE` dá o ícone e a cor).
  Nunca promete músculo ou gordura pela água (o teste procura): a água deixa o
  treino e a dieta funcionarem. ("Shake" no pedido do dono, ditado por voz, era
  "shape".)
- **A água da madrugada** (2026-11-27j, relato do dono: levanta à noite, bebe
  e volta a dormir): `dia.aguaNoite` (soma também no `agua`; o `lerNutricao`
  guarda o campo), o botão "🌙 Bebi de madrugada" e o −250. Anota-se ao
  acordar: depois da meia-noite já é o dia novo; antes, volta-se um dia com ◀.
  A partir de 500 ml (`AGUA_NOITE_MUITA`), a leitura fala do sono e de
  comentar com o médico se a sede for toda noite. A água continua sendo só o
  total do dia (sem a hora de cada copo): o ritmo do dia não sabe a hora da
  água.

### O código de barras (`rotuloDoOpenFood`, `BotaoCodigoBarras`, 2026-11-28zc)

Do pedido de app para profissionais ("leitura de códigos de barras quando houver
provedor real"), e vale para todo mundo. Em Anotar › ✏️ Manual: os números ou a
câmera (`BarcodeDetector`, Chrome do Android; no iPhone, só digitar). A base é
o **Open Food Facts** (aberta, ODbL, sem conta nem chave); só os números do
código vão para lá. O produto vira o mesmo cartão do rótulo lido pela IA
("Da base Open Food Facts"), com a conta 4/4/9 conferida e as porções. Porção do
rótulo quando há, senão 100 g; kJ vira kcal. O `sw.js` deixa passar. **A sessão
na nuvem não alcança o Open Food Facts** (403 no proxy): conferido no navegador
com uma resposta de mentira, e por `teste-profissional.js`. **Não validado
num celular nem na base de verdade.**

### Contar em vez de pesar (`plUnidade`, `abreEmUnidades`, `QtdIngrediente`, 2026-11-27w)

Pedido do dono: "pão e ovo eu não peso: 1 pão e 4 ovos; deixe as duas opções".
- Alimento com `un`/`unG` (agora ~120: pães, ovos, fatias, colheres, dosadores,
  potes, latas, copos, filés, lanches de "1 unidade") abre em **🔢 unidades** ao
  anotar e ao corrigir (`quantidadeComida` modo "unidades", `md: "unidades"`).
  "🥄 Porções" some quando a porção é exatamente uma unidade; ⚖️ Pesei fica sempre.
- Na combinação (Montar e a correção do 27v), cada ingrediente abre em unidades
  quando a conta é redonda ou meia (`abreEmUnidades`) e em gramas quando não é
  (50 g de whey continua em gramas); o botão ⚖️/🔢 troca. Colher e ponta de faca
  andam de meia em meia (`passoUnidade`). Os gramas continuam sendo a verdade.
- **Pasta de amendoim em quatro tipos** (integral, tradicional, com whey, com
  chocolate), médias de rótulo; o id `pasta-amendoim` virou a integral.

### O horário de sempre, a creatina do shake e as vitaminas (2026-11-27d)

Três pedidos do dono feitos na sessão da conta corporativa, que acabou antes de
publicar (conferido no GitHub em 27/11: nada daquilo tinha chegado).

- **O horário em que costuma treinar** (`perfil.treinoPlano = { hora, dur,
  dias }`, `treinoPlanejado`, o 4º parâmetro de `horaDoTreino`). Sem treino
  registrado no dia, vale o plano — **só hoje** (`x.d === hoje` no
  `contasDoBalance`): num dia que já passou sem treino, o plano faria as
  janelas parecerem perdidas. O treino de verdade (sessão aberta ou
  histórico) sempre vence. É o que faz a janela de antes do treino existir de
  manhã e virar aviso **antes** do treino. Na tela, embaixo de "Costumo dormir
  às": hora (de meia em meia, "varia" desliga), duração e os dias; e o cartão
  diz "Treino previsto às 18:00".
- **A creatina dentro do shake conta** (relato do dono: anotou o intra-treino
  com creatina e a janela não acendeu). `itensComHora` leva `ids` (o `a` do
  item e os `rc` do shake), e as janelas `placar: "mao"` ganharam `contem`:
  creatina em qualquer hora; cafeína (café, café com açúcar, café com leite,
  pré-treino, cafeína) só dentro da faixa dela. O acerto vem com `anotado`
  ("anotado: Intra-treino com glicerina" na tela), separado do `mao`.
- **Vitaminas** (oito em `RECEITAS_SUGERIDAS`, `v-*`), e o filtro do Montar
  (`TIPOS_RECEITA`, `tipoReceita`: vitamina pelo nome; shake pelo nome ou
  pelo copo; o resto é prato). "+ Montar a minha vitamina" começa com 250 ml
  de leite e o nome "Vitamina de ".
- Coberto por `teste-balance.js` (339). No navegador: o filtro, o "Treino
  previsto" e a creatina do intra acesa. **Não validado num aparelho.**

### O espaço que o treino abre, e as janelas dos nutrientes (2026-11-26l)

Dois pedidos do dono. Os dois são blocos puros, cobertos por
`teste-balance.js` (292 checagens).

**1. "Quanto mais exercício, mais a pessoa pode comer e ainda bater as
metas. Confirme essa teoria e gamifique"** (`espacoDoTreino`,
`comidaNoEspaco`, `CartaoEspacoTreino`).

- **Confirmado, e a conta já era essa — o que faltava era mostrar.** O
  `gastoDoDia` soma o treino na atividade e o `metaDoDia` sai do gasto:
  quem treinou hoje já recebeu uma meta maior hoje, e isso nunca apareceu
  escrito. Então **nada de crédito inventado**: o espaço é a meta deste dia
  menos a meta que o MESMO dia teria sem o treino (`gastoSem` no
  `calcDia`, `metaSem` no `comMeta`), pela mesma função.
- **Com o relógio, a comparação é com um dia comum.** As calorias ativas
  medidas já contêm o treino, então o `gastoSem` troca as de hoje pela
  média de 14 dias. Sem média (relógio novo), o espaço sai como zero e o
  cartão não aparece — melhor que um número que não dá para separar.
- **O espaço quase nunca é igual ao gasto do treino, e a tela diz por quê**
  (`parte`): no cutting o `metaDoDia` limita o déficit a 25% do gasto, e
  acima disso parte do treino vira déficit maior em vez de comida; e pode
  passar de 100% porque digerir a comida a mais também gasta (uns 10%).
  Sem essa linha, o número pareceria erro de conta.
- **As duas ressalvas ficam na tela, não só no comentário**: toda conta de
  caloria de exercício é otimista, e o gasto total não sobe na mesma
  proporção do treino (Careau e colegas 2021; o "constrained total energy
  expenditure" de Pontzer). Por isso o app mostra o espaço que a META
  abriu, e nunca "você queimou X, pode comer X".
- **O que nunca se escreve ali**: nada que trate o treino como moeda de
  comida (ganhar para gastar, treinar para merecer a sobremesa, queimar
  primeiro e comer depois). Treino como moeda é o caminho curto para a
  compensação alimentar; o espaço é informação sobre a meta. O teste
  procura essas frases.
- **O que cabe no espaço** sai do catálogo (`COMIDAS_ESPACO`), e nenhuma
  régua pede mais de 8 porções: ninguém come 13 ovos.

**2. "Pesquise o timing e os intervalos para a ingestão dos nutrientes,
deixe um intervalo para comer cada alimento na melhor janela, e gamifique"**
(`JANELAS_NUTRIENTE`, `MITOS_TIMING`, `janelasDoDia`, `CartaoJanelas`).

- **O achado que manda aqui: a "janela anabólica" de 30 minutos é mito**
  (Aragon e Schoenfeld 2013; meta-análise de Schoenfeld e colegas 2013).
  Igualando a proteína total do dia, a hora do shake deixa de ter efeito.
  O app **desmente** isso em vez de repetir — é o que a maioria dos apps
  de dieta ainda vende.
- **O que sobrou com apoio real**: a distribuição da proteína (0,4 g/kg em
  4 refeições; Schoenfeld e Aragon 2018), 25 a 40 g de proteína lenta antes
  de dormir (Res 2012, Snijders 2015), cafeína 30 a 60 min antes (ISSN,
  Guest 2021) e o carboidrato correndo depois do treino **só** com menos de
  8 h até a sessão seguinte (ISSN, Kerksick 2017). Creatina: a hora quase
  não importa (ISSN, Kreider 2017) — está ali para a pessoa não perder
  tempo com isso.
- **Cada janela carrega a força da evidência e a fonte na tela**
  (`FORCA_JANELA`), e as que o app não tem como medir (cafeína, creatina)
  **não valem ponto**: inventar acerto para o que não se mede é a mesma
  coisa que inventar número.
- **Os horários saem do dia da pessoa**, não de uma tabela fixa:
  `horaDoTreino` tira o começo do treino do histórico (a data do registro
  é o FIM, então o início é o fim menos a duração) ou da sessão aberta, e
  a janela da noite sai de `perfil.dorme` (padrão 23 h). **Sem treino, as
  janelas presas a ele não existem** — e não existir é diferente de ter
  sido perdida (estado `semTreino`, fora do placar).
- **O acerto é medido no que foi anotado** (`itensComHora` pelo `t` de cada
  item): carboidrato ≥ 25 g na janela de antes, proteína ≥ 20 g na de
  depois, ≥ 25 g na da noite, e 3 refeições de ≥ 20 g separadas por 2 h e
  meia na distribuição — três shakes colados não são três refeições, e o
  teste cobra isso.
- **Nada vira obrigação.** Errar a janela não tira ponto nem recebe bronca,
  e o cartão abre dizendo que o total do dia pesa muito mais que a hora.
  Horário de comida virando regra moral é outro problema, não um shape.
- **No jogo**: missão `timing` (+20 XP, "acertar 2 janelas", não todas) e a
  medalha **No ritmo** (7 dias seguidos). O dia cheio foi de 100 para
  120 XP.
- Conferido no navegador com um dia de 7 refeições e treino das 17h55 às
  19h: as quatro janelas com placar acenderam, o espaço deu +466 kcal para
  419 gastas (a digestão), e o cartão explicou a diferença. **Não validado
  num aparelho.**
- **Falta o pedido das notificações** (celular e relógio) desses horários:
  vai na publicação seguinte.

### Os lanches, tipo por tipo, e os macros lidos pelo objetivo (2026-11-26k)

Três pedidos do dono numa publicação só.

**1. "Cada tipo de lanche tem uma caloria específica"** (com a tabela de nove
tipos de hambúrguer que ele mandou). Um item "Hambúrguer" com 500 kcal cobria
de 380 (simples) a 980 (X-tudo): um item errado estragava a conta do dia.

- **Cada linha é montada somando os ingredientes** pelos valores da própria
  tabela (pão, carne, queijo, maionese, bacon…), e a soma fecha com
  4p + 4c + 9g. **O `teste-balance.js` cobra isso no catálogo inteiro**: um
  zero a mais ou uma vírgula fora do lugar aparece no teste, não no dia de
  quem anotou. A tabela do dono foi conferida assim e bateu, com uma
  ressalva: o X-salada passa do teto de 550 kcal quando a maionese é cheia
  (fica em ~555), e o item usa 520.
- **52 itens novos** (o catálogo foi a 210): os nove tipos da tabela, oito de
  rede, nove de lanchonete e padaria, oito naturais, sete sabores de pizza,
  sete salgados e três bebidas. Categoria nova `lanche` e o filtro 🍔 Lanches.
- **Os de rede são TIPOS, não produtos.** A sessão na nuvem não alcança
  `mcdonalds.com.br` nem `burgerking.com.br`, e as fontes de terceiros
  divergem entre si (Big Mac de 494 a 540 kcal). Pôr "Big Mac" com um número
  que não veio da tabela oficial seria **inventar um número na boca de uma
  empresa real** — o contrário da regra do catálogo. Então o nome é o tipo, a
  marca vai só no `b` (quem digita "big mac" ou "whopper" acha), e o campo
  **`nota`** diz na tela que o número é do tipo. O teste reprova nome de
  produto de marca em `nome`. **Com a tabela oficial em mãos, aí cabe um item
  com o nome do produto.**

**2. "Pão francês com ovos mexidos, e poder escolher quantos pães e quantos
ovos"**. Virou o que já existia: a receita do shake, contando unidades.

- **`un` e `unG`** no alimento (o nome da unidade e o peso de uma): 33
  alimentos contáveis (pão, ovo, fatia, salsicha, fatia de pizza, coxinha…).
  **O motor continua em gramas** — só o editor conta unidades, com − e +.
- A aba **🥤 Shake** virou **🥤 Montar**, e vieram quatro combinações prontas
  (pão com ovos mexidos, pão com ovo e queijo, tapioca com ovo, e o prato de
  arroz, feijão e frango). A salsicha entrou no catálogo.
- **Prato não é shake** (2026-11-27b, achado no ensaio e pelo dono): a tela de
  montar dizia "pôr no shake", "Quantos tomou?" e "Anotar o shake" no pão com
  ovos, e o ingrediente era "Ovo cozido". Hoje `bebe` (água no copo, algum
  líquido, ou shake/whey/intra/vitamina/suco no nome) escolhe os textos: o prato
  diz "Quantas vezes comeu?", "+ Anotar no dia" e "Salvar esta combinação". E
  entrou o **Ovo mexido** com os números do próprio ovo: a gordura da
  frigideira entra à parte (a combinação já traz a manteiga), senão contaria em
  dobro. Combinação que a pessoa já tinha salvo com "Ovo cozido" fica como
  está: é dela.
- **A gordura da frigideira troca num toque** (2026-11-27c, pedido do dono:
  "além de manteiga, óleo"): `GORDURAS_TROCA` (manteiga, óleo, azeite) e
  `NOME_GORDURA`, logo depois do `ALIMENTOS_BR`. Embaixo de cada uma delas na
  combinação, três botões trocam o alimento e mantêm os gramas. "Azeite ou
  óleo" virou dois alimentos (`oleo`, novo, e `azeite`, agora "Azeite de
  oliva"; mesma conta, 9 kcal/g), e o óleo da 📷 Foto do prato passou a ser o
  `oleo`. O id `azeite` continuou o mesmo: o que já foi anotado não muda.

**3. "A análise dos macros precisa ser avaliada pelo objetivo"** (`PAPEL_MACRO`,
`lerMacro`, `leituraMacros`, bloco puro **O PAPEL DE CADA MACRO**). O dono
mandou o print do Balance em cutting com o carbo em 54% e perguntou se estar
abaixo ali é bom. **Está — e a tela não dizia.** As três barras eram iguais.

- **Confirmado:** no cutting o carboidrato é a **sobra** (olhe o `metaDoDia`:
  ele é o que resta depois da proteína e da gordura). Ficar abaixo é o déficit
  acontecendo, e quem manda é a caloria do dia. No bulking ele vira **alvo**,
  e passar dele com a caloria na meta joga a favor.
- **Com ressalva:** "ultrapassar é mais vantagem" vale para o carbo dentro do
  superávit, não para a caloria total — superávit grande não faz mais músculo,
  faz mais gordura (Garthe 2013). E proteína acima de ~2,2 g/kg é neutra, não
  vantagem (Morton 2018): a tela diz "não traz mais resultado, e não
  atrapalha".
- **O que faltava, e é o risco real: a gordura tem PISO.** Abaixo de ~0,5-0,6
  g/kg (ou ~20% das kcal) há queda hormonal em treinados (Iraki 2019). Abaixo
  de dois terços da meta ela deixa de ser "faltando" e vira alerta. Comer
  pouca gordura não é virtude, e a tela de antes deixava isso passar calado.
- **A proteína é piso nos quatro objetivos**, e faltar nela no déficit é o
  primeiro aviso do cartão (Longland 2016: no mesmo déficit, 2,4 g/kg ganhou
  músculo e 1,2 g/kg perdeu).
- Na tela: a frase do topo diz o que decide o dia, cada barra ganhou o rótulo
  ("no alvo", "abaixo, e tudo bem", "faltam 13 g") na cor do que aquilo
  significa, a barra do carbo-sobra mostra onde a meta cai, e um toque abre o
  porquê de cada um. **Nada ali prescreve** — o teste gera todas as frases e
  procura "coma", "deve", "proibido", "dieta" e "prescri".
- Coberto por `teste-balance.js` (256 checagens). No navegador, em cutting:
  proteína "no alvo", carbo "abaixo, e tudo bem" e gordura "faltam 13 g".
  **Não validado num aparelho.**

### O jogo do Balance: missões, sequência e medalhas (`MISSOES_BALANCE`, `CartaoJogoBalance`, 2026-11-26i)

Pedido do dono: "gamefique a visão de controle da dieta para ficar mais
engajado e divertido de acompanhar". Bloco puro **O JOGO DO BALANCE**, logo
depois do `resumoBalanceDia`, coberto por `teste-balance.js`.

- **A regra que manda aqui: todo número é verdade.** Missão, sequência, ponto
  e medalha saem do que a própria pessoa anotou — nada de contador fictício,
  de "outros já fizeram X" nem de meta inflada para empurrar engajamento
  (a mesma regra do contador do *Apoie o Treino Livre* e da vitrine: CDC,
  art. 37). Jogo que mente deixa de ser jogo no dia em que alguém percebe, e
  aí o número honesto também perde o valor. O teste procura as palavras.
- **Cinco missões por dia** (`MISSOES_BALANCE`, 100 XP no total): anotar 3
  vezes (10), bater a água (15), bater a proteína (25), treinar hoje (20) e
  fechar o dia na meta (30). Cada uma é uma função do registro do dia
  (`missoesDoDia(x)` sobre o `x` dos `dias` do `contasDoBalance`), então não
  há um segundo lugar onde a conta possa divergir da tela. **Sem perfil
  configurado não há missão nenhuma** (sem meta, não há o que cumprir).
- **Nada vira cobrança**: dia fora da meta não ganha bronca, só não ganha
  ponto. A tela diz isso, e o `AvisoSaude` do Balance continua valendo.
- **A sequência** (`sequenciaBalance`): dias seguidos fechados na meta.
  **Hoje só quebra depois de fechar** — às 9 da manhã ninguém está na meta
  ainda, e zerar a sequência de quem acabou de acordar seria mentira com cara
  de jogo.
- **O posto** (`NIVEIS_BALANCE`, `nivelBalance`, `pontosBalance`): 🌱
  Começando, 🔥 Na linha, 💪 Constante, ⚡ Afiado, 👑 No controle, pelos pontos
  dos **últimos 30 dias**, não por um total que só cresce: assim o posto diz
  como está a rotina agora, e quem parou de anotar vê o posto descer em vez de
  ficar com uma medalha de um mês atrás.
- **Oito medalhas** (`CONQUISTAS_BALANCE`, `conquistasBalance`), cada uma um
  fato do registro, com o texto dizendo qual. Os dias anotados saem das chaves
  de `nutricao.dias` (com 2 itens ou mais), e não da janela de 35 dias do
  `contasDoBalance` — "Cem dias" não caberia nela.
- **Onde fica**: Balance › Hoje, **depois** dos botões de anotar e do catálogo.
  A ação principal da tela continua sendo pôr a comida no dia. Cumprindo as
  cinco, o cartão acende com os efeitos de LED (`TelaoFesta`, a 0,45 de
  opacidade para o texto continuar legível) e vibra — **uma vez por dia**
  (`treinolivre:jogoFesta`), senão a festa sairia a cada render.
- Coberto por `teste-balance.js` (210 checagens: as cinco missões, o dia sem
  perfil, a água que conta o que o corpo da tela mostra, hoje que não quebra a
  sequência, os pontos da janela, o posto, as medalhas e a procura pelas
  palavras do número inventado). No navegador: o quadro com as missões pela
  metade, o dia perfeito com a festa e as medalhas abertas. **Não validado num
  aparelho.**

### O shake pronto (`RECEITAS_SUGERIDAS`, `somaReceita`, `itemDeReceita`, 2026-11-26e)

Pedido do dono: "na parte de whey protein eu preparo whey com leite em pó e
mais algum item que dê carboidrato; quero a opção de bebida whey preparada
onde eu consiga pôr uma combinação de alimentos para formar o shake" — com os
exemplos whey + leite em pó + farinha de arroz, + amido de milho e + aveia.

- **Uma receita é uma lista de alimentos do catálogo com os gramas de cada um**
  (`{ id, n, ic, agua, itens: [{ a, g }] }`). Nada de valor digitado: a soma
  sai de `alimentoEm`, a mesma tabela do resto do app, então trocar a farinha
  pelo amido muda exatamente o que tem de mudar.
- **Em gramas, não em porções**, porque quem bate shake pesa na balança ou
  conta dosador — e o dosador de cada marca tem um tamanho.
- **O shake entra no dia como UM item** (`itemDeReceita`): a lista do dia diz
  "Shake de whey com aveia", e não três linhas soltas. O item vai sem `a` (não
  é um alimento da tabela), com os totais somados — **o mesmo formato do "à
  mão"**, então corrigir os valores depois continua funcionando. `rc` guarda a
  composição, e `q` é 1: o dia não multiplica de novo.
- **A água do copo** (`agua`) entra na água do dia, não nas calorias. Leite
  líquido é alimento, e aí conta as calorias: a tela diz isso.
- **As cinco sugestões** (`RECEITAS_SUGERIDAS`) são as três que o dono descreveu
  mais maltodextrina e banana. Escolher uma **cria um shake novo** (id novo):
  a sugestão continua inteira como modelo, e duas variações dela não se
  sobrescrevem. `receitasDisponiveis` põe as da pessoa na frente e esconde a
  sugestão que ela já copiou — comparando a **composição**, não o nome.
- **Onde ficam**: `nutricao.receitas`, normalizadas por `lerReceitas` (até 40
  receitas de 12 itens; alimento que não existe mais, grama absurda e nome
  gigante são descartados). É o mesmo registro do Balance, então entram no
  backup com o resto.
- **O leite em pó** (integral e desnatado) entrou no catálogo: era o que
  faltava para a base do shake.
- Coberto por `teste-balance.js` (a soma batendo com a dos alimentos, o item
  único, a composição guardada, as vezes, a leitura do que estava gravado, a
  sugestão que some quando copiada). No navegador: a lista, montar do zero com
  a busca, mudar a aveia para 60 g e anotar (um item de 480 kcal e 300 ml na
  água do dia), e salvar com nome próprio. **Não validado num aparelho.**

#### Corrigir o shake pelos gramas (`itemEditado` modo "receita", `aguaDoItem`, 2026-11-27v)

Pedido do dono: "o ajuste mais fácil é pôr os gramas de whey, farinha de arroz,
leite em pó e a água". Item com `rc` abre a correção em **⚖️ Ingredientes (g)**:
os gramas de cada um (por shake), a água do copo e as vezes; a conta sai de
`itemDeReceita` (a tabela), e ingrediente com 0 sai. O item do shake passou a
guardar a água do copo (`ag`), e a correção e o tirar (da janela e do ✕ da
lista) acertam a água do dia pela diferença. Shake anotado antes, sem `ag`:
vale a água da receita de mesmo nome × vezes (`aguaDoItem`), que é a que
entrou ao anotar. "✏️ Valores" continua para os totais à mão. Coberto em
`teste-balance.js`; no navegador, o shake corrigido para 60 g e a água de 300
para 400 ml somando só 100 ao dia.

#### O shake no pulso (`shk`, `ComidaPulso.shakes`, 2026-11-26f)

Pedido do dono: "faça essa combinação do shake ficar de fácil acesso no
relógio também, dentro da parte da alimentação".

- **Do celular vão os shakes já somados** (`shk` no `/treino/comida-estado`,
  até 4, de `receitasDisponiveis`: os salvos primeiro e, enquanto não há
  nenhum, as sugeridas — senão a tela do relógio nasceria vazia). Os números
  servem para a tela e para a conta local até o celular contar.
- **Do relógio volta só o id da receita** (`tipo: "shake"`, `rc`): quem tem
  os gramas de cada alimento é o celular, e `aplicarComidaDoRelogio` soma de
  novo pela tabela. Número nenhum atravessa o caminho como verdade.
  **Receita apagada entre o toque e a entrega**: o toque se perde (sai dos
  `vistos`), em vez de virar número inventado.
- **A água do copo** (`agua` da receita) entra na água do dia, com o mesmo
  `k` do item: o desfazer do relógio tira os dois juntos.
- Na tela do relógio (`montarShakes`), a seção **🥤 SEUS SHAKES** fica
  **acima** dos rápidos: é a bebida que a pessoa repete todo dia.
- Coberto em `teste-balance.js` (o evento atravessando o link, os números
  vindos do celular, a água, a idempotência, a receita que não existe mais e
  o desfazer). **Não validado num relógio.**

#### A sincronia com o relógio, mais rápida (2026-11-26j)

Pedido do dono: "deixe o sincronismo entre as anotações do relógio e celular
mais rápidos". O relógio já mandava na hora; o que demorava era o **app levar
ao site** — a fila ficava no celular até a pessoa tocar na notificação ou
reabrir o app. O Chrome não deixa a página chamar o app sem um gesto, então o
conserto foi dar mais caminhos de entrada, não um relógio de fundo:

- **O app sabe quando a aba do Treino Livre está na tela** (`Canal.aVista`,
  pelos avisos `TAB_SHOWN` e `TAB_HIDDEN` do Chrome). Chegando comida do
  relógio com a aba à vista, o app **entrega na hora** (`entregarSePuder`
  abre a `ComidaActivity` com `entregar=1`, que reusa a sessão e só troca o
  fragmento). Sem a aba à vista, ou sem a permissão **Aparecer sobre outros
  apps** (a mesma do treino com a tela travada), continua a notificação de
  antes: nada piora para quem não a deu.
- **A mesma anotação não é entregue duas vezes.** A fila só sai do app quando
  a página devolve os `vistos`, e a própria entrega é uma navegação — sem uma
  marca à parte (`ent`, os ids já levados), o `TAB_SHOWN` da entrega abriria
  a tela de novo, e de novo. Entregar duas vezes não duplicaria nada no site
  (os `vistos` do registro barram), mas abriria a tela sem parar.
- **A volta do estado traz a fila junto.** O `treinolivre://comida?d=` (que a
  página chama para mandar a meta e os favoritos ao relógio) agora, se houver
  fila, volta ao site com `#comida=`. É o caminho que **não depende de
  permissão nenhuma**: a Activity foi aberta pela própria página.
- **A tela do Balance pede a sincronia a cada toque** (`puxarRelogio`), e não
  só ao anotar: ao abrir a tela e a cada troca de seção (o toque que trouxe a
  pessoa até ali é o gesto que o Chrome exige). Com guarda de 15 s, porque
  cada pedido abre a `ComidaActivity`.
- **O relógio reenvia de 3 em 3 s enquanto há fila** (eram 12 s fixos), e de
  15 em 15 s com a fila vazia — sem nada a mandar, a chamada só acorda o
  Bluetooth à toa.
- Coberto por `teste-balance.js` (217 checagens). **Não validado num aparelho**:
  a entrega automática e a permissão de sobrepor foram conferidas só no código,
  e o APK é montado pelo Actions.

#### O shake num toque no celular (`atalhosReceitas`, 2026-11-28p)

Pedido do dono: "no relógio lanço o shake num toque; no celular só achei pelos
itens". Balance › Hoje ganhou o quadro "🥤 Shakes e vitaminas · 1 toque" (logo
abaixo de "+ Comida" e da água): até 6 combinações que não são prato
(`tipoReceita`), as da pessoa e, sem nenhuma salva, as sugeridas; as mais
anotadas nos últimos 30 dias primeiro (contadas pelo nome dos itens com `rc`).
Um toque é `adicionar([itemDeReceita(r, 1)], r.agua)`, na refeição da hora;
"Montar ›" abre a aba de montar. O aviso do `adicionar` passou a dizer o item
e a água juntos (antes, com água, só "💧 +300 ml"). Coberto em
`teste-balance.js`. No navegador: um toque anotou 265 kcal e 300 ml.

#### O intra-treino com glicerina (`s-intra`, 2026-11-26g)

Pedido do dono: "nos shakes adicione o shake intra-treino com maltodextrina,
glicerina biodestilada e creatina".

- **A glicerina entrou no catálogo** (`glicerina`, "Glicerina (glicerol)"):
  **4,32 kcal por grama**, o valor publicado do glicerol, então a dose de 10 g
  dá 43 kcal; nos rótulos brasileiros o poliol conta dentro dos carboidratos, e
  é assim que ela entra (`c`). **Sem `ig`**: não há valor nas tabelas
  internacionais de índice glicêmico, e a regra do catálogo é que traço é
  melhor que número inventado (como a farinha crua, o waxy maize e o
  hipercalórico). O nome fica genérico e **"biodestilada" vai só no `b`**, as
  palavras da busca, junto de "glicerol" — a mesma regra das marcas.
- **A receita** (`s-intra`): 50 g de maltodextrina, 10 g de glicerina e 5 g de
  creatina, com **600 ml de água** (o copo é maior por causa da glicerina, que
  puxa água). A creatina soma 0 kcal, como no rótulo. Nada é fixo: é uma
  sugestão, e escolher uma cria um shake novo para a pessoa ajustar.
- **O nome no relógio** perde também o "Shake " do começo (`montarShakes` já
  tirava "Shake de whey com"): "Intra-treino com glicerina" cabe no botão.
- **O app não recomenda suplemento nenhum**: a tela registra o que a pessoa
  tomou, e o rodapé do Balance continua dizendo que a dieta é do nutricionista
  (Lei 8.234/1991).
- Coberto em `teste-balance.js` (os valores da glicerina, o `ig` ausente, a
  busca por glicerol e biodestilada, a composição, a água e a soma saindo da
  tabela). No navegador: a sugestão na aba 🥤 Shake, com 233 kcal e 57,5 g de
  carboidrato. **Não validado num aparelho.**

### O catálogo: comparar e escolher (`compararAlimentos`, `JanelaCatalogo`, 2026-11-26c)

Pedido do dono: "na dieta o que importa é a escolha; quero pesquisar os
alimentos pelos valores nutricionais e ver qual é melhor para bater as metas.
Exemplo: melhor 50 g de whey com 40 g de maltodextrina ou 50 g de whey com 40 g
de farinha de arroz? Preciso avaliar maltodextrina contra farinha de arroz,
porque é o único parâmetro que mudou."

- **A base é o que faz a comparação valer.** Comparar os dois shakes inteiros
  esconde a resposta: o whey entra nos dois totais e dilui a diferença. Então a
  tela tem uma **base** (os itens iguais dos dois lados) e duas opções: os
  totais aparecem com a base somada, e **a diferença é medida só no que mudou**
  (`compararAlimentos(base, a, b)`; `dif.fib` sai de `soA`/`soB`, não dos
  totais). O título diz o que mudou: "A troca mexe só no carboidrato".
- **A régua é 100 g** (`porCemAlimento`). Os valores de `ALIMENTOS_BR` valem
  para a porção de cada item (`gr` gramas), e comparar dois alimentos com
  porções diferentes sem converter é comparar colher com dosador.
- **Fibra (`f`) e índice glicêmico (`ig`)** entraram no catálogo: sem eles,
  maltodextrina e farinha de arroz pareciam quase iguais. A fibra é da TACO, no
  tamanho da porção (como os outros macros). O IG é a média das tabelas
  internacionais (Atkinson, Brand-Miller e colegas, 2021). **Alimento sem valor
  publicado confiável fica sem o campo** e a tela escreve isso — farinha crua,
  waxy maize e hipercalórico são os casos. Um traço é melhor que um número
  inventado, e o `teste-balance.js` cobra que esses três continuem sem `ig`.
- **O encaixe** (`encaixeAlimento`): a nota é o cosseno entre a mistura do
  alimento e a mistura do que ainda falta no dia, as duas medidas em kcal
  (proteína e carboidrato a 4, gordura a 9). É o que põe peito de frango e
  azeite na mesma régua sem o tamanho da porção decidir nada.
  **Macro que já bateu a meta não entra como limite** (`cheios`): 2,5 g de
  gordura num frango diziam "cabem 0 g", que é verdade de régua e mentira de
  leitura. Ele é reportado à parte ("a gordura já está na meta").
- **O veredito** (`vereditoComparacao`, `distanciaDaMeta`) mede a distância
  até zerar o que falta **nos três macros em kcal equivalentes**, não só nas
  calorias: sobrar 20 g de proteína e faltar 20 g de carboidrato não é estar na
  meta. Abaixo de 20 kcal de diferença entre as duas, não há vencedora. O texto
  diz "a opção B deixa o dia mais perto da sua meta" — uma leitura dos números
  da própria pessoa, nunca "coma a B".
- **O ruído da tabela tem nome** (`DIF_MACRO` 1 g, `DIF_KCAL` 5 kcal,
  `DIF_FIBRA` 0,3 g): abaixo disso a linha sai como "igual". A fibra tem
  régua própria porque 0,7 g dela é diferença e 0,7 g de gordura é ruído.
- **Entradas**: o botão no Balance › Hoje, o atalho dentro da janela de anotar
  ("Em dúvida entre dois?"), o "⚖️ Comparar com outro alimento" no alimento já
  escolhido, e a Central de Ajuda. Decidido, "✓ Anotar a A" lança a opção com a
  base no dia (`anotarDoCatalogo`, pelo mesmo `quantidadeComida` em gramas).
- A busca virou uma só (`buscarAlimentos`), usada pelo catálogo e pela janela
  de anotar.
- **O que nunca escrever ali**: plano alimentar, dieta, "coma isto". O rodapé
  diz que os valores mudam com a marca e com o preparo e que a dieta é com o
  nutricionista (Lei 8.234/1991, como no resto do Balance).
- Coberto por `teste-balance.js` (o exemplo do dono ponta a ponta, a base que
  não muda a diferença, o encaixe, a ordenação, a busca, o veredito e os
  valores novos). No navegador: a lista ordenada pelo encaixe e a comparação
  whey + malto contra whey + farinha de arroz. **Não validado num aparelho.**

### O modo preparação (`SUBSTANCIAS_PREPARO`, `CartaoPreparo`, `preparoLiberado`, 2026-11-25j)

Pedido do dono: "ajustar o gasto alterado por hormônios, estimulantes e
diurético; no meu caso não há risco de ter isso na tela; e a opção de eu ligar
para as pessoas que eu confiar; por padrão não aparece para todos, só para
quem eu classificar como bodybuilder".

- **Quem vê**: `preparoLiberado()` = `CONTA_ATUAL.dono || CONTA_ATUAL.bodybuilder`.
  O `bodybuilder` mora em `usuarios/`, onde só o dono grava (as regras não
  mudaram): no painel, em cada conta, "⋯ Mais opções" › "🧪 Classificar como
  bodybuilder" / "Tirar o modo bodybuilder". Com o porteiro desligado, ninguém vê.
- **A conta**: `SUBSTANCIAS_PREPARO` (primeiro script) dá o ponto de partida
  dos estudos (testosterona +4% do repouso, T3/T4 +10%, GH +4%, estimulantes
  +4% do gasto do dia; Bhasin 1996, Kim 2008, Salomon 1989, Astrup 1992, Dulloo
  1989), e o corpo assume: o gasto medido pelo peso **desde o começo do uso**
  (`corpoPrep`) pesa `dias/21`; com 21 dias anotados com pesagens, vale só o
  corpo. **Diurético não mexe no gasto**: o peso do dia marcado ("💧 Tomei
  diurético hoje", no Hoje) e dos 3 seguintes sai da conta (é água).
- **A caneta de apetite (GLP-1) entrou em 2026-11-26a** (pergunta do dono:
  "veja se está considerando as canetas como Ozempic e Mounjaro"). Ela é de
  natureza diferente das outras da lista, e por isso **não tem
  multiplicador**: semaglutida e tirzepatida não sobem o gasto, elas tiram a
  fome — e o que a pessoa come a menos a conta já vê no que ela anota. Pôr um
  bônus de gasto ali seria contar a mesma coisa duas vezes. O que ela muda no
  app é outra coisa: com a perda rápida vai massa magra junto, então a linha
  do balanço lembra a proteína da meta, e **`apetiteAviso`** (a média dos 7
  dias anotados abaixo do próprio repouso, com 3 dias ou mais) abre o cartão
  "Você está comendo muito pouco", que manda levar os números ao médico ou
  nutricionista — nunca empurrar mais déficit em cima disso.
  **A caneta fica atrás da mesma trava dos hormônios, por decisão do dono**
  (perguntado em 2026-11-26a se devia valer para todos, já que é remédio
  receitado e comum em quem emagrece: ele disse não). **Não proponha tirar
  da trava de novo sem falar com ele.**
- **As insulinas** (2026-11-27l, pedido do dono: rápida ou ultrarrápida,
  basal ou lenta — glargina, Lantus —, e NPH; "só eu vou usar"). Na mesma
  lista, `insulina: true`, `sobre: "nada"`, efeito 0: insulina não muda o gasto,
  e por isso não entra na conta. **Decidido ao implementar, e dito ao dono:**
  o app nunca sugere dose, nem carboidrato por unidade, nem muda a meta por
  causa dela (o teste procura). Com qualquer uma em uso, o `CartaoHipoglicemia`
  aparece no topo do modo: os sinais, a regra dos 15 (o primeiro socorro das
  sociedades de diabetes), emergência e o botão do SAMU (`tel:192`). No
  `NOVIDADES.md` a versão saiu como "ajuste na área restrita (não divulgar)".
- **O atalho da aplicação** (2026-11-27n, pedido do dono: "um botão de fácil
  acesso para quando eu aplicar a insulina"): `FaixaInsulina` no topo do
  Balance › Hoje (só no modo preparação, com insulina em uso): "💉 Apliquei
  (tipo)" e o acompanhamento da última aplicação (`acompanhamentoInsulina`:
  há quanto tempo, se a comida já entrou, o lembrete). **O prazo do "Já
  comeu?" é escolhido pela pessoa** (`preparo.prazoComida`, 30 a 120 min,
  `PRAZOS_INSULINA`; padrão 90), dito na tela como o que o médico dela
  orientou: o app continua sem dizer o que comer nem quando.
- **O "timing" da insulina foi recusado** (2026-11-27m, pedido do dono: o app
  dizer quando aplicar em relação à comida). Isso é orientar o uso de remédio
  fora da indicação, e o horário errado é o que causa a hipoglicemia grave: o
  horário vem do médico, não do app. **Não implemente isso numa sessão futura.**
  O que o dono aceitou no lugar (`avisosInsulina`, bloco OS AVISOS DA
  INSULINA, e `InsulinaNoDia`):
  - **os lembretes da pessoa** (`preparo.lembretes`, até 4, horário e texto
    dela; o app não sugere horário nem dose);
  - **a conferência**: "💉 Apliquei agora" grava `dia.insulina` e, sem comida
    anotada em 90 min, vem "Já comeu?";
  - **a noite**: basal ou NPH em uso e nada anotado depois das 17h, uma hora
    antes de dormir;
  - **"🩸 Tive sinais de hipoglicemia"** grava `dia.hipo` (o `lerNutricao`
    guarda os dois) e mostra a regra dos 15 e o SAMU; os episódios dos
    últimos 30 dias ficam listados "para levar ao médico".
  Os avisos vão no mesmo pacote das janelas (`jan` e `jan7`, via
  `insulinaAdiante`/`juntarAdiante`), valem com os avisos das janelas
  desligados, e no Android tocam até no meio do treino (os `ins*` passam pelo
  `JanelaReceiver`). Os códigos dos alarmes passaram a `dia × 20` (12 ids).
  O envio espera 1,2 s depois da última mudança (`mandarT`), e a assinatura
  do plano inclui o texto. No NOVIDADES, "não divulgar".
- **Fica no aparelho** (`nutricao.perfil.preparo = { usos: { id: { desde, ate } }, diureticos }`).
  Os nomes não vão a resumo, story, amigos nem servidor; o resumo só leva os
  números do dia (já ajustados). O cartão diz que não recomenda nem orienta uso.
- Coberto em `teste-balance.js` (sem a chave nada muda, o T3, o diurético, antes
  do começo). No navegador: o Perfil e o Hoje (com a chave forçada). **Não
  validado num aparelho** (nem o botão do painel com o Firebase de verdade).

## Já treinei tudo: o treino extra (`treinoExtra`, `JanelaExtra`, 2026-11-23b)

Pedido do dono: "aquela semana que você já treinou tudo e quer fazer mais um
treino e não sabe o que treinar: um treino extra que não entre na ficha, com o
grupo muscular que estará descansado, e que não afete a semana de treino nem a
futura". Bloco puro logo depois do `juntarFichas` (no `AJUSTE AO TEMPO`),
coberto por `teste-extra.js` (17 checagens).

- **Quem fica de fora** (cada um com o motivo na tela): músculo principal da
  **próxima ficha** (`fichaDeHoje`: é amanhã), os **grandes da seguinte**
  (`MUSCULOS_GRANDES_EXTRA`; depois de amanhã são só 48 h), o treinado há
  pouco (`HORAS_EXTRA`: 72 h os grandes, 48 h os pequenos desde a última série
  direta, 24 h desde a indireta) e o que já tem 20 séries ou mais na semana
  (`FAIXA_SERIES.max`, com o indireto valendo ½).
- **Quem entra**: os que mais faltam até o `ALVO_MUSCULO` na semana, e há quanto
  tempo estão parados; lombar, adutores e antebraço por último; abdômen e
  oblíquos (e bíceps e antebraço) ocupam um lugar só; no máximo 4 músculos.
  Os exercícios saem do `exerciciosPara` (os conhecidos primeiro, pelo
  `exerciciosConhecidos`), sem mini band e sem nenhum que tenha como principal
  um músculo de fora.
- **Leve de propósito**: 3 séries de 10 a 12, "pare com 2 repetições sobrando"
  na observação (longe da falha, que é o que mais cansa: Pareja-Blanco 2017,
  Refalo 2023), dois exercícios só para músculo grande com bastante faltando,
  as séries pelo tempo (`seriesPorTempoExtra`: 30 min 9, 45 min 15, 1 h 18,
  1 h 15 21), sem a rampa de aquecimento, e o `planejarTempo` de sempre.
- **Nada livre**: 25 min de caminhada leve (`descansar`).
- **Fora da ficha**: sessão `extra-…` com `extra: true`, que vai ao histórico
  (`registro.extra`). O Finalizar não pergunta nada, e o `fichaDeHoje` pula o
  extra ao achar o último treino: o treino de amanhã não muda.
- **Entradas**: "➕ Já treinei tudo: fazer um treino extra" no cartão do treino
  de hoje, "➕ Já treinei tudo: treino extra fora da ficha" dentro de cada
  treino em Fichas, e a Central de Ajuda. Com um treino aberto, não abre.
- De carona (print do dono): o "Último treino" do Início mostra distância,
  minutos e kcal no aeróbico, em vez de "0 kg de volume".
- No navegador: a janela (Bíceps, Oblíquos, Trapézio e Adutores, com a A como
  próxima ficha) e o treino começando com `extra`. **Não validado num aparelho.**

## As margens das telas e o nome uma vez só (`tamanhoTitulo`, 2026-11-26b)

Relato do dono, com print do Balance: **"está escrito Jarvis Body Balance duas
vezes grande nesta tela"**, e o pedido de ajustar o layout dessa e das outras em
que isso acontecesse.

- **O nome uma vez só.** `titulos.balance` era "Jarvis Body Balance": em letra
  de letreiro a 27px, quebrava em **três linhas** no celular e comia um quarto
  da tela, e logo abaixo o cartão da marca escrevia o mesmo nome maior. O topo
  passou a dizer só **"Balance"** (a mesma palavra da barra de baixo), e o nome
  inteiro ficou com o cartão, que é quem tem o visual do resumo.
- **O título do topo encolhe em vez de virar torre** (`tamanhoTitulo`): sobram
  uns 200px ao lado dos três botões, e o tamanho acompanha o nome (27, 24, 21,
  19 pelo comprimento). Os botões não encolhem; o título sim. **Nome novo numa
  tela é curto**: acima de 16 letras ele já sai pequeno.
- **Tela sem nome na lista mostra o nome do app** (`titulos[aba] || "Treino
  Livre"`). Desafio, Intervalado, Monster Run, corredor, amigos e percurso não
  estão em `titulos`, e o topo ficava com três botões e a faixa da marca embaixo
  de nada, com cara de defeito. Elas escrevem o próprio nome logo abaixo, então
  o topo não pode repeti-lo: fica o nome do app.
- **A margem lateral de 18px é de todas as telas** (`padding: "0 18px"`), e sete
  tinham ficado de fora: Balance (o `className="pg"` não tinha regra de CSS
  nenhuma), percurso, amigos, desafio, intervalado, Monster Run e o painel do
  corredor. O texto e a borda dos cartões encostavam na beirada, e no Balance os
  botões Hoje/Semana/Mês/Perfil passavam da tela. Essas telas têm várias etapas,
  cada uma com o seu `return`, então **a margem entra onde a tela é montada**
  (no raiz), e vale para todas as etapas de uma vez.
- **O mapa do percurso continua de ponta a ponta**: ele é a tela, e passa por
  cima da margem com `margin: "0 -18px"`.
- Conferido no navegador em 390 e 360px: Balance, Desafio, Intervalado, Monster
  Run e percurso, com os cartões em 18..372 e o título do topo numa linha.

## O descanso pela ciência (`DESCANSO_CIENCIA`, `tipoDescanso`, `descansoDoItem`)

Pedido do dono (2026-11-01a): "verifique nos melhores estudos qual o tempo de
descanso adequado para cada exercício e defina esses tempos". O que sustenta:
Schoenfeld e colegas 2016 (3 min deram mais força e músculo que 1 min, em
treinados), Singer, Schoenfeld e colegas 2024 (meta-análise: pequeno ganho
acima de 60 s, nenhuma diferença clara acima de 90 s), a posição do ACSM de
2009 (2 a 3 min nos principais e pesados, 1 a 2 nos de apoio) e Grgic e
colegas 2017.

| Tipo | Tempo | Exemplos |
|---|---|---|
| `pesado` | 3:00 | agachamento livre, terra, supino reto, remada curvada, desenvolvimento com barra |
| `composto` | 2:00 | leg press, puxada, remadas, supino com halteres, afundo, barra fixa |
| `isoladoGrande` | 1:30 | cadeira extensora, flexora, crucifixo, elevação lateral |
| `isoladoPequeno` | 1:15 | rosca, tríceps, panturrilha, antebraço |
| `core`, `isometria` | 1:00 | abdominais, prancha |
| `funcional` | 0:45 | polichinelo, burpee, saltos, mini band |
| `aerobico` | 1:00 | entre blocos |

- **O tipo sai do cadastro, não de uma lista de 322** (`tipoDescanso`):
  dois músculos grandes ou mais (entre principal e ajudantes) é composto;
  barra livre no peito, costas, pernas, ombros ou glúteos é pesado; o nome
  que denuncia uma articulação só (`ISOLADO_PELO_NOME`: crucifixo, cadeira,
  rosca...) é isolado mesmo com ajudantes; remada alta, puxada e landmine
  com barra não são pesados (`NAO_PESADO`); flexão e afundo são
  "funcionais" no catálogo mas seguem a regra de força (só os de fôlego,
  `FUNCIONAL_FOLEGO`, ficam em 45 s). Vale também para o exercício que a
  pessoa cadastrar.
- **Quem manda**: o descanso escrito na ficha (ou mudado no ⏱ do treino)
  vence sempre; sem ele, o da ciência; no modo "⏱ Igual para todos"
  (`descansoModo: "fixo"`, Ajustes › Preferências), o geral de antes.
  `descansoModo` é persistido e vai no backup; `MODO_DESCANSO` é o
  ponteiro de módulo (como o `TEMA_APP`) que o editor de ficha e a cópia
  para o Jarvis no bolso leem.
- **Na tela**: "(recomendado)" ao lado do ⏱ de cada exercício, "auto 3:00"
  no seletor do editor, o quadro do topo do treino explicando, e nos Ajustes
  a tabela com o porquê de cada tipo e as fontes.
- Coberto por `teste-descanso.js` (26 checagens: os exercícios que todo
  mundo faz, o catálogo inteiro entre 45 s e 3 min, braço e abdômen nunca
  pesados, a ficha vencendo).

## Quanto tempo leva o treino (`estimarTempoFicha`, `estimarRestanteSessao`)

Pedido do dono (2026-11-16i): saber, antes de começar, quanto tempo leva a
ficha escolhida. Bloco puro `TEMPO ESTIMADO DO TREINO`, coberto por
`teste-tempo.js` (20 checagens).

- **A conta é série por série** (`segundosDasSeries`): executar (3,5 s por
  repetição, a média da faixa "8-12"; isometria pelos segundos; aeróbico pelos
  minutos da ficha), 15 s para pegar o peso e se ajeitar, **o descanso daquele
  exercício** (`descansoDoItem`: o mesmo do treino, da ficha, da ciência ou
  o geral) e 45 s para trocar de aparelho. Bi-set descansa 15 s entre os
  parceiros; drop emenda sem descanso; o aquecimento do primeiro exercício de
  força entra (como no `comecarSessao`); depois da última série não há descanso.
- **O relógio de verdade vence a conta**: com a ficha já feita (mesmo nome no
  histórico, entre 5 e 300 min), vale a **mediana das últimas 3 vezes**, e o
  texto diz isso ("pelas suas últimas 3 vezes"). Cada um treina num ritmo.
- **Onde aparece**: o cartão "Seu treino de hoje" (era uma conta de 2,2 min por
  série), as outras fichas do "Escolher outra ficha", cada ficha na aba Fichas,
  o editor de ficha (muda enquanto se monta) e, no treino em andamento, "faltam
  ~25 min · até 19:40" embaixo do cronômetro (`estimarRestanteSessao`: só as
  séries por fazer, sem os exercícios pulados).
- `DESCANSO_GERAL` é posto pelo raiz como o `MODO_DESCANSO`: a tela inicial
  e as Fichas precisam do descanso geral no modo "igual para todos".
- **O gasto estimado, antes de começar** (`estimarKcalFicha`, `textoKcalFicha`,
  2026-12-10c, pedido do dono: "coloque a estimativa de kcal que será gasto
  neste treino antes de eu começar"). **A régua é a mesma do Balance**
  (`parcelaDoRegistro`): aeróbico pelo `medirCardio` e força pelo MET da
  densidade de séries (`metMusculacao`, Compendium 2024), sempre **acima do
  repouso** — senão o número prometido aqui brigaria com o gasto que aparece no
  Balance depois do treino. Os minutos são os do tempo estimado, então quem já
  fez a ficha é medido pelo relógio dela. Aquecimento entra no tempo, não na
  densidade. Sem peso anotado, 75 kg, e a tela diz isso. Aparece como
  "🔥 ~410 kcal" no cartão do treino de hoje e em cada ficha (com a explicação
  no ⓘ). **Estimativa, nunca medida**: o texto arredonda (dezena acima de 100
  kcal) e nada promete emagrecer. Coberto por `teste-kcal-treino.js` (21).
- **No relógio** (2026-11-17a, pedido do dono): o painel do motor do bolso
  leva `falta` (minutos, a mesma conta, mais o descanso que está correndo), e
  a linha de cima do relógio diz "23 de 47 séries · ~25 min" (`textoFalta`,
  "1h05" acima de uma hora, para caber na borda redonda). Exige o app do
  relógio novo; o antigo ignora o campo.

## A bateria do celular (2026-11-21i)

Pedido do dono: "otimizar o consumo de bateria do celular durante o uso do app,
sem perder qualidade". O que gastava sem dar nada em troca:

- **O descanso redesenhava a tela do treino inteira 4 vezes por segundo**
  (`setAgora` a cada 250 ms na `TelaSessao`, o maior componente do app, em
  todo descanso). Continua conferindo a cada 250 ms (o bipe dos 3 últimos
  segundos sai na hora), mas só redesenha quando o segundo mostrado muda; a
  barra anda com transição de 1 s.
- **A tela presa acesa no descanso** (`ligarTravaTela`) só quando é a página
  que avisa o fim. No app Android, com o descanso conduzido pelo app
  (`descansoNoBolso`), bipe, voz e relógio do pulso funcionam com a tela
  apagada: a tela apaga no tempo do celular.
- **O relógio do treino** (`CronometroSessao`) não redesenha com o app
  escondido; na volta já aparece certo (conta pela hora de início).
- **O fundo do resumo animado** desenha a 30 quadros por segundo (o vídeo do
  story já é 30), não a 60 ou 120; o escurecer entre cenas compensa (0,12).
- **O app Android** (`BolsoService.olharCopia`): com a tela travada ninguém
  mexe no treino do celular, e a cópia é olhada a cada 10 s, não 2 s.
- **O que fica como está, de propósito**: a tela acesa no percurso na rua (sem
  ela o navegador para o GPS), o Eyes Scan (já a 24 quadros), e a trava de CPU
  do Jarvis no bolso (sem ela o fim do descanso chega atrasado com a tela
  apagada).

## Corpo, backup e lembretes

- **Medidas** (`TelaCorpo`) — peso e cinco circunferências, com gráfico por
  campo. É o que dá motivo para abrir o app fora do dia de treino.
  **A data da medição é escolhida** (2026-10-28q, pedido do dono: começou a
  usar o app no meio do emagrecimento e quer as pesagens de antes). Vem com
  hoje; outro dia é montado na hora local, ao meio-dia (`new Date("AAAA-MM-DD")`
  é meia-noite em UTC, e no Brasil cairia no dia anterior), e dia depois de
  hoje é recusado. Depois de salvar uma data antiga, ela fica no campo: quem
  lança pesagens antigas lança várias. Gráfico, lista e `pesoCorporal` já
  ordenavam pela data, então o retroativo entra no lugar certo e a pesagem
  mais nova continua sendo a de hoje.
- **A lixeira do histórico** (`JanelaLixeira`, bloco puro `A lixeira do
  histórico`, coberto por `teste-lixeira.js`; pedido do dono, 2026-11-13c:
  "apaguei um treino sem querer, faça algo para recuperar"). O treino
  excluído vai para `localStorage["treinolivre:lixeira"]` (fora do registro
  principal e do backup) e fica **30 dias** (`LIXEIRA_DIAS`, no máximo 60).
  Entrada: o botão **🗑 Lixeira (N)** no topo de Histórico › Treinos, à
  direita da contagem (2026-11-13d: no fim da lista, com o histórico longo do
  dono, ninguém chegava lá), aceso na cor da marca quando há algo; e, para o
  apagado nos últimos 2 dias (ou o último finalizado que sumiu), uma faixa no
  topo "Apagou “X” sem querer? ↩ Recuperar" a um toque (✕ esconde). E o aviso do
  Desfazer diz que fica na lixeira. **Recuperar** devolve ao lugar pela data
  (`juntarRecuperados`, nunca duplica o id); "Apagar de vez" tira da
  lixeira. Duas buscas para o que sumiu antes da lixeira existir: a cópia do
  último treino finalizado (`treinolivre:ultimaSessao`, a do Reabrir;
  `registroDaUltimaSessao` refaz o registro com o mesmo id, a data e as
  séries feitas) e **um arquivo de backup que só acrescenta** os treinos que
  faltam (`treinosQueFaltam`), sem a substituição do Restaurar. A rota do
  percurso não é apagada ao excluir, então volta junto.
- **Corrigir treino** (`TelaEditarHistorico`) — edita séries, obs, nome e
  duração de um treino já concluído. Recordes, conquistas e nível saem do
  histórico, então se ajustam sozinhos. Antes, um peso errado só tinha a saída
  de apagar o treino inteiro.
- **Backup em arquivo** — `baixarBackup` gera um `.json` via Blob e marca
  `ultimoBackup`; `restaurarDeArquivo` lê de volta por `<input type="file">`.
  O texto copiável continua existindo como alternativa. `avisoBackup` mostra um
  cartão vermelho quando há 5+ treinos e nenhum backup, ou mais de 30 dias sem.
- **Lembretes** — sem servidor não existe push de verdade. O que há é:
  (a) verificação a cada 30 s enquanto o app está aberto e (b) `periodicSync`
  no service worker, que só o Android com o app instalado atende. A configuração
  vai para o cache `treinolivre-config`, porque o service worker não enxerga o
  `localStorage`. **O `activate` do `sw.js` precisa preservar esse cache** ao
  limpar versões antigas, senão o lembrete morre a cada atualização.

## Como testar

A suíte vive em `testes/`, **dentro do repositório** (ver *Trabalhar de
qualquer computador*). Ela recorta as funções do próprio `index.html`:

```bash
node testes/rodar.js      # as 61 suítes (6.556 checagens)
node testes/verificar.js  # a conferida de publicação
node testes/servir.js     # sobe o app em http://localhost:8765
node testes/navegador.js  # abre o app no Chromium e diz se a tela desenhou sem erro
```

`navegador.js` pega React, ReactDOM e Babel do npm (a sessão na nuvem alcança),
serve o `index.html` local e aceita `--dados arq.json` (o registro do
`localStorage`), `--clicar "Texto"` (repetível), `--foto tela.png` e
`--altura 700`, `--sem-termos` (a tela de aceite dos termos aparece), `--antes script.js` (roda antes do app: uma voz ou um
Firebase de mentira; pode repetir), `--preencher "Rótulo=valor"` (na ordem,
junto dos cliques) e `--mostrar "expressão"` (imprime o valor no fim).
Sai com erro se a página lançar exceção: é o "mexeu em
componente, abra a tela" sem celular.

Rode antes e depois de mexer no app. **Elas não substituem o roteiro manual
abaixo**: provam que a lógica não quebrou, não que a tela funciona. Câmera,
microfone e service worker exigem aparelho de verdade.

O `file://` não serve: o preview vira `data:` e o `localStorage` fica
bloqueado. Por isso o `servir.js` — o registro do service worker aceita
`localhost` além de `https:`.

**`lerApp()` normaliza o arquivo para LF, e isso não é detalhe.** O
`index.html` é CRLF na cópia do Windows e LF na do Linux, porque o git
converte na saída. As suítes recortam o código por marcadores de texto, e um
marcador que termine em `\n}\n` nunca casa num arquivo CRLF. O resultado era
o pior dos mundos: `teste-corrida` e `teste-intervalado` passavam no Linux do
CI — que ficava verde — e **não rodavam** na máquina de quem desenvolve, onde
o hook de pre-push exige que rodem. Normalizar num lugar só faz toda suíte ver
os mesmos bytes em qualquer computador.

Roteiro mínimo depois de mexer no app:

1. Console sem erros e a tela inicial renderizando.
2. Iniciar uma ficha, preencher peso/reps, marcar série — o cronômetro de
   descanso começa.
3. **Recarregar a página no meio do treino** — a sessão precisa voltar inteira.
4. Adicionar e remover exercício no meio do treino, finalizar, e conferir no
   histórico se as observações foram para os exercícios certos.
5. Refazer a mesma ficha — a carga deve vir preenchida e sugerir subir.
6. Exportar e importar backup.
7. Abrir com `#ficha=` para conferir o recebimento por link.
8. Agrupar dois exercícios em bi-set e conferir que o descanso só começa depois
   do segundo.
9. Baixar o backup em arquivo e restaurá-lo.
10. Fazer uma prancha: o campo é em segundos, o ▶ conta e marca a série sozinho.
11. Marcar uma série como aquecimento (toque no número) e conferir que ela não
    entra no volume nem na carga máxima do resumo.
12. Adicionar uma foto de progresso, baixar o backup e restaurá-lo — a foto
    precisa voltar.
13. Ligar o Jarvis e dizer "Jarvis, anote 80 por 10": a série preenche, marca o
    ✓, o descanso começa e ele confirma falando o que entendeu.
14. Dizer "Jarvis, 40 de cada lado, 10 repetições" num exercício de barra — tem
    de anotar 100 kg e dizer a conta em voz alta.
15. Falar qualquer coisa sem dizer "Jarvis" depois da janela de 15 s: nada pode
    ser anotado.
16. Recarregar no meio do treino com o Jarvis ligado: ele volta ouvindo.
17. Perguntar "Jarvis, quais são os principais comandos?" — ele explica falando
    e abre a lista na tela.
18. Fora de qualquer treino, perguntar "Jarvis, qual meu recorde no supino?" e
    "Jarvis, o que eu treino hoje?" — as duas têm de ser respondidas.
19. Dizer só "Jarvis", esperar, e perguntar **sem repetir o nome**: a pergunta
    tem de ser respondida. Depois tentar "anote 80 por 10" sem o nome e fora da
    janela: não pode anotar nada.
20. Ditar no leg press e **ouvir** a confirmação: tem de sair "Leg press, 200
    quilos por 15", sem "quarenta e cinco graus" e sem engolir as repetições.
21. Num Android: ligar o Jarvis e ficar calado meio minuto. Se o aparelho
    começar a apitar, ele tem de trocar sozinho para "toque e fale" e explicar.
22. No modo toque: tocar, falar, e conferir que a resposta **continua na tela**
    depois da sessão acabar, e que o "?" continua alcançável.
23. Falar por cima dele enquanto responde: ele tem de calar e ouvir.
24. Ditar uma frase longa com o exercício no meio ("anota aí cadeira abdutora
    90 kg 12 repetições"): tem de virar **uma** série, não várias.
25. Ditar a mesma série duas vezes seguidas, com uns 3 segundos entre elas:
    precisam contar como duas.
26. "Jarvis, pare o descanso" com o cronômetro correndo: tem de **parar**, não
    começar outro. Repetir com "parou", "interrompeu" e "pararam".
27. "Jarvis, próximo exercício" **uma vez**: tem de andar **um** exercício.
28. "Jarvis, observação: banco na altura 4" — o texto precisa chegar ao campo
    de observação com acentos e maiúsculas.
29. Criar um exercício com foto do aparelho, e depois uma **variação** dele:
    o nome tem de vir sugerido, a foto **não** pode vir herdada.
30. Baixar o backup em arquivo e restaurá-lo: as fotos dos aparelhos precisam
    voltar.
31. "Jarvis, corrige para 50" depois de anotar errado: o campo muda e a série
    continua marcada.
32. "Jarvis, bora" fora de treino: começa a ficha sugerida.
33w. **O teste da rua.** Caminhar 1 km com o percurso: o mapa segue, a rua e o
     bairro aparecem, a voz avisa o km, a distância bate com a de outro app
     (diferença de poucos por cento), e o percurso abre no histórico.
33. Abrir o Eyes Scan, fazer 10 repetições de verdade e conferir a contagem.
33é. Abrir o 🧟 Monster, Run!: a abertura do zumbi passa (e de novo a cada vez
     que se abre). Fazer uma missão de 10 min na rua com o GPS: a voz conta a
     história, avisa a ameaça, pede o ritmo-alvo, conta a fuga e manda
     recuperar; a pausa de segurança congela tudo; no fim, o gráfico com a
     perseguição marcada vai para o histórico uma vez só. Repetir na esteira
     com a velocidade informada e com o celular parado no suporte (estimativa
     por passos não pode aparecer).
33ü. **O desafio entre dois celulares.** Um cria a sala (esteira, 1 km) e manda
     o convite; o outro abre o link. Os dois largam: cada um vê o outro na
     pista, a posição troca quando um acelera, e a voz diz quem passou quem e
     em quanto tempo alcança. Depois, um terceiro abre o link do resultado num
     outro dia: o 👻 aparece e a comparação é pelo mesmo tempo de prova.
33è. ⏱ Intervalado na esteira, modelo corre-caminha: a voz anuncia cada bloco
     com a velocidade para pôr no painel, o 3-2-1 apita antes da troca, e ao
     encerrar no meio o histórico guarda só os blocos feitos. No Monster, Run!,
     escolher "Aleatória" duas vezes: as histórias não podem se repetir. Filtrar
     🐺 Lobisomem e tocar "Ouvir uma prévia": tem de soar o uivo, não o gemido.
33ê. **O radar na esteira.** Missão de 20 min com 🦸 O Herói da Nação, tela
     ligada: no aviso o monstro aparece no radar; acelerando, a distância sobe
     e "ficando para trás" fica verde; diminuindo, ele chega, o painel pulsa
     vermelho abaixo de 60 m. A velocidade para a esteira aparece, e o placar
     conta a fuga. No 👽 Alien do Nostrômulo, os bipes aceleram quando ele chega perto.
33ô. **O Marombeiro.** Filtrar ⭐ Marombeiro: o banner com a foto e "Seguir"
     aparece e abre o Instagram. Começar a Fuga do Marombeiro: a foto vem
     correndo na tela com "HOJE É DIA DE PERNA!", o rosto aparece no radar, e no
     fim o "▶ Ver resumo animado da missão" mostra perseguições, o mais perto
     que ele chegou e a foto com o @ no final. Gerar o vídeo do story e conferir
     que a foto entrou no vídeo.
33ç. Correr 2 km na rua com o celular no braço e a idade preenchida no painel:
     a cadência aparece ao vivo e a voz do km a fala; no fim, a análise mostra
     pace, ajustado ao relevo, melhor km, cadência, passada, melhores esforços e,
     com cinta, as zonas. No painel do corredor: volume, carga, VO2máx,
     previsões e recordes. No iPhone, o "Começar" pede o sensor de movimento.
33x. Na esteira, de fone e com o microfone **desligado**: marcar a série tem de
     dizer distância, ritmo, calorias, intensidade e a meta da semana; com o
     cronômetro rodando, ele avisa cada km e a metade.
33y. Finalizar um treino de musculação com esteira no fim e tocar em "▶ Ver
     resumo animado": volume, séries, músculos, recordes, comparação, a parte
     aeróbica e o nível, nessa ordem. Depois abrir o "▶ Resumo animado" no
     painel da esteira, no fim do percurso e no histórico: a linha verde revela cada cena, cada cena é falada, e o mapa
     do percurso **não** aparece por cima do resumo.
33æ. Assistir ao resumo animado inteiro **com a voz ligada**, sem tocar: toda
     frase tem de ser dita até o fim antes de a cena trocar.
33z. No resumo animado, tocar no 📸 e escolher "Com a narração": a voz baixa
     uma vez (90 MB, no Wi-Fi), o vídeo fica pronto, o ▶ da prévia toca **com a
     narração**, "Compartilhar" abre a janela do celular, e **no story o vídeo
     roda até o halter do fim, com som**. Na segunda vez, o 📸 começa direto,
     sem baixar nada.
33v. **O teste da calibração.** Abrir o scanner, confirmar o enquadramento, andar
     até a máquina e sentar, ajeitar o banco: nada pode contar. Depois fazer 10
     repetições: o número aparece **já na 1ª** e termina em 10. Um movimento
     solto (levantar e mexer no banco) conta e, em 10 s, é descontado com aviso.
33l. Zerar `dicas` e `historico`, abrir: o painel de boas-vindas tem de
     aparecer, e sumir sozinho depois do primeiro treino concluído.
33m. Dentro do treino, dispensar a dica da voz: a da câmera entra no lugar.
     Dispensar a segunda: nenhuma das duas volta, nem depois de recarregar.
33i. **O teste do looping.** Apagar `entrou`, abrir o app, tocar em "Seguir e
     baixar", voltar e recarregar: tem de entrar direto, sem portaria. Se a
     portaria voltar, o looping voltou.
33j. Abrir o app num iPhone e conferir que o cartão "Baixar o app" aparece e
     explica o caminho do botão de compartilhar.
33n. Abrir o Eyes Scan com a câmera de trás, de costas para o celular: a voz
     tem de guiar até confirmar, e o bipe avisa o enquadramento.
33o. **O teste do sentido.** Ficar na beirada esquerda do quadro: ele tem de
     mandar andar para a SUA esquerda, e seguir a instrução tem de pôr a pessoa
     dentro do quadro. Repetir com a câmera da frente e conferir a seta.
33q. Arrastar o botão do Jarvis para o outro lado da tela: ele encosta na borda,
     fica lá depois de recarregar, e **não pode ligar o microfone no caminho**.
33s. **Com o microfone DESLIGADO**, marcar uma série: ele tem de falar "série 1
     de 3 anotada, descanso de ...". E, no fim do descanso, dizer o que vem.
     Esse é o caminho de quem treina de fone, com o celular no bolso.
33t. Abrir um exercício já treinado e tocar em "Minha evolução": a linha sobe,
     e as séries de aquecimento não podem aparecer no recorde.
33u. Simular falha de gravação (`Storage.prototype.setItem` lançando) e mexer em
     qualquer coisa: a faixa vermelha tem de aparecer e não sair mais.
33r. Tocar no botão sem arrastar: o microfone liga. Esperar 4 s sem usar: ele
     fica translúcido e dá para ler o que está atrás.
33p. Abrir o scanner num exercício sentado: depois de 12 s ele libera sozinho
     e avisa. Nunca pode ficar preso.
33k. Ver a abertura inteira uma vez, e depois tocar no meio dela: tem de pular.
33h. Apagar `entrou` do armazenamento e abrir um link `#ficha=` **com a voz
     ligada**: passar a portaria e conferir que a pergunta da ficha aparece.
     Esse é o caminho que traz gente nova, e ele já quebrou uma vez.
33e. Agachar **bem feito** na frente da câmera: não pode sair correção
     nenhuma de postura. Esse é o teste que importa.
33f. Agachar deixando o joelho cair para dentro, de frente: na segunda
     repetição seguida ele avisa.
33g. Modo livre: começar a fazer polichinelo sem escolher nada. Em uns 5
     segundos ele tem de dizer o nome, e o botão de trocar tem de funcionar.
33a. Fazer uma série até bater o número da ficha: ela tem de **fechar sozinha**
     em 4 segundos, e o toque na faixa verde tem de cancelar isso.
33b. Socos no ar no Eyes Scan: os **dois lados** contam, e o rodapé mostra a
     divisão entre eles.
33c. Rodar uma aula inteira (a Express tem 7 min): figura certa em cada bloco,
     aviso falado da troca, e no fim o treino aparece no histórico.
33d. Durante a aula, dizer "Jarvis, pausa", "Jarvis, continua" e "Jarvis,
     quanto falta".
    Depois tocar em Registrar: a série tem de aparecer preenchida na ficha, com
    o descanso já correndo.
34. Fechar o scanner e conferir que a **luz da câmera apagou**.
35. Desligar a contagem em voz alta pelo botão do scanner e refazer: nenhum
    número pode ser falado.
36. Fazer uma série deixando a amplitude cair de propósito nas últimas
    repetições: ele tem de **continuar contando** e mandar abrir o movimento.
37. Conferir que o comentário não corta o número: ouve-se "sete" inteiro e só
    depois a frase.
38. "Jarvis, modo treino": percorrer as 9 lições dizendo a frase de cada uma.
    Todas precisam fechar com ✓, e nada pode aparecer no histórico depois.

## A cor significa alguma coisa

O app tinha um sistema de cores pela metade: as variáveis de tema certas
existiam (`--marca`, `--ok`, `--perigo`, `--cinza`, nos dois temas) e boa
parte da interface passava por fora delas. O resultado media-se: **três
verdes** (`#7CFF3C`, `#4CD137`, `#8FBF96`), **três vermelhos** e **dois
rosas** para os mesmos significados, e sete atalhos irmãos em seis cores.

Não era questão de gosto. Era o mesmo significado pintado de cores
diferentes conforme o lugar — e é isso que faz uma tela parecer amadora.
As regras, em ordem:

1. **A marca é o que se toca.** `--marca` fica para a ação principal e para
   link. Uma ação principal em destaque **por tela**: a inicial tinha dois
   botões de degradê disputando ("Baixar backup agora" e "Começar este
   treino"), e dois primários é nenhum primário.
2. **Número é neutro** (`--texto`). Quando todo dado sai na cor de destaque,
   a cor deixa de dirigir o olho e vira textura — era o caso dos oito blocos
   de "Seus números" e do `0/15` da tela do treino. O tamanho já dá a
   hierarquia, e o rótulo embaixo já diz o que o número é.
3. **Verde é resultado** (`--ok`): feito, deu certo, conectado. Gastar verde
   numa oferta ("👁 Contar pela câmera") é não ter verde quando a série
   fechar de verdade.
4. **Vermelho é aviso ou destruição** (`--perigo`). **Estado normal nunca é
   vermelho**: a cinta desconectada é o normal de quase todo mundo, e pintar
   isso de vermelho gasta o alarme — quando algo quebrar de verdade, o
   vermelho já não vai querer dizer nada. Exceção mantida de propósito: o
   batimento em `#ED4956`, porque coração vermelho é convenção universal e
   ali a cor diz mesmo o que o número é.
5. **Item irmão tem a cor do irmão.** O comentário sobre os atalhos da tela
   inicial já dizia a lição ("sete botões coloridos era uma parede") e ela
   tinha sido aplicada ao **tamanho**; a cor ficou para trás. O emoji já
   distingue um do outro.
6. **Barra de progresso tem uma cor só.** Havia um segundo degradê, de cinco
   cores, usado como preenchimento: barra que muda de cor ao longo do
   comprimento não informa nada, porque o comprimento já é a informação.

**O que NÃO passa por variável de tema, e é de propósito:** cor sobre vídeo,
mapa ou canvas — o esqueleto do Eyes Scan, os anéis do radar, os marcadores
do Leaflet, o texto do vídeo do story. Ali a cor fixa e berrante é
obrigatória: ela precisa contrastar com uma imagem qualquer, e `var(--x)`
não alcança canvas. Antes de trocar uma cor fixa por variável, veja em que
contexto ela desenha.

A passada foi **dirigida às telas de mais uso**, não exaustiva: ainda há
`#E1306C` literal espalhado pelo arquivo. Ao mexer num deles, aplique as
regras acima em vez de repetir o literal.

## Convenções

- Nomes e comentários em português. Comentário só quando explica uma restrição
  que o código não mostra (por que existe, não o que faz).
- Estilos inline via objeto `S`; cores por variável CSS (`var(--texto)`), com
  `#E1306C` como cor de marca.
- Cor de grupo muscular sempre por `corGrupo(g)`, que escolhe a versão legível
  conforme o tema.
- `plural(n, singular, plural)` para concordância nos textos.
- Ao mexer no `sw.js`, suba a versão do cache (`treinolivre-vN`).
- As URLs de CDN carregam `?v=3`. Isso não é enfeite: a versão anterior do app
  guardou esses arquivos em cache como resposta opaca, e resposta opaca não passa
  na checagem de `integrity`. O endereço novo não encontra o cache velho e busca
  uma cópia verificável. Se mudar a versão de alguma biblioteca, recalcule o
  hash SRI e mantenha o mesmo endereço no `index.html` e no `sw.js`.

### Editar um arquivo de 700 KB sem estragá-lo

O `index.html` é grande demais para ser reescrito inteiro a cada mexida, e tem
acentos e emoji em quase toda tela. Três coisas já custaram uma restauração de
backup:

- **Use Node para editar, não Python.** Um `write()` em Python com emoji
  (pares substitutos) levanta `UnicodeEncodeError` **depois** de truncar o
  arquivo — o `index.html` já ficou com 0 byte assim. Em Node, escreva o emoji
  como `\u{1F4C8}` e não literal.
- **Não escreva script de edição com heredoc do Bash.** O `cat << EOF` come as
  barras invertidas, e um `\s` de expressão regular chega do outro lado como
  `s`. Grave o script com a ferramenta de escrita de arquivo.
- **Toda troca deve ser única e conferida.** O padrão aqui é uma função
  `troca(alvo, novo, rótulo)` que aborta se o alvo não existe **ou se aparece
  mais de uma vez**. Substituição silenciosa no arquivo errado só aparece
  horas depois.

E o arquivo hoje é **LF**. Confira com `grep -c $'\r$' index.html` (tem de dar 0)
antes de publicar: edição que mistura finais de linha transforma o diff em lixo.

## Coisas que parecem bug e não são

- `TEMA_APP` é uma global atribuída durante o render de `TreinoLivre`. É impuro,
  mas determinístico e idempotente aqui. Trocar por Context exigiria mexer em
  ~13 pontos de chamada por benefício invisível.
- `duracaoMin` conta tempo de relógio e tem teto de 300 min, para uma sessão
  esquecida aberta não distorcer as médias.
- O componente raiz tem ~600 linhas e muitos `useState`. Uma reescrita com
  `useReducer` é tentadora, mas sem testes automatizados e com o histórico dos
  usuários vivendo só no aparelho, o risco de perda de dados não compensa.
