# Matriz de requisitos: Treino Livre para profissionais e alunos

Conferência do pedido "Treino Livre Coach" (28/11/2026) contra o que o app tem.
Atualize a cada versão: é o que deixa outra sessão continuar daqui.

**Legenda**: ✅ feito e testado (teste automático e no navegador com o Firebase
de mentira) · 🟡 feito, falta validar no Firebase de verdade ou num celular ·
⏳ planejado, cabe no projeto · ⛔ bloqueado (o motivo está na linha).

**As regras que mandam aqui** (ver `CLAUDE.md`): sem etapa de build, sem
servidor próprio (só o Firebase do login, no plano Spark), o app web é o mesmo
no Android e no iPhone, e o app não orienta treino nem dieta: quem orienta é o
profissional com CREF (Lei 9.696/1998) ou o nutricionista (Lei 8.234/1991).
Por isso o pedido de "backend relacional, mídia privada, webhooks, MCP" é uma
mudança de arquitetura que **precisa da decisão e do dinheiro do dono**, e
não foi feita por conta própria.

## 1. Inspeção

| Item | Estado | Onde |
|---|---|---|
| Inspeção do projeto, preservar o que existe | ✅ | ponto de volta: ramo `checkpoint-antes-profissional` (versão 2026-11-28z) |
| Área separada de quem treina sozinho | ✅ | `config/acesso.modoProf` (desligada até o dono ligar), `SecaoProfAluno` |

## 2. Usuários e organizações

| Item | Estado | Observação |
|---|---|---|
| Perfil profissional com CREF, aprovação pelo dono | 🟡 | `profissionais/`, regras v10 publicadas em 29/11 e conferidas (`prova-regras-prof.js`) |
| Nutricionista com CRN, parte de nutrição com chave própria | 🟡 | 2026-11-29a, regras v10 |
| Quem monta cada parte: o Jarvis (o app) ou o profissional, chave do dono | ✅ | 2026-11-29b |
| O dono vê o jeito de cada pessoa (sempre, treinador, nutricionista, os dois, profissional) | ✅ | 2026-11-29e |
| Aluno com vínculos separados com profissionais diferentes | 🟡 | `vinculos/{prof}_{aluno}` |
| Convite seguro, sem duplicar vínculo | ✅ | código de 6 letras; id do vínculo é prof_aluno |
| Isolamento: cada um vê só o que é seu | 🟡 | regras v8/v9 + `firebase-falso.js` que as imita |
| Organizações (estúdio/academia), unidades, papéis (admin, nutricionista, recepção) | ⏳ | cabe no Firestore: `organizacoes/`, membros com papel; é a próxima peça grande |
| Profissional em várias organizações | ⏳ | depende do item acima |

## 3. Prescrição e execução

| Item | Estado | Observação |
|---|---|---|
| Biblioteca pesquisável (músculo, equipamento, modalidade) | ✅ | 299 exercícios, `buscarExercicios`, filtros |
| Exercícios próprios com foto | ✅ | `customEx`, foto do aparelho |
| Vídeo próprio do profissional | ⛔ | guardar vídeo precisa do Firebase Storage (plano pago Blaze) |
| Séries, reps, carga, tempo, distância, descanso | ✅ | ficha e sessão |
| Aquecimento, bi-set/tri-set, drop-set | ✅ | |
| Circuitos, AMRAP/EMOM, aulas guiadas | ✅ | treino funcional e aulas (`AULAS`) |
| RPE/RIR por série | ⛔ | decisão do dono: "só séries e repetições" (`rir` tirado em 2026-11-25d) |
| Cadência, % de 1RM, rest-pause, pirâmide como campo | ⏳ | hoje vão na observação do exercício |
| Modelos, cópia entre alunos | ✅ | as Fichas do profissional viram o envio |
| Envio em lote com revisão individual | ✅ | 2026-11-28zc |
| Periodização | ✅ | mesociclo de 5 semanas, ajuste automático |
| Validade por data | ✅ | 30/45/60/90 dias ou sem prazo |
| Validade por número de sessões | ⏳ | |
| Versão: alterar depois não reescreve o enviado | ✅ | cada envio é um documento novo; o histórico do aluno é separado |
| Treino do dia, última carga, cronômetro, substituição, retomada | ✅ | app de sempre |
| Prescrito separado do executado | ✅ | `entregas/` × `historico` |
| Retorno do aluno depois do treino | ✅ | 2026-11-28zc (fácil, na medida, pesado, dor) |

## 4. Offline

| Item | Estado | Observação |
|---|---|---|
| Fichas e treino sem internet, sobrevive a reinício | ✅ | localStorage, service worker, `treinolivre:relogios` |
| Sincroniza sem duplicar | ✅ | ids estáveis; vistos no relógio e no bolso |
| Revogação de acesso | 🟡 | porteiro confere a cada 15 min; sem rede vale 7 dias |

