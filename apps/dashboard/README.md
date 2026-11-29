# TotemOS Dashboard

Aplicação web administrativa em Next.js e shadcn/ui. A [spec](../../docs/dashboard-SPEC.md) descreve o que cada rota entrega. Consulte [AGENTS.md](AGENTS.md) e [DESIGN.md](DESIGN.md) antes de alterar a aplicação.

## Desenvolvimento local

Use Node.js 24.22.0 e Bun 1.4.4. Suba o [backend](../backend/README.md) e execute os comandos em `apps/dashboard`.

```bash
bun ci
bun run dev
```

O Dashboard usa a porta 3000 por padrão e consulta `http://localhost:3001`. Para outro backend, configure `NEXT_PUBLIC_API_URL` no ambiente do Next.js.

## Validação

```bash
bun run lint
bun run typecheck
bun run test
bun run build
```

`lint` apenas verifica. Use `bun run lint:fix` para autocorreção explícita.

Os testes de UI usam happy-dom e React act no Bun. A [CI](../../.github/workflows/ci.yml) roda os mesmos comandos.
