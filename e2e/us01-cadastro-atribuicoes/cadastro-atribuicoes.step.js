import { Before, Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import element from './cadastro-atribuicoes.element';
import { massa } from '../common/massa';

// Estado compartilhado entre os steps de um mesmo cenário. Resetado no Before().
let marcadorObservacao;

function observacaoUnica(base) {
  return `${base} ${Date.now()}`;
}

function semAcentuacao(texto) {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Tombo provisionado pela tag @ativo-provisionado; sem a tag, o da fixture (ver PLANO_DE_TESTES.md).
const tomboDoCenario = novaAtribuicao => massa.tomboProvisionado || novaAtribuicao.tombo;
const tomboSecundarioDoCenario = novaAtribuicao =>
  massa.tomboSecundarioProvisionado || novaAtribuicao.tomboSecundario;

function preencherCamposObrigatorios(novaAtribuicao) {
  cy.intercept('GET', '/portal_service/subareas.json*').as('carregarSubareas');
  cy.get(element.SELECT_AREA).select(novaAtribuicao.area);
  cy.wait('@carregarSubareas');
  cy.get(element.SELECT_SUBAREA).select(novaAtribuicao.subarea);
  cy.get(element.SELECT_ATENDIDO_POR).select('Atendente');
}


function selecionarTombo(indiceLinha, tombo) {
  cy.intercept('GET', '/portal_service/listing_assets.json*').as('carregarAtivo');
  cy.get(element.SELECT_TOMBO).eq(indiceLinha).select(tombo, { force: true }); // idem Select2, ver preencherColaboradorEModalidade
  cy.wait('@carregarAtivo');
}

function preencherColaboradorEModalidade(novaAtribuicao, modalidade = 'Presencial') {
  cy.get(element.RADIO_COLABORADOR).check();
  cy.get(element.SELECT_COLABORADOR).select(novaAtribuicao.colaborador, { force: true });
  const seletorModalidade = modalidade === 'Presencial'
    ? element.RADIO_MODALIDADE_PRESENCIAL
    : element.RADIO_MODALIDADE_HOME_OFFICE;
  cy.get(seletorModalidade).check();
}

function abrirEdicaoDaAtribuicaoCriada() {
  cy.navegarParaAtribuicoes();
  cy.get(element.FILTRO_COLABORADOR_LISTAGEM).select('Teste', { force: true }); // idem Select2, ver preencherColaboradorEModalidade
  cy.contains('td', marcadorObservacao)
    .parents('tr')
    .find(element.LINK_EDITAR)
    .click();
}

Before(() => {
  marcadorObservacao = undefined;
});


Given('que acesso a tela de Nova Atribuição', () => {
  cy.navegarParaAtribuicoes();
  cy.get(element.BOTAO_NOVA_ATRIBUICAO).click();
  cy.tirarPrintEvidencia('us01-tela-nova-atribuicao');
});


When('preencho a atribuição completa para o colaborador {string} com modalidade {string}', (colaborador, modalidade) => {
  cy.fixture('atribuicoes').then(({ novaAtribuicao }) => {
    marcadorObservacao = observacaoUnica(novaAtribuicao.observacao);
    preencherCamposObrigatorios(novaAtribuicao);
    preencherColaboradorEModalidade({ ...novaAtribuicao, colaborador }, modalidade);
    cy.get(element.SELECT_SO).select(novaAtribuicao.so, { force: true }); // idem Select2, ver preencherColaboradorEModalidade
    cy.get(element.BOTAO_ATRIBUIR_ATIVO).click();
    selecionarTombo(0, tomboDoCenario(novaAtribuicao));
    cy.get(element.TEXTAREA_OBSERVACOES).type(marcadorObservacao);
    cy.tirarPrintEvidencia('us01-formulario-preenchido');
  });
});

When('preencho a atribuição vinculando-a à Subárea, sem colaborador definido', () => {
  cy.fixture('atribuicoes').then(({ novaAtribuicao }) => {
    marcadorObservacao = observacaoUnica(novaAtribuicao.observacao);
    preencherCamposObrigatorios(novaAtribuicao);
    cy.get(element.RADIO_SUBAREA_SEM_COLABORADOR).check();
    cy.get(element.RADIO_MODALIDADE_PRESENCIAL).check();
    cy.get(element.SELECT_SO).select(novaAtribuicao.so, { force: true }); // idem Select2, ver preencherColaboradorEModalidade
    cy.get(element.BOTAO_ATRIBUIR_ATIVO).click();
    selecionarTombo(0, tomboDoCenario(novaAtribuicao));
    cy.get(element.TEXTAREA_OBSERVACOES).type(marcadorObservacao);
  });
});

When('preencho os dados obrigatórios da atribuição', () => {
  cy.fixture('atribuicoes').then(({ novaAtribuicao }) => {
    marcadorObservacao = observacaoUnica(novaAtribuicao.observacao);
    preencherCamposObrigatorios(novaAtribuicao);
    preencherColaboradorEModalidade(novaAtribuicao);
    cy.get(element.TEXTAREA_OBSERVACOES).type(marcadorObservacao);
  });
});

When('removo a seleção de Modalidade', () => {
  cy.get(element.RADIO_MODALIDADE_PRESENCIAL).invoke('prop', 'checked', false);
});

When('vinculo mais de um ativo à atribuição', () => {
  cy.fixture('atribuicoes').then(({ novaAtribuicao }) => {
    cy.get(element.BOTAO_ATRIBUIR_ATIVO).click();
    selecionarTombo(0, tomboDoCenario(novaAtribuicao));
    cy.get('body').type('{esc}');
    cy.get(element.BOTAO_ATRIBUIR_ATIVO).click();
    selecionarTombo(1, tomboSecundarioDoCenario(novaAtribuicao));
  });
});

When('marco a checkbox "Utilizará Pacote Office?"', () => {
  cy.get(element.CHECKBOX_PACOTE_OFFICE).check();
});

When('tento salvar a atribuição sem selecionar a Área', () => {
  cy.get(element.BOTAO_SALVAR).click();
});

When('tento salvar a atribuição sem selecionar a Subárea', () => {
  cy.get(element.SELECT_AREA).select('CONSULTORIA');
  cy.get(element.BOTAO_SALVAR).click();
});

When('salvo a atribuição', () => {
  cy.get(element.BOTAO_SALVAR).click();
  cy.aguardarCarregamento();
});

When('cancelo o cadastro da atribuição', () => {
  cy.get(element.BOTAO_CANCELAR).click();
});

When('clico duas vezes seguidas no botão Salvar', () => {
  cy.get(element.BOTAO_SALVAR).then($botao => {
    $botao[0].click();
    $botao[0].click();
  });
  cy.aguardarCarregamento();
});

When('volto pelo navegador', () => {
  cy.go('back');
});

Then('a atribuição deve ser salva com sucesso', () => {
  cy.validarToast('Ativos vinculados a:', 'sucesso');
  cy.url().should('include', '/portal_service/bonds').and('not.include', '/new');
  cy.get(element.SELECT_AREA).should('not.exist');
  cy.tirarPrintEvidencia('us01-atribuicao-salva');
});

Then('devo retornar à listagem de Atribuições sem que o registro seja criado', () => {
  cy.url().should('include', '/portal_service/bonds').and('not.include', '/new');
  cy.get(element.FILTRO_COLABORADOR_LISTAGEM).select('Teste', { force: true }); // idem Select2, ver preencherColaboradorEModalidade
  cy.contains('td', marcadorObservacao).should('not.exist');
});


Then('o cadastro deve ser recusado com a mensagem {string}', mensagemEsperada => {
  cy.get(element.ALERTA_ERRO_FORMULARIO)
    .should('be.visible')
    .and('contain.text', mensagemEsperada);
  cy.get(element.SELECT_AREA).should('exist');
  cy.tirarPrintEvidencia('us01-cadastro-recusado');
});

Then('a atribuição não deve ser criada', () => {
  cy.navegarParaAtribuicoes();
  cy.get(element.FILTRO_COLABORADOR_LISTAGEM).select('Teste', { force: true }); // idem Select2, ver preencherColaboradorEModalidade
  cy.contains('td', marcadorObservacao).should('not.exist');
});

Then('o Sistema Operacional informado deve estar salvo na atribuição', () => {
  cy.fixture('atribuicoes').then(({ novaAtribuicao }) => {
    abrirEdicaoDaAtribuicaoCriada();
    cy.get(element.SELECT_SO).find(':selected').should('have.text', novaAtribuicao.so);
  });
});

Then('a observação informada deve ser exibida na listagem de Atribuições', () => {
  cy.get(element.FILTRO_COLABORADOR_LISTAGEM).select('Teste', { force: true }); // idem Select2, ver preencherColaboradorEModalidade
  cy.contains('td', marcadorObservacao).should('be.visible');
});

Then('o ativo vinculado deve constar com status {string} na atribuição', statusEsperado => {
  abrirEdicaoDaAtribuicaoCriada();
  cy.get(element.SELECT_STATUS_ATIVO)
    .eq(0)
    .find(':selected')
    .then($opcao => {
      expect(semAcentuacao($opcao.text().trim())).to.eq(semAcentuacao(statusEsperado));
    });
});

Then('todos os ativos vinculados devem constar na atribuição', () => {
  cy.fixture('atribuicoes').then(({ novaAtribuicao }) => {
    abrirEdicaoDaAtribuicaoCriada();
    const esperados = [
      tomboDoCenario(novaAtribuicao),
      tomboSecundarioDoCenario(novaAtribuicao)
    ];
    cy.get(element.SELECT_TOMBO)
      .find(':selected')
      .then($opcoes => {
        const tombos = [...$opcoes].map(opcao => opcao.text.trim());
        esperados.forEach(tombo => expect(tombos).to.include(tombo));
      });
  });
});

Then('o formulário não deve ser submetido', () => {
  cy.url().should('include', '/portal_service/bonds/new');
});


Then('o campo de seleção do Pacote Office deve ficar habilitado', () => {
  cy.get(element.SELECT_PACOTE_OFFICE).should('not.be.disabled');
});

Then('o campo de seleção do Pacote Office deve estar desabilitado', () => {
  cy.get(element.SELECT_PACOTE_OFFICE).should('be.disabled');
});

Then('apenas uma atribuição deve ser criada com a observação informada', () => {
  cy.get(element.FILTRO_COLABORADOR_LISTAGEM).select('Teste', { force: true }); // idem Select2, ver preencherColaboradorEModalidade
  cy.get('table tbody tr').then($linhas => {
    const ocorrencias = [...$linhas].filter(linha => linha.innerText.includes(marcadorObservacao)).length;
    expect(ocorrencias).to.eq(1);
  });
});

Then('a tela de Nova Atribuição deve ser apresentada em branco, sem os dados já enviados', () => {
  cy.url().should('include', '/portal_service/bonds/new');
  cy.get(element.SELECT_AREA).should('have.value', '');
});
