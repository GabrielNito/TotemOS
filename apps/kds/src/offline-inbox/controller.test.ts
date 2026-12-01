import AsyncStorage from "@react-native-async-storage/async-storage";
import { createOfflineLanSession } from "../offline-lan/session";
import { OfflineInboxController } from "./controller";
import { offlineInboxStorage } from "./storage";
import type { OfflineEnvelope } from "./types";

jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

const envelope: OfflineEnvelope = {
  negocioId: "tenant-a",
  dispositivoId: "11111111-1111-4111-8111-111111111111",
  idempotencyKey: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  recebidoEm: 100,
  pedido: {
    nomeCliente: "Ana",
    itens: [
      {
        produtoId: "22222222-2222-4222-8222-222222222222",
        quantidade: 1,
        adicionais: [],
      },
    ],
  },
};

const anotherEnvelope: OfflineEnvelope = {
  ...envelope,
  idempotencyKey: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
};

const storageKey = "totemos.kds.offline-inbox.v1.tenant-a.panel-a";

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((complete) => {
    resolve = complete;
  });
  return { promise, resolve };
}

function setup(initial: unknown[] = []) {
  const data = new Map([[storageKey, JSON.stringify(initial)]]);
  const write = async (key: string, value: string) => {
    data.set(key, value);
  };
  const save = jest
    .mocked(AsyncStorage.setItem)
    .mockReset()
    .mockImplementation(write);
  jest
    .mocked(AsyncStorage.getItem)
    .mockReset()
    .mockImplementation(async (key) => data.get(key) ?? null);
  const api = { reconcile: jest.fn() };
  const restart = () =>
    new OfflineInboxController(
      "tenant-a",
      offlineInboxStorage("tenant-a", "panel-a"),
      api,
    );

  return {
    controller: restart(),
    restart,
    save,
    write,
    api,
    saved: () => JSON.parse(data.get(storageKey)!),
  };
}

function confirm(key: string) {
  return {
    pedidos: [
      { id: "pedido-1", idempotencyKey: key, status: "AGUARDANDO_PAGAMENTO" },
    ],
  };
}

async function connect(
  controller: OfflineInboxController,
  deviceId = envelope.dispositivoId,
) {
  const send = jest.fn();
  const close = jest.fn();
  const session = createOfflineLanSession({
    negocioId: "tenant-a",
    credential: "test-credential",
    nonce: () => "test-nonce",
    proof: async (context) => context,
    receive: (value) => controller.receive(value),
    send,
    close,
  });
  await session.message(
    JSON.stringify({
      type: "handshake",
      protocolVersion: 2,
      negocioId: "tenant-a",
      dispositivoId: deviceId,
    }),
  );
  await session.message(
    JSON.stringify({
      type: "authenticate",
      proof: `test-nonce.auth.${deviceId}`,
    }),
  );
  send.mockClear();

  return {
    send,
    close,
    deliver(value: unknown) {
      const payload = JSON.stringify(value);
      return session.message(
        JSON.stringify({
          type: "order",
          payload,
          proof: `test-nonce.order.${payload}`,
        }),
      );
    },
  };
}

test("preserva dois envelopes em recepções simultâneas na mesma caixa", async () => {
  const f = setup();
  const results = await Promise.all([
    f.controller.receive(envelope),
    f.restart().receive(anotherEnvelope),
  ]);

  expect(results).toEqual([
    { accepted: true, duplicate: false },
    { accepted: true, duplicate: false },
  ]);
  expect(f.saved()).toEqual([envelope, anotherEnvelope]);
});

test("preserva recepção com ACK enquanto a reconciliação aguarda a API", async () => {
  const f = setup([envelope]);
  const response = deferred<ReturnType<typeof confirm>>();
  const started = deferred<void>();
  f.api.reconcile.mockImplementation(() => {
    started.resolve();
    return response.promise;
  });

  const reconciliation = f.controller.reconcile();
  await started.promise;
  await expect(f.restart().receive(anotherEnvelope)).resolves.toEqual({
    accepted: true,
    duplicate: false,
  });
  response.resolve(confirm(envelope.idempotencyKey));

  await expect(reconciliation).resolves.toEqual({ reconciled: 1, pending: 1 });
  expect(f.saved()).toEqual([anotherEnvelope]);
});

