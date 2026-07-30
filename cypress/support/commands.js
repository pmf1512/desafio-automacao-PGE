// ***********************************************
// Comandos customizados para automação do sistema
// Inventário CTI - PGE-CE
// ***********************************************

// --- Autenticação e navegação geral ---

Cypress.Commands.add('login', (email, senha) => {
  cy.visit('/admins/sign_in');
  cy.get('#admin_email').type(email);
  cy.get('#admin_password').type(senha, { log: false });
  cy.get('input[type="submit"][name="commit"]').click();
});

Cypress.Commands.add('loginComCredenciaisValidas', () => {
  cy.login(Cypress.env('USER_EMAIL'), Cypress.env('USER_PASSWORD'));
});

Cypress.Commands.add('aguardarCarregamento', () => {
  // A aplicação é server-rendered (full reload a cada ação) e não tem spinner
  // client-side. Fica como no-op até existir um indicador real de carregamento.
  cy.get('[data-testid="TODO-loading-spinner"]', { timeout: 10000 }).should('not.exist');
});

// Valida o growl (bootstrap-growl) da aplicação. Vale para o login e também
// para os fluxos de Atribuições, que emitem growl de sucesso ao salvar e ao
// editar. O texto interpola o nome do colaborador, então passe apenas o trecho
// estável da mensagem — a asserção é por `contain.text`, não igualdade. Isso
// também é necessário porque o `×` do botão de fechar faz parte do textContent
// do growl. O growl é transitório (position: fixed, some sozinho): valide-o
// logo após a ação, antes de qualquer navegação.
Cypress.Commands.add('validarToast', (mensagem, tipo) => {
  const classeTipo = tipo === 'sucesso' ? 'alert-success' : 'alert-danger';
  cy.get(`.bootstrap-growl.${classeTipo}`)
    .should('be.visible')
    .and('contain.text', mensagem);
});

Cypress.Commands.add('tirarPrintEvidencia', nome => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  cy.screenshot(`${nome}-${timestamp}`);
});

// --- Navegação entre módulos ---

Cypress.Commands.add('navegarParaAtribuicoes', () => {
  cy.visit('/portal_service/bonds');
});

// rota: 'index' (Movimentação de Ativos) ou 'assignments_by_area' (Atribuições por Área)
Cypress.Commands.add('navegarParaRelatorios', rota => {
  cy.visit(`/portal_service/reports/${rota}`);
});

// --- Provisionamento de massa ---

// Cria um ativo novo, exclusivo desta execução, e devolve o tombo gerado.
//
// Por que provisionar em vez de reaproveitar um ativo do ambiente: cada
// atribuição consome o ativo permanentemente (o BUG-08 impede devolvê-lo ao
// pool), e não há como descobrir com segurança um ativo livre a partir da tela —
// o combo de Tombo da edição oferece inclusive ativos já vinculados, que o
// servidor recusa depois com "Este Ativo já está vinculado!". Garimpar um ativo
// livre exigiria replicar a regra de disponibilidade dentro do teste; criar o
// próprio ativo torna a pré-condição verdadeira por construção, sem o teste
// precisar conhecer essa regra.
//
// IMPORTANTE: chamar ANTES de abrir o formulário que exibe o combo de Tombo. As
// opções do combo são renderizadas no carregamento da página, então um ativo
// criado com a tela já aberta não aparece na lista.
//
// O módulo de Ativos está fora do escopo de teste (seção 1 do PLANO_DE_TESTES.md):
// aqui ele é usado só como preparação de dados, nunca como objeto de validação.
Cypress.Commands.add('criarAtivoParaTeste', () => {
  const tombo = `QA-PAM-${Date.now()}`;
  cy.visit('/portal_service/listing_assets/new');
  cy.get('#type').select('CAMERA');
  cy.get('#asset_brand').type('QA AUTOMACAO');
  cy.get('#asset_model').type('MASSA DE TESTE');
  cy.get('#asset_serial').type(tombo);
  cy.get('#asset_tombo').type(tombo);
  cy.get('#asset_acquisition_id').select('00/0001');
  cy.get('input[type="submit"][name="commit"]').click();
  // Sai de /new ao gravar; se o cadastro fosse recusado, o formulário
  // permaneceria na tela e o teste falharia aqui, e não lá na frente.
  cy.url().should('include', '/portal_service/listing_assets').and('not.include', '/new');
  return cy.wrap(tombo);
});

