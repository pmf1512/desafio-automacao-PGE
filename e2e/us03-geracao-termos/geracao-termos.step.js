import { Before, Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import element from './geracao-termos.element';

Before(() => {
  cy.navegarParaAtribuicoes();
});

Given('marco o checkbox dessa atribuição', () => {
  cy.get('table tbody tr').first().find(element.CHECKBOX_ATRIBUICAO).check();
});

Given('nenhuma atribuição está selecionada na listagem', () => {
  cy.get('table tbody tr').first().find(element.CHECKBOX_ATRIBUICAO).uncheck();
});

When('clico em Gerar Termos', () => {
  cy.window().then(win => {
    cy.stub(win, 'open').as('abrirNovaAba');
  });
  cy.get(element.BOTAO_GERAR_TERMOS).click();
  cy.get(element.MODAL_GERAR_TERMOS).should('have.css', 'opacity', '1');
  cy.tirarPrintEvidencia('us03-modal-aberto');
});

When('seleciono o tipo {string}', tipo => {
  const seletor = tipo === 'Responsabilidade' ? element.RADIO_RESPONSABILIDADE : element.RADIO_EMPRESTIMO;
  cy.get(seletor).check();
  cy.tirarPrintEvidencia(`us03-tipo-selecionado-${tipo}`);
});

When('clico em Gerar', () => {
  cy.get(element.BOTAO_GERAR).click();
  cy.tirarPrintEvidencia('us03-apos-clicar-gerar');
});

When('clico em Gerar sem selecionar um tipo', () => {
  cy.get(element.BOTAO_GERAR).click();
  cy.tirarPrintEvidencia('us03-apos-clicar-gerar-sem-tipo');
});

When('fecho o modal pelo ícone X', () => {
  cy.get(element.BOTAO_FECHAR_MODAL).click();
  cy.get(element.MODAL_GERAR_TERMOS).should('not.be.visible');
  cy.tirarPrintEvidencia('us03-modal-fechado');
});

Then('o modal de Gerar Termos deve estar visível', () => {
  cy.get(element.MODAL_GERAR_TERMOS).should('be.visible');
});

Then('o modal de Gerar Termos não deve estar mais visível', () => {
  cy.get(element.MODAL_GERAR_TERMOS).should('not.be.visible');
});

Then('uma nova aba deve ser aberta com o termo de responsabilidade', () => {
  cy.get('@abrirNovaAba').should('have.been.calledWithMatch', /term_type=liability/);
});

Then('uma nova aba deve ser aberta com o termo de empréstimo', () => {
  cy.get('@abrirNovaAba').should('have.been.calledWithMatch', /term_type=loan/);
});

Then('nenhuma nova aba deve ser aberta', () => {
  cy.get('@abrirNovaAba').should('not.have.been.called');
});

Then('apenas o tipo {string} deve estar selecionado', tipoEsperado => {
  const [selecionado, outro] = tipoEsperado === 'Empréstimo'
    ? [element.RADIO_EMPRESTIMO, element.RADIO_RESPONSABILIDADE]
    : [element.RADIO_RESPONSABILIDADE, element.RADIO_EMPRESTIMO];
  cy.get(selecionado).should('be.checked');
  cy.get(outro).should('not.be.checked');
});

Then('a nova aba deve corresponder à atribuição e ao tipo de termo selecionados', () => {
  cy.get('table tbody tr').first().find(element.CHECKBOX_ATRIBUICAO).invoke('attr', 'value').then(idAtribuicao => {
    cy.get('@abrirNovaAba').should('have.been.calledWithMatch', new RegExp(`bonds_ids=${idAtribuicao}\\b`));
    cy.get('@abrirNovaAba').should('have.been.calledWithMatch', /term_type=liability/);
  });
});
