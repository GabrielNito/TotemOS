# Roteiro de recepção LAN em laboratório

Use um Totem e um KDS Android com development builds, dados sintéticos, uma rede Wi-Fi de laboratório sem isolamento entre clientes e um backend de teste com PostgreSQL isolado. Consulte o [guia de reprodução P0](guia-reproducao-p0.md#preparar-o-ambiente) e os comandos do [Totem](../../apps/totem/README.md) e do [KDS](../../apps/kds/README.md).

1. Pareie os dois aparelhos no mesmo negócio de teste. Abra o catálogo conectado no Totem e a tela de pedidos no KDS com acesso à API. Prepare um carrinho para um item disponível.
2. Interrompa somente o acesso à API, mantendo Wi-Fi e aplicativos ativos. Por exemplo, pare a API descartável e mantenha o PostgreSQL ligado. O caminho de recepção do app usa protocolo v2. A flag `TOTEMOS_LAN_SPIKE` pertence às telas diagnósticas do [spike](../spikes/kds-local-network.md).
3. Envie a tentativa. Confira a indicação de recibo no Totem e a caixa local no KDS. Os contadores da fila de preparo não devem avançar. Registre a referência local sem expor credenciais ou dados pessoais.
4. Restaure a mesma API e aguarde a reconciliação. Confira a resposta de `POST /pedidos/reconciliar`, a retirada da entrada confirmada e a recuperação da mesma tentativa no Totem. Se a primeira persistência ocorreu na reconciliação, o pedido nasce aguardando pagamento, com `origemOffline: true` e senha nula.
5. Consulte os registros do negócio de teste e confirme a ausência de duplicação ao recuperar a mesma tentativa. Se houver falha de sessão, catálogo, persistência ou lote, preserve a tentativa e registre o resultado observado. Não interprete o recibo como confirmação financeira.

O [contrato LAN](../contratos/reconciliacao-lan.md) documenta autorização, confronto com a API e falhas conhecidas. O [ensaio em dois Galaxy A54](../evidence/kds-offline-lan/README.md) demonstra o percurso inicial.

## Concorrência e recuperação da caixa

Com builds da revisão em validação, mantenha o KDS no Wi-Fi de teste e use dois Totens pareados no mesmo negócio ou um remetente de laboratório com duas tentativas sintéticas independentes.

1. Entregue as duas tentativas sobrepostas com a API indisponível. Confira ambos os ACKs e as duas entradas na caixa. Reinicie o KDS sem limpar dados e confira as mesmas entradas.
2. Com uma tentativa já na caixa, mantenha a resposta de reconciliação pendente na API de laboratório. Entregue a segunda, confirme o ACK e então libere a resposta da primeira. Confira que só a entrada confirmada sai da caixa.
3. Interrompa a primeira entrega antes de o Totem receber o ACK, reabra o KDS sem limpar dados e repita a mesma tentativa. Se a escrita anterior foi concluída, a retentativa deve encontrar uma duplicata equivalente. Se ficou antes do commit, a retentativa deve persistir uma única entrada. Repita o encerramento após receber o ACK e confirme a recuperação da entrada.
4. Retome a API isolada. Confira os registros resultantes, a ausência de duplicatas e as restrições de fila, pagamento e senha do roteiro principal. Registre aparelho, build, chaves de teste, tempos e intervenção aplicada.

Os testes Jest cobrem as corridas, rejeição de envelopes, falhas injetadas de escrita e recriação do controlador com dados persistidos simulados. O ensaio acima é a etapa para observar o módulo nativo, o encerramento do Android e o tráfego LAN real. Lotes grandes e segurança do transporte têm validações próprias nas issues ligadas ao contrato.