// --- Ações reutilizadas entre USs ---

// Usado em US-02 e US-03: filtra a listagem pelo colaborador "Teste" e deixa
// posicionado na primeira atribuição resultante (mitiga o risco de ambiente de
// QA compartilhado — ver PLANO_DE_TESTES.md). O que fazer com essa primeira
// linha (abrir edição, marcar checkbox etc.) fica a critério de cada US, já que
// as ações finais são diferentes entre elas.
Cypress.Commands.add('selecionarPrimeiraAtribuicao', () => {
  cy.visit('/portal_service/bonds');
  cy.get('#q_user_id_eq').select('Teste', { force: true }); // idem Select2, ver preencherColaboradorEModalidade
  cy.aguardarCarregamento(); // filtro dispara reload da página (onchange="this.form.submit()")
});

// Usado em US-04: cria uma atribuição a partir de cypress/fixtures/atribuicoes.json
// e devolve o tombo do ativo usado, para o teste conferir depois no relatório de
// Movimentação. A observação identifica o registro como gerado por esta automação
// (distinguindo de registros de outros processos/pessoas já existentes no ambiente).
Cypress.Commands.add('criarAtribuicaoRastreavel', () => {
  // O ativo é provisionado ANTES de abrir o formulário: o combo de Tombo é montado
  // no carregamento da página, e o tombo fixo da fixture é consumido na primeira
  // execução sem voltar ao pool (BUG-08), o que tornava esta pré-condição
  // irrepetível.
  return cy.criarAtivoParaTeste().then(tombo => {
    cy.fixture('atribuicoes').then(({ novaAtribuicao }) => {
      const seletorModalidade = novaAtribuicao.modalidade === 'Presencial'
        ? '#bond_modality_presencial'
        : '#bond_modality_home_office';

      cy.visit('/portal_service/bonds/new');
      cy.intercept('GET', '/portal_service/subareas.json*').as('carregarSubareas');
      cy.get('#set_area').select(novaAtribuicao.area);
      cy.wait('@carregarSubareas'); // subárea recarrega via AJAX ao trocar a área
      cy.get('#resp_subarea').select(novaAtribuicao.subarea);
      cy.get('#bond_employee_type_colaborador').check();
      // Collaborators e Tombo são <select> nativos escondidos pelo Select2, que
      // desenha seu próprio widget por cima — o valor é aplicado corretamente no
      // elemento nativo mesmo sem clicar na UI do Select2; force só pula a
      // checagem de "coberto por outro elemento".
      cy.get('#collaborators').select(novaAtribuicao.colaborador, { force: true });
      cy.get('#attended').select('Atendente');
      cy.get(seletorModalidade).check();
      cy.get('#so').select(novaAtribuicao.so, { force: true }); // idem Select2
      cy.get('#btn_asset').click();
      cy.intercept('GET', '/portal_service/listing_assets.json*').as('carregarAtivo');
      cy.get('select[name*="[asset_id]"]').select(tombo, { force: true }); // idem Select2
      cy.wait('@carregarAtivo'); // é a resposta desse AJAX que preenche Descrição/Status da linha
      cy.get('#bond_observation').type(novaAtribuicao.observacao);
      cy.get('input[type="submit"][name="commit"]').click();
      // Só a URL não distingue sucesso de recusa: o servidor responde 200
      // re-renderizando o formulário na própria URL do POST (BUG-07). Se a
      // pré-condição falhar, precisa falhar aqui — e não lá na frente, na
      // asserção do relatório.
      cy.url().should('include', '/portal_service/bonds').and('not.include', '/new');
      cy.get('#set_area').should('not.exist');
    });

    // Encadeado, e não `return tombo`: devolver valor síncrono depois de enfileirar
    // comandos cy faz o Cypress abortar com "mixing up async and sync code".
    return cy.wrap(tombo, { log: false });
  });
});
