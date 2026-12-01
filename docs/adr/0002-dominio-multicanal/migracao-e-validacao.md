# Migração e validação da v1

**Anexo da [ADR 0002](../0002-dominio-multicanal-v1.md) · Decisões da v1**

## Baseline do P0 e evolução da v1

Na revisão `fa37b4d` há cinco migrations Prisma e quatro aplicações. Cadastro e catálogo são por `Negocio`, a categoria do produto é obrigatória e opções de combo não referenciam SKU de componente. `POST /pedidos` calcula snapshots, cria tentativa em `AGUARDANDO_PAGAMENTO` sem senha e utiliza chave de criação global, com replay que compara vínculos mutáveis do catálogo. `Pagamento` depende de `Pedido`. Fila, senha e transições operacionais exigem DEMO. A senha do P0 é solicitada pelo KDS e calculada pelo backend por negócio e dia civil de São Paulo. Preparo Zero atual deriva de tempo igual a zero, inclusive quando o cadastro omite tempo. Dispositivo tem tipo e tenant, sem sessão de funcionário no KDS.

A auditoria encontrou problemas com replay após exclusão de adicionais, isolamento, precisão, catálogo/DTO, datas e revogação. O novo contrato precisa tratar esses pontos quando evoluir, mantendo os snapshots históricos. LAN do P0 recebe tentativas e pode reconciliar para a nuvem. Ela fica fora da autorização financeira e produtiva comercial. Expansão LAN depende de contrato específico e validação própria. [Schema](../../../apps/backend/prisma/schema.prisma) · [Criação e replay](../../../apps/backend/src/pedidos/pedidos.service.ts) · [Fila e transições P0](../../contratos/transicoes-pedidos.md) · [Senha P0](../../contratos/senha-diaria-kds.md) · [Pareamento](../../contratos/device-pairing-contract.md) · [LAN](../../contratos/reconciliacao-lan.md) · [Auditoria][audit]

| Diferença entre v1 e P0 | Consequência de implantação |
| --- | --- |
| Order autorizado é separado da tentativa. V1 numera na autorização, por sessão. | Preservar o contrato P0 para registros e consumidores legados. A API v1 lê senha já publicada. Cliente antigo não pode provocar nova numeração em pedido v1. Alterar a regra versionada de senha antes da ativação do novo caminho. |
| Devolução integral automática restrita aprovada em produto. A norma vigente requer PIN do DONO para ações sensíveis. | A exceção v1 exige contrato e atualização normativa antes da implementação. Separar capacidade interna restrita e autorização humana. Manter DEMO sem pagamento fictício e migrar o papel dos serviços sem dar poderes a dispositivos pareados. |
| Preparo Zero explícito e estimativa adaptativa. P0 usa tempo 0 e tem default legado de pagamento offline na coluna. | Conservar classificação histórica. Diferenciar ausência de evidência de zero explícito no novo cadastro. Aplicar a hierarquia de estimativas da v1, incluindo referência manual e padrão da operação. Manter pagamento offline desabilitado e revisar o default legado sem habilitar contingência. |
| Categoria N:M, publicação e saldo por operação. P0 tem categoria obrigatória e flags do negócio. | Mapear relação legada válida como vínculo de apresentação. Preservar produto e estoque ao apagar categoria. Adoção de escopo v1 requer publicação e disponibilidade explícitas. |
| PIN individual e RBAC por operação. P0 usa JWT humano com DONO/GERENTE e tipos TOTEM/PAINEL no equipamento. | Mapear vínculos confirmados em etapas. Exigir ativação de credenciais individuais e escopo de operação antes de liberar comandos v1. As credenciais P0 mantêm seu percurso isolado até revisão e migração. |

## Migração incremental aditiva

