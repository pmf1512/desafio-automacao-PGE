# Plano de Testes — Automação Inventário CTI (PGE-CE)

Automação E2E do sistema Inventário CTI (PGE-CE), cobrindo 5 user stories: cenários planejados, riscos, evidências e divergências entre o critério de aceitação e o sistema real.

Os **12 bugs** encontrados estão na seção 10 e detalhados em [`BUGS.md`](./BUGS.md).

## 1. Identificação do projeto

**Objetivo.** Validar end-to-end os fluxos de Atribuições e os relatórios correlatos, com evidências reproduzíveis a cada execução.

**Escopo.**

| US | Fluxo |
|---|---|
| US-01 | Cadastro de Atribuições (Atribuições > Nova Atribuição > Novo Ativo) |
| US-02 | Editar Atribuições (Atribuições > Ações > Editar) |
| US-03 | Geração de Termos (Atribuições > checkbox > Gerar Termos) |
| US-04 | Relatório de Movimentação de Ativos |
| US-05 | Atribuições por Área |

**Fora do escopo.** Módulos de Ativos e Licenças, administração de usuários (`admins`), performance/carga, segurança, acessibilidade, cross-browser além do Chrome, API/backend fora da UI e o certificado HTTPS do ambiente (ver Riscos).

## 2. Abordagem de teste

BDD com Gherkin via `@badeball/cypress-cucumber-preprocessor` sobre Cypress. Cada US tem uma pasta em `e2e/` com três arquivos: `.feature` (cenários), `.step.js` (interação) e `.element.js` (seletores). Steps compartilhados — login e navegação — ficam em `e2e/common/comum.step.js`, evitando definição duplicada.

Testes via interface real, sem mocks: os valores dos fixtures (`cypress/fixtures/*.json`) vieram de reconhecimento direto do ambiente. Cada US combina cenários positivos e negativos.

Onde o sistema não expõe estado observável direto, a validação usa evidência indireta: URL pós-ação, presença do registro na listagem, ou o dado aparecendo em tela dependente (US-04 confere a movimentação que ela mesma criou).

## 3. Ferramentas utilizadas

| Ferramenta | Versão | Papel |
|---|---|---|
| Cypress | ^13.17.0 | Execução dos testes E2E |
| @badeball/cypress-cucumber-preprocessor | ^20.1.1 | Suporte a BDD/Gherkin |
| @bahmutov/cypress-esbuild-preprocessor | ^2.2.2 | Bundling dos `.feature`/`.step.js` |
| cypress-mochawesome-reporter | ^3.8.2 | Relatório HTML com evidências |
| Node.js | 18+ | Runtime do projeto |

## 4. Ambiente de teste

| Item | Valor |
|---|---|
| URL | `http://testeqa.pge.ce.gov.br` |
| Usuário | `qa.teste@teste.pge.ce.gov.br` |
| Senha | `••••••••••••••••` (só em `cypress.env.json`, fora do controle de versão) |
| Navegador | Google Chrome (padrão do Cypress) |
| Natureza | QA compartilhado com outros candidatos do desafio — ver Riscos |

## 5. Critérios de entrada e saída

**Entrada.** Ambiente acessível; credenciais com acesso a Atribuições e Relatórios; `npm install` com Node.js 18+; cenários da seção 6 revisados; massa mínima confirmada — colaborador "Teste", combinação `CONSULTORIA`/`ANALISTAS` com ativos disponíveis e permissão para cadastrar ativos, já que os cenários que consomem tombo provisionam o próprio ativo. O `tombo` de `atribuicoes.json` atende só aos cenários sem a tag `@ativo-provisionado` e não precisa de revisão a cada rodada.

**Saída.** Todos os cenários executados ao menos uma vez; 100% dos de prioridade Alta passando ou com bug registrado e severidade avaliada; nenhum bug Crítico em aberto sem mitigação; relatório Mochawesome com vídeo e prints; plano e registro de bugs revisados.

## 6. Cenários de teste por user story

