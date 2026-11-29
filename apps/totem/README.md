# TotemOS Totem

Aplicativo mobile de autoatendimento do TotemOS. Esta base usa Expo Router e development builds para Android. Expo Go não é ambiente de desenvolvimento suportado.

A [spec do Totem](../../docs/totem-SPEC.md) descreve o fluxo conectado e os limites do checkout.

## Uso local

Use Node.js 24.22.0 com npm 11.19.1. O `npm ci` instala as versões de `package-lock.json`.

```bash
npm ci
npm run android
```

`npm run android` gera e instala o development build em um emulador ou dispositivo Android disponível, e inicia o Metro. Em sessões posteriores, com o development build já instalado, inicie apenas o Metro com:

```bash
npm run start
```

## Validação

```bash
npm run lint
npm run typecheck
npm test -- --runInBand
```

`lint` verifica também os scripts auxiliares. Use `npm run lint:fix` para autocorreção explícita. A CI executa `npm run export:android -- --output-dir dist/ci-paired` com `EXPO_PUBLIC_KIOSK_PREVIEW=0` e exporta para `dist/ci-preview` com `EXPO_PUBLIC_KIOSK_PREVIEW=1`.

Para diagnóstico manual de compatibilidade do SDK, use `npx expo-doctor` separadamente dos checks versionados.

A suíte Jest cobre catálogo, carrinho, pareamento, criação e acompanhamento de pedidos, além da prévia independente.

## Pareamento

Na primeira abertura, o Totem consulta o `deviceToken` guardado no
`expo-secure-store`. Se não houver token, ou se o backend responder `401` em
`GET /dispositivos/me`, a tela solicita o código de seis dígitos emitido pelo
Dashboard. O cliente envia somente `{ codigo }`, grava o token retornado no
armazenamento seguro e confirma a identidade pelo endpoint `/dispositivos/me`.

Para testar em um aparelho Android conectado à mesma rede do backend, informe
a URL acessível pelo aparelho antes de iniciar o Metro:

```powershell
$env:EXPO_PUBLIC_API_URL = "http://<ip-do-computador>:3001"
npm run start
```

O token nunca é exibido na interface ou escrito em logs. O `negocioId` e o
tipo do dispositivo vêm exclusivamente da resposta autenticada do backend.

## Acompanhamento conectado, card #33

Depois de `POST /pedidos`, o fluxo BusinessKiosk consulta exclusivamente
`GET /pedidos/:id/acompanhamento`. A prévia Brioche continua simulada e independente.
Status, total, senha e data operacional vêm do backend. DEMO identifica autorização
operacional de demonstração, sem confirmação financeira ou recibo.

Polling a cada 5 segundos em foreground, sem sobreposição, com timeout GET de
20 segundos, cancelamento, backoff e respeito a Retry-After. Falhas preservam
o snapshot e exibem a última sincronização. Versões antigas não regredem a tela.
401 encaminha ao pareamento; 400/403/404 pedem assistência sem descartar o pedido.

A tentativa idempotente é persistida antes da transmissão. Um POST incerto só é
recuperado com a mesma chave e payload. Replay pode retornar qualquer estado válido,
mas exige o mesmo negócio e dispositivo; segue-se pelo GET restrito. Referência e
último snapshot são recuperados após reinício. Dados inválidos ou erro de leitura
do SecureStore bloqueiam o envio até recuperação segura.

Somente ENTREGUE confirmado pelo acompanhamento permite **Novo atendimento**.
Cancelamentos e espera de estorno ficam bloqueados para assistência. O encerramento
grava uma marca durável na tentativa, aguarda gravações antigas do carrinho, limpa
o carrinho e só então remove a tentativa. Falhas mantêm o bloqueio; um reinício
retoma a limpeza. Nome, CPF, edição e avisos são removidos antes de liberar o
catálogo, mantendo o pareamento.

Durante acompanhamento, a inatividade não esconde automaticamente o pedido.
Standby manual preserva a tentativa e retorna à mesma tela; entrar em standby
limpa a identificação em memória. Timeout e 404 no acompanhamento não descartam o pedido.

Detalhes e limites: [evidências do #33](../../docs/evidence/totem-acompanhamento/README.md).

## Recepção local em laboratório

Com o catálogo já carregado, o Totem pode entregar a tentativa ao KDS pela LAN durante indisponibilidade da API. A confirmação local é um recibo com valor estimado. A API continua responsável pelo registro do pedido e pelo preço. Consulte o [contrato](../../docs/contratos/reconciliacao-lan.md) e o [roteiro LAN](../../docs/guias/teste-contingencia-lan.md).

## Android dedicado e recuperação, card #42

O APK real consulta o estado do Android antes de abrir o fluxo comercial. O
aplicativo comum controla a navegação interna. A fixação temporária é iniciada
pelo operador no Android e pode ser desfeita pelo sistema. O Lock Task gerenciado
exige autorização de um DPC para `com.totemos.totem`. O estado fica visível na
ativação e no diálogo de atendimento. A opção **Iniciar modo dedicado** aparece
na ativação quando o Android autoriza. Para aparelho já pareado, use a abertura
gerenciada pelo DPC compatível.

O módulo Kotlin local é autolinkado pelo Expo. Recompile o development build
depois de atualizar o código nativo. O APK de operação deve ter bundle
incorporado e assinatura do ambiente. `EXPO_PUBLIC_KIOSK_PREVIEW=1` usa só a
experiência simulada, inclusive ao abrir a rota de ativação.

Reabra o app após reinício para restaurar sessão e pedido. A abertura automática
depende da configuração gerenciada do aparelho. A tentativa salva é recuperada
mesmo se o catálogo estiver indisponível. No primeiro POST, uma rejeição definitiva como 400 ou 404 encerra a tentativa de envio. Se o POST anterior ficou incerto, a rejeição na retentativa preserva a mesma chave e o mesmo payload. Um 404 no GET de acompanhamento pede assistência e preserva o pedido.
Um pedido pendente bloqueia o retorno ao
carrinho. Em background, a identificação em memória é removida e a janela
Android real usa proteção contra captura e miniaturas de recentes.

[Runbook de suporte, evidências e limitações do #42](../../docs/evidence/totem-kiosk-recovery/README.md).
