# Login, aprovação e painel de usuários (Firebase)

O Treino Livre tem login com aprovação: quem se cadastra fica **aguardando**
até o dono liberar, e só o dono (`carlos.jr.81@hotmail.com`, com o e-mail
confirmado) vê o **👥 Painel de usuários** em Ajustes. Lá aparecem todas as
contas, quando cada uma entrou, quantas vezes, de qual aparelho e em qual
versão, com os botões **Liberar**, **Bloquear** e **Desbloquear**.

O servidor é o **Firebase** (Google), no plano gratuito. Ele guarda **só** a
conta: nome, e-mail, status e os acessos. Os treinos continuam no celular de
cada pessoa.

**Enquanto o projeto do Firebase não existir, o login fica desligado** e o app
abre como sempre. Ele liga quando a chave do projeto entra no `index.html`
(`FIREBASE_ACESSO`).

## O que o dono faz uma vez (uns 10 minutos)

1. Abra **console.firebase.google.com** com a sua conta Google e toque em
   **Criar um projeto**. Nome: `treino-livre`. O Google Analytics pode ficar
   **desativado**. Toque em **Criar projeto**.
2. No menu da esquerda: **Criação › Authentication › Vamos começar**. Em
   **Método de login**, escolha **E-mail/senha**, ative a primeira chave e
   toque em **Salvar**.
3. Ainda em Authentication: **Configurações › Domínios autorizados › Adicionar
   domínio** › `carlosjr81.github.io`.
4. (Opcional) **Authentication › Modelos**: troque o idioma dos e-mails para
   **Português (Brasil)**.
5. No menu: **Criação › Firestore Database › Criar banco de dados**. Local:
   **southamerica-east1 (São Paulo)**. Modo: **produção**. Toque em **Criar**.
6. No Firestore, aba **Regras**: apague o que estiver lá, cole o arquivo
   **`firebase/firestore.rules`** inteiro e toque em **Publicar**.
7. Na engrenagem ao lado de "Visão geral do projeto": **Configurações do
   projeto › Geral › Seus apps** › o ícone **`</>`** (Web). Apelido:
   `Treino Livre`. **Não** marque o Hosting. Toque em **Registrar app**.
8. Aparece um bloco com `firebaseConfig`. Mande ao Claude **só** estas duas
   linhas: `apiKey` e `projectId`. Elas são públicas (identificam o projeto,
   não dão acesso a nada: quem protege são as regras do passo 6) e entram no
   `index.html`.

## As regras sobem sozinhas (pedido do dono, 30/11/2026)

> "Publique a versão atual do firebase automaticamente por mim."

Toda versão nova das regras pedia o mesmo ritual à mão — abrir o console,
apagar tudo, colar, Publicar — e **regra que fica para depois é regra que o app
espera sem ter**: o painel passa a dizer "publique as regras versão N" e a
função nova não grava. Agora o GitHub faz isso sozinho, a cada envio que mexe
em `firebase/firestore.rules` (`.github/workflows/firebase-regras.yml`, que
roda `firebase/publicar-regras.js`).

**Isto não é etapa de build do app**: nada é compilado nem gerado, e o GitHub
Pages continua servindo os arquivos como sempre. Apagando esses dois arquivos,
o app publica igual — só volta o passo à mão.

**Pronto desde 04/12/2026.** A conta de serviço `publicar-regras` existe, o
segredo está gravado, e o primeiro disparo publicou as **regras v14**. Você não
precisa mais abrir o console para publicar regra nenhuma.

O passo abaixo é o histórico de como foi feito — serve se um dia a chave
precisar ser refeita (ela foi apagada, vazou, ou o projeto mudou):

1. Abra
   https://console.cloud.google.com/iam-admin/serviceaccounts/create?project=treino-livre
2. Nome: `publicar-regras`. Toque em **Criar e continuar**.
3. Em **Função**, escolha **Administrador do Firebase Rules**
   (*Firebase Rules Admin*). **Continuar** e **Concluído**.
4. Na lista, toque na conta criada → aba **Chaves** → **Adicionar chave** →
   **Criar nova chave** → **JSON** → **Criar**. O arquivo baixa no aparelho.
5. Abra
   https://github.com/Carlosjr81/Treino-Livre/settings/secrets/actions/new
   Nome: `FIREBASE_SERVICE_ACCOUNT`. No valor, **cole o conteúdo do arquivo
   JSON inteiro** (abra o arquivo baixado e copie tudo). **Add secret**.

Pronto. Daí em diante, regra nova publicada no repositório é regra publicada no
Firebase, em um ou dois minutos, sem você tocar em nada.

