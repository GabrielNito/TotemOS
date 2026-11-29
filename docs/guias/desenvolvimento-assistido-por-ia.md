# Desenvolvimento assistido por IA no TotemOS

## Da tarefa à revisão

O Linear concentra as demandas atuais da equipe. Siga o [guia de contribuição](../../CONTRIBUTING.md) para consultar a issue e seu projeto, comparar o aceite com a base remota e preparar a branch e o PR. Use [AGENTS.md](../../AGENTS.md) para localizar contratos e invariantes e reconhecer quais decisões precisam de aprovação humana.

Antes de editar, confira o status do checkout e a revisão remota. Se houver trabalho local a preservar, faça a entrega em um worktree isolado. Use o diff final para confirmar que apenas o escopo autorizado mudou. Se aparecer uma divergência entre requisito, contrato e implementação, registre o ponto e encaminhe a decisão conforme os limites de [AGENTS.md](../../AGENTS.md).

## Evidências da entrega

Registre revisão, ambiente, cenário, verificações, resultados e limitações. Se uma suíte usar respostas simuladas, indique que comportamento foi validado nesse cenário. Para evidência em equipamento físico, identifique o aparelho, a versão instalada e o modo de gerenciamento. Use dados de teste e retire credenciais, tokens, PINs e dados pessoais dos registros. Use essas evidências na revisão humana de permissões, isolamento de tenant e aceite da demonstração, conforme o escopo.

O [registro histórico do assistente de configuração](../evidence/dashboard-primeira-configuracao/README.md) mostra o alcance de uma validação do P0. Os cards [#25](https://trello.com/c/xiUHJr2M) e [#38](https://trello.com/c/alj6WGQj) do Trello são referências históricas desse período. O [PR #25](https://github.com/GabrielNito/TotemOS/pull/25) entregou parte do assistente e o [PR #33](https://github.com/GabrielNito/TotemOS/pull/33) integrou as configurações persistidas. O [guia de contribuição](../../CONTRIBUTING.md) explica como distinguir essas referências dos IDs atuais.
