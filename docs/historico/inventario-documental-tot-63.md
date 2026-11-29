# Inventário documental da TOT-63

Revisão de 29/11/2026. A auditoria pré-v1 inventariou 58 Markdown versionados e sete documentos do Linear em `dc377de8`. A revisão partiu de `145ca3d` e considerou o HARD-021. [TOT-63](https://linear.app/totem-os/issue/TOT-63/sanear-documentacao-normativa-e-arquivar-referencias-historicas-do) · [Baseline técnica no Linear](https://linear.app/totem-os/document/totemos-baseline-tecnica-e-achados-da-auditoria-40df728cc02d)

## Reclassificação após a integração

- [PR #39](https://github.com/GabrielNito/TotemOS/pull/39) e [TOT-6](https://linear.app/totem-os/issue/TOT-6/integrar-convencoes-do-linear-a-base-atualizada) já consolidaram o workflow Linear em [AGENTS.md](../../AGENTS.md), [CONTRIBUTING.md](../../CONTRIBUTING.md), [template de PR](../../.github/PULL_REQUEST_TEMPLATE.md), [skill Git](../../.agents/skills/git-commit-standards/SKILL.md) e [guia para agentes](../guias/desenvolvimento-assistido-por-ia.md). Esses cinco arquivos ficam como referência vigente.
- [PR #40](https://github.com/GabrielNito/TotemOS/pull/40) e [TOT-7](https://linear.app/totem-os/issue/TOT-7/estabilizar-instalacao-lockfiles-e-ci-reproduzivel) já fixaram runtimes, instalações e runner E2E. Os comandos integrados foram reaproveitados. A TOT-63 alinhou as instruções remanescentes sem substituir manifests ou CI.
- A [PR #38](https://github.com/GabrielNito/TotemOS/pull/38) e o [ensaio em dois Galaxy A54](../evidence/kds-offline-lan/README.md) sustentam a documentação de recepção e reconciliação. A proposta de LAN comercial permanece pendente.

## Mantidos

| Documento ou grupo | Motivo |
| --- | --- |
| [Normas e workflow](../../AGENTS.md), [contribuição](../../CONTRIBUTING.md), [PR](../../.github/PULL_REQUEST_TEMPLATE.md), [skill Git](../../.agents/skills/git-commit-standards/SKILL.md), [guia para agentes](../guias/desenvolvimento-assistido-por-ia.md) e [skill editorial](../../.agents/skills/unslop/SKILL.md) | Regras da base após TOT-6/TOT-7. |
| [ADR 0001](../adr/0001-contrato-operacional-p0.md) | Proposta preservada com seu status e contexto. Os incrementos DEMO e senha têm contratos próprios. |
| [Spec da Dashboard](../dashboard-SPEC.md) e [referência visual](../../apps/dashboard/DESIGN.md) | Documentam o P0. O design vigente fica em seu lugar até decisão da TOT-34. |
| [Aliases KDS](../../apps/kds/CLAUDE.md) e [Totem](../../apps/totem/CLAUDE.md) | Encaminham aos AGENTS locais. |
| [Evidências](../evidence/) | Registros datados, JSON, logs e capturas permanecem em seus caminhos. A [auditoria inicial do KDS](../evidence/kds-resiliencia/auditoria.md) fica junto do ensaio. O [roteiro de Lock Task](../evidence/totem-kiosk-recovery/README.md) conserva o contexto histórico até a TOT-41. |
| [Histórico existente](./) | Arquitetura anterior, matriz de divergências, proposta HTTP e três relatórios do Totem conservam a redação e o contexto de origem. |

## Atualizados, consolidados e arquivados

| Tratamento | Documentos | Justificativa |
| --- | --- | --- |
| Atualizar | [README](../../README.md) · [Índice](../README.md) · [Este inventário](inventario-documental-tot-63.md) | Entrada técnica pós-TOT-6/TOT-7 e classificação por autoridade. Retira a caracterização de toda LAN como spike inconclusivo. |
| Atualizar | READMEs de [Backend](../../apps/backend/README.md), [Dashboard](../../apps/dashboard/README.md), [KDS](../../apps/kds/README.md) e [Totem](../../apps/totem/README.md) | Alinha execução, fixtures, limites de autorização e ensaios Android ao que está integrado. |
| Atualizar | [Backend](../backend-SPEC.md) · [KDS](../painel-SPEC.md) · [Totem](../totem-SPEC.md) | Reúne rotas e comportamentos atuais e aponta ao contrato de recepção. |
| Atualizar | [Pareamento](../contratos/device-pairing-contract.md) · [Configurações](../contratos/configuracoes-estabelecimento.md) · [Transições](../contratos/transicoes-pedidos.md) · [DEMO](../contratos/liberacao-demo.md) · [Senha](../contratos/senha-diaria-kds.md) | Documenta a credencial compartilhada, data operacional e separação entre recepção e autorização. Vincula os contratos ao runner vigente e conserva resultados históricos. |
| Atualizar | [Regras do Backend](../../.agents/rules/backend.md) · [Dashboard AGENTS](../../apps/dashboard/AGENTS.md) · [Setup Prisma](../../.agents/skills/db-setup/SKILL.md) · [Teste offline](../../.agents/skills/offline-sync-test/SKILL.md) · [Guia P0](../guias/guia-reproducao-p0.md) · [Pareamento mobile](../guias/mobile-pairing.md) | Remete ao fluxo integrado e distingue requisitos de observações do runtime. |
| Consolidar | [Regras Android](../../.agents/rules/mobile.md), [KDS AGENTS](../../apps/kds/AGENTS.md) e [Totem AGENTS](../../apps/totem/AGENTS.md) | Centraliza instruções Expo e conserva pontos específicos por app. |
| Consolidar | [Contrato LAN](../contratos/reconciliacao-lan.md) e [ensaio LAN](../guias/teste-contingencia-lan.md) | Separa comportamento integrado e roteiro reproduzível da pesquisa diagnóstica e das capturas. |
| Arquivar com mudança de caminho | [Mock financeiro](mercadopago-mock.md) · [Brief de pedidos](backend-criacao-pedidos-snapshot.md) | Remove instrução não executável da descoberta de skills e dá contexto ao brief superado. O conteúdo original e os caminhos de origem ficam registrados. |
| Classificar no mesmo caminho | [Pesquisa LAN](../spikes/kds-local-network.md) · [Gates do spike](../spikes/kds-local-network-gates.md) | Preserva resultado diagnóstico, links e logs da rodada. Os procedimentos correntes ficam no contrato e no guia LAN. |

## Proposta de ponte entre Linear e repositório

Preservar os documentos do Linear. Se a equipe aprovar a consolidação, abrir cada espelho com uma nota datada e um link absoluto do GitHub para a spec em `develop`. Vincular um commit quando o texto reproduzir um resultado de auditoria ou ensaio específico. Manter decisões e escopo de produto no Linear.

| Documento no Linear | Sobreposição observada e destino proposto |
| --- | --- |
| [Backend](https://linear.app/totem-os/document/backend-c9757c2e0a2d) | Repete a matriz de rotas e regras de pedidos, inclusive reconciliação. Apontar para a [spec](../backend-SPEC.md), o [schema](../../apps/backend/prisma/schema.prisma) e o [contrato LAN](../contratos/reconciliacao-lan.md). A spec versionada registra a divergência entre a descrição da rota e o guard. |
| [Dashboard](https://linear.app/totem-os/document/dashboard-636947d7b2e5) | Repete histórico, indicadores e configuração inicial. Apontar para a [spec da Dashboard](../dashboard-SPEC.md) e o [contrato de configuração](../contratos/configuracoes-estabelecimento.md). |
| [Painel KDS](https://linear.app/totem-os/document/painel-kds-71097f1cd07c) | Repete fila, recuperação, caixa LAN e limites. Apontar para a [spec](../painel-SPEC.md), [transições](../contratos/transicoes-pedidos.md) e [recepção LAN](../contratos/reconciliacao-lan.md). |
| [SPEC do Totem](https://linear.app/totem-os/document/spec-ac2dc3f1c4d0) | Repete o fluxo conectado e tem uma descrição mais recente da contingência que a spec anterior. Apontar para a [spec do Totem](../totem-SPEC.md) e o [contrato LAN](../contratos/reconciliacao-lan.md). |
| [Visão geral e guia da equipe](https://linear.app/totem-os/document/totemos-visao-geral-e-guia-da-equipe-2b0798510b6b) | A seção de commits diverge da convenção atual em português. Remeter ao [guia de contribuição](../../CONTRIBUTING.md) e ao [índice](../README.md) para instruções operacionais. |
| [Product Discovery](https://linear.app/totem-os/document/totemos-v1-product-discovery-e-decisoes-de-produto-2e4ce2fa7287) | Preservar como referência de produto, com hipóteses marcadas. |
| [Baseline técnica](https://linear.app/totem-os/document/totemos-baseline-tecnica-e-achados-da-auditoria-40df728cc02d) | Preservar como fotografia datada com revisão e evidência. Usar o [índice](../README.md) para comportamento técnico em uso. |

## Pendências fora deste saneamento

- [TOT-5](https://linear.app/totem-os/issue/TOT-5/definir-contratos-de-negocio-operacao-e-pedido-multicanal) investiga o domínio v1. A revisão normativa da senha cloud e o status da ADR 0001 continuam explícitos.
- [TOT-8](https://linear.app/totem-os/issue/TOT-8/disponibilizar-ambiente-de-integracao-com-postgresql-e-secrets) acompanha ambiente de integração. O roteiro local usa PostgreSQL descartável.
- [TOT-17](https://linear.app/totem-os/issue/TOT-17/proteger-contratos-publicos-e-isolamento-entre-operacoes) acompanha a política de origens. As divergências de autorização e a avaliação da contingência passam pela [TOT-33](https://linear.app/totem-os/issue/TOT-33/consolidar-sincronizacao-alertas-e-seguranca-dos-dispositivos-kds).
- [TOT-20](https://linear.app/totem-os/issue/TOT-20/validar-webhooks-e-reconciliar-confirmacao-financeira) acompanha a confirmação financeira. [TOT-34](https://linear.app/totem-os/issue/TOT-34/estabelecer-design-system-e-arquitetura-de-navegacao-da-dashboard) acompanha a evolução visual da Dashboard.