- **A chave nunca entra no repositório**, como o `ANDROID_KEYSTORE_B64`: ela
  vive só no segredo do GitHub. Se vazar, apague a chave na mesma tela do
  passo 4 e crie outra.
- **Ela só publica regras.** O papel *Firebase Rules Admin* não lê conta, não
  lê treino e não apaga nada do banco.
- Para disparar à mão: GitHub › **Actions** › **Regras do Firebase** ›
  **Run workflow** (dá para fazer do celular).
- Na sua máquina, se quiser:
  `FIREBASE_SERVICE_ACCOUNT="$(cat chave.json)" node firebase/publicar-regras.js`
  (com `--conferir`, ele só diz se o publicado é igual ao arquivo).
- Publicar duas vezes o mesmo texto não cria nada: ele compara com o que está
  no ar antes.

## Publicar as regras à mão (o caminho de sempre, se preferir)

1. Abra https://console.firebase.google.com/project/treino-livre/firestore/rules
2. Apague tudo e cole o arquivo `firebase/firestore.rules` inteiro.
3. Toque em **Publicar**.

**A versão 14 (30/11/2026) leva a 13 e todas as anteriores: publique só ela.**
Ela deixa o profissional (ou a academia) guardar a mensalidade e as medidas de
cada aluno no vínculo (`fin`, `medidasProf`) e o modelo de contrato
(`contrato`, `contratoEm`), e o aluno gravar o aceite (`contratoV`,
`contratoEm`, `contratoNome`).

A versão 13 (30/11/2026) deixa o treinador escolher, aluno
por aluno, se o Jarvis monta (o campo `monta` do vínculo) e abre a academia:
o tipo `academia` (com o responsável técnico), a grade de aulas, o mural, as
reservas de aula (`reservas/`) e os check-ins (`checkins/`). Sem ela, guardar a
grade, reservar e fazer o check-in dão "publique as regras versão 13".

## Regras novas (versão 12, 29/11/2026): as cores da marca

O profissional escolhe de 1 a 5 cores para o app dos alunos dele. A versão 12
já leva a 11 (e a 10, 9, 8): o mesmo passo, colar o `firebase/firestore.rules`
inteiro e Publicar. Sem ela, salvar a marca com cores dá "publique as regras
versão 12".

## Regras novas (versão 11, 29/11/2026): a marca do profissional

O treinador, o nutricionista ou a academia pode pôr o nome e o logo dele no app
dos alunos. Para isso a versão 11 (ela já leva a 10, a 9 e a 8). Mesmo passo:
Firestore Database › Regras › apague tudo › cole o `firebase/firestore.rules`
inteiro › Publicar. Sem ela, o profissional vê "publique as regras versão 11"
ao salvar a marca, e o resto continua funcionando.

## Regras novas (versão 10, 29/11/2026): o nutricionista

A parte de nutrição precisa da versão 10 (ela já leva a 9 e a 8). Mesmo passo:
Firestore Database › Regras › apague tudo › cole o `firebase/firestore.rules`
inteiro › Publicar. **Publique a 10 de uma vez: não precisa publicar a 8 e a 9
antes.**

Depois, no app, Painel de usuários › 🎓 Profissionais e alunos, as três chaves,
na ordem que quiser:
1. **Área do profissional e do aluno** (a geral);
2. **Parte de treino** (profissional de Educação Física, CREF);
3. **Parte de nutrição** (nutricionista, CRN).
Com a geral ligada e as duas partes desligadas, ninguém vê nada ainda.

Embaixo de cada parte, **Quem monta?** (2026-11-29b): **🤖 Jarvis** (o app monta
o treino e calcula as metas do Body Balance, como antes; o profissional fica
ligado ao aluno, acompanha e conversa pelos recados, mas não manda treino nem
metas) ou **👨‍🏫 Profissional** (ele manda). Não precisa de regra nova.

## Regras novas (versão 9, 28/11/2026): os recados

Os recados entre o profissional e o aluno precisam da versão 9 (ela já leva a
8). Mesmo passo: Firestore Database › Regras › apague tudo › cole o
`firebase/firestore.rules` inteiro › Publicar. Até publicar, o recado é
recusado com o aviso "publique as regras versão 9"; o resto continua igual.

## Regras novas (versão 8, 28/11/2026): o profissional e os alunos

A área do profissional de Educação Física e a do aluno (pedido do dono)
precisam da versão 8. **Publique de novo**: Firestore Database › Regras ›
apague tudo › cole o `firebase/firestore.rules` inteiro › Publicar. A v8 já
leva todas as anteriores.