test("reconcilia o lote e ignora confirmações fora do snapshot enviado", async () => {
  const f = setup([envelope, anotherEnvelope]);
  const response = deferred<ReturnType<typeof confirm>>();
  const started = deferred<void>();
  f.api.reconcile.mockImplementation(() => {
    started.resolve();
    return response.promise;
  });
  const reconciliation = f.controller.reconcile();
  await started.promise;
  const third = {
    ...envelope,
    idempotencyKey: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  };
  await f.restart().receive(third);
  response.resolve({
    pedidos: [
      ...confirm(envelope.idempotencyKey.toUpperCase()).pedidos,
      ...confirm(third.idempotencyKey).pedidos,
    ],
  });

  await expect(reconciliation).resolves.toEqual({ reconciled: 1, pending: 2 });
  expect(f.api.reconcile).toHaveBeenCalledWith({
    pedidos: [envelope, anotherEnvelope].map(
      ({ dispositivoId, idempotencyKey, pedido }) => ({
        dispositivoId,
        idempotencyKey,
        pedido,
      }),
    ),
  });
  expect(f.saved()).toEqual([anotherEnvelope, third]);
});

test("preserva todos os envelopes quando a API falha", async () => {
  const f = setup([envelope]);
  f.api.reconcile.mockRejectedValue(new Error("offline"));
  await expect(f.controller.reconcile()).rejects.toThrow("offline");
  expect(f.saved()).toEqual([envelope]);
  expect(f.save).not.toHaveBeenCalled();
});

test("rejeita outro tenant e mantém o histórico", async () => {
  const f = setup([envelope]);
  await expect(
    f.controller.receive({ ...envelope, negocioId: "tenant-b" }),
  ).rejects.toThrow("tenant");
  expect(f.saved()).toEqual([envelope]);
  expect(f.save).not.toHaveBeenCalled();
});

test("duas recepções equivalentes gravam uma vez e só uma é duplicata", async () => {
  const f = setup();
  const replay = {
    ...envelope,
    idempotencyKey: envelope.idempotencyKey.toUpperCase(),
    recebidoEm: 200,
    pedido: { itens: envelope.pedido.itens, nomeCliente: "Ana" },
  };
  await expect(
    Promise.all([f.controller.receive(envelope), f.restart().receive(replay)]),
  ).resolves.toEqual([
    { accepted: true, duplicate: false },
    { accepted: true, duplicate: true },
  ]);
  expect(f.saved()).toEqual([envelope]);
  expect(f.save).toHaveBeenCalledTimes(1);
});

test.each([
  { pedido: { ...envelope.pedido, nomeCliente: "Outra pessoa" } },
  { valorEstimado: 35 },
  { dispositivoId: "33333333-3333-4333-8333-333333333333" },
])("rejeita conflito de identidade ou conteúdo sem ACK: %j", async (change) => {
  const f = setup([envelope]);
  const conflict = { ...envelope, ...change };
  const socket = await connect(f.controller, conflict.dispositivoId);
  await socket.deliver(conflict);

  expect(socket.send).not.toHaveBeenCalled();
  expect(socket.close).toHaveBeenCalledWith(1008, "ENVELOPE_CONFLICT");
  expect(f.saved()).toEqual([envelope]);
  expect(f.save).not.toHaveBeenCalled();
});

test.each([
  { itens: [null] },
  { itens: [{ ...envelope.pedido.itens[0], produtoId: "invalid" }] },
  { itens: [{ ...envelope.pedido.itens[0], quantidade: 0 }] },
  { itens: [{ ...envelope.pedido.itens[0], quantidade: 1.5 }] },
  {
    itens: [
      {
        ...envelope.pedido.itens[0],
        adicionais: [{ adicionalId: "invalid", quantidade: 1 }],
      },
    ],
  },
  {
    itens: [{ ...envelope.pedido.itens[0], escolhas: [{ itemDoGrupoId: 1 }] }],
  },
  { itens: envelope.pedido.itens, nomeCliente: 123 },
  { itens: envelope.pedido.itens, status: "PRONTO" },
])(
  "rejeita envelope estruturalmente inválido antes do ACK: %j",
  async (pedido) => {
    const f = setup([envelope]);
    const socket = await connect(f.controller);
    await socket.deliver({ ...anotherEnvelope, pedido });

    expect(socket.send).not.toHaveBeenCalled();
    expect(socket.close).toHaveBeenCalledWith(1008, "INVALID_ENVELOPE");
    expect(f.saved()).toEqual([envelope]);
    expect(f.save).not.toHaveBeenCalled();
  },
);

test("espera a gravação e recupera a tentativa após reinício com ACK", async () => {
  const f = setup();
  const started = deferred<void>();
  const commit = deferred<void>();
  f.save.mockImplementationOnce(async (key, value) => {
    started.resolve();
    await commit.promise;
    await f.write(key, value);
  });
  const socket = await connect(f.controller);
  const delivery = socket.deliver(envelope);
  await started.promise;
  expect(socket.send).not.toHaveBeenCalled();
  expect(f.saved()).toEqual([]);
  await expect(f.restart().pendingCount()).resolves.toBe(0);

  commit.resolve();
  await delivery;
  expect(socket.send).toHaveBeenCalledWith(
    JSON.stringify({
      type: "order_ack",
      idempotencyKey: envelope.idempotencyKey,
      duplicate: false,
    }),
  );
  expect(f.save).toHaveBeenCalledWith(storageKey, JSON.stringify([envelope]));
  await expect(f.restart().pendingCount()).resolves.toBe(1);
});