## 5. Avaliações e evolução

| Item | Estado | Observação |
|---|---|---|
| PAR-Q com versão e registro | ✅ | `PRONTIDAO` |
| Medidas, fotos, evolução de carga e volume | ✅ | Corpo, Evolução, Números |
| Avaliação física/postural feita pelo profissional | ⏳ | só como registro do profissional; o app não avalia (regra legal) |
| Fórmulas com fonte e testes | ✅ | Balance, corrida, descanso (fontes na tela) |
| Vídeo do aluno com comentário por tempo | ⛔ | Storage pago e mídia privada |

## 6. Alimentação e hábitos

| Item | Estado | Observação |
|---|---|---|
| Diário, porções, macros, água, receitas, foto | ✅ | Body Balance |
| Foto lida pela IA, editável, com incerteza | ✅ | Gemini pelo Firebase AI Logic |
| Rótulo pela foto | ✅ | |
| Código de barras | 🟡 | 2026-11-28zc, Open Food Facts (não alcançado pela sessão na nuvem) |
| Metas e orientação do nutricionista, com autoria e validade | 🟡 | 2026-11-29a: entram no Body Balance do paciente; parte com chave própria; regras v10 |
| Sono, recuperação, hábitos | ✅ | Conexão Saúde, nota do dia |

## 7. Comunicação e agenda

| Item | Estado | Observação |
|---|---|---|
| Recados de texto profissional ↔ aluno | 🟡 | 2026-11-28zc, regras v9 (o dono publica) |
| Áudio, foto, vídeo e documento no chat | ⛔ | Storage pago |
| Grupos | ✅ | Desafio entre amigos (ranking, mural, reações) |
| Push com o app fechado, e-mail | ⛔ | precisa de servidor (Cloud Functions = plano pago) |
| Agenda, turmas, capacidade, lista de espera | ⏳ | cabe no Firestore; a vaga disputada precisa de transação (dá por REST) |
| Aulas gravadas por plano | ⛔ | vídeo hospedado (Storage pago ou link do YouTube não listado) |

## 8. Negócio e cobrança

| Item | Estado | Observação |
|---|---|---|
| Assinatura do profissional no app | 🟡 | planos Start/Pro/Equipe/Sem limite, marcados à mão pelo dono |
| Pix com código do BC e comprovante | ✅ | cobrança dos alunos do app |
| Cartão, boleto, recorrência, webhooks | ⛔ | provedor de pagamento + servidor para o webhook |
| Pagamentos dos alunos ao profissional | ⏳ | hoje é controle (`vinculo.ate`); cobrança de verdade depende do item acima |
| Painel de receita | ✅ | `HistoricoPagamentos` (do dono) |

## 9. IA e MCP

| Item | Estado | Observação |
|---|---|---|
| Resumo da carteira para colar no ChatGPT/Claude | ✅ | só o primeiro nome e a inicial |
| Ler ficha de papel ou print (com revisão) | ✅ | `LerFichaIA` |
| Assistente que consulta a carteira | ⏳ | possível no app com o Gemini (custo por pedido) |
| Servidor MCP para Claude e ChatGPT | ⛔ | precisa de servidor próprio autenticado |

## 10. Diferenciais

| Item | Estado |
|---|---|
| Contagem pela câmera, enquadramento, baixa confiança, manual | ✅ |
| Registro por voz com confirmação | ✅ |
| Relógio, Conexão Saúde, cinta, esteira | ✅ (o relógio 🟡) |
| Substituição por aparelho ocupado, pouco tempo | ✅ |
| "Precisa de atenção hoje" com motivo | ✅ 2026-11-28zc |
| Marca própria do profissional (nome e logo no app dos alunos, com o crédito do Treino Livre) | 🟡 2026-11-29f, regras v11 |
| Marca própria por organização (academia com vários profissionais) | ⏳ |
| Exportar e restaurar | ✅ backup em arquivo |
| Importar de outro sistema (alunos em lote, treinos e comida em CSV, planilha aberta do Treino Livre) | 🟡 2026-11-29g, semiautomático (arquivo) |

## O que destrava o resto

Quase tudo o que está ⛔ cai em três decisões do dono:

1. **Firebase Blaze** (pago por uso, com teto de gasto): destrava Storage
   (vídeo, áudio, foto no chat, aulas), Cloud Functions (push, webhook de
   pagamento, servidor MCP).
2. **Provedor de pagamento** (Mercado Pago, Asaas, Pagar.me...) para cartão,
   boleto e recorrência, com o webhook numa Cloud Function.
3. **Organizações**: o desenho de estúdio/academia com papéis. Cabe no plano
   de hoje; é o próximo passo grande sem custo.
