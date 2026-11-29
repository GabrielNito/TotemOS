# ADR 0002 Domínio multicanal da v1

**Status · Proposed** · **TOT-5** · **Baseline do P0 · `fa37b4d646e1407af2a1e3602015202b115fae92`**

A v1 precisa aceitar compras pelo QR, pelo quiosque e pelo caixa com o mesmo compromisso comercial. A proposta usa o backend e o PostgreSQL para decidir, em conjunto, se uma compra pode consumir estoque, receber senha e entrar na produção. O dinheiro pode ser confirmado mesmo quando a cozinha já não pode atender. O registro financeiro e a obrigação de devolver continuam existindo nesse caso.

Este ADR descreve uma evolução para revisão humana. As regras em [AGENTS.md](../../AGENTS.md), os contratos versionados e o comportamento integrado do P0 continuam vigentes. A [ADR 0001](0001-contrato-operacional-p0.md) permanece proposta no recorte P0. [TOT-5][i5] · [Decisões aprovadas][domain] · [Product Discovery][product] · [Guia da equipe][team]

## Leitura da proposta

| Documento | Conteúdo |
| --- | --- |
| Este ADR | Requisitos aprovados, entidades, cardinalidades, invariantes e pauta de aprovação. |
| [Fluxos transacionais](0002-dominio-multicanal/fluxos-transacionais.md) | Sete máquinas de estado, admissão, estoque, dinheiro, idempotência, preparo adaptativo e condicionantes da TOT-9. |
| [Identidades e permissões](0002-dominio-multicanal/identidades-e-permissoes.md) | PIN individual, sessões, RBAC personalizável, autoridades financeiras e projeções do consumidor. |
| [Migração e validação](0002-dominio-multicanal/migracao-e-validacao.md) | Convivência com o P0, impacto nas issues, regressões e evidências para Alpha e homologação. |

## Requisitos de produto aprovados

- **Operação.** Um negócio permanente mantém catálogo e equipe. Cada operação isola venda, estoque e atendimento. Uma operação tem sessões de atendimento. O QR impresso identifica a operação, inclusive entre sessões e após editar cardápios. Uma sessão que atravessa meia-noite mantém sua identidade e sequência. Pausa e fechamento gradual interrompem novas compras e preservam compromissos em andamento quando atendíveis. Fechamento definitivo veda nova autorização naquela sessão e mantém conciliação.
- **Oferta e consentimento.** Produto mestre pode pertencer a várias categorias ou a nenhuma. Cardápios são reutilizáveis. Publicação avulsa e elegibilidade como componente são independentes. Combo e avulso disputam o mesmo saldo. Há disponibilidade manual ou quantitativa e políticas parcial/integral de variantes. O backend revalida a oferta, exige novo consentimento se preço ou condições mudarem e reserva atomicamente no checkout antes de cobrar. Snapshot aceito permanece imutável.
- **Compra, dinheiro e senha.** Intenção, pagamento e pedido têm ciclos distintos. O timer padrão de cinco minutos começa quando a cobrança fica disponível ao consumidor, com marco persistido. A janela técnica da reserva anterior à emissão e a validade financeira dependem da TOT-9. Com prova financeira e reserva válida ou readquirida atomicamente, o backend autoriza uma vez e atribui a senha da sessão. Suportar pelo menos 9.999 senhas sem reuso. Para recebimento atendível após prazo, conservar a sessão de origem e preço aceito. Pagamento objetivamente impossível de atender ou cobrança excedente comprovadamente duplicada gera estorno integral automático restrito na v1. A TOT-64 é o recorte de segurança da Alpha e bloqueia a TOT-25.
- **Preparo e demanda.** Preparo Zero é uma indicação explícita, independente da estimativa. Tempo inicial por produto é opcional. Estimativa aprende com evidência observada e preserva referência manual. Na falta de evidência, informar tempo padrão da operação quando configurado ou estimativa indisponível. Checklist por item auxilia a cozinha, com ações coletivas preservadas. O backend aplica aviso de alta demanda, pausa manual e controles automáticos opcionais por operação conforme política auditada.
- **Identidades e canais.** QR Ordering web, quiosque Android e POS assistido dispensam conta de consumidor. Nome é opcional no QR/POS e configurável no Totem. Contato é opcional com finalidade explícita. Dashboard usa conta individual. Operations App usa equipamento pareado, modos permitidos e operador individual autenticado por PIN. Retirada autenticada e painel público opcional somente leitura têm superfícies distintas. Os papéis padrão são personalizáveis por papel e por pessoa, com possibilidade de acumular papéis e atuar em operações explicitamente autorizadas.

[Decisões de produto][domain] · [Segurança mínima da Alpha][i64]

## Modelo conceitual

As cardinalidades descrevem a colaboração entre entidades. Onde o produto deixa liberdade, a proposta indica o primeiro recorte para revisão. O ADR não determina tabelas, nomes SQL, endpoints ou enums públicos.

