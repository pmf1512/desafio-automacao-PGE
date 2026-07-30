Feature: US-04 - Relatório de Movimentação

  Scenario: Tela exibida com filtros de área e período visíveis
    Given acesso o relatório de Movimentação de Ativos
    Then os filtros de área e período devem estar visíveis

  Scenario: Consultar relatório de movimentação após criar uma atribuição
    Given crio uma atribuição de teste rastreável
    When acesso o relatório de Movimentação de Ativos
    And filtro a movimentação de hoje para a área da atribuição criada
    Then devo visualizar o ativo atribuído na lista de movimentações
    And as colunas obrigatórias da listagem devem estar visíveis
    And o cabeçalho de agrupamento por área e data deve ser exibido corretamente
    And o link de Gerar Relatório deve apontar para o PDF da consulta realizada

  Scenario: Consultar relatório de movimentação em período sem dados
    Given acesso o relatório de Movimentação de Ativos
    When preencho os filtros do relatório com um período sem movimentações
    And solicito a geração do relatório de movimentação
    Then devo visualizar a mensagem de ausência de movimentações
