# TotemOS

Plataforma de autoatendimento para estabelecimentos com Totem Android, painel de cozinha (KDS) Android, Dashboard web e API com PostgreSQL.

O fluxo online registra o pedido, acompanha a fila, atribui senha e registra preparo e entrega. Para exercitar o percurso completo, o P0 usa liberação DEMO auditada em ambiente isolado. O Totem pode entregar uma tentativa ao KDS pela LAN para reconciliação posterior. O recebimento local não autoriza preparo, não emite senha e não confirma pagamento. A integração financeira comercial segue pendente.

## Documentação

- [Índice técnico e estado atual](docs/README.md) reúne normas, contratos, propostas, guias e evidências do P0.
- [Product Discovery](https://linear.app/totem-os/document/totemos-v1-product-discovery-e-decisoes-de-produto-2e4ce2fa7287) registra o escopo de produto da v1 e as hipóteses em discussão.
- [Backend](docs/backend-SPEC.md), [Totem](docs/totem-SPEC.md), [Painel KDS](docs/painel-SPEC.md) e [Dashboard](docs/dashboard-SPEC.md) descrevem os fluxos e APIs em uso.
- [Contribuição](CONTRIBUTING.md) e [regras do repositório](AGENTS.md) orientam mudanças no projeto.

## Executar localmente

Use Node.js **24.22.0** (arquivo [`.node-version`](.node-version)), que inclui npm **11.19.1**, e Bun **1.4.4**. No Backend e na Dashboard, rode `bun ci` com o `bun.lock` do app. No Totem e no KDS, rode `npm ci` com o `package-lock.json` do app. Execute os comandos dentro do diretório de cada aplicação.

O [guia de reprodução do P0](docs/guias/guia-reproducao-p0.md) cobre o roteiro DEMO com as quatro aplicações e PostgreSQL descartável.

| Aplicação | Diretório | Guia |
| --- | --- | --- |
| API NestJS e PostgreSQL | `apps/backend` | [Configuração, migrações e testes](apps/backend/README.md) |
| Dashboard Next.js | `apps/dashboard` | [Desenvolvimento web](apps/dashboard/README.md) |
| Totem React Native e Expo | `apps/totem` | [Development build e recuperação](apps/totem/README.md) |
| KDS React Native e Expo | `apps/kds` | [Development build e fila](apps/kds/README.md) |