Até publicar, o pedido de profissional, o convite e o vínculo do aluno são
recusados (o app diz "publique as regras versão 8"). O resto do app segue igual.

O que a v8 garante:
- o status do profissional (aprovado, recusado, bloqueado) **só o dono muda**;
- o aluno só se vincula com o código de um profissional aprovado;
- o profissional só vê os alunos vinculados a ele, e só manda treino com o
  vínculo ativo;
- o resumo do aluno só sobe com o consentimento dele, e ninguém mais lê;
- o profissional não reativa um aluno que saiu.

**Depois de publicar, ligue a área**: Painel de usuários › 🎓 Profissionais e
alunos › "Área do profissional e do aluno ligada para todos". Desligada, só
você vê a área (para testar), e o app fica para todo mundo como era antes dela.

O limite de alunos por profissional é conferido no app, não nas regras: quem
programa consegue passar dele na própria cópia (o mesmo limite de sempre).

## Regras novas (versão 5, 30/10/2026): os pagamentos

O app pago (a chave "💰 Cobrança" no painel) guarda os avisos de pagamento em
`pagamentos/`. **Publique de novo** o `firebase/firestore.rules` inteiro
(versão 5, que já inclui as anteriores). Sem isso, ninguém consegue avisar que
pagou e a lista de pagamentos do painel fica vazia. Com a cobrança desligada,
nada disso aparece para ninguém.

## Ligar a leitura do prato pela foto (IA)

O "✨ Ler o prato pela foto" do Balance usa o Gemini pelo **Firebase AI Logic**,
no mesmo projeto. Enquanto não estiver ligado, o app diz "ainda não foi ligada"
e o método do prato continua funcionando embaixo.

1. Abra https://console.firebase.google.com/project/treino-livre/ailogic
   (Firebase › **Criação** ou **Build** › **AI Logic**) › **Começar** ou
   **Get started**.
2. Escolha **Gemini Developer API** (funciona no plano Spark, sem cartão) ›
   **Ativar as APIs** ou **Enable APIs**. Se perguntar sobre o App Check, pode
   seguir sem ele por agora.
3. **Se você restringiu a chave da API** (passo 2 do `SEGURANCA.md`): no Google
   Cloud › APIs e serviços › Credenciais › a "Browser key", em **Restrições de
   API**, marque também **Firebase AI Logic API**. Sem isso o Google recusa a
   leitura.
4. Pronto. Espere uns 5 minutos e avise o Claude: ele confere daqui com um
   pedido de teste, sem foto, e escolhe o modelo que estiver disponível.

O limite gratuito do Gemini Developer API é por dia e por minuto; passou dele,
o app diz "muitos pedidos agora" e o método do prato continua. A foto não é
guardada pelo app; o que o Google faz com ela segue os termos do Gemini
Developer API (no plano gratuito, o Google pode usar os pedidos para melhorar
os modelos: está dito na política de privacidade do app).

## O App Check da IA (o "crachá" do site)

Se o App Check da **Firebase AI Logic** estiver em **Aplicado** (enforced), o
Google recusa toda leitura da IA que não traga o crachá do site oficial, e o app
mostra "A proteção do Google (App Check) barrou a leitura". Dois caminhos:

**Para voltar a funcionar já** (sem a proteção extra): Firebase › **App Check**
› **APIs** › **Firebase AI Logic** › menu ⋮ › **Desaplicar** (Unenforce). A
chave da API continua restrita ao site oficial (passo do `SEGURANCA.md`).