### US-01 — Cadastro de Atribuições

| ID | Título | Pré-condições | Resultado esperado | Tipo | Prioridade |
|---|---|---|---|---|---|
| US01-CT01 | Cadastrar atribuição completa com colaborador e ativo válidos | Autenticado; CONSULTORIA/ANALISTAS com ativos disponíveis | Atribuição salva e presente na listagem, vinculada ao colaborador e ao ativo | Positivo | Alta |
| US01-CT02 | Tentar salvar sem selecionar Área | Autenticado na tela Nova Atribuição | Formulário não é submetido; validação nativa exibida | Negativo | Alta |
| US01-CT03 | Tentar salvar sem selecionar "Atendido por" | Demais campos preenchidos | Formulário não é submetido; validação exibida | Negativo | Média |
| US01-CT04 | Cadastrar com "Sem Colaborador" ou "Subárea" | Área e subárea válidas | Atribuição salva sem vínculo de colaborador (ver BUG-04 — hoje o formulário não submete em nenhuma das opções) | Positivo | Média |
| US01-CT05 | Marcar "Utilizará Pacote Office" sem licença no ambiente | Nenhuma licença de Office cadastrada | A confirmar em execução: bloqueio da seleção ou aviso de ausência de licença | Negativo | Baixa |

### US-02 — Editar Atribuições

| ID | Título | Pré-condições | Resultado esperado | Tipo | Prioridade |
|---|---|---|---|---|---|
| US02-CT01 | Editar a observação de uma atribuição | Existe atribuição do colaborador "Teste" | Observação atualizada e mantida ao reabrir | Positivo | Alta |
| US02-CT02 | Editar modalidade de Presencial para Home Office | Atribuição do colaborador "Teste" | Alteração salva e refletida na listagem | Positivo | Média |
| US02-CT03 | Adicionar novo ativo a atribuição que já tem ativo | Atribuição com um ativo vinculado | Novo ativo adicionado sem remover o anterior | Positivo | Alta |
| US02-CT04 | Remover o ativo vinculado e tentar adicionar outro | Atribuição com um ativo vinculado | Botão "Atribuir Ativo" segue disponível (ver BUG-01) | Negativo | Alta |
| US02-CT05 | Tentar salvar edição sem "Atendido por" | Atribuição em edição | Formulário não é submetido; validação exibida | Negativo | Média |
| US02-CT06 | Cancelar edição sem salvar | Campo alterado sem confirmar | Retorna à listagem e a atribuição mantém os dados originais | Positivo | Baixa |

### US-03 — Geração de Termos

| ID | Título | Pré-condições | Resultado esperado | Tipo | Prioridade |
|---|---|---|---|---|---|
| US03-CT01 | Gerar termo de Responsabilidade | Atribuição do "Teste" marcada via checkbox | Nova aba com o termo de responsabilidade | Positivo | Alta |
| US03-CT02 | Gerar termo de Empréstimo | Atribuição do "Teste" marcada via checkbox | Nova aba com o termo de empréstimo | Positivo | Média |
| US03-CT03 | Tentar gerar termo sem selecionar atribuição | Autenticado na listagem | Sistema impede a geração e orienta a seleção | Negativo | Alta |
| US03-CT04 | Gerar termo para mais de uma atribuição | Duas ou mais atribuições do "Teste" marcadas | Documento contempla todos os registros selecionados | Positivo | Baixa |

### US-04 — Relatório de Movimentação de Ativos

