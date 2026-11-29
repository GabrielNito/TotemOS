# Pareamento dos apps mobile

O Totem e o KDS usam o contrato de pareamento de dispositivos descrito em
[`device-pairing-contract.md`](../contratos/device-pairing-contract.md).

## Fluxo implementado

- A tela aceita somente um código numérico de seis dígitos.
- A ativação envia `{ codigo }` para `POST /dispositivos/parear/ativar`.
- O token retornado é persistido com `expo-secure-store` e nunca aparece na
  interface ou em logs.
- O cliente chama `GET /dispositivos/me` para confirmar o tipo e o
  `negocioId` atribuídos pelo backend.
- Um `401` durante a restauração remove o token e retorna à tela de
  pareamento. Um erro de rede preserva o token para uma nova tentativa.
- Após a confirmação, o Totem navega para `/catalogo` e o KDS para `/pedidos`.

## Retomada de sessão

Os apps usam contexto de pareamento em cache para preservar a identidade em falhas transitórias. A validação cloud volta a valer quando a API responde. A projeção da credencial compartilhada para a LAN e os limites de revogação estão no [contrato de pareamento](../contratos/device-pairing-contract.md#credencial-lan).

## Configuração do dev client

Defina `EXPO_PUBLIC_API_URL` com uma URL acessível pelo aparelho Android antes
de iniciar o Metro. O cliente não recebe `negocioId` e não informa o tipo do
dispositivo na ativação. Instale e execute o development build pelos scripts do [Totem](../../apps/totem/README.md#uso-local) ou do [KDS](../../apps/kds/README.md#executar).

## Validação original em 28/10/2026

- Testes Jest: passou no Totem, 35 testes, e no KDS, 29 testes.
- Lint: passou nos dois apps, sem erros ou warnings.
- Typecheck: passou nos dois apps.
- Export Metro Android: passou nos dois apps.
- `expo-doctor`: reportou somente divergências de patch já existentes no
  bootstrap do Expo 57. O `expo-secure-store` do KDS está na versão esperada.
- Teste Android nativo com dev client: não executado nesta sessão. `adb
  devices -l` não listou aparelho nem emulador conectado. O Totem físico teve
  ensaios posteriores no [catálogo conectado](../historico/totem-catalogo-card.md).
