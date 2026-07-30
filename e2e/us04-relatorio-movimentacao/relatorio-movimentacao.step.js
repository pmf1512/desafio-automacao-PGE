import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import element from './relatorio-movimentacao.element';

let tomboCriado;
let areaCriada;
let hojeFiltrado;

Given('crio uma atribuição de teste rastreável', () => {
  cy.fixture('atribuicoes').then(({ novaAtribuicao }) => {
    areaCriada = novaAtribuicao.area;
  });
  cy.criarAtribuicaoRastreavel().then(tombo => {
    tomboCriado = tombo;
  });
});

When('acesso o relatório de Movimentação de Ativos', () => {
  cy.navegarParaRelatorios('index');
});

Then('os filtros de área e período devem estar visíveis', () => {
  cy.get(element.SELECT_AREA).should('be.visible');
  cy.get(element.INPUT_DATA_INICIO).should('be.visible');
  cy.get(element.INPUT_DATA_FIM).should('be.visible');
});

When('filtro a movimentação de hoje para a área da atribuição criada', () => {
  hojeFiltrado = new Date().toISOString().slice(0, 10); // input type="date" espera yyyy-mm-dd
  cy.get(element.SELECT_AREA).select(areaCriada);
  cy.get(element.INPUT_DATA_INICIO).type(hojeFiltrado);
  cy.get(element.INPUT_DATA_FIM).type(hojeFiltrado);
  cy.get(element.BOTAO_PESQUISAR).click();
  cy.tirarPrintEvidencia('us04-apos-pesquisar');
});

Then('devo visualizar o ativo atribuído na lista de movimentações', () => {
  cy.contains('td', tomboCriado).should('be.visible');
});

Then('as colunas obrigatórias da listagem devem estar visíveis', () => {
  const colunasEsperadas = ['Tombo', 'Nº de Série', 'Descrição', 'Lotação Anterior', 'Lotação Atual', 'Colaborador'];
  cy.get(element.TABELA_COLUNAS).then($colunas => {
    const textos = [...$colunas].map(el => el.innerText.trim());
    colunasEsperadas.forEach(coluna => expect(textos).to.include(coluna));
  });
});

Then('o cabeçalho de agrupamento por área e data deve ser exibido corretamente', () => {
  cy.get(element.CABECALHO_AGRUPAMENTO).then($cabecalhos => {
    const textos = [...$cabecalhos].map(el => el.innerText.trim());
    expect(textos.some(texto => texto === areaCriada)).to.be.true;
    expect(textos.some(texto => /\d+ movimentaç(ão|ões)/.test(texto))).to.be.true;
  });
});

Then('o link de Gerar Relatório deve apontar para o PDF da consulta realizada', () => {
  cy.get(element.LINK_GERAR_RELATORIO)
    .should('have.attr', 'href')
    .and('include', `area_name=${areaCriada}`)
    .and('include', `initial_date=${hojeFiltrado}`)
    .and('include', `final_date=${hojeFiltrado}`);
});

When('preencho os filtros do relatório com um período sem movimentações', () => {
  cy.fixture('filtros').then(({ relatorioMovimentacao }) => {
    cy.get(element.SELECT_AREA).select(relatorioMovimentacao.area);
    cy.get(element.INPUT_DATA_INICIO).type(relatorioMovimentacao.periodoSemDadosInicio);
    cy.get(element.INPUT_DATA_FIM).type(relatorioMovimentacao.periodoSemDadosFim);
  });
});

When('solicito a geração do relatório de movimentação', () => {
  cy.get(element.BOTAO_PESQUISAR).click();
  cy.tirarPrintEvidencia('us04-sem-dados');
});

Then('devo visualizar a mensagem de ausência de movimentações', () => {
  cy.fixture('filtros').then(({ relatorioMovimentacao }) => {
    cy.get(element.MENSAGEM_SEM_DADOS)
      .should('be.visible')
      .and('contain.text', `Sem movimentações para: ${relatorioMovimentacao.area}`);
  });
});
