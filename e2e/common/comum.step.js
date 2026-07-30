import { Before, Given, Then } from '@badeball/cypress-cucumber-preprocessor';
import { massa, resetarMassa } from './massa';

// Steps compartilhados entre USs. Definidos aqui uma única vez para evitar
// erro de "step definition duplicada" no cypress-cucumber-preprocessor,
// já que o texto do Gherkin se repete em vários .feature.

// Hooks do Cucumber são globais (rodam antes de todo cenário de qualquer
// feature), não só do arquivo onde foram declarados — por isso o login fica
// aqui uma única vez, em vez de repetido no Before() de cada US. Rodar login
// mais de uma vez por cenário quebra o fluxo: a segunda visita a
// /admins/sign_in redireciona direto (já autenticado) e o formulário nunca aparece.
Before(() => {
  resetarMassa(); // antes de qualquer provisionamento: nenhum cenário herda massa do anterior

  cy.loginComCredenciaisValidas();
});

// Provisiona um ativo novo para os cenários marcados com @ativo-provisionado.
// Precisa ficar neste arquivo, logo abaixo do login: a ordem de hooks entre
// arquivos não é garantida (ver "Repetibilidade" no PLANO_DE_TESTES.md).
Before({ tags: '@ativo-provisionado' }, () => {
  cy.criarAtivoParaTeste()
    .as('tomboProvisionado')
    .then(tombo => {
      massa.tomboProvisionado = tombo;
    });
});

// Segundo ativo, para o cenário que vincula mais de um. Tag separada e cumulativa
// para não criar massa desnecessária em quem só precisa de um.
Before({ tags: '@ativo-secundario-provisionado' }, () => {
  cy.criarAtivoParaTeste().then(tombo => {
    massa.tomboSecundarioProvisionado = tombo;
  });
});

Given('seleciono a primeira atribuição do colaborador Teste', () => {
  cy.selecionarPrimeiraAtribuicao();
});

// Validação nativa (*Campos obrigatorios) é idêntica no formulário de Nova
// Atribuição e no de Edição (mesmos ids #set_area/#resp_subarea) — compartilhada
// aqui para evitar duplicar a mesma implementação entre US-01 e US-02.
Then('o campo Área deve indicar que é obrigatório', () => {
  cy.get('#set_area').then($el => {
    expect($el[0].checkValidity()).to.be.false;
    expect($el[0].validationMessage).to.eq('Selecione um item da lista.');
  });
});

Then('o campo Subárea deve indicar que é obrigatório', () => {
  cy.get('#resp_subarea').then($el => {
    expect($el[0].checkValidity()).to.be.false;
    expect($el[0].validationMessage).to.eq('Selecione um item da lista.');
  });
});
