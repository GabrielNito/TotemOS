# Identidades e permissões da v1

**Anexo da [ADR 0002](../0002-dominio-multicanal-v1.md) · Decisões da v1**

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

A API calcula a permissão efetiva nesta ordem:

1. Validar identidades, vínculo vigente, negócio, operação, dispositivo e modo aplicáveis. Aplicar guardas de segurança, estado, credencial reforçada e autoridade exclusiva. Qualquer falha veta a ação.
2. Considerar apenas papéis e regras individuais aplicáveis à ação e ao escopo. Uma negação explícita aplicável veta tanto concessões por papel quanto concessões individuais.
3. Na ausência de veto, combinar as permissões concedidas pelos papéis aplicáveis e as concessões individuais delegáveis. `HERDAR` conserva a avaliação dos papéis, `PERMITIR` só concede capacidade delegável e `NEGAR` é veto explícito. Sem concessão, negar.

**Delegação e revogação.** Executar e delegar são poderes distintos. O backend impede autoelevação, concessão além do poder delegável, alcance fora da operação autorizada e remoção do último proprietário. Proteger poderes exclusivos do proprietário. Tratar alterações concorrentes com as mesmas guardas no commit. Registrar autoria autenticada, escopo, antes/depois, motivo e instante. Revogação ou redução de escopo deve valer também para sessões emitidas. TOT-27/37 definem representação, política de concessão, auditoria, invalidação ou revalidação e UX.

## PIN individual e sessão operacional

O PIN individual do funcionário pertence a seu vínculo humano. O PIN bcrypt do DONO continua a proteger as ações especificadas no [contrato vigente](../../contratos/configuracoes-estabelecimento.md) e na [liberação DEMO](../../contratos/liberacao-demo.md). Uma credencial não substitui a outra.

Autenticar PIN no backend, com verificador seguro, prevenção de PIN trivial e limitação de tentativas por identidade/dispositivo conforme ameaça e ambiente. O valor fica fora de logs, projeções e respostas de gestão. Recuperação e reset em canal autorizado, sem revelar PIN anterior. A sessão operacional permite atuação sem pedir PIN a cada toque. Vincular operador, dispositivo, negócio, escopo de operação, geração e política vigente. Indicar operador ativo e permitir troca rápida. Troca ou bloqueio da sessão invalida o contexto anterior para novos comandos e impede que respostas de sessão superada reativem perfil. Revogação de operador e dispositivo são independentes.

A sessão operacional deve expirar ou bloquear por inatividade, e ações humanas sensíveis exigem autenticação reforçada conforme política versionada. TOT-27/37 definem TTL, limites de tentativas, recuperação, reautenticação, armazenamento e revogação efetiva entre réplicas. Eventual aprovação pontual para o caixa segue em avaliação nessas issues, com decisão humana e limites de ação, escopo e uso. Modo gerente por si só não autoriza estorno manual. A [TOT-32][i32] detalha a UX de troca e bloqueio. A [TOT-46][i46] delimita cancelamento e devolução humanos.

## Exceção financeira automática da v1

A arquitetura aceita permite ao backend solicitar **estorno integral automático** somente por impossibilidade objetiva de atender uma compra confirmada ou por recebimento excedente comprovadamente duplicado. TOT-64 deve formalizar a regra em contrato versionado e atualizar a norma DONO/PIN antes da implementação. O P0 preserva DONO/PIN e a liberação DEMO isolada. A habilitação comercial depende da comprovação por meio na TOT-9 e da homologação aplicável.

| Passo | Autoridade e limite |
| --- | --- |
| Registrar obrigação | Núcleo do domínio, com pagamento verificado, referência, beneficiário, moeda, valor e razão objetiva. Pode existir sem Order. Se houve duplicidade, identificar a cobrança excedente e conservar o pedido/pagamento original. |
| Solicitar devolução | Serviço com capacidade restrita à obrigação elegível, com a mesma identidade em replay, valor integral e escopo de conta/ambiente. A capacidade interna dispensa DONO/PIN apenas nesses dois casos, após atualização normativa. O fluxo humano mantém permissões específicas e autenticação reforçada. Contestação e estado indeterminado seguem conciliação própria. |
| Registrar resultado | Evidência autoritativa do provedor confirma execução. Timeout mantém estado recuperável. Motivo, solicitação, resposta e falha têm trilhas separadas. Revisão humana autorizada resolve exceções de conciliação com política própria. |

A [TOT-64][i64] testa a exceção em sandbox e bloqueia a TOT-25. A [TOT-46][i46] conserva os fluxos humanos e demais condições multicanal.

## Identificação, acompanhamento e retirada

Nome é opcional no QR/POS e configurável no quiosque. Telefone e e-mail são opcionais quando necessários para uma finalidade explícita. Requisito financeiro do provedor é condicionante da TOT-9; TotemOS não torna conta ou contato condição geral para comprar.

- **QR de operação.** Identifica a vitrine pública estável e resolve sessão apta no backend. Pode usar URL HTTPS compatível com direcionamento nativo futuro e fallback web. Sem sessão de vendas, informar indisponibilidade. Mostrar cardápio fora do horário depende da UX aprovada.
- **Acompanhamento privado.** UUID interno, senha humana e token opaco cumprem funções distintas. O token autoriza apenas a leitura de uma intenção e seu pedido associado, com escopo tenant/operação/sessão e política de validade/retorno. Leitura cobre pagamento em trânsito, preparo, entrega, impossibilidade e devolução, inclusive depois de encerrar a sessão. Quiosque transfere por link/QR para o celular e limpa contexto para o próximo atendimento sem descartar tentativa incerta.
- **Leitura no caixa.** Operador precisa de identidade e permissão para consultar ou finalizar a intenção recuperada. QR de identificação, por si só, só auxilia a localizar o contexto.
- **Retirada convencional por padrão.** Operador autenticado e autorizado localiza a senha da sessão, confere o pedido presencialmente e solicita a entrega. O backend verifica operação, sessão, pedido pronto e permissão e confirma a entrega uma única vez, com autoria e trilha. Repetição do mesmo comando recupera o resultado. A senha pública serve para localizar e chamar, sem autoridade de entrega ou acesso privado.
- **Comprovação privada adicional.** O comerciante pode exigir QR ou código de retirada, de finalidade distinta do token de acompanhamento. Nesse modo, comprovação válida e comando do operador são necessários. O backend valida o escopo e o vínculo da prova, com consumo único no commit da entrega. A decisão dispensa conta obrigatória ou pressuposição de câmera. TOT-23/24/32/40 detalham emissão, validade, recuperação, UX e validação auditável com testes. [TOT-23][i23] · [TOT-24][i24] · [TOT-32][i32] · [TOT-40][i40]
- **Privacidade.** Restringir dados de identificação e contato ao mínimo requerido por ação. Exigir tokens imprevisíveis, armazenamento protegido, limites de tentativa e proteção contra exposição em logs, cache e referrer. TOT-17/23 detalham retenção, revogação, acesso após encerramento e visibilidade por papel. O IP é sinal de abuso, sem representar a identidade do consumidor.

[TOT-10][i10] · [TOT-17][i17] · [TOT-23][i23] · [TOT-40][i40] · [TOT-44][i44]

[i24]: https://linear.app/totem-os/issue/TOT-24/integrar-fila-do-kds-a-pedidos-comerciais-autorizados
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