1. **Inventário verificável.** Preparar fixture representativa em ambiente isolado da TOT-8. Listar vínculos de tenant, categorias, opções, dispositivos e pedidos sem senha ou com senha. Identificar inconsistências e órfãos, formatos de chave e FKs que se tornaram nulas. Medir o que pode ser alocado com evidência a uma operação. Manter identificadores, centavos gravados, datas originais, indicação DEMO e trilha. Para dados sem proveniência suficiente, manter projeção legada identificada e recuperar casos com registros confiáveis, sem inventar sessão ou pagamento.
2. **Expansão aditiva.** Introduzir os conceitos v1 de modo incremental, com escopos e vínculos de integridade validados por negócio/operação. Backfill repetível das relações conhecidas e validação posterior das constraints. Preservar referências históricas mesmo se produto for editado ou excluído. Separar instantes de criação, pagamento efetivo, autorização e abertura/fechamento. O dia civil de São Paulo continua exclusivo do contrato de numeração P0. Na v1 a sessão é a unidade da sequência, inclusive na virada de dia. Data comercial é uma dimensão explícita de relatório, sem substituir esses instantes. Preservar o significado do filtro legado em superfícies legadas. A API v1 explicita a dimensão de cada filtro e rejeita combinações sem semântica definida. TOT-13/17/28/38 detalham os parâmetros e a política de atribuição comercial, sem inferir uma data de sessão do dia de criação legado.
3. **Convivência e corte.** Um escritor autorizado por fluxo ou operação durante a transição. Adaptadores podem combinar leitura histórica e v1 com proveniência. A escrita antiga conserva DEMO e tentativas LAN de laboratório. A nova usa intenção, reserva e evento financeiro explícitos. Preservar replay legado onde equivalência e ator forem verificáveis, com erro recuperável quando houver ambiguidade. Chaves históricas não ganham hashes sintetizados a partir de FKs apagadas. Não reprecificar, renumerar, marcar pagamento fictício nem promover histórico a venda comercial.
4. **Ativação por capacidade.** Validar clientes ativos, isolamento, migração e reconstituição antes de ativar o próximo escopo. Conferir paridade de histórico, saldos, estados/identidades de compra e senha. Separar a confirmação financeira por conta/ambiente e manter o P0 isolado. Planejar a saída da compatibilidade após inventário de frota e prova de recuperação.
5. **Rollback.** Bloquear novas cobranças no fluxo afetado, manter conciliação e leitura das compras em trânsito e resolver reservas, pedidos e devoluções persistidas. Ensaiar restauração e retomada com dado representativo. Um desligamento de versão não apaga obrigações nem restaura saldo consumido. Validar total e contagem por escopo antes de retomar.

A implantação começa com escrita v1 isolada e coexistência temporária de leitores. A [TOT-13][i13] deve comprovar integridade e reversão em base representativa, com ambiente segregado da [TOT-8][i8]. A [TOT-52][i52] define a ordem de deploy e a versão compatível de rollback.

## Responsabilidades na implementação

As oito issues diretamente bloqueadas pela TOT-5 têm os seguintes contratos de partida. Os detalhes em aberto têm referência em issues existentes. Os vínculos e o workflow seguem no Linear.

