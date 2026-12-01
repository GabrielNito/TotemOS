import type { OfflineEnvelope, StoredOfflineEnvelope } from "./types";

type RejectionReason =
  "INVALID_ENVELOPE" | "ENVELOPE_CONFLICT" | "TENANT_MISMATCH";

export class OfflineEnvelopeRejection extends Error {
  constructor(
    readonly reason: RejectionReason,
    message: string,
  ) {
    super(message);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validUuid(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}

function onlyFields(value: Record<string, unknown>, fields: string[]) {
  return Object.keys(value).every((key) => fields.includes(key));
}

function optionalText(value: unknown, min = 0, max = Infinity) {
  return (
    value === undefined ||
    (typeof value === "string" && value.length >= min && value.length <= max)
  );
}

function positiveInteger(value: unknown) {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function isAddOn(value: unknown) {
  return (
    isRecord(value) &&
    onlyFields(value, ["adicionalId", "quantidade"]) &&
    validUuid(value.adicionalId) &&
    positiveInteger(value.quantidade)
  );
}

function isChoice(value: unknown) {
  return (
    isRecord(value) &&
    onlyFields(value, ["itemDoGrupoId"]) &&
    validUuid(value.itemDoGrupoId)
  );
}

function isOrderItem(value: unknown) {
  return (
    isRecord(value) &&
    onlyFields(value, [
      "produtoId",
      "quantidade",
      "observacao",
      "variacaoNome",
      "adicionais",
      "escolhas",
    ]) &&
    validUuid(value.produtoId) &&
    positiveInteger(value.quantidade) &&
    optionalText(value.observacao, 0, 255) &&
    optionalText(value.variacaoNome) &&
    (value.adicionais === undefined ||
      (Array.isArray(value.adicionais) && value.adicionais.every(isAddOn))) &&
    (value.escolhas === undefined ||
      (Array.isArray(value.escolhas) && value.escolhas.every(isChoice)))
  );
}

function isOrder(value: unknown) {
  return (
    isRecord(value) &&
    onlyFields(value, [
      "nomeCliente",
      "codigoCliente",
      "observacoes",
      "itens",
    ]) &&
    optionalText(value.nomeCliente, 1) &&
    optionalText(value.codigoCliente, 1) &&
    optionalText(value.observacoes, 0, 500) &&
    Array.isArray(value.itens) &&
    value.itens.length > 0 &&
    value.itens.every(isOrderItem)
  );
}

// Keep the historical admission rules when reading the v1 inbox.
export function isStoredOfflineEnvelope(
  value: unknown,
): value is StoredOfflineEnvelope {
  return (
    isRecord(value) &&
    typeof value.negocioId === "string" &&
    validUuid(value.dispositivoId) &&
    validUuid(value.idempotencyKey) &&
    Number.isFinite(value.recebidoEm) &&
    isRecord(value.pedido) &&
    Array.isArray(value.pedido.itens) &&
    value.pedido.itens.length > 0
  );
}

export function validateOfflineEnvelope(
  value: unknown,
): asserts value is OfflineEnvelope {
  if (
    !isStoredOfflineEnvelope(value) ||
    !onlyFields(value, [
      "negocioId",
      "dispositivoId",
      "idempotencyKey",
      "recebidoEm",
      "valorEstimado",
      "pedido",
    ]) ||
    !value.negocioId.trim() ||
    value.recebidoEm < 0 ||
    (value.valorEstimado !== undefined &&
      (typeof value.valorEstimado !== "number" ||
        !Number.isFinite(value.valorEstimado) ||
        value.valorEstimado < 0)) ||
    !isOrder(value.pedido)
  ) {
    throw new OfflineEnvelopeRejection(
      "INVALID_ENVELOPE",
      "Pedido LAN inválido.",
    );
  }
}

function canonicalContent({ pedido, valorEstimado }: StoredOfflineEnvelope) {
  return JSON.stringify({ pedido, valorEstimado }, (_, entry: unknown) =>
    isRecord(entry)
      ? Object.fromEntries(
          Object.keys(entry)
            .sort()
            .map((key) => [key, entry[key]]),
        )
      : entry,
  );
}

export function sameAttempt(
  left: StoredOfflineEnvelope,
  right: StoredOfflineEnvelope,
) {
  return (
    left.negocioId === right.negocioId &&
    left.dispositivoId.toLowerCase() === right.dispositivoId.toLowerCase() &&
    left.idempotencyKey.toLowerCase() === right.idempotencyKey.toLowerCase() &&
    canonicalContent(left) === canonicalContent(right)
  );
}
