export type OfflineOrderRequest = {
  nomeCliente?: string;
  codigoCliente?: string;
  observacoes?: string;
  itens: {
    produtoId: string;
    quantidade: number;
    observacao?: string;
    variacaoNome?: string;
    adicionais?: { adicionalId: string; quantidade: number }[];
    escolhas?: { itemDoGrupoId: string }[];
  }[];
};

export type OfflineEnvelope = {
  negocioId: string;
  dispositivoId: string;
  idempotencyKey: string;
  recebidoEm: number;
  valorEstimado?: number;
  pedido: OfflineOrderRequest;
};

// Earlier versions admitted envelopes without validating the order fields.
export type StoredOfflineEnvelope = Omit<
  OfflineEnvelope,
  "pedido" | "valorEstimado"
> & {
  pedido: { itens: unknown[] };
  valorEstimado?: unknown;
};

export type ReconciliationItem = Pick<
  StoredOfflineEnvelope,
  "dispositivoId" | "idempotencyKey" | "pedido"
>;

export interface OfflineInboxStorage {
  load(): Promise<StoredOfflineEnvelope[]>;
  update<T>(
    apply: (current: readonly StoredOfflineEnvelope[]) => {
      result: T;
      next?: StoredOfflineEnvelope[];
    },
  ): Promise<T>;
}

export interface OfflineReconciliationApi {
  reconcile(lote: { pedidos: ReconciliationItem[] }): Promise<{
    pedidos: {
      id: string;
      idempotencyKey: string;
      status: "AGUARDANDO_PAGAMENTO";
    }[];
  }>;
}
