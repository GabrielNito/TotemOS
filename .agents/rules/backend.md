# Regras Específicas do Backend (NestJS + Fastify + Prisma + Bun)

Diretrizes obrigatórias para o desenvolvimento e manutenção na aplicação `apps/backend/`.

---

## 1. Stack e Infraestrutura

- **Runtime e checks**. Use as versões e os scripts do [README do Backend](../../apps/backend/README.md). A suíte de rotina usa `bun run test`. O E2E usa `bun run test:e2e`, com Node/Jest e PostgreSQL descartável conforme a [CI](../../.github/workflows/ci.yml).
- **Framework**: NestJS com **FastifyAdapter** (`@nestjs/platform-fastify`).
- **Banco de Dados**: PostgreSQL (Neon DB) gerenciado via **Prisma ORM**.
  - O `schema.prisma` deve utilizar `url = env("DATABASE_URL")` e `directUrl = env("DIRECT_URL")` para compatibilidade com pooler pgBouncer e migrações DDL.
  - Injeção global via `PrismaModule` e `PrismaService`.

---

## 2. Validação, DTOs e Tipagem Estrita (Zod)

- **DTOs com Zod**: Todos os DTOs devem utilizar a biblioteca `nestjs-zod` estendendo `createZodDto(...)` com schemas descritivos.
- **Validação Global**: Utilizar `ZodValidationPipe` registrado globalmente no `main.ts`.
- **Tipagem Estrita**: Proibido o uso de tipos `any` inseguros em handlers, guards e decorators. Declarar interfaces estritas para requests com headers e usuário (`RequestWithUserAndHeaders`).

---

## 3. Documentação de Rotas (OpenAPI & Scalar Reference)

- Todas as rotas devem ser anotadas com decorators do `@nestjs/swagger` (`@ApiTags`, `@ApiOperation`, `@ApiBody({ type: Dto })`, `@ApiBearerAuth()`, `@ApiResponse`).
- Documentar explicitamente respostas de sucesso e erros HTTP (`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `409 Conflict`, `429 Too Many Requests`).
- A documentação interativa é servida nativamente no Fastify através da rota `/reference` com o **Scalar API Reference**.

---

## 4. Segurança e Hardening

- **Rate Limiting**: Aplicar `@Throttle({ default: { limit: 5, ttl: 60000 } })` em endpoints de autenticação e validações sensíveis (como PIN do dono e login).
- **Isolamento de tenant**. Aplique o [isolamento do repositório](../../AGENTS.md#1-regras-invioláveis-de-negócio-non-negotiables) com o `negocioId` da identidade autenticada, humana ou de dispositivo. Valide o escopo do recurso também em mutações e vínculos.
- **Cabeçalhos de Segurança**: Registrar `@fastify/helmet` no bootstrap da aplicação.
- **Segredos e Variáveis de Ambiente**: Proibido utilizar strings de fallback hardcoded para `JWT_SECRET`. Se a variável não estiver presente no ambiente, a inicialização deve falhar de forma explícita.
- **CORS restritivo**. Preserve a exigência de origens explícitas e credenciais habilitadas. O [bootstrap atual](../../apps/backend/src/main.ts) lê `ALLOWED_ORIGINS` e soma origens padrão em produção. A política efetiva permanece mais ampla que a exigida. A revisão de configuração por ambiente pertence à [TOT-17](https://linear.app/totem-os/issue/TOT-17/proteger-contratos-publicos-e-isolamento-entre-operacoes).

---

## 5. Qualidade de Código, Linter e TDD

Siga o [guia de contribuição](../../CONTRIBUTING.md#2-desenvolvimento-e-validação) para TDD e validação. Em mudanças de código, execute `bun run lint` com zero erros e avisos. O script de lint verifica sem escrever. A formatação segue a configuração Prettier do Backend.
