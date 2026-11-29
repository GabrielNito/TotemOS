# Identidades e permissões da v1

**Anexo da [ADR 0002](../0002-dominio-multicanal-v1.md) · Proposed**

## Fronteiras de identidade

| Entrada | Identidade aprovada e responsabilidade |
| --- | --- |
| Dashboard | Conta individual da pessoa, vinculada ao negócio e às operações autorizadas. A API verifica permissões administrativas e operacionais. O vínculo individual permite atribuir alteração e revogação auditáveis. |
| Operations App | Equipamento pareado define dispositivo, escopo, modos permitidos e modo inicial. Operador autentica seu perfil individual por PIN e mantém uma sessão humana distinta. Cada comando operacional exige o operador e o equipamento adequados à operação e ao modo. Trocar para um modo permitido só muda a superfície de trabalho. |
| Totem em quiosque | Identidade restrita do dispositivo de autoatendimento. Pode criar e recuperar compra sob seu escopo, sem poderes humanos de cozinha, caixa, gestão ou finanças. Sessão do consumidor não herda a próxima compra. |
| Consumer Web e POS | Consumidor pode comprar sem conta. No POS, operador autenticado cria venda assistida ou recupera intenção existente com autorização. A origem da intenção e a autoria de um recebimento no caixa permanecem distintas. |
| Painel público | Projeção somente leitura, opcional, sem login. Mostra senhas e estados públicos previstos. IDs internos, nomes, objetos da compra, valores, dados de contato e tokens privados ficam fora da projeção pública. |
| Serviços internos e provedor | Credencial do provedor identifica a conta e a origem da evidência. Um serviço interno tem escopo explícito por comando e por ambiente. A rota comercial verifica prova financeira e beneficiário. Serviço automático de estorno tem capacidade própria e restrita. |

A identidade econômica, a pessoa, o equipamento e o modo são eixos independentes. A autoria na trilha identifica a credencial autenticada. A equipe pode compartilhar um PIN ou deixar uma sessão aberta, de modo que auditoria por si só não prova quem estava fisicamente diante do equipamento.

## RBAC personalizável

Produto aprovou os papéis padrão Proprietário, Gerente, Caixa, Cozinha e Retirada, acúmulo de papéis, personalização por papel/pessoa e vínculo com uma ou mais operações. A matriz indica poderes iniciais. Uma permissão configurável segue os limites de delegação e o escopo. Capacidades protegidas e ações sensíveis usam guardas próprias.

| Ação | Proprietário | Gerente | Caixa | Cozinha | Retirada |
| --- | --- | --- | --- | --- | --- |
| Administrar assinatura e conexão financeira | Protegida | — | — | — | — |
| Gerir catálogo, operações, política de demanda e estoque | Padrão | Padrão no escopo | — | — | — |
| Registrar venda assistida | Padrão | Padrão no escopo | Padrão | — | — |
| Registrar progresso de preparo e marcar pronto | Padrão | Padrão no escopo | — | Padrão | — |
| Confirmar entrega | Padrão | Padrão no escopo | — | — | Padrão |
| Confirmar recebimento presencial, conciliar valores, delegar poder ou executar ações financeiras humanas | Permissão e guarda específicas | Somente se explicitamente autorizado pela política | Somente recebimento presencial se concedido e auditado | — | — |

A alteração operacional de demanda por gestor pressupõe permissão. A aprovação de produto para esse controle não modifica o requisito atual de DONO/PIN para ações sensíveis. TotemOS continua verificando tais requisitos conforme norma vigente até a revisão específica. A [TOT-27][i27] e a [TOT-37][i37] detalham criação/edição de papéis customizados, a experiência de configuração, gestão de credencial e escopos delegáveis. A [TOT-45][i45] define os recebimentos presenciais.

**Precedência candidata.** Começar sem permissão. Verificar identidade, vínculo vigente, negócio, operação, dispositivo e modo para a ação. Aplicar guardas protegidas de estado, credencial ou autoridade antes de combinar papéis/overrides. Somar permissões dos papéis aplicáveis naquele escopo e considerar negações explícitas. Para o override individual, `HERDAR` conserva a avaliação, `PERMITIR` adiciona uma capacidade delegável e `NEGAR` retira. A negação explícita aplicável prevalece, inclusive sobre allow acumulado. Override permanece limitado à ação, ao escopo e às guardas. A precedência é proposta para revisão, e não muda os papéis do P0. O backend revalida tudo para leituras privadas e comandos autorizados. UI representa a permissão efetiva e sua origem.

**Limites de delegação.** Proposta de impedir que um gerente eleve o próprio poder, conceda acima do que pode delegar, alcance outra operação ou remova o último proprietário. Separar capacidade de executar de capacidade de delegar. Tratar a última propriedade e concessão concorrente na transação. Registrar quem alterou, escopo, antes/depois, motivo, versão e instante. Invalidar ou revalidar sessões já emitidas após downgrade, mudança de escopo ou revogação, inclusive diante de resposta de login anterior ou troca de operação.

## PIN individual e sessão operacional

O PIN individual do funcionário pertence a seu vínculo humano. O PIN bcrypt do DONO continua a proteger as ações especificadas no [contrato vigente](../../contratos/configuracoes-estabelecimento.md) e na [liberação DEMO](../../contratos/liberacao-demo.md). Uma credencial não substitui a outra.

Proposta de autenticar PIN no backend, com verificador seguro, prevenção de PIN trivial e limitação de tentativas por identidade/dispositivo conforme ameaça e ambiente. O valor fica fora de logs, projeções e respostas de gestão. Recuperação e reset em canal autorizado, sem revelar PIN anterior. A sessão operacional permite atuação sem pedir PIN a cada toque. Vincular operador, dispositivo, negócio, escopo de operação, geração e política vigente. Indicar operador ativo e permitir troca rápida. Troca ou bloqueio da sessão invalida o contexto anterior para novos comandos e impede que respostas de sessão superada reativem perfil. Revogação de operador e dispositivo são independentes.

