import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import element from './atribuicoes-por-area.element';

// Login acontece automaticamente no Before() global de e2e/common/comum.step.js

const SECOES_RESUMO = [
  'Atribuições por Modalidade',
  'Atribuições por Colaboradores',
  'Atribuições por Termo Responsabilidade',
  'Atribuições por Termo Empréstimo',
  'Atribuições por Sistema Operacional',
  'Atribuições por Pacote Office'
];

let totalArea;

Given('acesso o relatório de Atribuições por Área', () => {
  cy.navegarParaRelatorios('assignments_by_area');
});

When('seleciono o tipo {string} para a área {string}', (tipo, area) => {
  const seletorTipo = tipo === 'Sintético' ? element.RADIO_TIPO_SINTETICO : element.RADIO_TIPO_ANALITICO;
  cy.get(seletorTipo).check();
  cy.get(element.SELECT_AREA).select(area);
});

When('seleciono o tipo {string} para a área {string} e subárea {string}', (tipo, area, subarea) => {
  const seletorTipo = tipo === 'Sintético' ? element.RADIO_TIPO_SINTETICO : element.RADIO_TIPO_ANALITICO;
  cy.get(seletorTipo).check();
  cy.get(element.SELECT_AREA).select(area);
  cy.get(element.SELECT_SUBAREA).select(subarea);
});

When('seleciono o tipo {string} para a área sem atribuições cadastradas', tipo => {
  cy.fixture('filtros').then(({ atribuicoesPorArea }) => {
    const seletorTipo = tipo === 'Sintético' ? element.RADIO_TIPO_SINTETICO : element.RADIO_TIPO_ANALITICO;
    cy.get(seletorTipo).check();
    cy.get(element.SELECT_AREA).select(atribuicoesPorArea.areaSemAtribuicoes);
  });
});

When('solicito a geração do relatório', () => {
  cy.get(element.BOTAO_PESQUISAR).click();
  cy.tirarPrintEvidencia('us05-apos-pesquisar');
});

Then('os filtros de Tipo, Área e Subárea devem estar visíveis', () => {
  cy.get(element.RADIO_TIPO_SINTETICO).should('be.visible');
  cy.get(element.RADIO_TIPO_ANALITICO).should('be.visible');
  cy.get(element.SELECT_AREA).should('be.visible');
  cy.get(element.SELECT_SUBAREA).should('be.visible');
});

Then('devo visualizar o total de atribuições da área {string}', area => {
  cy.get(element.TITULO_RELATORIO).should('contain.text', `Relatório Sintético - ${area}`);
  cy.get(element.TOTAL_ATRIBUICOES).should('contain.text', 'Total de Atribuições:');
});

Then('todas as seções obrigatórias do resumo devem estar visíveis', () => {
  SECOES_RESUMO.forEach(secao => {
    cy.contains(element.TITULO_SECAO_RESUMO, secao).should('be.visible');
  });
});

Then('devo visualizar a tabela de atribuições por subárea da área {string}', area => {
  cy.get(element.TITULO_RELATORIO).should('contain.text', `Relatório Analítico - ${area}`);
  cy.get(element.TABELA_ANALITICO).find('thead th')
    .should('contain.text', 'Área/Subárea')
    .and('contain.text', 'Atribuições');
});

Then('anoto o total de atribuições exibido', () => {
  cy.get(element.TOTAL_ATRIBUICOES).invoke('text').then(texto => {
    totalArea = Number(texto.match(/\d+/)[0]);
  });
});

Then('o total de atribuições da subárea não deve ultrapassar o total da área', () => {
  cy.get(element.TOTAL_ATRIBUICOES).invoke('text').then(texto => {
    const totalSubarea = Number(texto.match(/\d+/)[0]);
    expect(totalSubarea).to.be.at.most(totalArea);
  });
});

Then('o link de Gerar Relatório deve apontar para o PDF com os filtros aplicados', () => {
  cy.get(element.SELECT_AREA).find(':selected').invoke('attr', 'value').then(areaId => {
    cy.get(element.LINK_GERAR_RELATORIO)
      .should('have.attr', 'href')
      .and('match', new RegExp(`area=${areaId}\\b`))
      .and('match', /type=syntetic/);
  });
});

Then('o sistema deve informar que a área não possui atribuições', () => {
  cy.fixture('filtros').then(({ atribuicoesPorArea }) => {
    cy.get(element.MENSAGEM_SEM_RESULTADO)
      .should('be.visible')
      .and('contain.text', `Sem atribuições para: ${atribuicoesPorArea.areaSemAtribuicoes}`);
  });
});

Then('nenhuma seção do resumo deve ser exibida', () => {
  cy.get(element.TOTAL_ATRIBUICOES).should('not.exist');
  cy.get(element.TITULO_SECAO_RESUMO).should('not.exist');
});