| Entidades | Responsabilidade e cardinalidade |
| --- | --- |
| Business, Operation, OperationSession | Business 1:N Operation. Operation 1:N Session ao longo do tempo. Proposta de uma única sessão aceitando novos checkouts por operação e resolução do QR. Sessões anteriores podem preservar recuperação e pendências. Pontos/locais com roteamento e estoques independentes ficam para expansão. |
| Product, Category, Menu, Publication | Business 1:N produtos, categorias e cardápios. Category N:M Product, incluindo zero vínculos. Menu N:M Product por seleções. Proposta de publicação com identidade/revisão em uma Operation, com recortes por canal e uma oferta efetiva por contexto. Alterar organização ou categoria não troca a identidade do item, saldo ou QR. |
| Variant, Add-on, Combo, ComponentSelection | Produto 0:N variantes e adicionais; combo 1:N referências de componentes fixos ou opções em grupos. Cada componente tem identidade independente, quantidade e, quando aplicável, variante/adicional. Elegibilidade como componente não depende de venda avulsa. Expansão em chaves de saldo comuns à venda avulsa. Proposta inicial de composições sem ciclos, com combos aninhados sujeitos à revisão. |
| StockBalance, StockMovement, Reservation | Operation 0:N chaves de saldo quantitativo. Uma chave controlada por unidade comercial configurada, compartilhada por produto ou independente por variante/adicional aplicável. Ausência de saldo quantitativo segue política manual explícita. Intenção 0:N reservas históricas, até uma ativa ou em verificação por vez. Reserva 0:N linhas quantitativas agregadas e uma decisão de admissão. Saldo tem movimentos de ajuste, liberação e consumo auditáveis. |
| PurchaseIntent, Payment, Order, Refund | Intenção pertence a uma sessão de origem e congela seleção, consentimento, preço e moeda. Intenção tem 0:N tentativas/recebimentos e 0:1 Order. Uma autorização comercial liga prova válida a consumo/estado de atendimento. Refund pertence ao recebimento, inclusive quando inexiste Order. Proposta de uma obrigação integral automática por recebimento elegível, com tentativas e fatos históricos em separado. |
| MerchantAccount, Counter, PreparationProgress | Business 0:N vínculos com conta beneficiária por provedor/ambiente, com uma conta verificada para cada cobrança. Session tem um contador e 0:N senhas emitidas (uma por Order). Order tem 1:N linhas congeladas e pode ter progresso de preparo por linha. Referências manuais e observações para estimativa têm origem independente. |
| Membership, RoleGrant, Device, HumanSession | Business 1:N vínculos de funcionários e dispositivos. Funcionário N:M papéis e operações autorizadas. Device tem modos autorizados e modo inicial. Proposta de atribuição operacional explícita. Sessão humana vincula operador e escopo, e, no Operations App, também o equipamento pareado. Token de acompanhamento é uma capacidade privada de leitura de uma intenção, com projeção posterior do Order associado. |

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

Para validação, duas barracas independentes do mesmo negócio podem oferecer o mesmo produto e emitir `001` cada uma sem compartilhar saldos ou fila. Em uma barraca, QR e Totem disputam a última unidade, mesmo se o produto estiver num combo. Só a tentativa reservada pode cobrar. Se o cliente buscar no POS uma intenção QR com Pix incerto, o caixa recupera o contexto com permissão e espera resolução financeira antes de aceitar outro meio. KDS recebe um único pedido com senha, inclusive quando o pagamento ocorreu com o painel desconectado e a sessão foi considerada atendível.

## Invariantes

| Dimensão | Garantias do desenho proposto |
| --- | --- |
| Comercial | O valor aceito pelo consumidor, subtotais, deltas, componentes, quantidade e moeda são congelados. Divergência exige novo consentimento antes de cobrar. Reserva é integral. Alteração de catálogo ou publicação não invalida reserva já válida nem modifica histórico. Readquisição tardia usa o mesmo snapshot e jamais retira estoque de terceiro. |
| Financeira | Aprovar somente com vínculo, autoridade, beneficiário, moeda, valor, estado e evidência. Timeout, retorno do navegador, senha ou recibo LAN não constituem pagamento. Não repetir cobrança em resultado incerto. Registro financeiro pode existir sem Order. Um recebimento excedente ou inviável tem trilha e devolução própria, com confirmação por evidência. Recebimento direto pelo vendedor. |
| Operacional | Pedido comercial autorizado uma vez, com operação, sessão de origem, capacidade e estoque válidos. Uma senha por pedido e única por operação/sessão, estável após publicação. Sem wrap e sem dependência do primeiro KDS. Preparo Zero decorre de classificação congelada; checklist opcional não cria entrega, retirada parcial ou autorização. Fechamento definitivo impede novos pedidos daquela sessão. |
| Segurança | `negocioId` sempre verificado e operação validada para os recursos operacionais. Identidades humana, dispositivo, cliente e serviço têm poderes distintos. Rótulos, modos e exibição não concedem acesso. Preservar requisito vigente DONO/PIN até aprovar e versionar a exceção automática restrita. DEMO permanece isolada, auditada e sem pagamento fictício. A LAN permanece restrita ao comportamento descrito no P0. |

