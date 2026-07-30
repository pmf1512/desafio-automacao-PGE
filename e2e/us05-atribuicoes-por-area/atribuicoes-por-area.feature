Feature: US-05 - Atribuições por Área

  Background:
    Given acesso o relatório de Atribuições por Área

  # Positivos

  Scenario: Tela exibida com filtros de Tipo, Área e Subárea visíveis
    Then os filtros de Tipo, Área e Subárea devem estar visíveis

  Scenario: Consultar relatório Sintético de uma área específica
    When seleciono o tipo "Sintético" para a área "CONSULTORIA"
    And solicito a geração do relatório
    Then devo visualizar o total de atribuições da área "CONSULTORIA"
    And todas as seções obrigatórias do resumo devem estar visíveis

  Scenario: Consultar relatório Analítico com detalhamento por subárea
    When seleciono o tipo "Analítico" para a área "CONSULTORIA"
    And solicito a geração do relatório
    Then devo visualizar a tabela de atribuições por subárea da área "CONSULTORIA"

  Scenario: Restringir o relatório Sintético também por Subárea
    When seleciono o tipo "Sintético" para a área "CONSULTORIA"
    And solicito a geração do relatório
    Then anoto o total de atribuições exibido
    When seleciono o tipo "Sintético" para a área "CONSULTORIA" e subárea "ANALISTAS"
    And solicito a geração do relatório
    Then o total de atribuições da subárea não deve ultrapassar o total da área

  Scenario: Gerar Relatório disponibiliza o PDF da consulta realizada
    When seleciono o tipo "Sintético" para a área "CONSULTORIA"
    And solicito a geração do relatório
    Then o link de Gerar Relatório deve apontar para o PDF com os filtros aplicados

  # Negativo

  Scenario: Área sem atribuições informa a ausência de dados
    When seleciono o tipo "Sintético" para a área sem atribuições cadastradas
    And solicito a geração do relatório
    Then o sistema deve informar que a área não possui atribuições
    And nenhuma seção do resumo deve ser exibida
