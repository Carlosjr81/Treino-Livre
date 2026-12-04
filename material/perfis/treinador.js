// Manual, apresentação e vídeo do TREINADOR (profissional de Educação Física).
//
// Regras de linguagem obrigatórias (ver *A defesa legal* no CLAUDE.md): nunca
// "personal", "prescrição", "avaliação física", "liberado para treinar" nem
// promessa de resultado; nunca "grátis" sobre o app; a tela de medidas chama-se
// "Medidas do aluno".
module.exports = {
  id: "treinador",
  nome: "Treinador",
  titulo: "Manual do treinador",
  subtitulo: "Profissional de Educação Física no Treino Livre",
  publico: "Para quem tem CREF e quer acompanhar os alunos pelo app.",
  cor: "#E1306C",

  capitulos: [
    {
      t: "O que o Treino Livre faz por você",
      p: [
        "O Treino Livre é a ferramenta de registro e organização dos seus alunos. Quem monta o treino, quem decide a carga e quem responde pela orientação é você, profissional de Educação Física com registro no CREF. O app não orienta exercício no seu lugar: ele guarda, organiza e mostra o que foi feito.",
        "Na prática, você ganha quatro coisas: uma carteira com todos os seus alunos numa tela só, o treino enviado direto para o celular de cada um, o acompanhamento do que eles realmente fizeram, e um lugar para o controle do seu trabalho — mensalidade, contrato e medidas.",
      ],
      passos: [],
      nota: "O app funciona no celular Android e no iPhone pelo navegador. Não há aplicativo separado para o profissional: é a mesma tela de todo mundo, com a sua área a mais.",
    },
    {
      t: "Antes de começar: a sua conta",
      p: [
        "Tudo começa por uma conta comum no Treino Livre. Ela é a mesma para treinar e para atender: você não cria duas.",
      ],
      passos: [
        "Abra o Treino Livre no celular e toque em Criar conta.",
        "Preencha o nome, o e-mail e uma senha. O botão Mostrar deixa você conferir o que digitou.",
        "Marque as duas caixas de aceite: os termos de uso com a privacidade e os 18 anos, e o aviso de saúde.",
        "Responda as 7 perguntas de saúde da tela \"Antes de treinar: 7 perguntas de saúde\". Elas ficam só no seu aparelho.",
        "Espere a liberação. Enquanto o dono do app não libera, a tela confere sozinha a cada 30 segundos e abre assim que estiver pronto.",
      ],
      nota: "Guarde o e-mail que você usou. Ele é o endereço da sua conta e o caminho para recuperar a senha.",
    },
    {
      t: "Pedir o acesso de profissional",
      p: [
        "Com a conta aberta, você pede para ser reconhecido como treinador. O dono do app confere o seu registro no site do CONFEF e aprova.",
      ],
      passos: [
        "Vá em Ajustes, a engrenagem no alto da tela.",
        "Procure o cartão \"🎓 Sou profissional (Educação Física, Nutrição ou academia)\".",
        "Escolha \"🏋️ Profissional de Educação Física\".",
        "Preencha o nome como aparece no seu registro, o número do CREF, a UF e o WhatsApp.",
        "Leia e aceite as condições do profissional. Elas dizem, em resumo, que quem monta e manda o treino é você.",
        "Toque em enviar o pedido e aguarde. A aprovação costuma sair no mesmo dia.",
      ],
      nota: "O CREF é conferido no site oficial do CONFEF. Digite o número exatamente como está no seu documento — número, estado e categoria.",
    },
    {
      t: "Aprovado: a sua área",
      p: [
        "Depois de aprovado, aparece um atalho para a sua área na tela inicial e nos Ajustes. A área é dividida em cartões, e cada um responde uma pergunta.",
        "No alto ficam os números da sua carteira: quantos alunos ativos, quantos estão em dia, quantos têm o treino vencido, quantos vencem nos próximos 7 dias, quem está sem treino, quem sumiu há mais de 7 dias, e quem está sem registro nenhum. Cada número é um botão: tocar nele filtra a lista de alunos embaixo.",
      ],
      passos: [],
      nota: "Os números e a lista saem da mesma régua. O que o número diz é exatamente o que a lista mostra — eles nunca divergem.",
    },
    {
      t: "Convidar o primeiro aluno",
      p: [
        "O aluno entra por um código de seis letras ou por um link. Você manda, ele abre, e pronto: ele aparece na sua carteira.",
      ],
      passos: [
        "Na sua área, abra o cartão do convite.",
        "Toque em copiar o convite. Vai junto um link e um código de seis letras.",
        "Mande pelo WhatsApp, por e-mail ou como preferir.",
        "O aluno abre o link, cria a conta dele e aceita ligar-se a você.",
        "Ele aparece na sua lista. Quando ele autoriza o compartilhamento, você passa a ver o progresso.",
      ],
      nota: "Tem vários alunos vindo de outro sistema? Use \"📨 Convide os seus alunos\": cole a lista com nome e telefone, ou escolha um arquivo CSV, e o app monta um convite para cada um.",
    },
    {
      t: "Montar e enviar o treino",
      p: [
        "O treino que você manda sai das suas próprias fichas. Você monta uma vez, do seu jeito, e envia para quantos alunos quiser.",
      ],
      passos: [
        "Monte a ficha na aba Fichas, como qualquer treino: exercícios, séries, repetições, observação e descanso.",
        "Volte à sua área e abra a ficha do aluno.",
        "Escolha enviar um treino e aponte qual dos seus programas.",
        "Marque a validade: 30, 45, 60 ou 90 dias, ou sem prazo.",
        "Escreva um recado, se quiser. Ele chega junto.",
        "Envie. O aluno vê \"📥 Receber o treino\" na tela inicial dele.",
      ],
      nota: "Tem a ficha no papel ou num print? Dentro de um treino, em Fichas, há o botão para ler a ficha pela foto. Ele traz os exercícios, as séries e as repetições para o editor — e só o Salvar grava.",
    },
    {
      t: "Mandar para vários de uma vez",
      p: [
        "Quando o mesmo treino serve para um grupo, o envio em lote resolve. Cada aluno recebe um documento próprio: o treino que ele já tinha não é apagado, fica guardado.",
      ],
      passos: [
        "Na sua área, escolha o envio em lote.",
        "Marque os alunos que vão receber.",
        "Escolha o programa e a validade.",
        "Envie. Cada um recebe a sua cópia.",
      ],
      nota: "",
    },
    {
      t: "Acompanhar quem está treinando",
      p: [
        "O acompanhamento depende do consentimento do aluno. Com ele ligado, você vê os treinos dos últimos 7 e 30 dias, o último treino, as quatro últimas semanas, os dez treinos mais recentes com séries, volume, quilômetros e a maior carga, e o peso.",
        "O que você nunca vê: a localização, as fotos, as medidas que ele tirou sozinho e o diário alimentar dele. Isso é decisão de projeto e está escrito na política de privacidade.",
      ],
      passos: [
        "Abra a ficha do aluno na sua carteira.",
        "Veja os registros: o que ele fez e quando.",
        "Abaixo, os treinos que você já enviou, com a data de cada um.",
      ],
      nota: "Se o aluno não ligou o compartilhamento, a ficha dele mostra isso. Peça a ele, não há como ligar do seu lado — e é assim de propósito.",
    },
    {
      t: "Quem precisa de atenção hoje",
      p: [
        "O cartão \"🔔 Precisa de atenção hoje\" junta, por peso, quem merece uma mensagem sua: quem relatou dor, quem está com o treino vencido, quem mandou um recado, quem não treina há dias e quem está sem treino nenhum.",
        "É o cartão para abrir antes de atender: ele transforma uma carteira de trinta alunos em três ou quatro conversas que valem a pena hoje.",
      ],
      passos: [],
      nota: "",
    },
    {
      t: "Conversar com o aluno",
      p: [
        "Cada aluno tem um espaço de recados dentro do app. Você escreve, ele lê na tela inicial dele.",
      ],
      passos: [
        "Na ficha do aluno, abra a conversa de recados.",
        "Escreva (até mil letras) e envie.",
        "O aluno vê o recado novo assim que abrir o app.",
      ],
      nota: "Não há notificação com o app fechado. O recado aparece quando ele abre o Treino Livre — para algo urgente, use o WhatsApp.",
    },
    {
      t: "O retorno do treino",
      p: [
        "Quem tem vínculo ativo com você e ligou o compartilhamento recebe, no fim de cada treino, uma pergunta curta sobre como foi. A resposta vai junto do registro e aparece no seu acompanhamento.",
        "Não é nota de esforço de cada série: é o retorno do treino inteiro, uma vez só.",
      ],
      passos: [],
      nota: "",
    },
    {
      t: "Mensalidade, contrato e medidas",
      p: [
        "O app não cobra nem recebe por você. O que ele faz é guardar o controle: quanto o aluno paga, em que dia, o que já foi pago, o modelo de contrato que você usa, e as medidas que você anotou dele.",
      ],
      passos: [
        "Na ficha do aluno, abra o financeiro: valor, dia do vencimento, início e a sua chave Pix.",
        "Marque os meses conforme recebe. O resumo mostra quem está em aberto.",
        "No cartão do contrato, na sua área, escreva o seu modelo. Ele preenche sozinho o nome do aluno, o seu, o valor, o dia e a data.",
        "O aluno aceita o contrato dentro do app, e o aceite fica registrado com a data.",
        "Em \"Medidas do aluno\", anote o que você mediu.",
      ],
      nota: "Quem cobra o aluno é você, pelo seu próprio meio de pagamento. O Treino Livre não fica no meio dessa transação.",
    },
    {
      t: "A sua marca no app do aluno",
      p: [
        "Se o dono do app liberar para você, dá para pôr o seu nome, o seu logo e até cinco cores. O aluno passa a ver a sua marca na abertura, no alto da tela e no resumo do treino dele.",
        "O crédito do sistema fica sempre: a vinheta e o resumo continuam dizendo que o Treino Livre foi desenvolvido por Carlos Jr. Isso não se tira.",
      ],
      passos: [
        "Na sua área, abra o cartão da marca.",
        "Escreva o nome (até 40 letras) e envie um logo quadrado.",
        "Escolha de uma a cinco cores.",
        "Marque a caixa dizendo que você tem o direito de usar essa marca.",
        "Veja a prévia antes de valer para os alunos.",
      ],
      nota: "Logo de terceiro sem autorização não entra. A caixa que você marca é uma declaração sua.",
    },
    {
      t: "Levar a sua carteira para o ChatGPT ou o Claude",
      p: [
        "Há um botão que copia a sua carteira em texto, pronto para colar numa conversa com uma inteligência artificial. Vai só o primeiro nome e a inicial do sobrenome de cada aluno — nunca o nome inteiro, o e-mail ou o telefone.",
        "Serve para você pedir ajuda a pensar a semana. A decisão continua sua.",
      ],
      passos: [],
      nota: "",
    },
    {
      t: "O que o app não faz, e por quê",
      p: [
        "Não há aviso no celular do aluno com o app fechado: isso exigiria um servidor de notificações, que o projeto não tem.",
        "O limite de alunos do seu plano é do aplicativo, não do servidor. Ele organiza o seu trabalho; não é uma tranca.",
        "O app não prescreve exercício, não faz avaliação física e não libera ninguém para treinar. Essas palavras não aparecem em tela nenhuma, de propósito: quem responde por isso é você e, na parte da saúde, o médico do aluno.",
      ],
      passos: [],
      nota: "",
    },
  ],

  slides: [
    {
      t: "Treino Livre para treinadores",
      sub: "A sua carteira de alunos no celular",
      b: ["Ferramenta de registro e organização", "Quem monta o treino é você", "Em 15 minutos você está atendendo"],
      narra: "Bem-vindo ao Treino Livre. Este é o guia rápido para você, profissional de Educação Física, começar a atender os seus alunos pelo aplicativo. Em poucos minutos você vai ter a sua carteira montada, o treino chegando no celular de cada aluno e o acompanhamento do que eles realmente fizeram.",
    },
    {
      t: "O combinado",
      sub: "O que é o app, e o que é você",
      b: ["O app guarda, organiza e mostra", "Você monta, orienta e responde", "O registro no conselho é seu"],
      narra: "Antes de tudo, o combinado. O aplicativo guarda, organiza e mostra o que foi feito. Quem monta o treino, quem decide a carga e quem orienta é você, com o seu registro no conselho. O aplicativo não ocupa o seu lugar, e é assim de propósito.",
    },
    {
      t: "Passo 1 — Crie a sua conta",
      sub: "A mesma conta serve para treinar e para atender",
      b: ["Nome, e-mail e senha", "Aceite os termos e o aviso de saúde", "Responda as 7 perguntas de saúde"],
      narra: "Passo um: crie a sua conta. Nome, e-mail e uma senha. Aceite os termos de uso e o aviso de saúde, e responda as sete perguntas de saúde. Elas ficam só no seu aparelho. Depois é esperar a liberação: a tela confere sozinha e abre assim que estiver pronto.",
    },
    {
      t: "Passo 2 — Peça o acesso de profissional",
      sub: "Ajustes, o cartão de profissional",
      b: ["Escolha Profissional de Educação Física", "Nome, CREF, estado e WhatsApp", "Aceite as condições"],
      narra: "Passo dois: nos Ajustes, procure o cartão que diz: sou profissional de Educação Física, Nutrição ou academia. Escolha profissional de Educação Física, preencha o nome, o número do seu registro, o estado e o WhatsApp, e aceite as condições. O dono do aplicativo confere o seu registro no site do conselho e aprova.",
    },
    {
      t: "Passo 3 — Conheça a sua área",
      sub: "Os números são botões",
      b: ["Ativos, em dia, vencidos", "Sem treino, sumidos, sem registro", "Tocar num número filtra a lista"],
      narra: "Passo três: conheça a sua área. No alto estão os números da carteira: alunos ativos, em dia, com treino vencido, sem treino, sumidos há mais de uma semana. Cada número é um botão. Tocar nele filtra a lista de alunos logo abaixo, e o número e a lista sempre batem.",
    },
    {
      t: "Passo 4 — Convide os alunos",
      sub: "Um código de seis letras",
      b: ["Copie o convite e mande", "O aluno abre e se liga a você", "Vários de uma vez: cole a lista ou um arquivo"],
      narra: "Passo quatro: convide os alunos. Copie o convite, que traz um link e um código de seis letras, e mande pelo WhatsApp. O aluno abre, cria a conta dele e se liga a você. Se você está vindo de outro sistema com muitos alunos, cole a lista inteira ou escolha um arquivo, e o aplicativo monta um convite para cada um.",
    },
    {
      t: "Passo 5 — Monte o treino",
      sub: "Nas suas Fichas, como sempre",
      b: ["Exercícios, séries, repetições, descanso", "Observação em cada exercício", "Ficha no papel? Leia pela foto"],
      narra: "Passo cinco: monte o treino na aba Fichas, do seu jeito. Exercícios, séries, repetições, descanso e a observação que você quiser deixar em cada um. Se você já tem a ficha no papel ou num print, use a leitura pela foto: ela traz os exercícios e as séries para o editor, e nada é salvo sem você conferir.",
    },
    {
      t: "Passo 6 — Envie",
      sub: "Para um, ou para a turma",
      b: ["Escolha o programa e a validade", "30, 45, 60, 90 dias ou sem prazo", "Em lote: cada aluno recebe o seu"],
      narra: "Passo seis: envie. Abra a ficha do aluno, escolha qual dos seus programas vai, e marque a validade: trinta, quarenta e cinco, sessenta, noventa dias, ou sem prazo. Quando o mesmo treino serve para um grupo, use o envio em lote: cada aluno recebe o documento dele, e o treino anterior fica guardado.",
    },
    {
      t: "Passo 7 — Acompanhe",
      sub: "Só com o consentimento do aluno",
      b: ["Treinos de 7 e 30 dias, séries, volume, carga", "Nunca: localização, fotos, medidas e dieta", "O retorno do treino chega junto"],
      narra: "Passo sete: acompanhe. Com o consentimento do aluno ligado, você vê os treinos dos últimos sete e trinta dias, as séries, o volume, a maior carga e o peso. Você nunca vê a localização, as fotos, as medidas que ele tirou sozinho nem a alimentação dele. No fim de cada treino ele responde como foi, e a resposta chega no seu acompanhamento.",
    },
    {
      t: "O cartão de atenção",
      sub: "Por onde começar o dia",
      b: ["Dor relatada, treino vencido, recado novo", "Sem treinar, sem treino montado", "Três conversas que valem hoje"],
      narra: "Abra todo dia o cartão precisa de atenção hoje. Ele junta, por ordem de importância, quem relatou dor, quem está com o treino vencido, quem mandou um recado e quem não treina há dias. É o que transforma uma carteira de trinta alunos em três conversas que valem a pena hoje.",
    },
    {
      t: "O controle do seu trabalho",
      sub: "Mensalidade, contrato, medidas",
      b: ["Valor, dia e os meses pagos", "Modelo de contrato que o aluno aceita", "Medidas do aluno"],
      narra: "O aplicativo também guarda o controle do seu trabalho: o valor que cada aluno paga, o dia do vencimento, os meses já pagos, o seu modelo de contrato, que o aluno aceita dentro do aplicativo, e as medidas que você anotou. O aplicativo não cobra nem recebe no seu lugar: quem cobra é você.",
    },
    {
      t: "A sua marca",
      sub: "Se o dono liberar para você",
      b: ["Nome, logo e até cinco cores", "O aluno vê a sua marca no app dele", "O crédito do sistema permanece"],
      narra: "Se o dono do aplicativo liberar para você, dá para pôr o seu nome, o seu logo e até cinco cores. O aluno passa a ver a sua marca na abertura, no alto da tela e no resumo do treino. O crédito de quem desenvolveu o sistema permanece, e isso não se tira.",
    },
    {
      t: "O que o app não faz",
      sub: "Dito com todas as letras",
      b: ["Sem aviso com o app fechado", "O limite de alunos organiza, não tranca", "Não prescreve, não avalia, não libera"],
      narra: "E o que o aplicativo não faz, dito com todas as letras: não avisa o aluno com o aplicativo fechado, porque isso exigiria um servidor que o projeto não tem. O limite de alunos organiza o seu trabalho, não é uma tranca. E ele não prescreve exercício, não faz avaliação e não libera ninguém para treinar. Quem responde por isso é você, e na saúde, o médico do aluno.",
    },
    {
      t: "Comece agora",
      sub: "Quinze minutos",
      b: ["Conta, pedido de acesso, aprovação", "Primeiro convite", "Primeiro treino enviado"],
      narra: "É isso. Crie a conta, peça o acesso de profissional, mande o primeiro convite e envie o primeiro treino. Em quinze minutos você está atendendo pelo Treino Livre. Bom trabalho.",
    },
  ],
};
