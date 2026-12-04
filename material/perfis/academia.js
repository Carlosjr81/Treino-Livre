// Manual, apresentação e vídeo da ACADEMIA.
// Regras: nunca "avaliação física"; a academia entra pelo responsável técnico
// com CREF; o app não faz financeiro de mensalidade de academia nem contrato.
module.exports = {
  id: "academia",
  nome: "Academia",
  titulo: "Manual da academia",
  subtitulo: "Alunos, grade de aulas e presença no Treino Livre",
  publico: "Para donos e responsáveis técnicos de academia.",
  cor: "#F58529",
  corTexto: "#C2410C",

  capitulos: [
    {
      t: "O que a academia ganha",
      p: [
        "A academia entra no Treino Livre para três coisas: ter os alunos ligados a ela, divulgar a grade de aulas com reserva de vaga, e acompanhar a presença de quem frequenta.",
        "O aluno que se liga à sua academia passa a ver, na tela inicial dele, um cartão com o nome dela, o endereço, o horário, as aulas do dia e o recado que você escreveu.",
      ],
      passos: [],
      nota: "Os treinadores da academia continuam sendo profissionais com CREF, cada um com a sua área. A academia é o guarda-chuva.",
    },
    {
      t: "Quem responde pela academia",
      p: [
        "O cadastro da academia pede um responsável técnico com CREF. É a regra da profissão, e o app segue: a academia não é uma categoria à parte da orientação de exercício — ela entra pelo profissional que responde por ela.",
      ],
      passos: [],
      nota: "Tenha o nome e o número do CREF do responsável técnico em mãos antes de começar.",
    },
    {
      t: "Criar a conta e pedir o acesso",
      p: [],
      passos: [
        "Abra o Treino Livre e crie a conta: nome, e-mail e senha.",
        "Aceite os termos e o aviso de saúde, e responda as 7 perguntas de saúde.",
        "Nos Ajustes, abra o cartão \"🎓 Sou profissional (Educação Física, Nutrição ou academia)\".",
        "Escolha \"🏢 Academia\".",
        "Preencha o nome da academia, o nome do responsável técnico, o CREF dele, a UF e o WhatsApp.",
        "Aceite as condições da academia e envie o pedido.",
      ],
      nota: "O dono do app confere o registro do responsável no site do CONFEF antes de aprovar.",
    },
    {
      t: "A grade de aulas",
      p: [
        "A grade é a tabela das suas aulas: o nome da aula, o dia da semana, o horário, o professor e quantas vagas tem.",
        "O aluno ligado à academia vê as aulas do dia na tela inicial dele e pode reservar a vaga com um toque.",
      ],
      passos: [
        "Na sua área, abra o cartão da grade de aulas.",
        "Escreva a grade: cada aula com nome, dia, hora, professor e vagas.",
        "Salve. A grade aparece na hora para os alunos ligados.",
      ],
      nota: "Mudou um horário? Edite a grade. O que o aluno vê é sempre a versão de agora.",
    },
    {
      t: "O mural e os dados da academia",
      p: [
        "O mural é o recado que todo aluno ligado à academia vê. Serve para feriado, manutenção, aula extra, promoção de horário.",
        "Junto do mural ficam o endereço e o horário de funcionamento.",
      ],
      passos: [
        "Na sua área, abra o cartão do mural.",
        "Escreva o recado, o endereço e o horário.",
        "Salve.",
      ],
      nota: "O recado aparece quando o aluno abre o app. Não há notificação com o app fechado.",
    },
    {
      t: "Presença e check-in",
      p: [
        "Quando o aluno chega, ele toca em \"📍 Cheguei: fazer o check-in\" na tela dele. Não há catraca nem leitor: é a palavra dele.",
        "Na sua área, o cartão de presença mostra os check-ins, as reservas de aula e a frequência dos últimos trinta dias.",
      ],
      passos: [],
      nota: "O check-in é um registro de frequência para você acompanhar quem está vindo — não é controle de acesso à porta.",
    },
    {
      t: "A carteira de alunos",
      p: [
        "Os alunos ligados à academia aparecem numa carteira, com os mesmos números e filtros da do treinador: ativos, em dia, sem treino, sumidos há mais de sete dias.",
        "Os treinadores da academia podem enviar treino aos alunos, cada um na sua própria área.",
      ],
      passos: [
        "Abra a carteira e toque num número para filtrar a lista.",
        "Abra a ficha de um aluno para ver os registros dele.",
        "Baixe a lista em planilha quando precisar.",
      ],
      nota: "Com o consentimento do aluno, você vê o que ele treinou. Sem ele, só o vínculo. A decisão é do aluno.",
    },
    {
      t: "Convidar os alunos",
      p: ["Igual ao do treinador: um código de seis letras e um link."],
      passos: [
        "Copie o convite na sua área.",
        "Mande no grupo da academia, imprima o código na recepção, ou cole a lista de alunos para o app montar um convite para cada um.",
        "O aluno abre, cria a conta e se liga à academia.",
      ],
      nota: "",
    },
    {
      t: "Mensalidade, contrato e medidas",
      p: [
        "O mesmo controle do treinador está aqui: o valor que cada aluno paga, o dia, os meses pagos, o modelo de contrato que ele aceita no app, e as medidas que você anotou.",
        "O app não cobra, não recebe e não emite nada. Ele guarda o controle para você conferir.",
      ],
      passos: [],
      nota: "O sistema financeiro e o contrato da academia continuam sendo os seus. Isto aqui é um apoio, não um substituto.",
    },
    {
      t: "A marca da academia",
      p: [
        "Se o dono do app liberar, a academia põe o nome, o logo e até cinco cores, e os alunos ligados passam a ver a marca dela na abertura, no alto da tela e no resumo do treino.",
        "O crédito de quem desenvolveu o sistema permanece em todos os lugares.",
      ],
      passos: [],
      nota: "",
    },
    {
      t: "O que o app não faz",
      p: [
        "Não controla a catraca nem a porta.",
        "Não emite boleto, nota fiscal nem recibo.",
        "Não faz avaliação física. A tela de medidas chama-se \"Medidas do aluno\", e é registro do que o profissional mediu.",
        "Não avisa o aluno com o app fechado.",
      ],
      passos: [],
      nota: "",
    },
  ],

  slides: [
    { t: "Treino Livre para academias", sub: "Alunos, aulas e presença",
      b: ["A sua academia na tela do aluno", "Grade de aulas com reserva", "Check-in e frequência"],
      narra: "Bem-vindo ao Treino Livre. Este é o guia para a sua academia. Com ele, os seus alunos ficam ligados a ela, veem a grade de aulas e reservam vaga, fazem check-in ao chegar, e você acompanha a frequência de todo mundo numa tela só." },
    { t: "Quem responde", sub: "O responsável técnico com CREF",
      b: ["A academia entra pelo profissional", "Nome e registro em mãos", "Os treinadores têm a área deles"],
      narra: "Primeiro, quem responde. O cadastro da academia pede um responsável técnico com registro no conselho. É a regra da profissão, e o aplicativo segue. Tenha o nome e o número do registro dele em mãos antes de começar. Os treinadores da academia continuam cada um com a sua própria área." },
    { t: "Passo 1 — Conta e pedido", sub: "Ajustes, o cartão de profissional",
      b: ["Crie a conta comum", "Escolha Academia", "Nome da academia, responsável e CREF"],
      narra: "Passo um: crie a conta comum do aplicativo e, nos Ajustes, abra o cartão de profissional. Escolha academia, preencha o nome dela, o nome do responsável técnico, o registro dele e o WhatsApp. Aceite as condições e envie. O dono do aplicativo confere e aprova." },
    { t: "Passo 2 — Monte a grade", sub: "As suas aulas, na tela do aluno",
      b: ["Nome, dia, hora, professor, vagas", "O aluno vê as aulas do dia", "Reserva com um toque"],
      narra: "Passo dois: monte a grade de aulas. Cada aula com nome, dia da semana, horário, professor e quantas vagas tem. O aluno ligado à academia passa a ver as aulas do dia na tela inicial dele e reserva a vaga com um toque." },
    { t: "Passo 3 — O mural", sub: "Recado, endereço e horário",
      b: ["Feriado, manutenção, aula extra", "O aluno vê ao abrir o app", "Endereço e horário junto"],
      narra: "Passo três: escreva o mural. É o recado que todo aluno ligado à academia vê: feriado, manutenção, aula extra. Junto dele ficam o endereço e o horário de funcionamento. O recado aparece quando o aluno abre o aplicativo." },
    { t: "Passo 4 — Convide os alunos", sub: "Um código de seis letras",
      b: ["Mande no grupo ou imprima na recepção", "Cole a lista: um convite para cada um", "Ele se liga à academia"],
      narra: "Passo quatro: convide os alunos. Copie o convite, mande no grupo da academia ou deixe o código impresso na recepção. Se você tem a lista de alunos, cole ela inteira e o aplicativo monta um convite para cada um." },
    { t: "Passo 5 — Presença", sub: "Cheguei: fazer o check-in",
      b: ["Sem catraca: é a palavra do aluno", "Check-ins e reservas", "Frequência de 30 dias"],
      narra: "Passo cinco: a presença. Quando o aluno chega, ele toca em cheguei, fazer o check-in. Não há catraca nem leitor: é a palavra dele. Na sua área você vê os check-ins, as reservas de aula e a frequência dos últimos trinta dias." },
    { t: "A carteira", sub: "Os mesmos números do treinador",
      b: ["Ativos, em dia, sem treino, sumidos", "Tocar no número filtra a lista", "Planilha para baixar"],
      narra: "A carteira de alunos tem os mesmos números e filtros da do treinador: ativos, em dia, sem treino, sumidos há mais de uma semana. Tocar num número filtra a lista, e dá para baixar tudo em planilha quando precisar." },
    { t: "O controle", sub: "Mensalidade, contrato, medidas",
      b: ["Valor, dia e meses pagos", "Contrato aceito no app", "Medidas do aluno"],
      narra: "O aplicativo guarda também o valor que cada aluno paga, o dia do vencimento, os meses já pagos, o seu modelo de contrato, que o aluno aceita dentro do aplicativo, e as medidas que o profissional anotou. É um apoio ao seu controle, não um substituto do seu sistema." },
    { t: "O que o app não faz", sub: "Dito com todas as letras",
      b: ["Não controla catraca nem porta", "Não emite boleto, nota ou recibo", "Não faz avaliação física"],
      narra: "E o que o aplicativo não faz: não controla a catraca nem a porta, não emite boleto, nota fiscal nem recibo, e não faz avaliação física. A tela de medidas é registro do que o profissional mediu. E ele não avisa o aluno com o aplicativo fechado." },
    { t: "Comece agora", sub: "Vinte minutos",
      b: ["Conta e pedido de acesso", "Grade e mural", "Primeiro convite"],
      narra: "É isso. Crie a conta, peça o acesso de academia, monte a grade, escreva o mural e mande o primeiro convite. Em vinte minutos a sua academia está no celular dos alunos. Bom trabalho." },
  ],
};