| Issue | Contrato de partida e detalhes delegados |
| --- | --- |
| [TOT-13][i13] | Operação e sessão explícitas, abertura serializada, QR perene da operação e histórico P0 preservado. Define schema, constraints, backfill com proveniência, rollback e representação de datas. |
| [TOT-14][i14] | Resolve oferta e elegibilidade do combo no servidor, exige novo consentimento em divergência e congela preço exato. Define unidade/limites monetários, cardinalidade, revisão e representação do snapshot com TOT-16/26. |
| [TOT-15][i15] | Reserva tudo ou nada por operação, com chaves comuns a combo e avulso. Define granularidade física, ordem dos locks, retentativas, liberação e readquisição segura com TOT-16/20/64 após evidência da TOT-9. |
| [TOT-16][i16] | Separa tentativa e pedido, revalida a sessão original e atribui senha na autorização. Define equivalência canônica, compatibilidade de replay, guarda transacional com TOT-13/15 e contrato versionado de senha com TOT-24. |
| [TOT-17][i17] | Valida tenant/operação e aplica guardas em toda réplica. Define contratos públicos, escopos de token, CORS por ambiente, limites de entrada e rate limiting sem depender só de IP, com TOT-23/52/55. |
| [TOT-21][i21] | Vitrine pública resolve a operação estável e informa capacidade de compra. Define contrato de leitura, cache e apresentação da escassez com TOT-14/15/35, preservando revalidação autoritativa. |
| [TOT-23][i23] | Acompanhamento privado e recuperável, inclusive financeiro após o encerramento. Define emissão, validade e recuperação dos tokens e interface da comprovação privada com TOT-24/32/40. |
| [TOT-24][i24] | Fila converge para pedidos autorizados e numerados. Entrega convencional autenticada por padrão e prova privada adicional quando exigida. Define recuperação, checklist, comandos de retirada e exibição de `001` a `9999` com TOT-32/33. Acima de 9.999, leva a política de apresentação e capacidade à revisão humana, sem wrap nem reuso. |

### Interfaces complementares e validações

| Issues | Impacto no escopo e aceite |
| --- | --- |
| [TOT-13][i13] · [TOT-17][i17] | Operação/sessão, vínculos críticos e compatibilidade P0. Constraints compostas, testes negativos entre operações, token opaco, filtros/datas e restauração. TOT-8 fornece o caminho de banco isolado. |
| [TOT-14][i14] · [TOT-15][i15] · [TOT-26][i26] | Oferta, consentimento e dinheiro exato, categorias N:M, composições e saldos. Alinhar o recorte mínimo consumido pela Alpha à gestão ampliada de catálogo Beta. |
| [TOT-16][i16] · [TOT-18][i18] · [TOT-19][i19] · [TOT-20][i20] | Intenção estável, emissão após reserva, evidência do provedor e autorização única com senha. Explicitar prazo comercial e guarda de fechamento. TOT-9 valida as capacidades do meio e a conta beneficiária. |
| [TOT-64][i64] · [TOT-25][i25] · [TOT-46][i46] | TOT-64 depende de TOT-15/20 e bloqueia TOT-25. Entrega o recorte mínimo de recuperação financeira, pagamento tardio e estorno integral automático em sandbox. TOT-46 reaproveita o núcleo e cobre ações humanas, pós-preparo e multicanal. TOT-46 continua bloqueando TOT-56. |
| [TOT-10][i10] · [TOT-21][i21] · [TOT-22][i22] · [TOT-23][i23] | QR estável, sessão certa, vitrine e preço aceito, recuperação da intenção sem conta, acompanhamento do estorno inclusive sem Order. Alinhar recorte mínimo de publicação de TOT-13/14/15 com QR sem transformar a gestão Beta inteira em pré-requisito. |
| [TOT-24][i24] · [TOT-29][i29] · [TOT-32][i32] · [TOT-33][i33] | Fila de pedidos autorizados e numerados, atendimento em reconexão, checklist e separação entre retirada/painel público. Especificar a guarda mínima de admissão no núcleo para evitar depender de toda TOT-29, que já depende de TOT-20/24. Modelo de demanda/ETA e contingência completa têm recortes próprios. |
| [TOT-27][i27] · [TOT-35][i35] · [TOT-36][i36] · [TOT-37][i37] | Papéis delegáveis e revogação, PIN individual, publicação, escassez, tempo inicial e explícito, painel de gestão e fechamento gradual. Alterações de autorização sensível exigem revisão normativa. |
| [TOT-28][i28] · [TOT-31][i31] · [TOT-38][i38] | Métricas por operação/sessão, valores monetários de recebimentos e devoluções, observação de preparo distinta de referência manual, confiança da estimativa e estado indisponível. |
| [TOT-39][i39] · [TOT-40][i40] · [TOT-41][i41] | Pareamento e isolamento por operação, interface de quiosque, acompanhamento transferível com limpeza/reuso seguro e retomada verificada em Android. |
| [TOT-42][i42] · [TOT-43][i43] · [TOT-44][i44] · [TOT-45][i45] | POS como modo autorizado do Operations App. Avaliar reaproveitamento de componentes e protótipo da issue sem reabrir a direção de produto. Recebimento assistido requer operador auditável, intenção única e prevenção de dupla cobrança. |
| [TOT-55][i55] · [TOT-56][i56] · [TOT-61][i61] | Medir concorrência, carga e isolamento na topologia real. Homologar meios e hardware antes de dinheiro real. Aceite Alpha em sandbox é evidência separada. |

