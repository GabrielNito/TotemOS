---
name: offline-sync-test
description: Reproduz a entrega de tentativa do Totem ao KDS com Wi-Fi ativo e sua reconciliação na API isolada.
---

# Teste de recepção e reconciliação LAN

Use o [roteiro de laboratório](../../../docs/guias/teste-contingencia-lan.md). Preserve o Wi-Fi entre os dispositivos e interrompa somente o acesso à API de teste. Compare a sequência observada com o [contrato de reconciliação](../../../docs/contratos/reconciliacao-lan.md) e com a [evidência em dois Galaxy A54](../../../docs/evidence/kds-offline-lan/README.md).

Verifique o recibo na caixa local e, após retomar a API, a referência cloud da mesma tentativa. Uma nova tentativa reconciliada fica em `AGUARDANDO_PAGAMENTO`, com `origemOffline: true` e senha nula. Registre os limites de durabilidade e identidade observados no ensaio.