| ID | Título | Pré-condições | Resultado esperado | Tipo | Prioridade |
|---|---|---|---|---|---|
| US04-CT01 | Consultar movimentações do dia após criar atribuição | Atribuição criada no mesmo dia (encadeado com US-01) | Ativo aparece na área e data corretas; valida também as colunas obrigatórias (Tombo, Nº de Série, Descrição, Lotação Anterior, Lotação Atual, Colaborador), o agrupamento por área/data e o link Gerar Relatório (PDF, mesma aba) | Positivo | Alta |
| US04-CT02 | Consultar período sem registros | CONSULTORIA, 01/01/2000 a 31/01/2000 | Mensagem "Sem movimentações para: CONSULTORIA" | Negativo | Alta |
| US04-CT03 | Tela exibida com filtros de área e período | Autenticado na tela | Filtros aparecem antes de qualquer pesquisa | Positivo | Baixa |
| US04-CT04 | Consultar sem selecionar Área | Autenticado na tela | A confirmar em execução: considera todas as áreas ou exige seleção | Negativo | Média |
| US04-CT05 | Data de início posterior à data fim | Autenticado na tela | Sistema valida e impede, ou trata o intervalo invertido de forma previsível | Negativo | Baixa |

### US-05 — Atribuições por Área

A tela real (`/portal_service/reports/assignments_by_area`) diverge da descrição original do desafio: filtros são **Tipo (Sintético/Analítico) + Área + Subárea**, sem período, e o resultado é um **resumo estatístico** — Total de Atribuições e 6 seções (Modalidade, Colaboradores, Termo Responsabilidade, Termo Empréstimo, Sistema Operacional, Pacote Office) no Sintético, ou tabela Área/Subárea × Atribuições no Analítico. Não existem as colunas de Tombo/Série/Descrição/Lotações da US-04.

| ID | Título | Pré-condições | Resultado esperado | Tipo | Prioridade |
|---|---|---|---|---|---|
| US05-CT01 | Consultar relatório Sintético de uma área | CONSULTORIA com atribuições | Total de Atribuições e as 6 seções do resumo | Positivo | Alta |
| US05-CT02 | Consultar relatório Analítico por subárea | CONSULTORIA com atribuições | Tabela Área/Subárea × Atribuições, filtrada pela área | Positivo | Média |
| US05-CT03 | Restringir o Sintético também por Subárea | CONSULTORIA, subárea ANALISTAS | Total da subárea não ultrapassa o total da área | Positivo | Média |
| US05-CT04 | Tela exibida com filtros de Tipo, Área e Subárea | Autenticado na tela | Filtros aparecem antes de qualquer pesquisa | Positivo | Baixa |
| US05-CT05 | Gerar Relatório aponta para o PDF da consulta | Filtro Sintético/CONSULTORIA aplicado | Link contém área e tipo selecionados; navegação na mesma aba (sem `target`), não `window.open` como na US-03 | Positivo | Baixa |
| US05-CT06 | Consultar área sem atribuições | Área sem nenhuma atribuição no momento (ver Riscos) | Mensagem "Sem atribuições para: <área>" e nenhuma seção do resumo renderizada | Negativo | Média |

### Resultado da última execução, por spec

| Spec | Cenários | Passando | Pulados | Falhando |
|---|---|---|---|---|
| US-01 — Cadastro de Atribuições | 15 | 14 | 1 (BUG-04) | 0 |
| US-02 — Editar Atribuições | 13 | 11 | 1 (BUG-11/BUG-12) | 1 (BUG-01, proposital) |
| US-03 — Geração de Termos | 8 | 8 | 0 | 0 |
| US-04 — Relatório de Movimentação | 3 | 3 | 0 | 0 |
| US-05 — Atribuições por Área | 6 | 6 | 0 | 0 |

Cada spec rodou isoladamente (`npm run us0X`), e a US-01 rodou duas vezes em sequência para comprovar repetibilidade. A única falha é a do BUG-01, mantida rodando de propósito (tag `@bug`, sem `@skip`): é o screenshot dela que documenta o defeito. Os pulados estão bloqueados por defeitos do produto, cada um com bug na seção 10.

## 7. Riscos identificados e mitigações

### Ambiente de QA compartilhado

Dados de outros candidatos aparecem na listagem e interferem em cenários que dependem de um registro específico. **Mitigação:** filtrar pelo colaborador "Teste" antes de interagir com qualquer linha, em vez de assumir a primeira posição da tabela.

### `id` duplicado nos campos de ativo (BUG-02)

