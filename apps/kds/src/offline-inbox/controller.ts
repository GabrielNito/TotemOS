import {
  OfflineEnvelopeRejection,
  sameAttempt,
  validateOfflineEnvelope,
} from "./envelope";
import type {
  OfflineEnvelope,
  OfflineInboxStorage,
  OfflineReconciliationApi,
  StoredOfflineEnvelope,
} from "./types";

export class OfflineInboxController {
  constructor(
    private readonly negocioId: string,
    private readonly storage: OfflineInboxStorage,
    private readonly api: OfflineReconciliationApi,
  ) {}

  async receive(envelope: OfflineEnvelope) {
    validateOfflineEnvelope(envelope);
    if (envelope.negocioId !== this.negocioId) {
      throw new OfflineEnvelopeRejection(
        "TENANT_MISMATCH",
        "Pedido LAN pertence a outro tenant.",
      );
    }

    return this.storage.update((current) => {
      const key = envelope.idempotencyKey.toLowerCase();
      const existing = current.filter(
        (item) => item.idempotencyKey.toLowerCase() === key,
      );
      if (existing.length > 0) {
        if (!existing.every((item) => sameAttempt(item, envelope))) {
          throw new OfflineEnvelopeRejection(
            "ENVELOPE_CONFLICT",
            "Chave LAN já usada por outra tentativa ou conteúdo.",
          );
        }
        return { result: { accepted: true as const, duplicate: true } };
      }

      return {
        result: { accepted: true as const, duplicate: false },
        next: [...current, envelope],
      };
    });
  }

  async pendingCount() {
    return (await this.storage.load()).length;
  }

  async reconcile() {
    const snapshot = await this.storage.load();
    if (snapshot.length === 0) return { reconciled: 0, pending: 0 };

    const result = await this.api.reconcile({
      pedidos: snapshot.map(({ dispositivoId, idempotencyKey, pedido }) => ({
        dispositivoId,
        idempotencyKey,
        pedido,
      })),
    });
    const confirmed = new Set(
      result.pedidos.map((item) => item.idempotencyKey.toLowerCase()),
    );
    const sent = new Map<string, StoredOfflineEnvelope[]>();
    for (const envelope of snapshot) {
      const key = envelope.idempotencyKey.toLowerCase();
      if (!confirmed.has(key)) continue;
      const entries = sent.get(key);
      if (entries) entries.push(envelope);
      else sent.set(key, [envelope]);
    }

    return this.storage.update((current) => {
      const pending = current.filter((item) => {
        const entries = sent.get(item.idempotencyKey.toLowerCase());
        return (
          !entries ||
          !entries.every((entry) => sameAttempt(entry, item)) ||
          !entries.some((entry) => entry.recebidoEm === item.recebidoEm)
        );
      });
      const reconciled = current.length - pending.length;
      return {
        result: { reconciled, pending: pending.length },
        ...(reconciled > 0 ? { next: pending } : {}),
      };
    });
  }
}
