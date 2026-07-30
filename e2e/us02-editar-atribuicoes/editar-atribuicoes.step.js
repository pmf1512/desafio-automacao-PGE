import { Before, Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import element from './editar-atribuicoes.element';

// Estado compartilhado entre os steps de um mesmo cenário. Resetado no Before().
let urlEdicaoAtual;
let modalidadeOriginal;
let tomboComparadoNaDuplicidade;


Before(() => {
  urlEdicaoAtual = undefined;
  modalidadeOriginal = undefined;
  tomboComparadoNaDuplicidade = undefined;
  cy.navegarParaAtribuicoes();
});


const LIMITE_BUSCA_ATRIBUICAO = 10;

function atribuicaoEstaIntegra($linhas) {
  const linhas = [...$linhas].map(linha => ({
    tombo: linha.querySelector('select[name*="[asset_id]"]')?.value || '',
    status: linha.querySelector('select[name*="[status_id]"]')?.value || ''
  }));

  const primeiraLinhaPreenchida = linhas.length > 0 && linhas[0].tombo !== '';
  const temLinhaOrfa = linhas.some(l => l.tombo === '' && l.status !== '');
  return primeiraLinhaPreenchida && !temLinhaOrfa;
}

function abrirPrimeiraAtribuicaoIntegra(urlsEdicao, indice) {
  expect(
    indice,
    `nenhuma das ${urlsEdicao.length} primeiras atribuições do colaborador "Teste" está íntegra — ambiente degradado, ver Riscos no PLANO_DE_TESTES.md`
  ).to.be.lessThan(urlsEdicao.length);

  cy.visit(urlsEdicao[indice]);
  cy.get(element.LINHA_ATIVO).then($linhas => {
    if (!atribuicaoEstaIntegra($linhas)) {
      abrirPrimeiraAtribuicaoIntegra(urlsEdicao, indice + 1);
    }
  });
}

Given('que acesso a edição de uma atribuição do colaborador Teste', () => {
  cy.tirarPrintEvidencia('us02-antes-abrir-edicao');
  cy.selecionarPrimeiraAtribuicao();
  cy.get('table tbody tr').then($linhas => {
    const urlsEdicao = [...$linhas]
      .map(linha => linha.querySelector(element.LINK_EDITAR)?.getAttribute('href'))
      .filter(Boolean)
      .slice(0, LIMITE_BUSCA_ATRIBUICAO);
    expect(urlsEdicao, 'a listagem não retornou nenhuma atribuição do colaborador "Teste"').to.not.be.empty;
    abrirPrimeiraAtribuicaoIntegra(urlsEdicao, 0);
  });
  cy.url().then(url => {
    urlEdicaoAtual = url;
  });
  cy.get('input[name="bond[modality]"]:checked').invoke('val').then(valor => {
    modalidadeOriginal = valor;
  });
  cy.tirarPrintEvidencia('us02-edicao-aberta');
});

When('acesso novamente a mesma atribuição', () => {
  cy.visit(urlEdicaoAtual);
});

When('altero a modalidade para {string}', modalidade => {
  const seletor = modalidade === 'Presencial'
    ? element.RADIO_MODALIDADE_PRESENCIAL
    : element.RADIO_MODALIDADE_HOME_OFFICE;
  cy.get(seletor).check();
});

When('altero o colaborador para {string}', colaborador => {
  cy.get(element.RADIO_COLABORADOR).check();
  cy.get(element.SELECT_COLABORADOR).select(colaborador, { force: true });
});

When('removo a seleção da Área', () => {
  cy.get(element.SELECT_AREA).select('');
});

When('altero o status do ativo vinculado para {string}', status => {
  cy.get(element.SELECT_STATUS_ATIVO).eq(0).select(status);
});

When('informo a observação do ativo {string}', texto => {
  cy.get(element.INPUT_OBSERVACAO_ATIVO).clear().type(texto);
});

When('removo o ativo vinculado', () => {
  cy.tirarPrintEvidencia('us02-antes-remover-ativo');
  cy.get(element.LINHA_ATIVO).first().find(element.LINK_REMOVER_ATIVO).click();
  cy.tirarPrintEvidencia('us02-depois-remover-ativo');
});

When('removo todos os ativos vinculados', () => {
  cy.get('body').then($body => {
    const totalLinhas = $body.find(element.LINHA_ATIVO).filter(':visible').length;
    for (let i = 0; i < totalLinhas; i += 1) {
      cy.get(element.LINHA_ATIVO).filter(':visible').first().find(element.LINK_REMOVER_ATIVO).click();
    }
  });
});


When('atribuo o ativo provisionado', () => {
  cy.intercept('GET', '/portal_service/listing_assets.json*').as('carregarAtivo');
  cy.get(element.BOTAO_ATRIBUIR_ATIVO).click({ force: true });
  cy.get('@tomboProvisionado').then(tombo => {
    cy.get(element.SELECT_TOMBO).last().select(tombo, { force: true }); // idem Select2, ver alterar colaborador
  });
  cy.wait('@carregarAtivo');
  cy.get(element.SELECT_STATUS_ATIVO).last().select('VÍNCULADO EM USO', { force: true });
});

When('tento atribuir novamente o mesmo ativo já vinculado à atribuição', () => {
  cy.get(element.SELECT_TOMBO).eq(0).find(':selected').invoke('text').then(texto => {
    tomboComparadoNaDuplicidade = texto.trim();
    cy.get(element.BOTAO_ATRIBUIR_ATIVO).click({ force: true });
    cy.get(element.SELECT_TOMBO).last().select(tomboComparadoNaDuplicidade, { force: true }); // idem Select2
    cy.get(element.SELECT_ATENDIDO_POR).select('Atendente');
    cy.get(element.BOTAO_SALVAR).click();
    cy.aguardarCarregamento();
  });
});

When('salvo a edição', () => {
  cy.get(element.SELECT_ATENDIDO_POR).select('Atendente');
  cy.tirarPrintEvidencia('us02-antes-salvar');
  cy.get(element.BOTAO_SALVAR).click();
  cy.aguardarCarregamento();
  cy.tirarPrintEvidencia('us02-depois-salvar');
});

When('cancelo a edição', () => {
  cy.get(element.BOTAO_CANCELAR).click();
});

Then('os campos Área, Subárea, Colaborador e Modalidade devem refletir os valores salvos', () => {
  cy.get(element.SELECT_AREA).should('not.have.value', '');
  cy.get(element.SELECT_SUBAREA).should('not.have.value', '');
  cy.get(element.SELECT_COLABORADOR).should('not.have.value', '');
  cy.get('input[name="bond[modality]"]:checked').should('have.length', 1);
});

Then('o campo Atendido por deve estar em branco ao abrir a edição', () => {
  cy.get(element.SELECT_ATENDIDO_POR).should('have.value', '');
});

Then('a atribuição deve exibir ao menos um ativo com tombo, descrição e status preenchidos', () => {
  cy.get(element.SELECT_TOMBO).eq(0).should('not.have.value', '');
  cy.get(element.SELECT_DESCRICAO_ATIVO).eq(0).should('not.have.value', '');
  cy.get(element.SELECT_STATUS_ATIVO).eq(0).should('not.have.value', '');
});

Then('a modalidade da atribuição deve estar salva como {string}', modalidadeEsperada => {
  cy.visit(urlEdicaoAtual);
  const seletor = modalidadeEsperada === 'Presencial'
    ? element.RADIO_MODALIDADE_PRESENCIAL
    : element.RADIO_MODALIDADE_HOME_OFFICE;
  cy.get(seletor).should('be.checked');
});

Then('o colaborador da atribuição deve estar salvo como {string}', colaboradorEsperado => {
  cy.visit(urlEdicaoAtual);
  cy.get(element.SELECT_COLABORADOR).find(':selected').should('have.text', colaboradorEsperado);
});

Then('o ativo atribuído deve constar na atribuição', () => {
  cy.visit(urlEdicaoAtual);
  cy.get('@tomboProvisionado').then(tombo => {
    cy.get(element.SELECT_TOMBO).then($selects => {
      const textos = [...$selects].map(el => el.options[el.selectedIndex]?.text.trim());
      expect(textos).to.include(tombo);
    });
  });
});

Then('a modalidade da atribuição deve permanecer com o valor original', () => {
  cy.visit(urlEdicaoAtual);
  cy.get(`input[name="bond[modality]"][value="${modalidadeOriginal}"]`).should('be.checked');
});

Then('devo ser redirecionado para a listagem de Atribuições', () => {
  cy.validarToast('atualizado com sucesso', 'sucesso');
  cy.url().should('eq', Cypress.config('baseUrl') + '/portal_service/bonds');
  cy.get('h1').should('have.text', 'Atribuições');
});

Then('o formulário de edição não deve ser submetido', () => {
  cy.url().should('eq', urlEdicaoAtual);
});


Then('a edição deve ser recusada com a mensagem {string}', mensagemEsperada => {
  cy.get(element.ALERTA_ERRO_FORMULARIO)
    .should('be.visible')
    .and('contain.text', mensagemEsperada);
  cy.get(element.SELECT_AREA).should('exist');
  cy.tirarPrintEvidencia('us02-edicao-recusada');
});

Then('a atribuição deve manter seus ativos vinculados', () => {
  cy.visit(urlEdicaoAtual);
  cy.get(element.SELECT_TOMBO).eq(0).should('not.have.value', '');
});

Then('o botão "Atribuir Ativo" deve continuar visível e habilitado', () => {
  cy.get(element.BOTAO_ATRIBUIR_ATIVO).should('be.visible').and('not.be.disabled');
});

Then('a atribuição não deve ficar com o mesmo ativo duplicado', () => {
  cy.visit(urlEdicaoAtual);
  cy.get(element.SELECT_TOMBO).then($selects => {
    const textos = [...$selects].map(el => el.options[el.selectedIndex]?.text.trim());
    const ocorrencias = textos.filter(t => t === tomboComparadoNaDuplicidade).length;
    expect(ocorrencias).to.eq(1);
  });
});