Com mais de um ativo, `set_tombo`/`set_description`/`set_status` se repetem. O efeito é traiçoeiro: o Cypress resolve seletores com jQuery, que otimiza `'#id'` para `getElementById` e devolve **sempre um elemento** — `querySelectorAll('#set_tombo')` acha 2 e `cy.get('#set_tombo')` acha 1, então `.eq(1)` e `.last()` nunca alcançam a segunda linha. **Mitigação:** escopar pelo atributo `name`, único por linha (`bond[bond_asset_attributes][<idx>][...]`) e idêntico no cadastro e na edição.

### Massa de ativos finita (BUG-06, BUG-08)

Cada cadastro consome um ativo, que deixa de ser oferecido no combo de Tombo. Os poucos `TST*` do ambiente foram consumidos na investigação da US-01 — restou o `TST05`, que o combo oferece mas o servidor recusa (BUG-06).

Reciclar não funciona (BUG-08): removido o ativo, ele perde o vínculo (`bonds?q[bond_asset_asset_id_eq]=<id>` retorna "NENHUM RESULTADO ENCONTRADO!") mas **não volta ao combo** — confirmado com `TST09`. "Sem vínculo" não é o critério de disponibilidade do combo; o pool só encolhe.

**Massa gerada** via `Ativos > Novo Ativo`, 8 ativos dedicados:

| Campo | Valor |
|---|---|
| Tombo | `QA-PAM-001` a `QA-PAM-008` (ids 3665–3672) |
| Tipo | CAMERA |
| Marca / Modelo | `QA AUTOMACAO` / `MASSA DE TESTE` |
| Especificação | `Massa dedicada a automacao QA` |

O prefixo e a marca tornam a massa identificável e removível pelo time. Ativos recém-criados entram normalmente no combo, o que confirma que o BUG-08 é de reciclagem, não de cadastro. O módulo de Ativos está fora do escopo de teste (seção 1) e foi usado apenas como provisionamento; nenhum cenário valida cadastro de ativos.

### Repetibilidade: provisionamento automático

Lote fixo de tombos resolve disponibilidade, não repetibilidade: todos os cenários que salvam disputam o mesmo valor, o primeiro consome e os seguintes falham em `cy.select()`. Nesse formato a US-01 dava 6 passando, 2 pulados e 6 falhando, e o cenário de múltiplos ativos vivia pulado por falta de dois tombos livres.

Solução: o teste cria a própria massa. Cenários que precisam de tombo livre recebem `@ativo-provisionado` (mais `@ativo-secundario-provisionado`, quando precisam de dois); um hook em `comum.step.js` cadastra o ativo e publica o tombo em `massa.js`, de onde os steps o consomem. Sem a tag, usa-se o tombo da fixture. Quatro restrições determinaram o desenho, cada uma custou uma falha antes de ser entendida:

| Restrição | Consequência no código |
|---|---|
| Combo de Tombo é montado no carregamento da página | Ativo criado **antes** de o formulário abrir; provisionamento é um `Before`, não um step |
| Ordem de hooks **entre arquivos** não é garantida (depende do bundling) | Hook mora no mesmo arquivo do login e logo abaixo dele. Em outro arquivo, rodou antes do login e só encontrou a tela de sign-in |
| Steps rodam depois de todos os hooks | Navegação inicial da US-01 saiu do `Before()` para o step do `Given`; no `Before()` ela corria antes do provisionamento e o clique caía na tela de Ativos |
| Contexto do Mocha é compartilhado pela suíte | O tombo não pode vir de `this.tomboProvisionado` (como o Cypress expõe um `.as()`): o valor **vaza** para os cenários seguintes, que passam a usar tombo consumido. Daí `massa.js`, resetado no `Before()` global |

