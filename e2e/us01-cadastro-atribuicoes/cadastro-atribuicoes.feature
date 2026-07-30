Feature: US-01 - Cadastro de Atribuições

  Background:
    Given que acesso a tela de Nova Atribuição

  # Positivos

  # @ativo-provisionado: cada execução recebe um ativo novo em vez de disputar o
  # tombo fixo da fixture, que é consumido na 1ª rodada e não volta (BUG-08).
  @ativo-provisionado
  Scenario: Cadastro completo com colaborador Teste e modalidade Presencial
    When preencho a atribuição completa para o colaborador "Teste" com modalidade "Presencial"
    And salvo a atribuição
    Then a atribuição deve ser salva com sucesso

  # Falha por BUG-04 (ver BUGS.md)
  @bug @skip @ativo-provisionado
  Scenario: Cadastro para subárea sem colaborador definido
    When preencho a atribuição vinculando-a à Subárea, sem colaborador definido
    And salvo a atribuição
    Then a atribuição deve ser salva com sucesso

  Scenario: Campo Pacote Office aparece ao marcar a checkbox
    When marco a checkbox "Utilizará Pacote Office?"
    Then o campo de seleção do Pacote Office deve ficar habilitado

  @ativo-provisionado @ativo-secundario-provisionado
  Scenario: Vincular múltiplos ativos na mesma atribuição
    When preencho os dados obrigatórios da atribuição
    And vinculo mais de um ativo à atribuição
    And salvo a atribuição
    Then a atribuição deve ser salva com sucesso
    And todos os ativos vinculados devem constar na atribuição

  @ativo-provisionado
  Scenario: Cancelar descarta os dados sem salvar
    When preencho a atribuição completa para o colaborador "Teste" com modalidade "Presencial"
    And cancelo o cadastro da atribuição
    Then devo retornar à listagem de Atribuições sem que o registro seja criado

  @smoke @ativo-provisionado
  Scenario: Sistema Operacional é salvo corretamente junto com a atribuição
    When preencho a atribuição completa para o colaborador "Teste" com modalidade "Presencial"
    And salvo a atribuição
    Then o Sistema Operacional informado deve estar salvo na atribuição

  @ativo-provisionado
  Scenario: Observações opcionais são salvas e exibidas na listagem
    When preencho a atribuição completa para o colaborador "Teste" com modalidade "Presencial"
    And salvo a atribuição
    Then a observação informada deve ser exibida na listagem de Atribuições

  @ativo-provisionado
  Scenario: Após salvar os ativos aparecem como atribuídos no inventário
    When preencho a atribuição completa para o colaborador "Teste" com modalidade "Presencial"
    And salvo a atribuição
    Then o ativo vinculado deve constar com status "VINCULADO EM USO" na atribuição

  # Negativos

  Scenario: Tentar salvar sem preencher Área
    When tento salvar a atribuição sem selecionar a Área
    Then o formulário não deve ser submetido
    And o campo Área deve indicar que é obrigatório

  Scenario: Tentar salvar sem preencher Subárea
    When tento salvar a atribuição sem selecionar a Subárea
    Then o formulário não deve ser submetido
    And o campo Subárea deve indicar que é obrigatório

  # o formulário é re-renderizado com a mensagem de erro (ver BUG-07).
  Scenario: Tentar salvar sem adicionar nenhum ativo
    When preencho os dados obrigatórios da atribuição
    And salvo a atribuição
    Then o cadastro deve ser recusado com a mensagem "Ativo não informado!"
    And a atribuição não deve ser criada

  Scenario: Campo Pacote Office não aparece sem marcar a checkbox
    Then o campo de seleção do Pacote Office deve estar desabilitado

  Scenario: Tentar salvar sem selecionar modalidade de trabalho
    When preencho os dados obrigatórios da atribuição
    And removo a seleção de Modalidade
    And salvo a atribuição
    Then o formulário não deve ser submetido

  # Técnicos

  @ativo-provisionado
  Scenario: Duplo clique em Salvar não cria atribuições duplicadas
    When preencho a atribuição completa para o colaborador "Teste" com modalidade "Presencial"
    And clico duas vezes seguidas no botão Salvar
    Then apenas uma atribuição deve ser criada com a observação informada

  @ativo-provisionado
  Scenario: Voltar pelo navegador após salvar não reapresenta o formulário preenchido
    When preencho a atribuição completa para o colaborador "Teste" com modalidade "Presencial"
    And salvo a atribuição
    And volto pelo navegador
    Then a tela de Nova Atribuição deve ser apresentada em branco, sem os dados já enviados