Sessão curta, bloqueio por inatividade e autenticação reforçada para ações sensíveis são propostas. TTL, tentativas, mecanismo de recuperação, reautenticação forte e armazenamento seguro precisam de aceite técnico. Aprovação pontual é candidata, vinculada à ação, recurso, operação e aprovador elegível, de uso único, sem promoção permanente do caixa. Nenhum modo equivale a aprovação de estorno manual. A [TOT-32][i32] avalia a UX de troca e bloqueio; a [TOT-46][i46] delimita cancelamento/estorno humanos.

## Exceção financeira automática para a Alpha

A decisão de produto permite ao backend solicitar **apenas estorno integral automático** por impossibilidade objetiva de atender uma compra confirmada ou por recebimento excedente comprovadamente duplicado. A aprovação arquitetural e atualização versionada da norma DONO/PIN são condições anteriores à implementação. Esta proposta não concede autoridade em produção, nem substitui o PIN vigente.

| Passo | Autoridade e limite |
| --- | --- |
| Registrar obrigação | Núcleo do domínio, com pagamento verificado, referência, beneficiário, moeda, valor e razão objetiva. Pode existir sem Order. Se houve duplicidade, identificar a cobrança excedente e conservar o pedido/pagamento original. |
| Solicitar devolução | Serviço com capacidade restrita à obrigação elegível, com a mesma identidade em replay, valor integral e escopo de conta/ambiente. Sem esperar PIN nessas exceções somente após a revisão normativa. Estorno manual, contestação e estado indeterminado seguem caminho próprio. |
| Registrar resultado | Evidência autoritativa do provedor confirma execução. Timeout mantém estado recuperável. Motivo, solicitação, resposta e falha têm trilhas separadas. Revisão humana autorizada resolve exceções de conciliação com política própria. |

A [TOT-64][i64] testa a exceção em sandbox e bloqueia a TOT-25. A [TOT-46][i46] conserva os fluxos humanos e demais condições multicanal.

## Identificação, acompanhamento e retirada

Nome é opcional no QR/POS e configurável no quiosque. Telefone e e-mail são opcionais quando necessários para uma finalidade explícita. Requisito financeiro do provedor é condicionante da TOT-9; TotemOS não torna conta ou contato condição geral para comprar.

- **QR de operação.** Identifica a vitrine pública estável e resolve sessão apta no backend. Pode usar URL HTTPS compatível com direcionamento nativo futuro e fallback web. Sem sessão de vendas, informar indisponibilidade. Mostrar cardápio fora do horário depende da UX aprovada.
- **Acompanhamento privado.** UUID interno, senha humana e token opaco cumprem funções distintas. O token autoriza apenas a leitura de uma intenção e seu pedido associado, com escopo tenant/operação/sessão e política de validade/retorno. Leitura cobre pagamento em trânsito, preparo, entrega, impossibilidade e devolução, inclusive depois de encerrar a sessão. Quiosque transfere por link/QR para o celular e limpa contexto para o próximo atendimento sem descartar tentativa incerta.
- **Leitura no caixa e retirada.** Caixa precisa de identidade e permissão para consultar/finalizar intenção recuperada. QR de identificação não concede mutação. Retirada permanece autenticada e exige verificação proporcional ao risco, com formato e prova ainda em discussão. Um comando confirmado de entrega é a autoridade da retirada. Senha pública isolada não confirma retirada nem dá acesso ao pedido privado.
- **Privacidade.** Restringir dados de identificação e contato ao mínimo requerido por ação. Propor tokens imprevisíveis, armazenamento protegido, limites de tentativa e proteção contra exposição em logs/cache/referrer. Definir retenção/revogação, acesso após encerramento e visibilidade por papel. O IP é sinal de abuso, sem representar a identidade do consumidor.

[TOT-10][i10] · [TOT-17][i17] · [TOT-23][i23] · [TOT-40][i40] · [TOT-44][i44]

[i27]: https://linear.app/totem-os/issue/TOT-27/definir-permissoes-e-delegacao-por-negocio-e-operacao
[i37]: https://linear.app/totem-os/issue/TOT-37/implementar-gestao-de-funcionarios-e-permissoes-na-dashboard
[i45]: https://linear.app/totem-os/issue/TOT-45/implementar-autorizacao-de-pagamentos-presenciais-e-integracao-com
[i32]: https://linear.app/totem-os/issue/TOT-32/revisar-visualizacoes-e-experiencia-operacional-do-kds
[i46]: https://linear.app/totem-os/issue/TOT-46/implementar-cancelamento-estorno-e-tratamento-de-pagamentos-tardios
[i64]: https://linear.app/totem-os/issue/TOT-64/garantir-seguranca-financeira-minima-da-alpha-pagamentos-tardios-e
[i10]: https://linear.app/totem-os/issue/TOT-10/definir-jornada-mobile-do-qr-ordering-e-estados-de-checkout
[i17]: https://linear.app/totem-os/issue/TOT-17/proteger-contratos-publicos-e-isolamento-entre-operacoes
[i23]: https://linear.app/totem-os/issue/TOT-23/implementar-acompanhamento-recuperavel-e-qr-do-pedido
[i40]: https://linear.app/totem-os/issue/TOT-40/liberar-totem-para-atendimentos-consecutivos-e-transferir
[i44]: https://linear.app/totem-os/issue/TOT-44/implementar-leitura-de-qr-e-pagamento-de-pedidos-pendentes-no-caixa