**Para ligar a proteção de verdade** (só o site oficial usa a sua cota de IA):
1. Google Cloud › **Segurança** › **reCAPTCHA**
   (https://console.cloud.google.com/security/recaptcha?project=treino-livre) ›
   **Criar chave** › tipo **Site** (Web), domínio `carlosjr81.github.io` ›
   criar, e copie o **ID da chave**.
2. Firebase › **App Check** › **Apps** › o app da Web › **reCAPTCHA Enterprise**
   › cole o ID da chave › **Salvar**.
3. Firebase › ⚙ **Configurações do projeto** › **Seus apps** › o app da Web ›
   copie o **ID do app** (começa com `1:668153886319:web:`).
4. Se a chave da API tem restrição de APIs, marque também **Firebase App Check
   API**.
5. Mande ao Claude o ID da chave e o ID do app (os dois são públicos). Ele põe
   no `APP_CHECK` do app e confere; aí o App Check pode ficar em Aplicado.

## Ligar o "Continuar com o Google"

1. Firebase › **Authentication** › **Método de login** › **Adicionar novo
   provedor** › **Google** › **Ativar**. Escolha o e-mail de suporte (o seu) ›
   **Salvar**.
2. Abra https://console.cloud.google.com/apis/credentials?project=treino-livre
   › em "IDs do cliente OAuth 2.0", toque em **Web client (auto created by
   Google Service)** › em **Origens JavaScript autorizadas** › **Adicionar URI**
   › `https://carlosjr81.github.io` › **Salvar**. (Pode levar alguns minutos
   para valer.)
3. Pronto: o botão aparece sozinho na tela de entrar e de criar conta (o app lê
   do projeto que o Google foi ligado). Não precisa mandar nada ao Claude.

## Regras da versão 4 (29/10/2026)

O **histórico de aceites dos termos** (Painel de usuários › 📜 Histórico de
aceites dos termos): cada aceite vira um registro que só você lê e que ninguém
altera nem apaga pelo app, com a hora do servidor do Google. **Publique de
novo** o `firebase/firestore.rules` inteiro (versão 4, que já inclui a 3).
Sem isso, o histórico fica vazio com um aviso, e o app tenta registrar de
novo a cada vez que a pessoa abre (nada se perde: o aceite está guardado no
celular dela até subir).

## Regras da versão 3 (29/10/2026)

O aceite dos Termos de Uso fica gravado na conta de cada pessoa (e aparece no
painel e na planilha). **Publique de novo** o `firebase/firestore.rules`, como
abaixo. Sem isso, o aceite fica só no celular da pessoa: tudo funciona, mas o
painel diz "aceite não registrado na conta" e, num aparelho novo, o app pede o
aceite de novo.

## Regras da versão 2 (28/10/2026)

A gestão completa do painel (aprovação automática, recado visto, a pessoa
apagar a própria conta) precisa das regras novas. **Publique de novo**:
Firestore Database › Regras › apague tudo › cole o `firebase/firestore.rules`
inteiro › **Publicar**. Sem isso, o painel funciona como antes e a aprovação
automática mostra um aviso.

## Assim que o Claude publicar com a chave

**A partir desse momento, todo mundo que abrir o app cai na tela de login**,
inclusive você. Faça logo:

1. Abra o app › **Criar conta** com `carlos.jr.81@hotmail.com`.
2. Chega um e-mail de confirmação (confira o spam). Toque no link.
3. Volte ao app › **Já confirmei**. Você entra direto, já liberado.
4. **Ajustes › 👑 Sua conta › 👥 Painel de usuários**: quem se cadastrar
   aparece em "Aguardando", no topo.

Se alguém tiver criado uma conta com o seu e-mail antes de você, toque em
**Entrar › Esqueci a senha**: o link chega na sua caixa, e a conta passa a ser
sua. Sem confirmar o e-mail, ninguém passa por dono.

## O que o painel faz

- Os números do topo (contas, aguardando, online agora, entraram hoje,
  ativas em 7 dias, sumidas há 30 dias): um toque filtra a lista.
- **Aprovação automática**: ligada, quem se cadastra já entra.
- **Liberar** com prazo (sem prazo, 7, 30, 90 dias ou 1 ano) e **Renovar**
  quando vence; **Bloquear** com motivo (a pessoa vê).
- **⋯ Mais opções** em cada conta: mudar o prazo, mandar recado (aparece uma
  vez quando a pessoa abre o app), nota só sua, resetar a senha (link no
  e-mail dela) e remover da lista.
- **Liberar todos que aguardam** e **Baixar a lista** em planilha.

## O que cada pessoa vê

- **Primeira vez**: Entrar / Criar conta (nome, e-mail e senha).
- **Depois de criar**: "Cadastro enviado. O criador do app precisa liberar."
- **Liberada**: o app de sempre. Sem internet, continua entrando por 7 dias.
- **Bloqueada**: "Acesso bloqueado", com o seu Instagram. Quem estiver com o
  app aberto é barrado na próxima volta ao app (no máximo em 15 minutos).

## Limites que valem saber

- O plano gratuito do Firebase aguenta 50 mil leituras e 20 mil gravações por
  dia. Cada abertura do app usa 1 de cada: sobra muito.
- O código do app é público e roda no celular de quem usa: alguém que entende
  de programação consegue pular a tela de login **na cópia dele**. O que as
  regras garantem de verdade é a lista de usuários e a aprovação: ninguém além
  de você lê ou muda o status de uma conta.
- Para apagar uma conta de vez (por pedido da pessoa, LGPD): Firebase ›
  Authentication › Usuários › ⋮ › Excluir, e Firestore › `usuarios` › o
  documento dela › Excluir.
