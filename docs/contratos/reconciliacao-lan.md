# Recepção local e reconciliação de tentativas

Contrato de comportamento implementado pela [PR #38](https://github.com/GabrielNito/TotemOS/pull/38), observado na base `145ca3d`. O [ensaio de 21/11/2026](../evidence/kds-offline-lan/README.md) registrou recepção em dois Galaxy A54 e retomada da API. A fila do P0 continua condicionada à [autorização operacional DEMO](transicoes-pedidos.md#elegibilidade-e-limites-p0).

## Totem e KDS

1. O Totem conectado persiste tentativa, dispositivo e chave antes do POST cloud. Diante de indisponibilidade e com credencial LAN em sessão compatível, tenta entregar o mesmo envelope a um KDS descoberto por mDNS, via WebSocket local. O preço estimado serve para a tela do Totem.
2. O KDS valida o negócio e a prova HMAC do remetente com a credencial LAN do negócio. Guarda a tentativa em caixa AsyncStorage no escopo do negócio e do PAINEL e responde com um recibo local. A caixa é distinta da fila e do diário de transições.
3. Na retomada, o KDS tenta reconciliar a caixa. O Totem reapresenta a mesma chave e o mesmo payload ao reencontrar a API para recuperar o pedido cloud. Sessão e catálogo já carregados são requisitos do ensaio. O fluxo não garante o início do atendimento sem acesso prévio à API.

O [pareamento](device-pairing-contract.md#credencial-lan) descreve a credencial compartilhada. O transporte usa `ws://`, sem sigilo de TLS, e o Totem não verifica prova da identidade do servidor. A revogação cloud individual não invalida cópias da credencial compartilhada já obtidas. Conservar o uso em laboratório até haver decisão sobre os limites e a autorização de contingência. [TOT-33](https://linear.app/totem-os/issue/TOT-33/consolidar-sincronizacao-alertas-e-seguranca-dos-dispositivos-kds)

## API cloud

- `POST /pedidos/reconciliar` recebe `{ pedidos: [...] }` com 1 a 50 envelopes. Cada entrada traz `dispositivoId` e `idempotencyKey` UUID e o objeto `pedido` com o DTO de criação sem chave interna. O tenant vem da identidade autenticada.
- O consumidor previsto é o PAINEL. A restrição de tipo bloqueia outros tipos de dispositivo. O guard atual também deixa passar JWT humano e a rota não faz uma checagem adicional de papel. [Controller](../../apps/backend/src/pedidos/pedidos.controller.ts) · [Guard](../../apps/backend/src/auth/guards/device-type.guard.ts)
- O serviço revalida o TOTEM de origem no tenant e chama a criação autoritativa por envelope. Na primeira persistência, valida o catálogo vigente, grava snapshots e registra `origemOffline: true`, status `AGUARDANDO_PAGAMENTO` e senha nula. Para replay compatível, devolve o registro existente no estado atual, preservando snapshots e origem originais. [Serviço](../../apps/backend/src/pedidos/reconciliacao-offline.service.ts) · [Criação](../../apps/backend/src/pedidos/pedidos.service.ts)
- HTTP 200 retorna `{ pedidos: [{ id, idempotencyKey, status }] }`. O processamento é sequencial, com transação por pedido. Se uma entrada falhar, o lote pode retornar erro após persistir as anteriores. O KDS retira da caixa somente as chaves confirmadas em resposta válida.

## Limites conhecidos

- Recepção local e reconciliação não autorizam preparo, não registram pagamento e não atribuem senha. A primeira autorização operacional suportada no ambiente isolado é a [liberação DEMO](liberacao-demo.md). A [senha cloud](senha-diaria-kds.md) tem solicitação separada depois de o pedido ficar elegível.
- A caixa local pode perder entradas sob concorrência e trata duplicatas pela chave. O KDS pode tentar enviar mais de 50 entradas em uma única chamada. O recibo não comprova durabilidade sob concorrência nem equivalência de conteúdo. [TOT-11](https://linear.app/totem-os/issue/TOT-11/corrigir-perda-de-envelopes-lan-em-operacoes-concorrentes) · [TOT-12](https://linear.app/totem-os/issue/TOT-12/corrigir-limite-de-lotes-e-retomada-da-reconciliacao-lan)
- [TOT-5](https://linear.app/totem-os/issue/TOT-5/definir-contratos-de-negocio-operacao-e-pedido-multicanal) acompanha as decisões de domínio, incluindo idempotência e numeração. O [roteiro de laboratório](../guias/teste-contingencia-lan.md) cobre o percurso observado.