Resultado: US-01 repetível (execuções consecutivas dão 14 passando e 1 pulado por BUG-04) e "Vincular múltiplos ativos" deixou de ser pulado — o bloqueio era de massa, não do BUG-05, cuja ordem de preenchimento em `selecionarTombo()` basta para contornar. A pré-condição da US-04 (`cy.criarAtribuicaoRastreavel()`) recebeu o mesmo provisionamento. Custo: cada execução completa da US-01 cadastra ~9 ativos `QA-PAM-<timestamp>`, que ficam no ambiente por causa do BUG-08.

Recomendações: (1) corrigir o BUG-08, viabilizando limpeza pós-execução e dispensando criação contínua de massa; (2) `tombo`/`tomboSecundario` da fixture só precisam de revisão se algum cenário sem a tag passar a exigir tombo livre.

### Defeitos corrigidos na própria automação

Registrados porque cada um produzia resultado enganoso — falha ou aprovação que não refletia o sistema:

| Defeito no teste | Correção |
|---|---|
| `cy.criarAtribuicaoRastreavel()` devolvia o tombo com `return` síncrono após enfileirar comandos Cypress → aborta com "mixing up async and sync code"; o cenário principal da US-04 nem executava | Retorno encadeado via `cy.wrap()` |
| "Duplo clique em Salvar" usava dois `cy.get().click()` encadeados: o 1º clique já navega e o 2º `cy.get()` não acha mais o botão — media o timing do Cypress, não a proteção da aplicação | Cliques disparados no mesmo tick, no elemento nativo, deixando a `data-disable-with` barrar o 2º POST |
| Cenários sem ativo (US-01 e US-02) validavam a recusa pela URL, critério que só vale para bloqueio da validação nativa (ver BUG-07) | Passaram a validar a mensagem `Ativo não informado!` e a não persistência |
| US-03: o print tirado logo após abrir o modal congelava a transição do Bootstrap; sem `transitionend`, o guard interno **engole o clique de fechar** e o modal fica preso aberto — o cenário do ícone X falhava como se fosse defeito da tela | Steps aguardam o fim da transição (`opacity: 1`) antes de fotografar; comprovado por comparação A/B |
| US-05: o seletor do título procurava `h6.text-success` **dentro** de `.card-body`, mas o título fica no cabeçalho do card — nunca casava | Seletor reescopado; Sintético e Analítico passaram |

### Outros pontos do ambiente

| Ponto | Mitigação |
|---|---|
| Combo de Tombo com mais de 3 mil opções via Select2, sensível a lentidão de renderização | Selecionar pelo `value` do elemento nativo, sem depender da UI do Select2 |
| Certificado HTTPS do domínio expirado | Manter `baseUrl` explicitamente em `http://` |
| US05-CT06 depende de área sem registros (`COAFI`); em ambiente compartilhado alguém pode cadastrar atribuição nela, e a tela não tem campo de data para forçar o estado | Trocar `atribuicoesPorArea.areaSemAtribuicoes` em `filtros.json` por outra área vazia |
| Lentidão esporádica: uma execução da US-01 falhou por timeout de 60s no `load` durante `cy.go('back')`, com todos os tempos 30-80% acima do normal; a reexecução passou | Tratar como instabilidade do ambiente, não do teste; se recorrer, elevar `pageLoadTimeout` |
| `cypress/fixtures/usuarios.json` continha a senha real em texto puro, duplicando o que já estava isolado em `cypress.env.json` | Arquivo removido (resíduo morto, sem referência em step) antes do primeiro commit |

### Divergências entre critério de aceitação e sistema real

Confirmadas durante o reconhecimento.

| Item | Critério de aceitação | Sistema real |
|---|---|---|
| US-04 / US-05 | PDF gerado em nova aba | PDF gerado, mas por link na mesma aba (sem `target`) — diferente do `window.open` real da US-03 |
| US-05 | Filtros de Área e Período e colunas de movimentação (Tombo, Nº de Série, Descrição, Lotação Anterior, Lotação Atual, Colaborador), herdados do texto da US-04 | Filtros Tipo + Área + Subárea e resumo estatístico (Total e 6 seções), sem essas colunas |
| US-04 | Período no formato dd/mm/aaaa | `input type="date"` no formato yyyy-mm-dd (não se aplica à US-05, sem campo de período) |
| US-05 | Mensagem informando ausência de dados | **Atendido.** O reconhecimento inicial registrou que nada era exibido; a re-verificação mostrou `Sem atribuições para: <área>`. US05-CT06 foi reescrito para validar a mensagem |

