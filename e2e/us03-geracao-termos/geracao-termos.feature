Feature: US-03 - Geração de Termos

  Background:
    Given seleciono a primeira atribuição do colaborador Teste
    And marco o checkbox dessa atribuição

  # Positivos

  Scenario: Abrir modal ao selecionar atribuição e clicar em Gerar Termos
    When clico em Gerar Termos
    Then o modal de Gerar Termos deve estar visível

  Scenario: Selecionar tipo Responsabilidade e confirmar geração do PDF
    When clico em Gerar Termos
    And seleciono o tipo "Responsabilidade"
    And clico em Gerar
    Then uma nova aba deve ser aberta com o termo de responsabilidade

  Scenario: Selecionar tipo Empréstimo e confirmar geração do PDF
    When clico em Gerar Termos
    And seleciono o tipo "Empréstimo"
    And clico em Gerar
    Then uma nova aba deve ser aberta com o termo de empréstimo

  Scenario: Fechar modal pelo ícone X sem gerar documento
    When clico em Gerar Termos
    And fecho o modal pelo ícone X
    Then o modal de Gerar Termos não deve estar mais visível
    And nenhuma nova aba deve ser aberta

  Scenario: Confirmar que selecionar um tipo desmarca o outro automaticamente
    When clico em Gerar Termos
    And seleciono o tipo "Responsabilidade"
    And seleciono o tipo "Empréstimo"
    Then apenas o tipo "Empréstimo" deve estar selecionado

  # Negativos

  Scenario: Botão Gerar indisponível sem tipo selecionado
    When clico em Gerar Termos
    And clico em Gerar sem selecionar um tipo
    Then nenhuma nova aba deve ser aberta

  Scenario: Comportamento ao tentar acessar Gerar Termos sem selecionar nenhuma atribuição
    Given nenhuma atribuição está selecionada na listagem
    When clico em Gerar Termos
    And seleciono o tipo "Responsabilidade"
    And clico em Gerar
    Then nenhuma nova aba deve ser aberta

  # Técnicos

  Scenario: Dados exibidos na tela da atribuição correspondem ao tipo de termo gerado
    When clico em Gerar Termos
    And seleciono o tipo "Responsabilidade"
    And clico em Gerar
    Then a nova aba deve corresponder à atribuição e ao tipo de termo selecionados
