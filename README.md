# Automação de Testes — Inventário CTI (PGE-CE)

Suíte de testes E2E (Cypress + Cucumber/BDD) para o sistema Inventário CTI da Procuradoria-Geral do Estado do Ceará, desenvolvida para o desafio de automação de testes. Cobre as 5 user stories do escopo: Cadastro de Atribuições, Editar Atribuições, Geração de Termos, Relatório de Movimentação de Ativos e Atribuições por Área.

## Documentação

| Documento | Conteúdo |
|---|---|
| [`PLANO_DE_TESTES.md`](./PLANO_DE_TESTES.md) | Escopo, abordagem, ambiente, **27 casos de teste** por user story, riscos e mitigações, divergências entre critério de aceitação e sistema real, estratégia de evidências e melhorias sugeridas |
| [`BUGS.md`](./BUGS.md) | **12 bugs** encontrados e confirmados no ambiente, com passos para reproduzir, resultado atual e esperado, severidade e evidência |

Resultado da última execução: **45 cenários — 42 passando, 3 com falhas registradas no arquivo BUGS.MS** 

![Estado da suíte por spec: US-01 15/14, US-02 13/11, US-03 8/8, US-04 3/3, US-05 6/6](./docs/evidencias/estado-da-suite.png)

## Stack

- [Cypress](https://www.cypress.io/) `^13.17.0`
- [@badeball/cypress-cucumber-preprocessor](https://github.com/badeball/cypress-cucumber-preprocessor) `^20.1.1` — suporte a BDD/Gherkin
- [@bahmutov/cypress-esbuild-preprocessor](https://github.com/bahmutov/cypress-esbuild-preprocessor) — bundling dos arquivos `.feature`/`.step.js`
- [cypress-mochawesome-reporter](https://github.com/LironEr/cypress-mochawesome-reporter) — relatório HTML com evidências
- Node.js 18+

## Estrutura do projeto

```
frontend-cypress/
├── e2e/
│   ├── us01-cadastro-atribuicoes/
│   ├── us02-editar-atribuicoes/
│   ├── us03-geracao-termos/
│   ├── us04-relatorio-movimentacao/
│   ├── us05-atribuicoes-por-area/
│   └── common/               # steps compartilhados entre USs
├── cypress/
│   ├── fixtures/             # massa de dados real, coletada em reconhecimento
│   ├── support/
│   │   ├── commands.js       # comandos customizados (ver tabela abaixo)
│   │   └── e2e.js
├── docs/
│   └── evidencias/           # evidências preservadas no repositório
├── cypress.config.js
├── cypress.env.json           # credenciais reais — fora do controle de versão
├── PLANO_DE_TESTES.md
└── BUGS.md
```

Cada user story segue o padrão de 3 arquivos: `.feature` (cenários em Gherkin), `.step.js` (step definitions) e `.element.js` (seletores da tela).

## Pré-requisitos

- Node.js 18 ou superior
- Acesso ao ambiente de QA (`http://testeqa.pge.ce.gov.br`)

## Instalação

```bash
npm install
```

## Configuração de credenciais

As credenciais de acesso ao ambiente de QA ficam em `cypress.env.json`, na raiz de `frontend-cypress/` (arquivo fora do controle de versão — ver `.gitignore`). Crie o arquivo com o seguinte formato:

```json
{
  "USER_EMAIL": "qa.teste@teste.pge.ce.gov.br",
  "USER_PASSWORD": "<senha do ambiente de QA>",
  "BASE_URL": "http://testeqa.pge.ce.gov.br"
}
```

## Execução dos testes

```bash
npm run open          # abre o Cypress em modo interativo
npm run run           # executa toda a suíte em modo headless
npm run run:us01      # executa só a US-01
npm run run:us02      # executa só a US-02
npm run run:us03      # executa só a US-03
npm run run:us04      # executa só a US-04
npm run run:us05      # executa só a US-05
npm run report        # gera o relatório HTML (Mochawesome) após a execução
```

## Evidências

Toda execução gera vídeo completo (`cypress/videos/`) e screenshot automático em caso de falha (`cypress/screenshots/`). Pontos específicos de cada cenário também geram um print nomeado via `cy.tirarPrintEvidencia(nome)`. Ver seção 8 do `PLANO_DE_TESTES.md` para mais detalhes da estratégia de evidências.

Essas três pastas são regeradas a cada execução e ficam fora do controle de versão (ver `.gitignore`). As evidências que precisam acompanhar a entrega ficam em [`docs/evidencias/`](./docs/evidencias/), versionada:

| Arquivo | Referenciado em |
|---|---|
| `estado-da-suite.png` | Resultado da última execução, no topo deste README |
| `evidencia-bug-05.png` | BUG-05 — Descrição/Status gravados sempre na última linha |
| `evidencia-bug-06.png` | BUG-06 — combo oferece ativo que o servidor recusa |

## Comandos customizados (`cypress/support/commands.js`)

| Comando | Parâmetros | Descrição |
|---|---|---|
| `cy.login` | `email, senha` | Autentica via `/admins/sign_in` preenchendo o formulário de login |
| `cy.loginComCredenciaisValidas` | — | Login usando `USER_EMAIL`/`USER_PASSWORD` de `cypress.env.json` |
| `cy.aguardarCarregamento` | — | Aguarda indicador de carregamento; hoje é um no-op documentado, já que nenhum spinner client-side foi confirmado na aplicação (server-rendered) |
| `cy.validarToast` | `mensagem, tipo` | Valida o growl (`.bootstrap-growl`) de sucesso/erro. Vale para o login e também para os fluxos de Atribuições (cadastro e edição). Passe só o trecho fixo da mensagem: o texto interpola o nome do colaborador e a comparação é por `contain.text` |
| `cy.criarAtivoParaTeste` | — | Provisiona um ativo novo (prefixo `QA-PAM-`) via Ativos > Novo Ativo e devolve o tombo gerado, garantindo massa disponível sem depender do pool compartilhado. Precisa ser chamado antes de abrir a tela que exibe o combo de Tombo |
| `cy.tirarPrintEvidencia` | `nome` | Tira um screenshot nomeado com timestamp |
| `cy.navegarParaAtribuicoes` | — | Visita `/portal_service/bonds` |
| `cy.navegarParaRelatorios` | `rota` (`'index'` ou `'assignments_by_area'`) | Visita `/portal_service/reports/{rota}` |
| `cy.selecionarPrimeiraAtribuicao` | — | Filtra a listagem de Atribuições pelo colaborador "Teste" e posiciona na primeira linha resultante (mitigação para o ambiente de QA compartilhado) |
| `cy.criarAtribuicaoRastreavel` | — | Provisiona um ativo, cria uma atribuição a partir de `cypress/fixtures/atribuicoes.json` e retorna o tombo usado, para conferência posterior (usado na US-04) |

## Tags usadas nos cenários

| Tag | Efeito |
|---|---|
| `@ativo-provisionado` | Um hook cadastra um ativo novo antes do cenário e publica o tombo em `e2e/common/massa.js`. Necessário porque um ativo vinculado nunca volta ao combo de Tombo (BUG-08), o que tornava a suíte não repetível |
| `@ativo-secundario-provisionado` | Provisiona um segundo ativo; cumulativa com a anterior, usada pelo cenário que vincula mais de um ativo |
| `@bug` | Cenário que reproduz um defeito registrado no plano. Sem `@skip`, falha de propósito: o screenshot da falha é a evidência |
| `@skip` | Cenário que não roda automaticamente, por corromper dados de forma irrecuperável pela interface |
| `@smoke` | Cenário de verificação rápida |

Filtrar por tag na execução: `npx cypress run --spec "e2e/us01-cadastro-atribuicoes/*.feature" --env tags="@smoke"`.

## Ambiente de QA compartilhado

O ambiente (`testeqa.pge.ce.gov.br`) é compartilhado com outros candidatos do mesmo desafio — dados de outras execuções podem aparecer nas listagens a qualquer momento. Por isso, nenhum cenário assume a primeira linha de uma listagem sem antes filtrar explicitamente pelo colaborador "Teste" (`cy.selecionarPrimeiraAtribuicao`), e o cenário negativo da US-05 depende de uma área hoje vazia que pode deixar de estar vazia com o tempo (ver seção de Riscos do `PLANO_DE_TESTES.md`). Se algum cenário passar a falhar de forma inesperada, verificar primeiro se a causa é dado de outro candidato antes de investigar regressão no código de automação.