## Interfaces com DevOps

A proposta de topologia é compatível com a arquitetura de domínio. As interfaces abaixo orientam o projeto de infraestrutura e seus ensaios. Seleção de serviços e região, orçamento, SLA, SLO, RPO/RTO e capacidade comercial seguem no processo independente de DevOps. [Índice DevOps][dev] · [Topologia][cloud] · [FinOps][finops] · [Alpha e CI/CD][delivery] · [Disponibilidade e escala][scale]

| Interface | Requisito decorrente do domínio | Issues de referência |
| --- | --- | --- |
| Borda HTTPS, CDN e QR | URL pública estável por operação e roteamento validado no backend. Nome de host é endereço, sem poder de autorização. TLS e CORS explícito por ambiente. Cache apenas de projeções públicas elegíveis, com chave de negócio/operação e revisão. Dados privados, tokens e comandos financeiros ficam fora do cache compartilhado. Checkout usa preço, estoque e autorização persistidos. | [TOT-17][i17] · [TOT-21][i21] · [TOT-52][i52] |
| API stateless e réplicas | Sem afinidade de sessão para correção. Réplicas revalidam credenciais, revogação, escopo e estado a partir de fontes compartilhadas. Clientes podem repetir com a mesma identidade idempotente após perda de réplica ou resposta. Regras de abuso no conjunto de réplicas preservam usuários atrás de NAT de evento. Readiness verifica o caminho crítico, liveness verifica o processo e drenagem preserva retentativas. Falha transitória do provedor afeta a função financeira sem derrubar réplicas saudáveis. | [TOT-16][i16] · [TOT-17][i17] · [TOT-52][i52] · [TOT-55][i55] |
| Worker e recuperação | Worker retoma outbox PostgreSQL ou registro equivalente dos commits, com aquisição concorrente segura, recuperação de trabalho abandonado, backoff, deduplicação, quarentena e encaminhamento auditável à intervenção. Emissão, verificação, expiração e estorno têm identidade estável e conciliação. Se houver transporte auxiliar, o estado confirmado segue no PostgreSQL. Isolar capacidade de IA e relatórios para preservar checkout e KDS. | [TOT-19][i19] · [TOT-20][i20] · [TOT-64][i64] · [TOT-54][i54] |
| Banco e fronteiras transacionais | API e worker acessam a mesma autoridade de escrita por rede privada de baixa latência. A proposta de colocalizar o núcleo em São Paulo e tolerar perda de réplica é compatível, conforme benchmark e topologia validada. Locks, constraints e revalidações são transacionais. O pool precisa preservar essa semântica e suportar o total de conexões das réplicas e do worker. Banco privado e credenciais de runtime e migração com mínimo privilégio. Caminho direto para DDL separado do pool de runtime conforme contrato do repositório. | [TOT-8][i8] · [TOT-13][i13] · [TOT-15][i15] · [TOT-16][i16] · [TOT-52][i52] · [TOT-55][i55] |
| Ambientes e ativação | Local, CI, homologação, DEMO e produção têm isolamento conforme finalidade, com bases, credenciais, destinos de webhook, configuração e dados segregados. E2E usa banco descartável. DEMO usa dados sintéticos/ambiente isolado, sem dinheiro real. Configuração inválida ou ausente bloqueia capacidades sensíveis. Habilitar meios por capacidade comprovada e ambiente, com rota de recuperação e segredos próprios. | [TOT-8][i8] · [TOT-9][i9] · [TOT-17][i17] · [TOT-25][i25] · [TOT-52][i52] |
| Deploy, migrations e rollback | Um job controlado aplica migrações aditivas. Compatibilidade entre schema, API, worker e clientes durante deploy gradual. Desabilitar novas cobranças no fluxo afetado durante rollback e preservar leitores e worker compatíveis com compras, reservas, webhooks e devoluções já persistidos. Testar restauração isolada e reconciliação antes de retomar. HA e restauração têm evidências distintas. | [TOT-13][i13] · [TOT-52][i52] · [TOT-53][i53] · [TOT-61][i61] |
| Observabilidade e capacidade | Correlacionar API e worker com IDs técnicos e escopo pseudonimizado quando apropriado, sem PII, PIN ou token. Acompanhar reservas em verificação, idade do backlog, falhas de conciliação/estorno, conexões e contenção no banco, atraso até a projeção KDS, heartbeat e falhas por janela ativa. Ensaiar pico, perda de réplica, indisponibilidade do banco/provedor, reconexão e retomada. Registrar pedidos apenas com commit confirmado. | [TOT-24][i24] · [TOT-29][i29] · [TOT-54][i54] · [TOT-55][i55] · [TOT-61][i61] |

