# TotemOS Backend

API NestJS com Fastify e Prisma, executada com Bun. A [spec](../../docs/backend-SPEC.md) resume as rotas, papéis e regras em uso.

## Desenvolvimento local

Use Node.js 24.22.0 e Bun 1.4.4. `bun ci` instala a árvore de `bun.lock` e gera o Prisma Client no pós-instalação.

1. Disponibilize um PostgreSQL local e copie [`.env.example`](.env.example) para `.env`.
2. Ajuste `DATABASE_URL` e `DIRECT_URL` para o banco local. Defina `JWT_SECRET`, `PAIRING_CODE_PEPPER` e `DEVICE_TOKEN_PEPPER` com valores próprios.
3. A partir de `apps/backend`, instale as dependências, aplique as migrações no banco local e suba a API.

```bash
bun ci
bun run prisma migrate deploy
bun run start:dev
```

A API usa a porta 3001 por padrão. Consulte `/reference` para Scalar ou `/swagger-json` para o contrato OpenAPI. `ALLOWED_ORIGINS` controla origens adicionais em produção. O exemplo ainda lista `MP_ACCESS_TOKEN` como referência para integração futura. Esta base não integra cobrança Point, confirmação por webhook, cancelamento ou estorno.

O [contrato LAN](../../docs/contratos/reconciliacao-lan.md) descreve a recepção local de tentativas e sua reconciliação pelo PAINEL. A liberação DEMO começa desabilitada. Use o [contrato DEMO](../../docs/contratos/liberacao-demo.md) para configurar um banco isolado e tenants de ensaio.

## Validação

```bash
bun run lint
bun run typecheck
bun run test
bun run build
```

`lint` apenas verifica. Use `bun run lint:fix` para autocorreção e `bun run format` para formatação explícita. `bun run test` executa testes unitários e de integração com mocks pelo Bun. `bun run test:smoke` valida `GET /` pelo Fastify real com a persistência substituída, sem banco.

A [CI](../../.github/workflows/ci.yml) usa o PostgreSQL 18.6 descartável. Para reproduzir o gate, provisione um PostgreSQL local descartável chamado `totemos_demo_test`, separado de dados de desenvolvimento ou de ensaios em curso. Confira o destino das URLs antes de migrar.

- `DATABASE_URL` e `DIRECT_URL` apontam para o banco descartável.
- `DEMO_TEST_DATABASE_URL` e `DEVICE_PAIRING_TEST_DATABASE_URL` apontam explicitamente para a instância local de teste. As suítes de banco rejeitam destinos fora dos nomes e hosts locais admitidos e não usam `DATABASE_URL` operacional como fallback. O pareamento também aceita um banco dedicado `totemos_pairing_test` previamente migrado.

```bash
bun run prisma migrate deploy
bun run test:e2e
bun run prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma --exit-code
```

`test:e2e` executa serialmente o smoke e as suítes reais de PostgreSQL, incluindo pareamento. O script encapsula `node --experimental-vm-modules` para o Jest carregar as dependências ESM do Fastify. Os atalhos por suíte, como `bun run test:pareamento:e2e`, usam o mesmo runner. Nunca use banco externo ou credenciais de produção nesses testes.
