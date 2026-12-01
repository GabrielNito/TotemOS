# Índice técnico do TotemOS

Estado funcional do P0 na `develop` em `145ca3d`, após as PRs #38, #40 e #39. Consulte o [Product Discovery](https://linear.app/totem-os/document/totemos-v1-product-discovery-e-decisoes-de-produto-2e4ce2fa7287) e as issues do Linear para requisitos e decisões de produto. As tabelas abaixo descrevem a implementação integrada.

## Onde consultar

| Tipo | Referências |
| --- | --- |
| Normas | [Invariantes e limites](../AGENTS.md) · [Contribuição](../CONTRIBUTING.md) · [Backend](../.agents/rules/backend.md) · [Android](../.agents/rules/mobile.md) |
| Contratos vigentes do P0 | [Pareamento](contratos/device-pairing-contract.md) · [Configurações](contratos/configuracoes-estabelecimento.md) · [Autorização DEMO](contratos/liberacao-demo.md) · [Fila e acompanhamento](contratos/transicoes-pedidos.md) · [Senha diária](contratos/senha-diaria-kds.md) · [Recepção e reconciliação LAN](contratos/reconciliacao-lan.md) |
| Specs da implementação | [Backend](backend-SPEC.md) · [Dashboard](dashboard-SPEC.md) · [KDS](painel-SPEC.md) · [Totem](totem-SPEC.md) |
| Guias de execução | [Ambiente local](../README.md#executar-localmente) · [Reprodução P0](guias/guia-reproducao-p0.md) · [Pareamento Android](guias/mobile-pairing.md) · [Ensaio LAN](guias/teste-contingencia-lan.md) · [Desenvolvimento assistido por IA](guias/desenvolvimento-assistido-por-ia.md) |
| Evidências de execução | [Primeiro uso](evidence/primeiro-uso-p0/README.md) · [Concorrência e isolamento](evidence/qa-concorrencia-tenants-idempotencia/README.md) · [Dois Androids na LAN](evidence/kds-offline-lan/README.md) · [Demais evidências](evidence/) |
| Histórico e pesquisas | [Arquitetura anterior](historico/arquitetura-tecnica-v1.md) · [Proposta HTTP P0](historico/contrato-operacional-http-p0.md) · [Brief inicial de pedidos](historico/backend-criacao-pedidos-snapshot.md) · [Mock financeiro arquivado](historico/mercadopago-mock.md) · [Pesquisa LAN](spikes/kds-local-network.md) · [Demais registros](historico/) |

## Decisões arquiteturais

| Situação | Registro |
| --- | --- |
| Proposta | [ADR 0001](adr/0001-contrato-operacional-p0.md), aguardando revisão humana. Liberação DEMO e senha online têm contratos de incrementos específicos vinculados acima. |
| Aceita para a v1 | [ADR 0002 · Domínio multicanal da v1](adr/0002-dominio-multicanal-v1.md). Formalização em revisão na PR #42. Inclui fluxos, identidades, migração e interfaces com DevOps. Meios financeiros condicionados à TOT-9. |
| Substituída | Nenhuma ADR está marcada como substituída. [Registros históricos](historico/) preservam propostas anteriores e seu contexto. |

A [TOT-5](https://linear.app/totem-os/issue/TOT-5/definir-contratos-de-negocio-operacao-e-pedido-multicanal) registra a aprovação conceitual da arquitetura v1 e acompanha a revisão final da PR #42. A [TOT-33](https://linear.app/totem-os/issue/TOT-33/consolidar-sincronizacao-alertas-e-seguranca-dos-dispositivos-kds) acompanha os limites da contingência, e a [TOT-34](https://linear.app/totem-os/issue/TOT-34-estabelecer-design-system-e-arquitetura-de-navegacao-da-dashboard) acompanha o design system. Consulte o [inventário TOT-63](historico/inventario-documental-tot-63.md) para a revisão de classificação e a proposta de ponte com o Linear.

## Recursos por aplicação

| Área | Implementado | Limite atual |
| --- | --- | --- |
| Acesso e equipamentos | Cadastro de estabelecimento e DONO, login, verificação de PIN, pareamento de TOTEM e PAINEL por código de uso único, listagem e revogação. | Equipamento ativo indica cadastro válido. Heartbeat, gestão de equipe e alteração de PIN estão pendentes. [Pareamento](contratos/device-pairing-contract.md) |
| Catálogo | Dashboard administra categorias e produtos, adicionais, disponibilidade e tempo de preparo. O Totem exibe o catálogo público do negócio com variações e adicionais. | Combo configurável de ponta a ponta está pendente. O schema tem estruturas de combo e o backend grava deltas de escolhas recebidas. O editor administrativo ainda não cadastra variações. [Backend](backend-SPEC.md) · [Totem](totem-SPEC.md) |
| Configurações | DONO e GERENTE consultam. O DONO salva identificação, tempo padrão e mensagem de boas-vindas com PIN. O Totem aplica identificação e mensagem. | O tempo padrão é persistido e projetado pela API, mas o KDS usa suas próprias faixas de espera. Pagamento offline é forçado a desativado. [Contrato](contratos/configuracoes-estabelecimento.md) |
| Pedido no Totem | Carrinho, identificação, registro idempotente, recuperação da tentativa e acompanhamento por status e senha. Novo atendimento após entrega confirmada. | O recibo LAN confirma recepção de uma tentativa. Cobrança, comprovante e impressão estão pendentes. Cancelamentos exigem assistência no Totem. [Totem](totem-SPEC.md) |
| Liberação e pagamentos | Liberação DEMO auditada por DONO com PIN em ambiente isolado. A rota é da API. | A fila atual exige essa autorização DEMO. Point, webhook de confirmação, sandbox de pagamento, cancelamento e estorno ainda carecem de fluxo operacional. [DEMO](contratos/liberacao-demo.md) |
| Cozinha e retirada | Fila paginada, solicitação de senha, início de preparo, marcação de pronto e confirmação de entrega. Polling, recuperação de operações incertas e convergência entre KDS online. | A fila depende da API. A caixa LAN recebe tentativas, sem senha, e as reconcilia quando a API retorna. [Contrato LAN](contratos/reconciliacao-lan.md) [KDS](painel-SPEC.md) |
| Gestão | Histórico somente leitura, filtros e detalhes do pedido, indicadores operacionais e assistente inicial conectado às APIs. | Relatórios financeiros são estáticos. A revisão das configurações no assistente segue pendente após salvar, pois o contrato não registra o aceite. [Dashboard](dashboard-SPEC.md) |
| Android dedicado e prévias | Totem recupera sessão e tentativa após reabertura. Lock Task depende de DPC autorizado. A prévia Brioche tem checkout simulado e armazenamento próprio. | Boot gerenciado depende do aparelho. A prévia tem escopo demonstrativo. [Operação Android](evidence/totem-kiosk-recovery/README.md) · [Auditoria visual](historico/totem-v2-visual-audit.md) |

O caminho hoje é **Dashboard cadastra e pareia → Totem registra → DONO libera via API DEMO → KDS solicita senha e confirma preparo/entrega → Totem acompanha → Dashboard consulta**. A API e o PostgreSQL centralizam o estado. A operação comercial depende da integração de pagamento.

## Regras de negócio no código

| Regra | Comportamento observado e decisões pendentes |
| --- | --- |
| Isolamento por `negocioId` | Leituras e mutações privadas usam o tenant da credencial. O catálogo público seleciona o tenant pelo caminho e expõe a vitrine publicada. Ativação por código e checagem de unicidade global da chave de criação são consultas transversais do código. Na checagem de chave, a API retorna conflito sem devolver o pedido de outro tenant. A consulta global de chave diverge da exigência literal de filtrar toda consulta pelo tenant em [AGENTS.md](../AGENTS.md). [Pareamento](contratos/device-pairing-contract.md) · [Criação de pedidos](../apps/backend/src/pedidos/pedidos.service.ts) |
| Snapshots | O backend calcula o total com o catálogo vigente na criação e grava `precoNoMomento` e `deltaNoMomento`. A leitura histórica usa os valores gravados. [Backend](backend-SPEC.md#pedidos) |
| Pagamento e DEMO | Todo pedido nasce `AGUARDANDO_PAGAMENTO` e com senha nula. A regra de produção exige confirmação legítima por webhook ou aceitação offline conforme contrato específico. A exceção implementada é DEMO, com auditoria e sem registro financeiro fictício. [Transições](contratos/transicoes-pedidos.md) · [DEMO](contratos/liberacao-demo.md) |
| Senha diária | A ressalva do #31 está no código. O KDS solicita e o PostgreSQL atribui atomicamente por negócio e dia civil de São Paulo. A autoridade local e a aceitação da senha na reconciliação continuam como direção futura. A redação da regra e a ADR ampla seguem sujeitas à revisão do Caio. [Senha](contratos/senha-diaria-kds.md) |
| PIN e permissões | Alterar configurações operacionais e liberar DEMO exige DONO e PIN verificado com bcrypt. O PIN também é requisito normativo para cancelamento e estorno, operações ainda pendentes. Pareamento e revogação exigem DONO. [Backend](backend-SPEC.md#identidades-e-acesso) |
| Preparo Zero | A criação grava a flag quando todos os produtos têm tempo zero. Ao liberar DEMO, a auditoria registra a passagem por `PENDENTE` e o pedido aparece em `PRONTO`. O KDS ainda solicita a senha antes da entrega. [DEMO](contratos/liberacao-demo.md) |
| Identificação do cliente | O Totem aplica `NOME`, `CODIGO` ou `OPCIONAL` no checkout e gera o código quando precisa. A API de criação aceita nome e código opcionais e atualmente não impõe o modo configurado. [Totem](totem-SPEC.md) · [DTO de criação](../apps/backend/src/pedidos/dto/criar-pedido.dto.ts) |

Também há uma divergência de configuração técnica. O bootstrap e o exemplo de ambiente usam `ALLOWED_ORIGINS` com origens padrão em produção. A política normativa continua restritiva e a divergência permanece aberta. O cabeçalho `Idempotency-Key` já está na lista permitida. [Backend](backend-SPEC.md#execução-e-configuração)

## Validação registrada

- Em 21/11, dois Galaxy A54 validaram recepção LAN de uma tentativa e reconciliação após restabelecer a API. O pedido ficou fora da fila e sem senha. [Ensaio e capturas](evidence/kds-offline-lan/README.md)

- O ensaio de primeiro uso de 15/11 registrou pedido, liberação DEMO, senha, transições e acompanhamento. O pareamento HTTPS sem USB foi relatado em rodada separada. [Evidências e matriz de versões](evidence/primeiro-uso-p0/README.md)
- A CI inclui lint, tipagem e testes das quatro aplicações, builds do Backend e da Dashboard, exports Android e E2E com verificação de drift em PostgreSQL 18.6 descartável. As suítes cobrem criação, liberação DEMO, transições, senha, configurações, concorrência, tenant e idempotência. [CI](../.github/workflows/ci.yml) · [Resultados do card #39 do Trello](evidence/qa-concorrencia-tenants-idempotencia/README.md)
- O laboratório testou o Totem no Galaxy A54 em modo comum e Screen Pinning e exercitou Lock Task e reinício em AVD com Test DPC. Resta validar o DPC da operação em hardware dedicado. [Relato de 10/11 no card #42](https://trello.com/c/BlKTMhV9) · [Runbook do Totem](evidence/totem-kiosk-recovery/README.md)
- O #40 registrou o fluxo integrado com Totem no Galaxy A54, duas sessões web de KDS da rodada de laboratório, Dashboard e API real com PostgreSQL descartável. Dois KDS nativos passaram em ensaio separado com AVDs Android 16. O smoke ARM64 do KDS e o aceite do ambiente remoto isolado seguem pendentes. [Card #40](https://trello.com/c/KTkrIl4Z) · [Card #41](https://trello.com/c/6JbgEgg4)
