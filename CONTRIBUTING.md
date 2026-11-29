# Guia de contribuição do TotemOS

## 1. Branches e integração

- `develop` é a base de integração. Confira a revisão remota antes de começar e crie a branch de trabalho a partir da `origin/develop` atualizada. Use um worktree isolado quando houver mudanças locais a preservar.
- Abra PRs de trabalho para `develop`. A promoção para `main` ocorre via PR de `develop`, com aprovação humana e CI aprovada. A política do projeto proíbe push direto em `main`.
- Use `feature/`, `fix/` ou `docs/`. Quando a mudança tiver uma issue no Linear, inclua o identificador no nome da branch. Exemplos: `feature/TOT-123-dashboard-navigation`, `fix/TOT-124-order-idempotency` e `docs/TOT-6-linear-workflow`. Sem issue associada, use o prefixo e uma descrição curta.

## 2. Desenvolvimento e validação

Aplique TDD a mudanças de código. Escreva primeiro testes para o comportamento esperado e os cenários de erro relevantes. Execute os testes para confirmar a falha inicial (RED), faça a menor mudança que os torne verdes (GREEN) e refatore com a suíte verde. Antes do commit ou do PR, use os comandos da aplicação e confira os gates relevantes, incluindo lint sem erros ou avisos, formatação, tipagem, testes e build ou export conforme o caso.

Use as versões de Node.js, npm e Bun fixadas no [README do repositório](README.md). No Backend e na Dashboard, instale com `bun ci` e rode a suíte de rotina com `bun run test`. No KDS e no Totem, use `npm ci` e `npm test -- --runInBand`. O script `lint` verifica o código sem alterá-lo. Use `lint:fix` quando quiser aplicar correções automáticas.

Os READMEs do [Backend](apps/backend/README.md), da [Dashboard](apps/dashboard/README.md), do [KDS](apps/kds/README.md) e do [Totem](apps/totem/README.md) detalham os comandos de cada app. A [CI](.github/workflows/ci.yml) executa `bun run test:e2e` no Backend após aplicar as migrações em um PostgreSQL isolado.

Em mudanças exclusivamente documentais, valide escopo, links, coerência e `git diff --check`. Registre o que foi executado, as limitações e o que não se aplica. A [TOT-7](https://linear.app/totem-os/issue/TOT-7/estabilizar-instalacao-lockfiles-e-ci-reproduzivel) registra as mudanças que tornaram a instalação e a CI reproduzíveis. A preparação do ambiente isolado de integração com PostgreSQL está em [TOT-8](https://linear.app/totem-os/issue/TOT-8/disponibilizar-ambiente-de-integracao-com-postgresql-e-secrets).

## 3. Commits e idioma

Use Conventional Commits em português, com o formato `<tipo>(<escopo>): <descrição no imperativo>`. Os tipos aceitos são `feat`, `fix`, `docs`, `refactor`, `test` e `chore`. Mantenha a primeira linha em até 72 caracteres e sem ponto final.

Exemplos:

- `feat(backend): adiciona reconciliacao de pedidos offline em lote`
- `docs(repo): atualiza o fluxo de contribuicao`

Escreva issues, comentários, documentos, requisitos e critérios de aceite no Linear em português. Use inglês em código novo, identificadores e comentários no código, respeitando contratos e convenções existentes. Preserve identificadores legados quando a única razão para renomeá-los for o idioma.

## 4. Pull requests e revisão

Use o [template de PR](.github/PULL_REQUEST_TEMPLATE.md). Quando houver uma issue associada, inclua seu ID no título, por exemplo `TOT-6: integra convenções do Linear`. Inclua o link da issue e escolha uma linha de vínculo na descrição:

- `Closes TOT-123` quando o PR satisfizer integralmente os critérios de aceite da issue.
- `Part of TOT-123` quando o PR entregar apenas uma parte do trabalho. Evite palavras de fechamento para essa issue no título e na descrição.

O Linear trata os dois casos como vínculos diferentes. Um PR que usa `Part of` pode participar das transições configuradas durante a revisão, mas seu merge não aciona a transição de encerramento. As transições dependem da automação da equipe e da branch de destino. Confira a regra aplicável em **Workflows & automations** e evite atualizações manuais redundantes. [Documentação da integração GitHub no Linear](https://linear.app/docs/github)

Antes de pedir revisão, confirme o destino do PR e o escopo do diff, registre os resultados das verificações da seção 2 e confira as invariantes em [AGENTS.md](AGENTS.md) e as regras do módulo afetado. Exclua credenciais e arquivos de ambiente privados do diff. Quando houver autorização para atualizar o Linear, registre na issue os resultados relevantes, limitações e pendências. O merge exige aprovação humana.

## 5. Trabalho no Linear

O workspace [TotemOS](https://linear.app/totem-os) e a equipe `TOT` concentram planejamento, requisitos, prioridades, andamento e decisões de produto. Consulte o [Product Discovery](https://linear.app/totem-os/document/totemos-v1-product-discovery-e-decisoes-de-produto-2e4ce2fa7287) para decisões de produto e a issue para o escopo aprovado da entrega. As fontes técnicas e os limites dos agentes estão em [AGENTS.md](AGENTS.md).

1. Antes de iniciar uma implementação associada a uma issue, consulte pelo MCP do Linear a issue e seu projeto. Leia o escopo, as dependências e os critérios de aceite. Se o MCP estiver indisponível, informe a limitação e deixe claro o que ficou sem confirmação.
2. Compare os requisitos com os contratos e o código na base atual. Sinalize divergências e obtenha a decisão humana necessária antes de alterar regra de negócio, arquitetura ou escopo.
3. Siga o fluxo de branch, validação e PR das seções anteriores. Use os status da equipe, que vão de `Backlog` e `Todo` a `In Progress`, `In Review` e `Done`, além de `Canceled` e `Duplicate`. A integração em `develop` e a publicação em produção são marcos distintos.

Referências ao Trello identificam trabalho histórico. O card #31 do Trello registra a senha diária no P0. A [TOT-31](https://linear.app/totem-os/issue/TOT-31/exibir-posicao-aproximada-na-fila-e-estimativa-de-preparo) trata de posição na fila e estimativa de preparo.
