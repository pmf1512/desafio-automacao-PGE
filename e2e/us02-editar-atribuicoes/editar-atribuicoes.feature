Feature: US-02 - Editar Atribuições

  Background:
    Given que acesso a edição de uma atribuição do colaborador Teste

  # Positivos

  Scenario: Todos os campos carregam corretamente ao abrir a edição
    Then os campos Área, Subárea, Colaborador e Modalidade devem refletir os valores salvos
    And o campo Atendido por deve estar em branco ao abrir a edição

  Scenario: Seção "Ativos da Atribuição" exibe tombo, descrição e status de cada ativo
    Then a atribuição deve exibir ao menos um ativo com tombo, descrição e status preenchidos

  Scenario: Alterar modalidade de trabalho e confirmar persistência após salvar
    When altero a modalidade para "Home Office"
    And salvo a edição
    Then a modalidade da atribuição deve estar salva como "Home Office"

  Scenario: Trocar colaborador para "Teste" e confirmar persistência
    When altero o colaborador para "Carlos Henrique Silva"
    And salvo a edição
    Then o colaborador da atribuição deve estar salvo como "Carlos Henrique Silva"
    When acesso novamente a mesma atribuição
    And altero o colaborador para "Teste"
    And salvo a edição
    Then o colaborador da atribuição deve estar salvo como "Teste"

  @ativo-provisionado
  Scenario: Remover ativo com status DISPONÍVEL e adicionar outro
    When altero o status do ativo vinculado para "DISPONÍVEL"
    And salvo a edição
    And acesso novamente a mesma atribuição
    And removo o ativo vinculado
    And atribuo o ativo provisionado
    And salvo a edição
    Then o ativo atribuído deve constar na atribuição

  # Falha por BUG-11 e BUG-12 (ver BUGS.md)
  @ativo-provisionado @bug @skip
  Scenario: Registrar defeito em ativo e substituir por novo
    When altero o status do ativo vinculado para "COM DEFEITO"
    And informo a observação do ativo "Defeito identificado em teste automatizado"
    And salvo a edição
    And acesso novamente a mesma atribuição
    And removo o ativo vinculado
    And atribuo o ativo provisionado
    And salvo a edição
    Then o ativo atribuído deve constar na atribuição

  @ativo-provisionado
  Scenario: Adicionar novo ativo a atribuição existente
    When atribuo o ativo provisionado
    And salvo a edição
    Then o ativo atribuído deve constar na atribuição

  Scenario: Cancelar edição descarta todas as alterações
    When altero a modalidade para "Home Office"
    And cancelo a edição
    Then a modalidade da atribuição deve permanecer com o valor original

  Scenario: Após salvar o sistema confirma a atualização da atribuição
    When altero a modalidade para "Home Office"
    And salvo a edição
    Then devo ser redirecionado para a listagem de Atribuições

  # Negativos

  Scenario: Tentar salvar sem Área preenchida
    When removo a seleção da Área
    And salvo a edição
    Then o formulário de edição não deve ser submetido
    And o campo Área deve indicar que é obrigatório

  # o formulário retorna com a mensagem de erro (BUG-07).
  Scenario: Tentar salvar sem nenhum ativo vinculado
    When removo todos os ativos vinculados
    And salvo a edição
    Then a edição deve ser recusada com a mensagem "Ativo não informado!"
    And a atribuição deve manter seus ativos vinculados

  # Técnicos

  # Falha esperada: é a evidência do BUG-01 (ver BUGS.md). Mantido
  # rodando de propósito, sem @skip, para que o screenshot da falha seja gerado.
  @bug
  Scenario: Botão "Atribuir Ativo" permanece visível e funcional após remover um ativo
    When removo o ativo vinculado
    Then o botão "Atribuir Ativo" deve continuar visível e habilitado

  Scenario: Sistema não permite adicionar o mesmo ativo duas vezes na mesma atribuição
    When tento atribuir novamente o mesmo ativo já vinculado à atribuição
    Then a atribuição não deve ficar com o mesmo ativo duplicado