**Mitigação:** cenários ajustados ao comportamento real, com seletores e asserções confirmados no reconhecimento manual. Recomenda-se validar com o P.O. se houve mudança de regra durante a liberação das features e atualizar o critério.

## 8. Estratégia de evidências

| Recurso | Configuração |
|---|---|
| Vídeo de toda execução | `video: true` em `cypress.config.js` |
| Screenshot automático em falha | `screenshotOnRunFailure: true` |
| Relatório HTML por cenário, com tempo e evidências anexadas | `cypress-mochawesome-reporter`, gerado com `npm run report` |
| Print nomeado em ponto específico do fluxo | `cy.tirarPrintEvidencia(nome)`, com timestamp, disponível em qualquer step |

## 9. Melhorias sugeridas

| Melhoria | Contexto | Sugestão |
|---|---|---|
| Mensagens de campo obrigatório customizadas | Nova Atribuição e Edição (US-01/US-02) | A validação usa a mensagem nativa do navegador ("Selecione um item da lista."), que varia com idioma e navegador. Mensagens da própria aplicação seriam consistentes entre ambientes e mais robustas de testar |
| Filtro de Subárea dependente da Área | Atribuições por Área (US-05) — BUG-03 | O combo lista as 139 subáreas do sistema mesmo com Área escolhida, diferente da tela Nova Atribuição, que filtra via AJAX. Alinhar reduziria erro de preenchimento |
| Confirmação antes de remover ativo vinculado | Edição de Atribuição (US-02), ação "Remover" | A remoção é imediata, sem diálogo. Como a linha desaparece da tela na hora (mesmo que só persista ao salvar), uma confirmação reduziria remoção acidental |
| Combo de Área mantém o valor após pesquisar | Atribuições por Área (US-05) | O resultado reflete o filtro aplicado, mas o combo volta para "Selecione ..." no reload. O usuário pode achar que o filtro não foi aplicado ou perder de vista o que pesquisou |

## 10. Registro de bugs

12 defeitos encontrados e confirmados no ambiente. O detalhamento de cada um (passos para reproduzir, resultado atual e esperado, evidência e impacto na automação) está em [`BUGS.md`](./BUGS.md).

| ID | Título | Severidade | Origem |
|---|---|---|---|
| BUG-01 | Botão "Atribuir Ativo" escondido ao abrir a edição e após remover ativo | Alto | US-02 |
| BUG-02 | `id` duplicado nos campos de ativo com mais de um item vinculado | Médio | Reconhecimento |
| BUG-03 | Filtro de Subárea não depende da Área selecionada | Baixo | Reconhecimento |
| BUG-04 | "Subárea"/"Sem Colaborador" travam o formulário silenciosamente | Alto | US-01 |
| BUG-05 | Descrição/Status são gravados sempre na última linha de ativo | Alto | US-01 |
| BUG-06 | Combo de Tombo oferece ativo que o servidor recusa | Médio | US-01 |
| BUG-07 | Recusa responde na mesma URL do sucesso, com mensagem técnica | Médio | US-01 |
| BUG-08 | Remover ativo não o devolve ao combo — fica órfão e indisponível | Alto | US-01 |
| BUG-09 | Edição carrega "Atendido por" em branco e trava o Salvar | Médio | US-01 |
| BUG-10 | Grafia do status divergente entre opção estática e injetada por AJAX | Baixo | US-01 |
| BUG-11 | Status "COM DEFEITO" apaga o vínculo do ativo e reporta sucesso | Alto | US-02 |
| BUG-12 | Remover linha órfã e atribuir outro ativo devolve HTTP 500 | Alto | US-02 |