## Decisões técnicas propostas

| Escolha para revisão | Motivo e consequência |
| --- | --- |
| Monólito modular e transações PostgreSQL curtas | Estoque, autorização, pedido e contador precisam de uma fronteira local de consistência. Separar serviços agora criaria coordenação distribuída antes de haver evidência de necessidade. Efeitos do provedor ficam fora dos locks, com registro durável recuperável e conciliação. |
| Ciclos e projeções separados | Alimentar acompanhamento privado desde a intenção, KDS a partir da autorização auditada e painel público a partir de uma projeção mínima. A escolha física entre snapshot compartilhado imutável e projeção copiada com integridade exige comparar retenção, histórico e operação. |
| Sessão de origem como unidade da senha | Separar instante de criação, autorização, pagamento efetivo, início/fim de sessão e data comercial. A v1 troca deliberadamente a senha P0 solicitada pelo KDS por negócio/dia civil. A implantação precisa de compatibilidade de leitores e revisão normativa explícita. |
| Migração aditiva e um escritor por efeito | Preservar contratos P0, UUIDs, snapshots e senhas emitidas. Não inferir sessões comerciais de registros antigos. Ativar capacidade nova por escopo controlado. Uma virada conjunta reduz traduções e amplia risco com clientes antigos e obrigações financeiras em trânsito. |

## Pauta para aprovação humana

1. **Crítico · evidência financeira.** A TOT-9 precisa provar que a janela prometida começa com cobrança disponível e indicar expiração efetiva, capacidade de consulta/cancelamento, evidência temporal, recuperação e estorno. Aprovar o hold técnico, seu encerramento seguro e a política de indisponibilidade do provedor após a evidência. Sem essa prova, bloquear a habilitação do meio.
2. **Crítico · autoridade e norma.** Registrar a exceção automática restrita no contrato e propor a atualização versionada da regra DONO/PIN antes de implementar a TOT-64. A definição de PIN/reautenticação e aprovação de cancelamento ou devolução humana permanece no recorte de TOT-27/46. Alinhar a evolução normativa da senha P0 com o contrato da v1.
3. **Crítico · encerramento e capacidade.** Aprovar como observar indisponibilidade técnica, o que pode prosseguir em pausa/fechamento e como resolver pendências e retiradas abandonadas. Definir coexistência de sessões, identificação da retirada e significado da data comercial. O fechamento definitivo, a preservação da sessão de origem e o escopo da senha já foram decididos.
4. **Alto · critérios técnicos de estoque e recuperação.** Revisar precedência de publicação/estoque, efeitos da política integral em combos, namespace/replay legado, locks e compatibilidade. Revisar duração/revogação de sessões humanas, precedência de permissões e prova de retirada proporcional ao risco.
5. **Médio · projeções e medição.** Deliberar comportamento acima de 9.999, exibição de senhas de sessões diferentes, semântica de checklist/combos e amostra, confiança e agregação de preparo/ETA. Essas questões refinam requisitos já aprovados.

O aceite do ADR requer revisão humana dos limites e do plano de regressão. A habilitação comercial exige evidências de integração e homologação além da revisão documental. [Matriz de validação](0002-dominio-multicanal/migracao-e-validacao.md) · [TOT-9][i9] · [TOT-25][i25] · [TOT-56][i56]

[i5]: https://linear.app/totem-os/issue/TOT-5/definir-contratos-de-negocio-operacao-e-pedido-multicanal
[domain]: https://linear.app/totem-os/document/totemos-v1-contratos-de-dominio-e-decisoes-aprovadas-4eb71c6182a0
[product]: https://linear.app/totem-os/document/totemos-v1-product-discovery-e-decisoes-de-produto-2e4ce2fa7287
[team]: https://linear.app/totem-os/document/totemos-visao-geral-e-guia-da-equipe-2b0798510b6b
[i64]: https://linear.app/totem-os/issue/TOT-64/garantir-seguranca-financeira-minima-da-alpha-pagamentos-tardios-e
[i9]: https://linear.app/totem-os/issue/TOT-9/validar-integracao-mercado-pago-por-vendedor-e-pix
[i25]: https://linear.app/totem-os/issue/TOT-25/validar-fluxo-comercial-alpha-com-banco-e-pagamentos-de-teste
[i56]: https://linear.app/totem-os/issue/TOT-56/homologar-pagamentos-e-conciliacao-em-todos-os-canais-suportados
