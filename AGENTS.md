# TotemOS — Diretrizes e Regras Globais para Agentes AI

Este arquivo estabelece os princípios invioláveis e as regras de arquitetura que TODOS os agentes de IA devem seguir estritamente ao trabalhar neste repositório.

---

## 1. Regras Invioláveis de Negócio (Non-Negotiables)

1. **Isolamento Estrito de Tenant (`negocioId`)**:
   - Todas as entidades e consultas no banco de dados pertencem a um `Negocio`.
   - Nenhuma consulta ou mutação pode ser executada sem filtrar explicitamente pelo `negocioId` correspondente ao dispositivo ou usuário autenticado.

2. **Preço Snapshot em Pedidos (`precoNoMomento`)**:
   - O preço de produtos, adicionais e deltas de combos gravados em um pedido é SEMPRE um snapshot (`precoNoMomento` / `deltaNoMomento`).
   - NUNCA recalcular o valor de um pedido passado a partir dos preços atuais do catálogo.

3. **Confirmação de Pagamento**:
   - Pedidos iniciados no Totem nascem com o status `AGUARDANDO_PAGAMENTO`.
   - Em produção, o pedido SÓ entra na fila da cozinha (`PENDENTE`) após a confirmação assíncrona do webhook do Mercado Pago ou aceitação de pagamento offline conforme contrato específico.
   - Exceção DEMO: exclusivamente em ambiente não produtivo explicitamente configurado e banco isolado, um usuário humano `DONO` com PIN pode liberar pedido previamente marcado como demonstração pelo servidor. Exige tenant autorizado, auditoria e idempotência; nunca gravar `Pagamento APROVADO` fictício. A configuração ausente ou qualquer indicação de produção veta a liberação. Contrato e limites em [`docs/contratos/liberacao-demo.md`](docs/contratos/liberacao-demo.md).

4. **Autoridade de Senha no Painel (KDS)**:
   - A senha sequencial diária do pedido é atribuída pelo **Painel de Pedidos (KDS)** no momento em que o pedido é recebido.
   - O backend cloud DEVE aceitar e persistir a senha atribuída pelo Painel durante sincronizações e reconciliações offline.
   - **Incremento explícito do card histórico #31 do Trello, sujeito à revisão humana do Caio**: no P0 cloud-online, o KDS inicia a solicitação autenticada. O backend calcula e atribui a senha atomicamente no PostgreSQL, por negócio e dia civil America/Sao_Paulo. A regra histórica de aceitar numeração local na reconciliação permanece uma direção offline futura, sem implementação ou validação no P0. Ver [contrato efetivo e divergência](docs/contratos/senha-diaria-kds.md).

5. **Segurança e PIN do Dono**:
   - Operações sensíveis (alteração de configurações do negócio, cancelamentos e confirmação de estornos) exigem validação prévia do PIN do dono (verificado via hash bcrypt e isolamento de tenant).
   - Dispositivos (Totem e Painel) utilizam `deviceToken` persistente e possuem escopo restrito a vendas e fila.

6. **Produtos com Preparo Zero (`tempoEstimadoPreparo = 0`)**:
   - Se todos os itens de um pedido tiverem `tempoEstimadoPreparo = 0` (ex: bebidas enlatadas), o status do pedido avança automaticamente de `PENDENTE` diretamente para `PRONTO`.

---

## 2. Desenvolvimento e qualidade

Siga o [guia de contribuição](CONTRIBUTING.md) para TDD, validação por aplicação, Git, idioma e revisão. No Backend, consulte também as [regras específicas](.agents/rules/backend.md). Consulte as [skills do repositório](.agents/skills/) quando precisar de um procedimento específico.

## 3. Fontes de verdade

- **Linear.** Fonte de verdade para planejamento, requisitos e decisões de produto. Consulte a issue e seu projeto para o escopo da entrega, conforme o [guia de contribuição](CONTRIBUTING.md).
- **Repositório.** As invariantes deste arquivo valem para toda mudança. Os [contratos técnicos versionados](docs/contratos/) definem o comportamento acordado. Código, schema, migrações e testes mostram o que foi implementado. O [índice técnico](docs/README.md) ajuda a localizar essas referências. O [guia de contribuição](CONTRIBUTING.md) define como preparar e revisar a entrega.
- **ADRs.** Registre e consulte as [decisões arquiteturais](docs/adr/). Use decisões aceitas como referência de arquitetura. Uma proposta aguarda decisão humana e não altera um contrato vigente.
- **Histórico e evidências.** [Registros históricos](docs/historico/) e [evidências](docs/evidence/) documentam o contexto e o que foi observado numa revisão e num ambiente. Não definem requisitos ou contratos vigentes.

Se houver divergência entre requisito, contrato e código, descreva o ponto e encaminhe a decisão antes de alterar qualquer regra.

## 4. Limites de atuação dos agentes

- Trabalhe dentro do escopo autorizado. Não crie código ou inicie demandas adicionais sem solicitação.
- Obtenha aprovação humana antes de mudar regras de negócio, contratos técnicos, decisões relevantes de arquitetura, escopo ou critérios de aceite. O merge também exige aprovação humana.
- Preserve o trabalho local. Não execute operações destrutivas sem autorização explícita, incluindo reset que descarte mudanças, clean, exclusão de branches ou reescrita de histórico compartilhado.
- Crie, altere, cancele ou exclua issues apenas com autorização. A mesma regra se aplica a mudanças de responsáveis, prioridades e status e à criação de projetos, milestones e labels. Respeite as automações do Linear e baseie qualquer conclusão em evidência de validação.

## 5. Comunicação

Escreva de forma direta, com afirmações verificáveis, e siga a [convenção de idioma do repositório](CONTRIBUTING.md). Evite clichês e travessões no meio de frases. Consulte o [guia de desenvolvimento assistido por IA](docs/guias/desenvolvimento-assistido-por-ia.md) para registrar evidências e limites.
