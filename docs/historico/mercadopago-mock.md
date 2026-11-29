# Proposta histórica de mock do Mercado Pago Point

> Arquivado da antiga skill `.agents/skills/mercadopago-mock/SKILL.md`. A rota de webhook abaixo não existe na API integrada. O corpo original é mantido para rastrear a proposta. Para exercitar cozinha sem cobrança, use o [contrato DEMO](../contratos/liberacao-demo.md). A confirmação financeira está na [TOT-20](https://linear.app/totem-os/issue/TOT-20/validar-webhooks-e-reconciliar-confirmacao-financeira).

Este procedimento descreve como simular a aprovação e estorno de pagamentos da maquininha Point física durante o desenvolvimento local.

---

## Estrutura do Webhook de Pagamento

Para simular o recebimento de pagamento aprovado no backend, envie uma requisição HTTP POST para `/pagamentos/webhook/mercadopago`:

### Payload de Pagamento Aprovado
```json
{
  "action": "payment.created",
  "data": {
    "id": "mp_payment_123456",
    "intent_id": "ID_DA_INTENCAO_CRIADA",
    "status": "APPROVED",
    "payment_method_type": "credit_card"
  }
}
```

### Payload de Pagamento Recusado
```json
{
  "action": "payment.updated",
  "data": {
    "id": "mp_payment_123456",
    "intent_id": "ID_DA_INTENCAO_CRIADA",
    "status": "REJECTED"
  }
}
```

### Payload de Estorno Confirmado
```json
{
  "action": "refund.created",
  "data": {
    "id": "mp_refund_987654",
    "intent_id": "ID_DA_INTENCAO_CRIADA",
    "status": "REFUNDED"
  }
}
```
