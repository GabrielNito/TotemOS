# ADR 0002 Domínio multicanal da v1

**Status · Aceita para a v1, com habilitação financeira condicionada** · **TOT-5 In Review** · **Baseline do P0 · `fa37b4d646e1407af2a1e3602015202b115fae92`**

A v1 precisa aceitar compras pelo QR, pelo quiosque e pelo caixa com o mesmo compromisso comercial. A arquitetura usa o backend e o PostgreSQL para decidir, em conjunto, se uma compra pode consumir estoque, receber senha e entrar na produção. O dinheiro pode ser confirmado mesmo quando a cozinha já não pode atender. O registro financeiro e a obrigação de devolver continuam existindo nesse caso.

As decisões conceituais foram aprovadas pelo responsável de produto após a revisão do HEAD `32e4007` da [PR #42][pr]. Esta revisão formaliza a arquitetura futura e segue para aceite da PR. A ativação da v1 exige implementação, contratos versionados e evidências próprias. As regras em [AGENTS.md](../../AGENTS.md) e os contratos e o comportamento do P0 seguem vigentes. A [ADR 0001](0001-contrato-operacional-p0.md) permanece proposta no recorte P0. [TOT-5][i5] · [Decisões aprovadas][domain] · [Product Discovery][product] · [Guia da equipe][team]

## Documentos da decisão

| Documento | Conteúdo |
| --- | --- |
| Este ADR | Decisões aceitas, modelo conceitual, fronteiras do P0, questões delegadas e condicionantes comerciais. |
| [Fluxos transacionais](0002-dominio-multicanal/fluxos-transacionais.md) | Sete máquinas de estado, admissão, estoque, dinheiro, idempotência, preparo adaptativo e condicionantes da TOT-9. |
| [Identidades e permissões](0002-dominio-multicanal/identidades-e-permissoes.md) | PIN individual, sessões, RBAC personalizável, autoridades financeiras e projeções do consumidor. |
| [Migração e validação](0002-dominio-multicanal/migracao-e-validacao.md) | Convivência com o P0, responsabilidades, interfaces de infraestrutura e evidências para Alpha e homologação. |

## Requisitos de produto aprovados

- **Operação.** Um negócio permanente mantém catálogo e equipe. Cada operação isola venda, estoque e atendimento. Uma operação tem sessões sucessivas. A próxima só abre após fechamento definitivo e resolução auditável das pendências operacionais da anterior. Pendências exclusivamente financeiras seguem em conciliação sem impedir a abertura. O QR impresso identifica a operação, inclusive entre sessões e após editar cardápios. Uma sessão que atravessa meia-noite mantém sua identidade e sequência. Pausa e fechamento gradual interrompem novas compras e preservam compromissos em andamento quando atendíveis. Fechamento definitivo veda nova autorização naquela sessão e mantém conciliação.
- **Oferta e consentimento.** Produto mestre pode pertencer a várias categorias ou a nenhuma. Cardápios são reutilizáveis. Publicação avulsa e elegibilidade como componente são independentes. Combo e avulso disputam o mesmo saldo. Há disponibilidade manual ou quantitativa e políticas parcial/integral de variantes. O backend revalida a oferta, exige novo consentimento se preço ou condições mudarem e reserva atomicamente no checkout antes de cobrar. Snapshot aceito permanece imutável.
- **Compra, dinheiro e senha.** Intenção, pagamento e pedido têm ciclos distintos. O timer padrão de cinco minutos começa quando a cobrança fica disponível ao consumidor, com marco persistido. A janela técnica da reserva anterior à emissão e a validade financeira dependem da TOT-9. Com prova financeira e reserva válida ou readquirida atomicamente, o backend autoriza uma vez e atribui a senha da sessão. Suportar de `001` a `9999` por sessão sem reiniciar nem reutilizar números. Para recebimento atendível após prazo, conservar a sessão de origem e preço aceito. Pagamento objetivamente impossível de atender ou cobrança excedente comprovadamente duplicada gera estorno integral automático restrito na v1. A TOT-64 é o recorte de segurança da Alpha e bloqueia a TOT-25.
- **Preparo e demanda.** Preparo Zero é uma indicação explícita, independente da estimativa. Tempo inicial por produto é opcional. Usar estimativa aprendida quando confiável, depois referência manual do produto, padrão configurado da operação e, na falta dessas fontes, estimativa indisponível. Checklist por item auxilia a cozinha, com ações coletivas preservadas. O backend aplica aviso de alta demanda, pausa manual e controles automáticos opcionais por operação conforme política auditada.
- **Identidades e canais.** QR Ordering web, quiosque Android e POS assistido dispensam conta de consumidor. Nome é opcional no QR/POS e configurável no Totem. Contato é opcional com finalidade explícita. Dashboard usa conta individual. Operations App usa equipamento pareado, modos permitidos e operador individual autenticado por PIN. A retirada convencional, conferida presencialmente por operador autenticado, é o padrão. O comerciante pode exigir comprovação privada adicional. O painel público opcional é somente leitura. Os papéis padrão são personalizáveis por papel e por pessoa, com possibilidade de acumular papéis e atuar em operações explicitamente autorizadas. Guardas de segurança, estado e escopo prevalecem. Negação explícita aplicável prevalece sobre concessões individuais e herdadas.

[Decisões de produto][domain] · [Segurança mínima da Alpha][i64]

## Modelo conceitual

As cardinalidades descrevem a colaboração entre entidades. O recorte lógico orienta a implementação. A tabela de responsabilidades indica onde detalhar as escolhas restantes. O ADR não determina tabelas, nomes SQL, endpoints ou enums públicos.

| Entidades | Responsabilidade e cardinalidade |
| --- | --- |
| Business, Operation, OperationSession | Business 1:N Operation. Operation 1:N Session ao longo do tempo. Uma sessão de atendimento por operação, com a guarda de abertura definida no anexo transacional. O QR resolve a sessão da operação apta a vender. Sessões fechadas preservam acompanhamento e conciliação. Pontos/locais com roteamento e estoques independentes ficam para expansão. |
| Product, Category, Menu, Publication | Business 1:N produtos, categorias e cardápios. Category N:M Product, incluindo zero vínculos. Menu N:M Product por seleções. Cada Operation resolve a oferta efetiva do contexto de venda com revisão verificável. TOT-14/21/26 detalham recortes por canal e representação da publicação. Alterar organização ou categoria não troca a identidade do item, saldo ou QR. |
| Variant, Add-on, Combo, ComponentSelection | Produto 0:N variantes e adicionais; combo 1:N referências de componentes fixos ou opções em grupos. Cada componente tem identidade independente, quantidade e, quando aplicável, variante/adicional. Elegibilidade como componente não depende de venda avulsa. Expansão em chaves de saldo comuns à venda avulsa. Validação rejeita ciclos. TOT-14/26 avaliam suporte a combos aninhados. |
| StockBalance, StockMovement, Reservation | Operation 0:N chaves de saldo quantitativo. Uma chave controlada por unidade comercial configurada, compartilhada por produto ou independente por variante/adicional aplicável. Ausência de saldo quantitativo segue política manual explícita. Intenção 0:N reservas históricas, até uma ativa ou em verificação por vez. Reserva 0:N linhas quantitativas agregadas e uma decisão de admissão. Saldo tem movimentos de ajuste, liberação e consumo auditáveis. |
| PurchaseIntent, Payment, Order, Refund | Intenção pertence a uma sessão de origem e congela seleção, consentimento, preço e moeda. Intenção tem 0:N tentativas/recebimentos e 0:1 Order. Uma autorização comercial liga prova válida a consumo/estado de atendimento. Refund pertence ao recebimento, inclusive quando inexiste Order. Uma obrigação integral automática por recebimento elegível, com tentativas e fatos históricos em separado. |
| MerchantAccount, Counter, PreparationProgress | Business 0:N vínculos com conta beneficiária por provedor/ambiente, com uma conta verificada para cada cobrança. Session tem um contador e 0:N senhas emitidas (uma por Order). Order tem 1:N linhas congeladas e pode ter progresso de preparo por linha. Referências manuais e observações para estimativa têm origem independente. |
| Membership, RoleGrant, Device, HumanSession | Business 1:N vínculos de funcionários e dispositivos. Funcionário N:M papéis e operações autorizadas. Device tem modos autorizados e modo inicial. O escopo operacional é atribuído explicitamente. Sessão humana vincula operador e escopo, e, no Operations App, também o equipamento pareado. Token de acompanhamento é uma capacidade privada de leitura de uma intenção, com projeção posterior do Order associado. |

```mermaid
flowchart LR
    B["Business"] --> OP["Operation"]
    B --> C["Catálogo mestre e menu"]
    OP --> S["OperationSession"]
    C --> O["Oferta publicada"]
    OP --> O
    OP --> E["Saldo"]
    S --> I["PurchaseIntent"]
    O --> I
    I --> R["Reservation"]
    E --> R
    I --> P["Payment"]
    R --> A["Decisão de atendimento"]
    P --> A
    A --> W["Order e senha"]
    A --> F["Refund"]
    W --> K["KDS e retirada"]
```

Para validação, duas barracas independentes do mesmo negócio podem oferecer o mesmo produto e emitir `001` cada uma sem compartilhar saldos ou fila. Em uma barraca, QR e Totem disputam a última unidade, mesmo se o produto estiver num combo. Só a tentativa com admissão e reserva confirmadas pode iniciar cobrança. Se o cliente buscar no POS uma intenção QR com Pix incerto, o caixa recupera o contexto com permissão e espera resolução financeira antes de aceitar outro meio. KDS recebe um único pedido com senha, inclusive quando o pagamento ocorreu com o painel desconectado e a sessão foi considerada atendível.

## Invariantes

| Dimensão | Garantias da arquitetura v1 |
| --- | --- |
| Comercial | O valor aceito pelo consumidor, subtotais, deltas, componentes, quantidade e moeda são congelados. Divergência exige novo consentimento antes de cobrar. Reserva é integral. Alteração de catálogo ou publicação não invalida reserva já válida nem modifica histórico. Readquisição tardia usa o mesmo snapshot e jamais retira estoque de terceiro. |
| Financeira | Aprovar somente com vínculo, autoridade, beneficiário, moeda, valor, estado e evidência. Timeout, retorno do navegador, senha ou recibo LAN não constituem pagamento. Não repetir cobrança em resultado incerto. Registro financeiro pode existir sem Order. Um recebimento excedente ou inviável tem trilha e devolução própria, com confirmação por evidência. Recebimento direto pelo vendedor. |
| Operacional | Pedido comercial autorizado uma vez, com operação, sessão de origem, capacidade e estoque válidos. Uma senha por pedido e única por operação/sessão, estável após publicação. Sem wrap e sem dependência do primeiro KDS. Preparo Zero decorre de classificação congelada; checklist opcional não cria entrega, retirada parcial ou autorização. Fechamento definitivo impede novos pedidos daquela sessão. |
| Segurança | `negocioId` sempre verificado e operação validada para os recursos operacionais. Identidades humana, dispositivo, cliente e serviço têm poderes distintos. Rótulos, modos e exibição não concedem acesso. Preservar requisito vigente DONO/PIN no P0. A exceção automática restrita depende de atualização normativa e contrato v1 versionado. DEMO permanece isolada, auditada e sem pagamento fictício. A LAN permanece restrita ao comportamento descrito no P0. |

## Decisões arquiteturais aceitas

| Decisão | Consequência |
| --- | --- |
| Monólito modular com PostgreSQL transacional | Estoque, autorização, pedido e contador compartilham a fronteira transacional local indicada no anexo. API e worker podem executar em processos distintos do mesmo domínio. Réplicas compartilham a mesma autoridade persistida. |
| Recuperação durável de efeitos externos | O commit que cria uma obrigação persiste o trabalho necessário à sua recuperação. Chamadas externas ocorrem fora de transações e locks. Reprocessamento idempotente e conciliação recuperam emissão, verificação, expiração e estorno após falhas. A entrega pode repetir. |
| Ciclos e projeções separados | Acompanhamento privado desde a intenção, fila a partir de pedidos autorizados e painel público com dados mínimos. A projeção pode atrasar e deve convergir para o estado persistido. |
| Migração incremental aditiva | Preservar UUIDs, snapshots, senhas e contratos P0. Manter uma autoridade de escrita por efeito e ativar capacidades v1 por escopo controlado. Leitores compatíveis preservam a recuperação durante a transição. |

PostgreSQL é suficiente como ponto de partida. Redis, fila externa e microserviços dependem de necessidade demonstrada. Consulte as [interfaces de infraestrutura](0002-dominio-multicanal/migracao-e-validacao.md#interfaces-com-devops).

## Contratos vigentes e evolução normativa

| Tema | P0 vigente | Contrato futuro da v1 |
| --- | --- | --- |
| Autorização e senha | Pedido começa em `AGUARDANDO_PAGAMENTO`. No fluxo integrado, DONO com PIN libera DEMO em ambiente isolado. O KDS inicia a solicitação autenticada e o backend atribui por negócio e dia civil de São Paulo. | O backend cria o pedido autorizado e emite a senha da sessão original no mesmo commit, mesmo com KDS desconectado. A fila lê a senha persistida. |
| Cancelamento e devolução | A norma de ações humanas sensíveis exige DONO/PIN. A DEMO fica isolada e sem pagamento fictício. | Fluxos humanos usam permissão específica e autenticação reforçada conforme política versionada. Só a capacidade interna restrita pode solicitar estorno integral automático nos dois casos aprovados. |
| Preparo Zero e LAN | Preparo Zero deriva do tempo igual a zero. A LAN de laboratório recebe e reconcilia tentativas, sem autoridade comercial ou de senha. | Preparo Zero decorre de requisito de preparo explícito e congelado. A arquitetura é cloud-online. Contingência comercial e numeração local exigem contrato e validação próprios. |

Antes de ativar o novo caminho de senha, TOT-13/16/24 devem versionar seu contrato e a regra correspondente em [AGENTS.md](../../AGENTS.md). Antes de implementar a exceção financeira, TOT-64 deve formalizar seu contrato e a atualização versionada da regra de DONO/PIN, em coordenação com TOT-27/46 para os fluxos humanos. O texto desta ADR formaliza a direção sem alterar as regras vigentes. [Senha P0](../contratos/senha-diaria-kds.md) · [DEMO](../contratos/liberacao-demo.md) · [LAN](../contratos/reconciliacao-lan.md)

## Detalhes delegados à implementação

A [matriz de responsabilidades](0002-dominio-multicanal/migracao-e-validacao.md#responsabilidades-na-implementação) indica as issues de referência para schema e backfill, publicação e estoque, idempotência, contratos públicos, projeções e KDS. PIN, validade, revogação, autenticação reforçada e política de ações financeiras humanas ficam nas TOT-27/37/46. Prova privada de retirada fica nas TOT-23/24/32/40. Amostragem, confiança e cálculo do preparo ficam nas TOT-28/31. As issues detalham suas escolhas dentro dos limites aprovados e levam novas decisões de produto à revisão humana.

## Condicionantes de habilitação

- **Meios financeiros.** A [TOT-9][i9] precisa demonstrar, por meio e conta, emissão, confirmação, expiração, recuperação e devolução seguras. A evidência determina a janela técnica anterior à emissão, a validade efetiva e a liberação segura da reserva. Sem prova suficiente, o meio permanece desabilitado e uma eventual alternativa volta à decisão humana.
- **Alpha e homologação.** A [TOT-64][i64] cobre segurança financeira mínima em sandbox e segue como gate da [TOT-25][i25]. A [TOT-46][i46] continua com os fluxos humanos e demais casos da v1. Dinheiro real exige a homologação aplicável da [TOT-56][i56] e as evidências de prontidão da operação piloto. A revisão desta PR e a CI validam a entrega documental e a baseline, respectivamente.

[pr]: https://github.com/GabrielNito/TotemOS/pull/42
[i46]: https://linear.app/totem-os/issue/TOT-46/implementar-cancelamento-estorno-e-tratamento-de-pagamentos-tardios
[i5]: https://linear.app/totem-os/issue/TOT-5/definir-contratos-de-negocio-operacao-e-pedido-multicanal
[domain]: https://linear.app/totem-os/document/totemos-v1-contratos-de-dominio-e-decisoes-aprovadas-4eb71c6182a0
[product]: https://linear.app/totem-os/document/totemos-v1-product-discovery-e-decisoes-de-produto-2e4ce2fa7287
[team]: https://linear.app/totem-os/document/totemos-visao-geral-e-guia-da-equipe-2b0798510b6b
[i64]: https://linear.app/totem-os/issue/TOT-64/garantir-seguranca-financeira-minima-da-alpha-pagamentos-tardios-e
[i9]: https://linear.app/totem-os/issue/TOT-9/validar-integracao-mercado-pago-por-vendedor-e-pix
[i25]: https://linear.app/totem-os/issue/TOT-25/validar-fluxo-comercial-alpha-com-banco-e-pagamentos-de-teste
[i56]: https://linear.app/totem-os/issue/TOT-56/homologar-pagamentos-e-conciliacao-em-todos-os-canais-suportados
