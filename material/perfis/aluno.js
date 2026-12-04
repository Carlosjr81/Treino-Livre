// Manual, apresentação e vídeo de QUEM TREINA (usuário avulso e aluno).
// Regras: nunca "grátis" sobre o app, nunca "sem cadastro", nunca "personal",
// "prescrição", "avaliação física", "liberado para treinar" nem promessa de
// resultado. Os treinos ficam no aparelho.
module.exports = {
  id: "aluno",
  nome: "Quem treina",
  titulo: "Manual de quem treina",
  subtitulo: "O Treino Livre do primeiro treino ao resumo animado",
  publico: "Para quem vai usar o app na academia, em casa ou na rua.",
  cor: "#5CE1FF",
  corTexto: "#0E7490",

  capitulos: [
    {
      t: "O que é o Treino Livre",
      p: [
        "O Treino Livre é um app para registrar e organizar o seu treino. Você anota o que fez, ele guarda, e com o tempo mostra a sua evolução: a carga que subiu, as semanas que você cumpriu, os músculos que ficaram de fora.",
        "Ele vai além do caderninho em quatro frentes: o Jarvis, um assistente que ouve e fala, para você não digitar com a mão suada; a câmera, que conta as repetições sozinha; o aeróbico, com a esteira e a corrida na rua pelo GPS; e o Body Balance, o diário de comida e água.",
        "Os seus treinos ficam no seu aparelho. Nada de histórico vai para servidor nenhum — por isso o backup é importante, e o app insiste nele.",
      ],
      passos: [],
      nota: "O app funciona no Android e no iPhone. No Android há um aplicativo que traz o relógio, o Samsung Health e os óculos; no iPhone, use pelo navegador e adicione à tela de início.",
    },
    {
      t: "Criar a sua conta",
      p: [
        "O acesso ao app depende de liberação. Você cria a conta, o dono libera, e aí entra.",
      ],
      passos: [
        "Abra o Treino Livre e toque em Criar conta.",
        "Preencha o nome, o e-mail e uma senha. O botão Mostrar confere o que você digitou.",
        "Marque as duas caixas: os termos com a privacidade e os 18 anos, e o aviso de saúde.",
        "Responda as 7 perguntas de saúde. Elas ficam só no seu aparelho.",
        "Espere. A tela confere sozinha a cada 30 segundos e abre quando a liberação sair.",
      ],
      nota: "Se você abriu pelo navegador de dentro do Instagram, saia dele primeiro: ali os seus dados somem quando o app fecha. A tela mostra como.",
    },
    {
      t: "Instale o app",
      p: [
        "Logo depois de liberado, instale. No Android, baixe o aplicativo; no iPhone, use o botão de compartilhar do navegador e escolha adicionar à tela de início.",
        "Instalado, o app abre pelo ícone, funciona sem internet e não some quando você fecha o navegador.",
      ],
      passos: [],
      nota: "No Android, o aplicativo é o que permite o relógio marcar as séries, o Jarvis falar com a tela travada e os dados do Samsung Health entrarem.",
    },
    {
      t: "O seu primeiro treino",
      p: [
        "Na tela inicial, o app já escolhe uma ficha para hoje e diz por quê. Quem nunca treinou recebe um programa de iniciante com três fichas de cinco exercícios de máquina.",
      ],
      passos: [
        "Toque em \"▶ Começar este treino\".",
        "Digite o peso e as repetições da série.",
        "Toque no ✓. O descanso começa sozinho.",
        "Repita até o fim, e toque em Finalizar treino.",
      ],
      nota: "Fechou o app no meio do treino? Nada se perde. Ele volta exatamente onde estava.",
    },
    {
      t: "Montar o treino do seu jeito",
      p: [
        "A aba Fichas é onde os treinos moram. Um programa agrupa fichas (A, B, C), e cada ficha tem os exercícios com séries, repetições, observação e descanso.",
        "São 299 exercícios no catálogo, com desenho animado do movimento e os músculos acendendo. Se a máquina da sua academia não está lá, cadastre com uma foto dela.",
      ],
      passos: [
        "Abra Fichas e toque em Nova ficha.",
        "Busque o exercício pelo nome, pelo apelido (agacho, extensora, leg) ou pelo grupo (braço, barriga, bumbum).",
        "Escolha séries e repetições.",
        "Para juntar dois num bi-set, toque em juntar com o de baixo.",
        "Salve.",
      ],
      nota: "Não quer montar nada? Use o \"Montar pra mim\": três perguntas, e o app monta o programa inteiro pela literatura, com a divisão certa para os dias que você treina.",
    },
    {
      t: "O Jarvis: treinar sem tocar no celular",
      p: [
        "O Jarvis ouve e fala. Você diz \"Jarvis, anote 80 por 10\" e ele anota, marca a série, começa o descanso e confirma em voz alta o que entendeu.",
        "Ele também responde: qual é o seu recorde no supino, o que você treinou da última vez, o que treinar hoje, quanto falta de descanso.",
      ],
      passos: [
        "Toque no botão do microfone, que flutua na tela.",
        "Diga \"Jarvis\" e o comando.",
        "Nos 15 segundos seguintes você emenda o próximo sem repetir o nome.",
      ],
      nota: "Não sabe o que falar? Diga \"Jarvis, modo treino\" e faça as nove lições da escola. Nada do que você falar ali é gravado no histórico.",
    },
    {
      t: "A câmera conta as repetições",
      p: [
        "Apoie o celular, enquadre, e o Eyes Scan conta as repetições sozinho, em voz alta se você quiser. No fim, o número vai para a ficha.",
        "Ele também comenta a execução — amplitude, ritmo — e avisa quando o joelho cai para dentro no agachamento. Tudo roda no seu aparelho: nenhuma imagem sai do celular.",
      ],
      passos: [
        "No exercício da vez, toque no botão da câmera.",
        "Apoie o celular e siga a voz até o enquadramento confirmar.",
        "Faça a série. A conta aparece já na primeira repetição.",
        "Bateu o número da ficha, a série fecha sozinha em quatro segundos.",
      ],
      nota: "Sem lugar para apoiar o celular? Aponte para o espelho da academia e ligue o botão do espelho. O app sabe ler o reflexo.",
    },
    {
      t: "Esteira, bicicleta e os outros aparelhos",
      p: [
        "O azulejo \"Esteira e aparelhos\" começa um treino de aeróbico direto. E se o aparelho tiver Bluetooth no padrão das academias, o app lê o painel sozinho: velocidade, inclinação, distância, calorias e batimento.",
      ],
      passos: [
        "Na tela inicial, escolha Esteira e aparelhos.",
        "Escolha correr, caminhar ou o aparelho.",
        "Dentro do treino, toque em conectar, e confirme mudando a velocidade no painel: se o número mudar na tela, é a sua.",
        "Quando você parar a esteira, a série é anotada sozinha, com o tempo real.",
      ],
      nota: "No iPhone a conexão Bluetooth não existe — a Apple não libera para site nenhum. Lá é digitar o painel, e o app faz o resto das contas.",
    },
    {
      t: "Correr na rua",
      p: [
        "O botão da caminhada ou corrida na rua usa o GPS e o mapa do OpenStreetMap: o percurso é desenhado, pintado pelo seu ritmo, com o perfil de subida e as ruas por onde você passou.",
        "A voz avisa cada quilômetro, e o boletim diz tempo, distância, ritmo, batimento e quanto falta.",
      ],
      passos: [],
      nota: "Com a tela apagada o navegador para o GPS. No Android, com o aplicativo instalado, dá para travar a tela e continuar; pelo navegador, deixe a tela ligada.",
    },
    {
      t: "Monster Run, intervalado e desafio",
      p: [
        "Três modos para quando o aeróbico fica monótono. No Monster, Run! uma história é narrada, um monstro persegue, e você acelera para escapar. No intervalado, o app conduz os blocos de ritmo. No desafio, você corre contra os amigos, ao vivo ou em dias diferentes, e vê quem está na frente.",
      ],
      passos: [],
      nota: "No desafio nada da sua localização é compartilhado: só o apelido, a distância e o tempo.",
    },
    {
      t: "Body Balance: comida, água e o balanço do dia",
      p: [
        "O Body Balance responde se o seu dia está ajudando ou atrapalhando o seu objetivo. Você anota o que comeu, ele faz as contas com mais de quinhentos alimentos brasileiros e mostra dois corpos que enchem: um da comida, nas cores dos macronutrientes, e um da água.",
      ],
      passos: [
        "Abra a aba Balance e configure em trinta segundos: objetivo, sexo, idade, altura e peso.",
        "Escolha a sua categoria dentro do objetivo.",
        "Toque em + Comida e anote: buscando o alimento, escrevendo a frase do que comeu, fotografando o prato, lendo o rótulo ou o código de barras.",
        "Toque na água a cada copo.",
      ],
      nota: "Nada é anotado sem você conferir, e os valores saem sempre da tabela do app. O plano alimentar continua sendo do nutricionista.",
    },
    {
      t: "O resumo animado",
      p: [
        "No fim de cada treino, toque em ver o resumo animado. Os seus números viram cenas narradas, com a arte, a música e o seu coração batendo no ritmo que o relógio mediu.",
        "Dá para virar vídeo para o story, com narração, ou uma foto com os números em cima.",
      ],
      passos: [],
      nota: "Quer a sua foto no fundo em vez da arte? O botão de imagem no alto do resumo troca.",
    },
    {
      t: "Se você tem treinador ou nutricionista",
      p: [
        "Quando um profissional te manda um convite, você abre o link, e nos Ajustes aparece o cartão \"👨‍🏫 Meus profissionais\".",
        "O treino que ele manda chega com \"📥 Receber o treino\" na tela inicial. As metas do nutricionista aparecem no Body Balance, e você escolhe usá-las ou voltar à conta do app.",
      ],
      passos: [
        "Abra o link do convite, ou digite o código de seis letras em Ajustes.",
        "Decida se compartilha o seu progresso. Essa escolha é sua, e dá para desligar depois — desligar apaga o que foi enviado.",
        "Receba o treino e treine normalmente.",
      ],
      nota: "O profissional nunca vê a sua localização, as suas fotos, as suas medidas pessoais nem os nomes dos alimentos que você anotou.",
    },
    {
      t: "Treinar com dor",
      p: [
        "Em Fichas há \"🩹 Treinar com dor? Adaptar o treino\". Ali você marca onde dói, marca os exercícios que provocam sintoma, e o app passa a pular o que está barrado e a não subir a carga sozinho.",
        "O app não diz o que você tem, não monta recuperação e não sugere troca de exercício. Ele registra, pula e avisa. Sinal de alerta — dor de sete ou mais, três manhãs piorando — para o treino e manda procurar atendimento.",
      ],
      passos: [],
      nota: "Durante o treino, o botão \"🆘 Passando mal? Toque aqui\" fica embaixo do Finalizar, com os passos e a ligação para o SAMU.",
    },
    {
      t: "O backup, que é o mais importante deste manual",
      p: [
        "Os seus treinos vivem no seu aparelho. Se você trocar de celular, limpar os dados do navegador ou desinstalar sem cuidado, eles vão junto.",
        "O backup em arquivo resolve isso, e leva também as fotos e os percursos.",
      ],
      passos: [
        "Abra Ajustes.",
        "Toque em baixar o backup. Um arquivo é salvo no celular.",
        "Guarde-o onde você guarda o que importa: Drive, e-mail para você mesmo, computador.",
        "Para voltar, no celular novo: Ajustes, restaurar de arquivo.",
      ],
      nota: "O app avisa quando passa trinta dias sem backup. Não ignore esse aviso.",
    },
    {
      t: "Vim de outro app",
      p: [
        "Já treina há anos em outro aplicativo? O histórico pode vir junto. O app lê o arquivo exportado do Strong, do Hevy e do FitNotes, e uma planilha no formato dele.",
        "Ele nunca adivinha a unidade: sem a coluna que diz se é quilo ou libra, ele pergunta. E o que não casa com o catálogo vira exercício seu, com o nome original.",
      ],
      passos: [
        "Exporte o CSV no outro aplicativo.",
        "Abra Ajustes e o cartão \"Vim de outro app\".",
        "Escolha o arquivo e confira o que ele reconheceu.",
        "Importe. Dá para desfazer depois, e reimportar o mesmo arquivo não duplica nada.",
      ],
      nota: "",
    },
    {
      t: "O aviso que vale por tudo",
      p: [
        "As sugestões do app são automáticas, feitas a partir de estudos e com auxílio de inteligência artificial. Elas não são consulta nem acompanhamento de profissional de Educação Física, e o app não conhece as suas lesões nem os seus remédios.",
        "Procure um médico antes de começar. Pare imediatamente ao sentir dor no peito, tontura ou falta de ar.",
      ],
      passos: [],
      nota: "",
    },
  ],

  slides: [
    { t: "Treino Livre", sub: "O seu treino, do jeito que você treina",
      b: ["Anota, organiza e mostra a evolução", "Jarvis, câmera, aeróbico e Body Balance", "Os treinos ficam no seu aparelho"],
      narra: "Bem-vindo ao Treino Livre. Ele anota o seu treino, organiza as suas fichas e mostra a sua evolução ao longo do tempo. Tem um assistente de voz chamado Jarvis, uma câmera que conta as repetições, o aeróbico com esteira e corrida na rua, e um diário de comida. E tudo o que você treina fica guardado no seu aparelho." },
    { t: "Passo 1 — Crie a conta", sub: "E espere a liberação",
      b: ["Nome, e-mail e senha", "Aceite os termos e o aviso de saúde", "As 7 perguntas de saúde"],
      narra: "Passo um: crie a conta com nome, e-mail e senha. Aceite os termos e o aviso de saúde e responda as sete perguntas de saúde, que ficam só no seu aparelho. Depois é esperar a liberação: a tela confere sozinha e abre quando estiver pronta." },
    { t: "Passo 2 — Instale", sub: "Para o app abrir pelo ícone",
      b: ["Android: baixe o aplicativo", "iPhone: adicione à tela de início", "Funciona sem internet"],
      narra: "Passo dois: instale. No Android, baixe o aplicativo. No iPhone, use o botão de compartilhar do navegador e escolha adicionar à tela de início. Instalado, ele abre pelo ícone e funciona sem internet." },
    { t: "Passo 3 — O primeiro treino", sub: "O app já escolheu por você",
      b: ["Começar este treino", "Digite o peso e as repetições", "Toque no ✓ e o descanso começa"],
      narra: "Passo três: o primeiro treino. Na tela inicial o aplicativo já escolheu uma ficha para hoje e diz por quê. Toque em começar, digite o peso e as repetições, e toque no certinho. O descanso começa sozinho. Se você fechar o aplicativo no meio, nada se perde: ele volta exatamente onde estava." },
    { t: "Passo 4 — As suas fichas", sub: "299 exercícios com o movimento animado",
      b: ["Busque pelo apelido: agacho, extensora, leg", "Bi-set com um toque", "A máquina da sua academia: cadastre com foto"],
      narra: "Passo quatro: monte as suas fichas. São duzentos e noventa e nove exercícios, com o movimento animado e os músculos acendendo. Busque pelo apelido que você usa: agacho, extensora, leg. Se a máquina da sua academia não está no catálogo, cadastre ela com uma foto. E se você não quer montar nada, use o montar pra mim: três perguntas, e o programa sai pronto." },
    { t: "O Jarvis", sub: "Fale, ele anota",
      b: ["\"Jarvis, anote 80 por 10\"", "Ele confirma falando", "Pergunte o seu recorde, o descanso, o que treinar"],
      narra: "O Jarvis ouve e fala. Você diz: Jarvis, anote oitenta por dez. Ele anota, marca a série, começa o descanso e confirma em voz alta o que entendeu. E responde perguntas: qual o seu recorde no supino, o que você treinou da última vez, quanto falta de descanso. Se você não sabe o que falar, diga Jarvis, modo treino, e faça as nove lições." },
    { t: "A câmera conta", sub: "Apoie o celular e faça a série",
      b: ["Conta em voz alta e manda para a ficha", "Comenta a execução", "Nenhuma imagem sai do celular"],
      narra: "Apoie o celular, siga a voz até o enquadramento confirmar, e faça a série: a câmera conta as repetições sozinha, em voz alta se você quiser, e manda o número para a ficha. Ela também comenta a execução e avisa quando o joelho cai para dentro. Tudo roda no seu aparelho: nenhuma imagem sai dele. Sem lugar para apoiar? Aponte para o espelho e ligue o botão do espelho." },
    { t: "Aeróbico", sub: "Esteira, aparelhos e a rua",
      b: ["O app lê o painel pelo Bluetooth", "Rua: mapa, ritmo e subida", "A voz avisa cada quilômetro"],
      narra: "No aeróbico, se o aparelho tem Bluetooth no padrão das academias, o aplicativo lê o painel sozinho: velocidade, distância, calorias e batimento. E quando você para a esteira, a série é anotada com o tempo real. Na rua, o percurso é desenhado no mapa, pintado pelo seu ritmo, e a voz avisa cada quilômetro." },
    { t: "Quando o aeróbico cansa", sub: "Três modos",
      b: ["Monster, Run!: uma história te persegue", "Intervalado: o app conduz o ritmo", "Desafio: contra os amigos, ao vivo"],
      narra: "Quando o aeróbico fica monótono, há três modos. No Monster, Run!, uma história é narrada e um monstro persegue você, que acelera para escapar. No intervalado, o aplicativo conduz os blocos de ritmo. E no desafio, você corre contra os amigos, ao vivo ou em dias diferentes. Nada da sua localização é compartilhado: só o apelido, a distância e o tempo." },
    { t: "Body Balance", sub: "O seu dia está ajudando?",
      b: ["Dois corpos que enchem: comida e água", "Anote por busca, frase, foto ou código de barras", "Mais de 500 alimentos brasileiros"],
      narra: "O Body Balance responde se o seu dia está ajudando ou atrapalhando o seu objetivo. Configure em trinta segundos e comece a anotar: buscando o alimento, escrevendo a frase do que comeu, fotografando o prato, lendo o rótulo ou o código de barras. Dois corpos enchem na tela, um da comida e um da água. E nada é anotado sem você conferir." },
    { t: "O resumo animado", sub: "Os seus números viram cena",
      b: ["Narrado, com música e arte", "Vira vídeo para o story", "Ou foto com os números"],
      narra: "No fim de cada treino, veja o resumo animado: os seus números viram cenas narradas, com música, arte e o seu coração batendo no ritmo que o relógio mediu. Dá para virar vídeo para o story, com narração, ou uma foto com os números em cima. E se você quiser a sua foto no fundo em vez da arte, o botão no alto troca." },
    { t: "Se você tem profissional", sub: "Treinador ou nutricionista",
      b: ["Abra o convite, ou digite o código", "Receber o treino na tela inicial", "O compartilhamento é escolha sua"],
      narra: "Se um treinador ou nutricionista te mandou um convite, abra o link ou digite o código de seis letras nos Ajustes. O treino dele chega na sua tela inicial, e as metas do nutricionista aparecem no Body Balance. Compartilhar o seu progresso é escolha sua, e dá para desligar depois. Ele nunca vê a sua localização, as suas fotos nem os nomes dos alimentos que você anotou." },
    { t: "Treinar com dor", sub: "Registrar, pular e avisar",
      b: ["Marque onde dói e o que provoca", "O barrado já vem pulado", "Sinal de alerta para o treino"],
      narra: "Se algo está doendo, em Fichas há a opção de adaptar o treino. Você marca onde dói e quais exercícios provocam sintoma, e o aplicativo passa a pular o que está barrado e a não subir a carga sozinho. Ele não diz o que você tem e não sugere troca: ele registra, pula e avisa. E dor forte ou piorando para o treino e manda procurar atendimento." },
    { t: "O backup", sub: "O capítulo mais importante",
      b: ["Os treinos vivem no seu aparelho", "Baixe o arquivo e guarde", "O app avisa aos 30 dias"],
      narra: "E agora o mais importante de todos. Os seus treinos vivem no seu aparelho. Se você trocar de celular, limpar os dados do navegador ou desinstalar sem cuidado, eles vão junto. Então, nos Ajustes, baixe o backup e guarde o arquivo onde você guarda o que importa. O aplicativo avisa quando passa trinta dias sem backup. Não ignore esse aviso." },
    { t: "Antes de treinar", sub: "O aviso que vale por tudo",
      b: ["Sugestão automática, a partir de estudos", "Não é consulta nem acompanhamento", "Médico antes. Dor no peito: pare"],
      narra: "Por fim, o aviso que vale por tudo. As sugestões do aplicativo são automáticas, feitas a partir de estudos e com auxílio de inteligência artificial. Elas não são consulta nem acompanhamento de um profissional de Educação Física, e o aplicativo não conhece as suas lesões nem os seus remédios. Procure um médico antes de começar, e pare imediatamente se sentir dor no peito, tontura ou falta de ar. Bom treino." },
  ],
};