**Limites de compatibilidade.** A suspensão sob demanda proposta para Alpha exige ambiente de teste e prova de que callbacks e trabalho pendente possam ser recuperados sem perda. Suspender API, banco ou worker em operação comercial sem preservar recepção e conciliação é incompatível com o domínio. TOT-20/25/52/64 verificam retomada e recuperação. A latência de entrega ao KDS é candidata de benchmark. Polling recuperável pode ser a base inicial. Push, se adotado, é sinal auxiliar e exige reconciliação por leitura, com propagação compatível entre instâncias. TOT-24/33/55 medem antes de escolher transporte ou meta. QR exige internet e a LAN de laboratório mantém os limites do P0.

**Configuração vigente.** A [regra do Backend](../../../.agents/rules/backend.md#1-stack-e-infraestrutura) ainda cita Neon e distingue conexão de runtime da conexão direta de migrations. Usar outra opção da proposta exige revisão versionada dessa regra e validação equivalente pela TOT-52. A proposta de DevOps continua independente e o recorte financeiro permanece condicionado à TOT-9.

## Matriz de regressões e critérios de validação

A matriz define evidências esperadas da implementação futura. Testes de contrato cobrem as projeções. Cenários de saldo, locks, idempotência e integridade exigem PostgreSQL. Integração financeira tem gate separado no sandbox escolhido após TOT-9. Homologação comercial e de hardware continua em TOT-41/55/56/61.

| Cenário | Resultado esperado e evidência |
| --- | --- |
| QR e Totem em duas barracas do mesmo negócio. Mesmo catálogo, duas sessões, mudança de cardápio e virada de dia. | QR permanece estável, resolve operação/sessão apta, não entrega fila ou estoque de outra barraca. Sessão 20h–03h conserva sequência. Fechada fica consultável no vínculo privado e veda nova compra. |
| Preço ou condições mudam da vitrine ao checkout; adicionais ou categoria são removidos depois do aceite. | Divergência requer nova confirmação antes de cobrar. Snapshot e replay preservam preço, itens e resultado. Limites de escala, total e quantidade rejeitam entradas inválidas antes da persistência. |
| Última unidade avulsa versus combo, carrinho de vários componentes e opções repetidas. | Um único sucesso de reserva; perdedor mantém carrinho e recebe indisponibilidade antes de pagar. Erro de uma linha causa rollback integral. Cardinalidade, composição, quantidade e vínculo de opção são validados pelo servidor. |
| Produto em duas categorias, uma removida/inativa, componente exclusivo e variantes parcialmente esgotadas. | Categoria não duplica nem exclui saldo. Outra publicação legítima mantém oferta. Componentes exclusivos continuam elegíveis no combo. Políticas PARCIAL/INTEGRAL, flags e estoque manual/quantitativo produzem a mesma decisão na vitrine e na compra. Escassez reflete saldo real. |
| Resposta perdida, chave repetida, caixa e webhook concorrentes, negócios/operações distintos. | Conteúdo equivalente recupera a mesma intenção, valor, Order e senha. Conteúdo incompatível no mesmo namespace retorna conflito. Outra operação ou ator não acessa nem reusa efeito alheio. Prova duplicada não produz outro pedido ou cobrança. |
| Criação lenta da cobrança ou resposta perdida antes do timer. | Reserva técnica limitada sob política aprovada. Após a cobrança estar disponível, timer backend inicia uma vez e retoma o mesmo prazo em reload. Incerteza exige consulta e preservação da tentativa. Expiração comercial não invalida por si só o instrumento financeiro. |
| Pagamento no prazo com webhook atrasado, pagamento efetivamente tardio e corrida entre confirmação, expiração e fechamento. | Usar prova de hora efetiva do provedor. Consumir reserva válida ou readquirir todos os itens quando a sessão original puder atender. Falta de estoque, capacidade ou sessão fechada encaminha à obrigação integral sem Order. Nunca transferir à nova sessão ou retirar saldo de terceiro. |
| Cobrança excedente comprovadamente duplicada e estorno cujo retorno se perde. | Preservar original. Obrigação e solicitação idempotente apontam apenas para o excedente. Recuperar após timeout/restart com consulta e evidência do resultado. Exibir processamento, confirmado ou falha/intervenção segundo fatos. Exercitar inclusive devolução sem Order. |
| Emissão simultânea e rollback de senha. Passagem 999→1000 e emissão até 9999. | Um número por pedido, sequência independente por sessão/operação, sem wrap. Nenhum número publicado em rollback. Replay mesmo com KDS desconectado. TOT-16/24 verificam capacidade, formato e política acima de 9999 antes de ativar em escopos que demandem esse volume. |
| Pausa manual, retomada automática, KDS indisponível e sessão em fechamento. | Somente causa automática é removida automaticamente. Novos checkouts bloqueados conforme admissão; compras em trânsito são reconciliadas. Fechamento definitivo impede nova autorização. Pedidos pendentes de retirada têm resolução auditada e ficam fora de falsos entregues. |
| Abertura concorrente com entrega, autorização ou fechamento da sessão anterior. | Pedido em preparo, aguardando retirada ou compra reservada ainda atendível bloqueiam a próxima abertura. Resolução auditável destrava a operação. Pendência puramente financeira não bloqueia nova sessão, continua rastreável e nunca gera transferência silenciosa. |
| Preparo Zero explícito, tempo omitido, combo misto e checklist com evento atrasado. | Tempo desconhecido não ativa Preparo Zero. Validar cada degrau da hierarquia: aprendizado confiável, referência manual, padrão da operação e estimativa indisponível. Ação coletiva autorizada funciona sem todos os checks. Nenhuma duração individual é inventada e pedido pronto/entregue não regride. |
| PIN incorreto/abusivo, troca de operador/modo, revogação/downgrade e concessões concorrentes. | Guardas vetam concessões e negações aplicáveis prevalecem sobre permissões por papel ou pessoa. Trava de proteção de propriedade impede remoção do último proprietário. Sessão antiga não prolonga privilégio nem executa ação sensível. Aprovação pontual, se adotada, é de uso único. |
| Senha pública duplicada em sessões distintas, QR privado e quiosque entre atendimentos. | Senha não acessa detalhe, caixa, devolução ou entrega. Painel não expõe PII, tokens ou valores. Token privado recupera somente intenção/pedido autorizados após reload/encerramento. Quiosque limpa contexto e permite retorno da tentativa incerta sem duplicação. |
| Retirada convencional e prova privada adicional habilitada. | Operador autenticado confirma entrega convencional uma única vez. No modo com prova, ausência, escopo incorreto ou reuso bloqueiam entrega. Token de acompanhamento e senha pública não satisfazem a prova. |
| Falha de réplica ou reinício de worker em emissão, webhook, autorização ou estorno. | Retentativa em outra réplica recupera a tentativa. Comando em trânsito é retomado após falha. Fila converge para o commit, sem venda, senha ou devolução em duplicidade. |
| Migração, retomada e rollback em base legada com dados órfãos e DEMO. | Preservar negócio, pedidos, snapshots, senhas, leitura e trilhas. Casos sem prova permanecem identificados. DEMO isolada e LAN laboratorial continuam sem virar venda. Restauração preserva obrigações financeiras registradas e mantém conciliação em andamento. |

O aceite documental nesta PR consiste em revisão de escopo, coerência, referências e `git diff --check`. Os requisitos de regressão acima não informam resultados da arquitetura futura. A CI da PR valida o checkout e as regressões integradas do P0. [CI da baseline][ci] · [TOT-5][i5] · [TOT-9][i9] · [TOT-25][i25]

[dev]: https://linear.app/totem-os/document/devops-and-finops-totemos-caa9c5ad1136
[cloud]: https://linear.app/totem-os/document/devops-01-arquitetura-cloud-e-selecao-de-servicos-d883bada560d
[finops]: https://linear.app/totem-os/document/devops-02-finops-custos-horas-e-cenarios-feaa50dbecb9
[delivery]: https://linear.app/totem-os/document/devops-03-setup-alpha-ambientes-e-cicd-21ee6f8e12c6
[scale]: https://linear.app/totem-os/document/devops-04-disponibilidade-performance-e-escala-d047da6c4b91
[i52]: https://linear.app/totem-os/issue/TOT-52/consolidar-implantacao-migrations-e-rollback-de-producao
[i53]: https://linear.app/totem-os/issue/TOT-53/implementar-backups-externos-e-testar-restauracao
[i54]: https://linear.app/totem-os/issue/TOT-54/consolidar-observabilidade-e-resposta-a-incidentes
[audit]: https://linear.app/totem-os/document/totemos-baseline-tecnica-e-achados-da-auditoria-40df728cc02d
[i13]: https://linear.app/totem-os/issue/TOT-13/implementar-dominio-de-operacoes-e-migracao-de-dados
[i8]: https://linear.app/totem-os/issue/TOT-8/disponibilizar-ambiente-de-integracao-com-postgresql-e-secrets
[i17]: https://linear.app/totem-os/issue/TOT-17/proteger-contratos-publicos-e-isolamento-entre-operacoes
[i14]: https://linear.app/totem-os/issue/TOT-14/garantir-validacao-autoritativa-do-carrinho-e-snapshot-de-precos
[i15]: https://linear.app/totem-os/issue/TOT-15/implementar-reserva-e-movimentacao-concorrente-de-estoque
[i26]: https://linear.app/totem-os/issue/TOT-26/consolidar-catalogo-e-multiplos-cardapios-por-operacao
[i16]: https://linear.app/totem-os/issue/TOT-16/criar-intencao-de-compra-e-autorizacao-transacional-do-pedido
[i19]: https://linear.app/totem-os/issue/TOT-19/criar-cobrancas-pix-e-checkout-hospedado-vinculados-ao-pedido
[i20]: https://linear.app/totem-os/issue/TOT-20/validar-webhooks-e-reconciliar-confirmacao-financeira
[i64]: https://linear.app/totem-os/issue/TOT-64/garantir-seguranca-financeira-minima-da-alpha-pagamentos-tardios-e
[i25]: https://linear.app/totem-os/issue/TOT-25/validar-fluxo-comercial-alpha-com-banco-e-pagamentos-de-teste
[i46]: https://linear.app/totem-os/issue/TOT-46/implementar-cancelamento-estorno-e-tratamento-de-pagamentos-tardios
[i10]: https://linear.app/totem-os/issue/TOT-10/definir-jornada-mobile-do-qr-ordering-e-estados-de-checkout
[i21]: https://linear.app/totem-os/issue/TOT-21/publicar-cardapio-mobile-por-negocio-e-operacao
[i22]: https://linear.app/totem-os/issue/TOT-22/implementar-carrinho-e-checkout-pix-sem-cadastro
[i23]: https://linear.app/totem-os/issue/TOT-23/implementar-acompanhamento-recuperavel-e-qr-do-pedido
[i24]: https://linear.app/totem-os/issue/TOT-24/integrar-fila-do-kds-a-pedidos-comerciais-autorizados
[i29]: https://linear.app/totem-os/issue/TOT-29/definir-admissao-de-pedidos-diante-de-indisponibilidade-operacional
[i32]: https://linear.app/totem-os/issue/TOT-32/revisar-visualizacoes-e-experiencia-operacional-do-kds
[i33]: https://linear.app/totem-os/issue/TOT-33/consolidar-sincronizacao-alertas-e-seguranca-dos-dispositivos-kds
[i27]: https://linear.app/totem-os/issue/TOT-27/definir-permissoes-e-delegacao-por-negocio-e-operacao
[i35]: https://linear.app/totem-os/issue/TOT-35/evoluir-gestao-de-catalogo-cardapios-e-materiais-qr
[i36]: https://linear.app/totem-os/issue/TOT-36/implementar-gestao-de-operacoes-estoque-e-controle-de-demanda
[i37]: https://linear.app/totem-os/issue/TOT-37/implementar-gestao-de-funcionarios-e-permissoes-na-dashboard
[i28]: https://linear.app/totem-os/issue/TOT-28/disponibilizar-indicadores-reais-e-relatorios-por-operacao
[i31]: https://linear.app/totem-os/issue/TOT-31/exibir-posicao-aproximada-na-fila-e-estimativa-de-preparo
[i38]: https://linear.app/totem-os/issue/TOT-38/implementar-visao-operacional-e-relatorio-de-encerramento
[i39]: https://linear.app/totem-os/issue/TOT-39/integrar-totem-app-ao-dominio-de-operacoes-e-checkout-comercial
[i40]: https://linear.app/totem-os/issue/TOT-40/liberar-totem-para-atendimentos-consecutivos-e-transferir
[i41]: https://linear.app/totem-os/issue/TOT-41/homologar-modo-quiosque-instalacao-e-recuperacao-android
[i42]: https://linear.app/totem-os/issue/TOT-42/projetar-interface-operacional-do-pos-e-definir-reaproveitamento-do
[i43]: https://linear.app/totem-os/issue/TOT-43/implementar-registro-de-pedidos-e-vendas-assistidas-no-pos
[i44]: https://linear.app/totem-os/issue/TOT-44/implementar-leitura-de-qr-e-pagamento-de-pedidos-pendentes-no-caixa
[i45]: https://linear.app/totem-os/issue/TOT-45/implementar-autorizacao-de-pagamentos-presenciais-e-integracao-com
[i55]: https://linear.app/totem-os/issue/TOT-55/validar-seguranca-concorrencia-e-carga-representativa-de-eventos
[i56]: https://linear.app/totem-os/issue/TOT-56/homologar-pagamentos-e-conciliacao-em-todos-os-canais-suportados
[i61]: https://linear.app/totem-os/issue/TOT-61/realizar-aceite-integrado-da-v1-e-operacao-piloto-acompanhada
[i5]: https://linear.app/totem-os/issue/TOT-5/definir-contratos-de-negocio-operacao-e-pedido-multicanal
[ci]: https://github.com/GabrielNito/TotemOS/actions/runs/46286631400
[i9]: https://linear.app/totem-os/issue/TOT-9/validar-integracao-mercado-pago-por-vendedor-e-pix
[i18]: https://linear.app/totem-os/issue/TOT-18/implementar-conexao-segura-das-contas-de-pagamento-dos-vendedores