test("recupera o commit quando o ACK se perde antes de chegar ao Totem", async () => {
  const f = setup();
  const disconnected = await connect(f.controller);
  disconnected.send.mockImplementationOnce(() => {
    throw new Error("disconnected");
  });
  await expect(disconnected.deliver(envelope)).rejects.toThrow("disconnected");
  expect(f.saved()).toEqual([envelope]);

  const socket = await connect(f.restart());
  const replay = { ...envelope, recebidoEm: 200 };
  await socket.deliver(replay);
  expect(socket.send).toHaveBeenCalledWith(
    JSON.stringify({
      type: "order_ack",
      idempotencyKey: envelope.idempotencyKey,
      duplicate: true,
    }),
  );
  expect(f.save).toHaveBeenCalledTimes(1);
});

test("falha de escrita antes do commit preserva o legado e permite retentar após reinício", async () => {
  const f = setup([envelope]);
  f.save.mockRejectedValueOnce(new Error("disk"));
  const disconnected = await connect(f.controller);
  await expect(disconnected.deliver(anotherEnvelope)).rejects.toThrow("disk");
  expect(disconnected.send).not.toHaveBeenCalled();
  expect(f.saved()).toEqual([envelope]);

  await expect(f.restart().receive(anotherEnvelope)).resolves.toEqual({
    accepted: true,
    duplicate: false,
  });
  expect(f.saved()).toEqual([envelope, anotherEnvelope]);
});

test("falha na escrita da baixa preserva a caixa e a próxima reconciliação pode retentar", async () => {
  const f = setup([envelope, anotherEnvelope]);
  f.api.reconcile.mockResolvedValue(confirm(envelope.idempotencyKey));
  f.save.mockRejectedValueOnce(new Error("disk"));
  await expect(f.controller.reconcile()).rejects.toThrow("disk");
  expect(f.saved()).toEqual([envelope, anotherEnvelope]);
  await expect(f.restart().reconcile()).resolves.toEqual({
    reconciled: 1,
    pending: 1,
  });
  expect(f.saved()).toEqual([anotherEnvelope]);
});

test("uma baixa atrasada não remove conteúdo diferente recebido depois do snapshot", async () => {
  const f = setup([envelope]);
  const started = deferred<void>();
  const response = deferred<ReturnType<typeof confirm>>();
  f.api.reconcile
    .mockImplementationOnce(() => {
      started.resolve();
      return response.promise;
    })
    .mockResolvedValueOnce(confirm(envelope.idempotencyKey));
  const earlier = f.controller.reconcile();
  await started.promise;
  await f.restart().reconcile();
  const later = {
    ...envelope,
    recebidoEm: 200,
    pedido: { ...envelope.pedido, nomeCliente: "Lia" },
  };
  await f.restart().receive(later);
  response.resolve(confirm(envelope.idempotencyKey));

  await expect(earlier).resolves.toEqual({ reconciled: 0, pending: 1 });
  expect(f.saved()).toEqual([later]);
});

test("mantém o formato v1 e preserva entradas legadas admitidas pelo validador antigo", async () => {
  const legacy = { ...envelope, pedido: { itens: [{ produtoId: "legacy" }] } };
  const f = setup([legacy]);
  await expect(f.controller.pendingCount()).resolves.toBe(1);
  await f.controller.receive(anotherEnvelope);
  expect(f.saved()).toEqual([legacy, anotherEnvelope]);
  await expect(f.restart().pendingCount()).resolves.toBe(2);
});

test("falha de leitura da caixa não é tratada como ausência de envelopes", async () => {
  const f = setup();
  await f.write(storageKey, "not-json");
  const socket = await connect(f.controller);
  await expect(socket.deliver(envelope)).rejects.toBeInstanceOf(Error);
  expect(socket.send).not.toHaveBeenCalled();
  expect(f.save).not.toHaveBeenCalled();
  await expect(AsyncStorage.getItem(storageKey)).resolves.toBe("not-json");
});

test("reconcilia entrada legada quando só o metadado local tem formato antigo", async () => {
  const legacy = { ...envelope, valorEstimado: { amount: 10 } };
  const f = setup([legacy]);
  f.api.reconcile.mockResolvedValue(confirm(envelope.idempotencyKey));

  await expect(f.controller.reconcile()).resolves.toEqual({
    reconciled: 1,
    pending: 0,
  });
  expect(f.saved()).toEqual([]);
});
