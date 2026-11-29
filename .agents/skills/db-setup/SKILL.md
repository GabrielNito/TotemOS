---
name: db-setup
description: Prepara o Prisma Client e aplica as migrações versionadas do TotemOS em PostgreSQL local ou descartável.
---

# Banco de desenvolvimento do TotemOS

1. Siga o [README do Backend](../../../apps/backend/README.md) para criar o `.env`. Configure `DATABASE_URL` e `DIRECT_URL` para o destino local pretendido. Com pooler, `DIRECT_URL` aponta para a conexão direta usada nas migrações.
2. Em `apps/backend`, execute `bun ci`. O pós-instalação gera o Prisma Client. Para regenerar somente o client, use `bun run prisma generate`.
3. Confira o destino das duas URLs e aplique as migrações existentes com `bun run prisma migrate deploy`. O [roteiro de validação do Backend](../../../apps/backend/README.md#validação) define o banco descartável, as URLs de teste e a verificação de drift.
4. Para inspecionar dados locais, use `bun run prisma studio` com o destino conferido.

Use `prisma migrate dev` ao desenvolver uma migração nova em banco de desenvolvimento, quando a tarefa autorizar mudança de schema. O [guia de reprodução](../../../docs/guias/guia-reproducao-p0.md) gera dados sintéticos pela aplicação e descreve o ambiente DEMO isolado. Migração de produção requer procedimento próprio.
