# Instruções para o KDS

Aplique as [regras do repositório](../../AGENTS.md) e as [regras comuns de Android](../../.agents/rules/mobile.md). Use os [comandos do KDS](README.md) e a [spec da fila](../../docs/painel-SPEC.md).

A fila cloud inclui somente pedidos autorizados. A caixa LAN guarda tentativas fora da fila, sem atribuição local de senha. Alterações em sincronização devem preservar versão, idempotência e escopo por credencial. [Transições](../../docs/contratos/transicoes-pedidos.md) · [Reconciliação LAN](../../docs/contratos/reconciliacao-lan.md)
