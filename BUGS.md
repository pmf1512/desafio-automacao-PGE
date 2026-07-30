# Registro de bugs — Inventário CTI (PGE-CE)

Defeitos encontrados durante a automação das 5 user stories do desafio. Complementa o [`PLANO_DE_TESTES.md`](./PLANO_DE_TESTES.md), que referencia estes bugs nas seções de cenários e de riscos.

Todos os 12 foram reproduzidos e confirmados no ambiente. Onde a reverificação divergiu do registro original, a entrada traz uma linha **Revisão** explicando a correção.

## Índice

| ID | Título | Severidade | Origem |
|---|---|---|---|
| BUG-01 | Botão "Atribuir Ativo" escondido ao abrir a edição e após remover ativo | Alto | US-02 |
| BUG-02 | `id` duplicado nos campos de ativo com mais de um item vinculado | Médio | Reconhecimento |
| BUG-03 | Filtro de Subárea não depende da Área selecionada | Baixo | Reconhecimento |
| BUG-04 | "Subárea"/"Sem Colaborador" travam o formulário silenciosamente | Alto | US-01 |
| BUG-05 | Descrição/Status são gravados sempre na última linha de ativo | Alto | US-01 |
| BUG-06 | Combo de Tombo oferece ativo que o servidor recusa | Médio | US-01 |
| BUG-07 | Recusa responde na mesma URL do sucesso, com mensagem técnica | Médio | US-01 |
| BUG-08 | Remover ativo não o devolve ao combo — fica órfão e indisponível | Alto | US-01 |
| BUG-09 | Edição carrega "Atendido por" em branco e trava o Salvar | Médio | US-01 |
| BUG-10 | Grafia do status divergente entre opção estática e injetada por AJAX | Baixo | US-01 |
| BUG-11 | Status "COM DEFEITO" apaga o vínculo do ativo e reporta sucesso | Alto | US-02 |
| BUG-12 | Remover linha órfã e atribuir outro ativo devolve HTTP 500 | Alto | US-02 |

## Detalhamento

**BUG-01**
Título: Botão "Atribuir Ativo" fica escondido ao abrir a edição, e continua escondido após remover um ativo
Encontrado em: US-02 — cenário "Adicionar novo ativo a atribuição existente"
Passos para reproduzir:
1. Acessar a edição de uma atribuição com ativo vinculado
2. Observar o botão "Atribuir Ativo" ao carregar a tela (já está escondido, sem remover nada)
3. Remover o ativo existente
4. Tentar clicar em "Atribuir Ativo"

Resultado atual: o botão nasce escondido no carregamento (um `change` em campo de ativo o revela) e continua escondido depois da remoção — o clique funciona e a linha é adicionada, mas o botão não fica visível para o usuário.
Resultado esperado: visível ao carregar a edição e após remover um ativo.
Severidade: Alto
Evidência: screenshot gerado automaticamente pela falha do teste em `cypress/screenshots/` — o cenário falha de propósito na suíte, então a imagem é regerada a cada execução (pasta não versionada)

**BUG-02**
Título: `id` duplicado nos campos de ativo quando a atribuição tem mais de um item vinculado
Encontrado em: reconhecimento da tela Atribuições > Ações > Editar
Passos para reproduzir:
1. Acessar a edição de uma atribuição com dois ou mais ativos
2. Inspecionar o HTML dos campos Tombo, Descrição e Status de cada linha

Resultado atual: todas as linhas reutilizam os mesmos `id` (`set_tombo`, `set_description`, `set_status`), violando a unicidade do HTML e impedindo seletores por `id`.
Resultado esperado: identificadores únicos por linha, ainda que os `name` já incluam índice.
Severidade: Médio
Evidência: inspeção de DOM durante o mapeamento de seletores

**BUG-03**
Título: Filtro de Subárea não é dependente da Área selecionada na tela Atribuições por Área
Encontrado em: reconhecimento da tela Relatórios > Atribuições por Área
Passos para reproduzir:
1. Acessar Relatórios > Atribuições por Área
2. Selecionar uma Área específica (ex.: CONSULTORIA)
3. Abrir o combo de Subárea

Resultado atual: o combo lista as subáreas de todas as áreas do sistema (139 opções), sem filtrar pela área escolhida.
Resultado esperado: listar apenas as subáreas da área selecionada, como faz a tela Nova Atribuição.
Severidade: Baixo
Evidência: inspeção de DOM durante o mapeamento de seletores

**BUG-04**
Título: Não é possível salvar atribuição sem colaborador — "Subárea" e "Sem Colaborador" travam o formulário silenciosamente
Encontrado em: US-01 — cenário "Cadastro para subárea sem colaborador definido"
Passos para reproduzir:
1. Acessar Atribuições > Nova Atribuição
2. Selecionar Área `CONSULTORIA` e Subárea `ANALISTAS`
3. Preencher "Atendido por" e Modalidade
4. Marcar o radio **Subárea** (ou **Sem Colaborador**) em vez de "Colaborador"
5. Clicar em "Atribuir Ativo" e selecionar um tombo
6. Clicar em "Salvar"

Resultado atual: nada acontece — a página fica em `/portal_service/bonds/new`, sem mensagem, sem balão de validação e sem erro no console. Ao marcar "Subárea", só o texto do Select2 muda (`#select2-collaborators-container` mostra `SUBAREA`, ou `SEM USUÁRIO`); o `<select id="collaborators" name="bond[user_id]">` real segue `required` com `value=""`. O único `:invalid` do formulário é `#collaborators` (`validationMessage` "Selecione um item da lista."), e o navegador bloqueia o submit. Como o Select2 marca o `<select>` nativo com `aria-hidden="true"` e `tabindex="-1"`, o Chrome não consegue focá-lo para exibir o balão — daí o silêncio.
Resultado esperado: ao escolher "Subárea" ou "Sem Colaborador", o campo Colaborador deve deixar de ser obrigatório (ou receber o valor correspondente), permitindo salvar sem vínculo. Em qualquer bloqueio, o usuário precisa de mensagem visível.
Severidade: Alto — inviabiliza o cadastro sem colaborador, e falhar em silêncio faz o usuário concluir que o sistema travou. O mesmo formulário com "Colaborador" preenchido salva normalmente, o que isola a causa no campo Colaborador.
Evidência: reproduzido manualmente no navegador, fora do Cypress. O screenshot da falha automatizada não foi preservado e o cenário está `@skip`, então não é regerado — para reproduzir a imagem, remover a tag e executar a US-01.

**BUG-05**
Título: Ao trocar o Tombo, o sistema preenche Descrição/Status sempre da ÚLTIMA linha de ativo, não da linha alterada
Encontrado em: US-01 — cenário "Vincular múltiplos ativos na mesma atribuição"
Passos para reproduzir:
1. Acessar Nova Atribuição e preencher os dados obrigatórios
2. Clicar em "Atribuir Ativo" duas vezes, criando duas linhas
3. Selecionar um Tombo na **primeira** linha
4. Observar Descrição e Status das duas linhas

Resultado atual: Descrição e Status do ativo escolhido são gravados na **segunda** (última) linha, e a primeira — a que foi alterada — fica em branco. O handler do `change` termina em `$(".add_ativo #set_description").last().html(...)` e `$(".add_ativo #set_status").last().html(...)`, escrevendo sempre em `.last()` em vez da linha que disparou o evento. Ao salvar, o servidor recusa com "Status é obrigatório(a)" / "Bond asset status não pode ficar em branco".
Resultado esperado: preencher na mesma linha cujo Tombo mudou, permitindo montar as linhas em qualquer ordem e corrigir uma linha anterior.
Severidade: Alto — só é possível cadastrar múltiplos ativos preenchendo o Tombo de cada linha enquanto ela é a última; ajustar uma linha anterior corrompe silenciosamente outra.
Impacto na automação: a automação preenche uma linha por vez, sempre a última, e aguarda `GET /portal_service/listing_assets.json` antes de adicionar a próxima (`selecionarTombo()`).
Evidência: [`docs/evidencias/evidencia-bug-05.png`](./docs/evidencias/evidencia-bug-05.png) — Tombo `TST05` selecionado na primeira linha, com Descrição e Status gravados na segunda; reproduzido manualmente e handler inspecionado via `jQuery._data(select, 'events')`

**BUG-06**
Título: Combo de Tombo oferece ativo que o servidor recusa como "já está vinculado"
Encontrado em: US-01 — investigação do cenário "Vincular múltiplos ativos na mesma atribuição"
Passos para reproduzir:
1. Acessar Nova Atribuição e abrir o combo de Tombo
2. Selecionar `TST05` (presente na lista)
3. Preencher o restante e clicar em "Salvar"

Resultado atual: recusado com "Bond asset asset Este Ativo já está vinculado!". O `TST05` está vinculado ao bond 160 (Carlos Henrique Silva) e continua sendo oferecido, enquanto outros já vinculados (`TST001`, `TST002`, `TST004`, `TST10`, `TST11`) são corretamente omitidos — o filtro de disponibilidade existe, mas não cobre todos os casos.
Resultado esperado: listar apenas ativos disponíveis; se houver estado em que o vínculo é permitido, explicar a recusa ao usuário.
Severidade: Médio
Evidência: `TST05` entre as opções de `#set_tombo`, visível em [`docs/evidencias/evidencia-bug-06.png`](./docs/evidencias/evidencia-bug-06.png); `bonds?q[bond_asset_asset_id_eq]=3300` retorna o vínculo existente

**BUG-07**
Título: Recusa do servidor responde na mesma URL do sucesso, com mensagem em linguagem de desenvolvedor
Encontrado em: US-01 — investigação do cenário "Vincular múltiplos ativos na mesma atribuição"
Passos para reproduzir:
1. Acessar Nova Atribuição e preencher tudo com um ativo já vinculado (`TST05`, ver BUG-06)
2. Clicar em "Salvar"

Resultado atual: HTTP 200 e a URL passa a ser `/portal_service/bonds` — a do POST, sem `/new`, **idêntica à do sucesso** —, com o formulário re-renderizado e a mensagem "Bond asset asset Este Ativo já está vinculado!" no topo. A mensagem existe, mas expõe o nome interno do modelo em vez de linguagem de usuário. O mesmo vale para "Status é obrigatório(a)" e "Ativo não informado!".
Resultado esperado: resposta distinguível do sucesso (URL própria ou status HTTP adequado) e mensagem em linguagem de usuário.
Severidade: Médio — o usuário recebe a mensagem, mas em linguagem técnica; a indistinguibilidade por URL afeta principalmente automação e integrações. **Revisão:** o registro original afirmava que parte das recusas voltava sem mensagem alguma, o que elevava a severidade para Alto. Na reverificação, quatro caminhos de recusa (cadastro sem ativo, edição sem ativo, ativo já vinculado e status em branco) exibiram mensagem em todos os casos — a variante silenciosa não foi reproduzida e a severidade foi rebaixada.
Impacto na automação: validar sucesso só por URL gerava **falso positivo** — `a atribuição deve ser salva com sucesso` passava com o cadastro recusado; passou a exigir que o formulário não esteja mais na tela (`#set_area` inexistente). O espelho apareceu nos cenários negativos sem ativo: a URL `/bonds/new` só serve como critério quando o bloqueio é da validação nativa (Área, Subárea, Modalidade); sem ativo o submit acontece e a recusa é do servidor, na URL do POST — a asserção estava errada, não o sistema. Ambos passaram a validar a mensagem `Ativo não informado!` e a ausência do registro. Na Edição é igual, em `/portal_service/bonds/<id>` (URL do PATCH), preservando os ativos já vinculados.
Evidência: `POST /portal_service/bonds` → 200 com URL `/portal_service/bonds`, alerta "Bond asset asset Este Ativo já está vinculado!" e registro ausente da listagem filtrada por "Teste"

**BUG-08**
Título: Remover o ativo de uma atribuição não devolve o ativo ao combo de Tombo — ele fica órfão e indisponível
Encontrado em: US-01 — tentativa de liberar massa de teste durante a investigação
Passos para reproduzir:
1. Editar uma atribuição com ativo vinculado (ex.: bond 443, com `TST08` e `TST09`)
2. Clicar em "Remover" na linha do ativo e salvar
3. Confirmar que perdeu o vínculo: `bonds?q[bond_asset_asset_id_eq]=<id>` retorna "NENHUM RESULTADO ENCONTRADO!"
4. Abrir Nova Atribuição e procurar esse tombo no combo

Resultado atual: o ativo perde o vínculo mas **não volta a ser oferecido** no combo. Fica em limbo: sem atribuição e indisponível para uma nova. Confirmado com `TST09`.
Resultado esperado: ao ser desvinculado, retornar ao pool de disponíveis.
Severidade: Alto — combinado ao BUG-06, o pool só encolhe: cada atribuição consome um ativo de forma irreversível pela interface. É a causa direta de a suíte não ser repetível sem reposição manual de massa (ver Riscos).
Evidência: `bonds?q[bond_asset_asset_id_eq]=3304` sem resultados após a remoção, e `TST09` ausente das opções de `#set_tombo`

**BUG-09**
Título: Tela de Edição carrega "Atendido por" em branco e trava o Salvar
Encontrado em: US-01 — tentativa de editar o bond 443 durante a investigação
Passos para reproduzir:
1. Criar uma atribuição preenchendo "Atendido por" com "Atendente"
2. Reabrir em Atribuições > Ações > Editar
3. Observar o campo e clicar em "Salvar" sem tocar nele

Resultado atual: o campo volta em branco ("Selecione ..."), embora tenha sido informado no cadastro. Sendo obrigatório, o navegador bloqueia a submissão e o Salvar não faz nada até o usuário perceber e preencher de novo.
Resultado esperado: carregar com o valor gravado no registro.
Severidade: Médio — afeta toda edição de atribuição (US-02) e é mais um caso de botão que "não responde" sem explicação.
Evidência: `#attended` com `value=""` e `validationMessage` "Selecione um item da lista." ao abrir `/portal_service/bonds/443/edit`

**BUG-10**
Título: Grafia do status divergente entre a opção estática e a injetada pelo AJAX do Tombo ("VÍNCULADO" x "VINCULADO")
Encontrado em: US-01 — investigação do cenário "Vincular múltiplos ativos na mesma atribuição"
Passos para reproduzir:
1. Acessar Nova Atribuição, preencher os obrigatórios e clicar em "Atribuir Ativo"
2. Ler as opções do combo Status (renderizadas pelo servidor)
3. Selecionar um Tombo e aguardar a resposta de `listing_assets.json`
4. Ler as opções do mesmo combo novamente

Resultado atual: antes do AJAX as opções são `Status`, `VÍNCULADO`, `VÍNCULADO EM USO` (Í = U+00CD); depois do AJAX o combo é substituído por `VINCULADO EM USO`, `VINCULADO` (I = U+0049), sem acento e sem o placeholder. A mesma tela exibe as duas grafias conforme o AJAX ter rodado ou não; a tela de Edição usa a grafia acentuada.
Resultado esperado: grafia única em todo o sistema, entre opções estáticas e injetadas.
Severidade: Baixo
Impacto na automação: o cenário "Após salvar os ativos aparecem como atribuídos no inventário" compara o status gravado via AJAX (sem acento) com o exibido na edição (estático, com acento) e falhava por isso. A comparação passou a ignorar acentuação, validando a regra — o ativo consta como vinculado em uso — sem fixar no teste uma das grafias.
Evidência: codePoints capturados nas duas fases — `[86, 205, 78]` estático e `[86, 73, 78]` após o AJAX
**Revisão:** o registro original descrevia a divergência como "cadastro sem acento x edição com acento". A reverificação mostrou que as opções estáticas das duas telas são acentuadas — a divergência real é entre opção estática e opção injetada pelo AJAX.

**BUG-11**
Título: Salvar ativo com status "COM DEFEITO" apaga o vínculo do ativo e reporta sucesso
Encontrado em: US-02 — cenário "Registrar defeito em ativo e substituir por novo"
Passos para reproduzir:
1. Abrir a edição de uma atribuição íntegra (ativo com tombo e status preenchidos)
2. Alterar o status do ativo para `COM DEFEITO` e preencher a observação do ativo
3. Reselecionar "Atendido por" (obrigatório, ver BUG-09) e clicar em "Salvar"
4. Reabrir a mesma atribuição

Resultado atual: o servidor responde 302 e a aplicação exibe o growl "Vinculo de Teste, atualizado com sucesso!". Ao reabrir, o **tombo está vazio** e só o status `COM DEFEITO` permanece: o `asset_id` foi descartado na gravação. A atribuição fica sem ativo vinculado e com uma **linha órfã** (status preenchido, tombo vazio). Confirmado no registro 532, que antes tinha o ativo `QA-PAM-1785386826825` com status `VÍNCULADO EM USO`.
Resultado esperado: registrar defeito deve preservar o vínculo — o status é atributo do vínculo, não substituto dele. Se a regra for desvincular, a atribuição não pode ficar com linha órfã e o usuário precisa ser avisado.
Severidade: Alto — corrompe o registro silenciosamente, com mensagem de sucesso, no fluxo que a própria tela oferece. Efeito colateral grave: o registro fica **impossível de salvar** a partir daí, porque a linha órfã faz toda submissão ser recusada com "Bond asset asset é obrigatório(a)" (HTTP 200, formulário re-renderizado). A mensagem ainda usa o nome interno do modelo.
Evidência: transição de estado registrada em diagnóstico dirigido (tombo preenchido antes do save, vazio depois). O screenshot da falha do cenário não foi preservado e o cenário está `@skip` (ver registro de escopo ao final), então não é regerado na execução da suíte.

**BUG-12**
Título: Remover a linha órfã e atribuir outro ativo devolve HTTP 500
Encontrado em: US-02 — cenário "Registrar defeito em ativo e substituir por novo", etapa seguinte ao BUG-11
Passos para reproduzir:
1. Partir de uma atribuição com linha órfã (resultado do BUG-11)
2. Clicar em "Remover" na linha órfã
3. Clicar em "Atribuir Ativo", selecionar um tombo disponível e o status `VÍNCULADO EM USO`
4. Reselecionar "Atendido por" e clicar em "Salvar"

Resultado atual: o servidor responde **HTTP 500** e o formulário sai da tela. Ao reabrir, a substituição não foi aplicada: a linha órfã continua (status `COM DEFEITO`, tombo vazio) e o ativo novo não foi vinculado. Confirmado no registro 533, com o ativo `QA-PAM-1785406438174` selecionado em tela antes do save.
Resultado esperado: gravar a substituição, ou recusá-la com mensagem clara — nunca erro 500.
Severidade: Alto — é o único caminho da interface para recuperar uma atribuição afetada pelo BUG-11, e falha com erro de servidor. Combinados, os dois deixam o registro irrecuperável pela UI.
Evidência: código de resposta capturado na submissão (`POST /portal_service/bonds/533` → 500) e estado do registro conferido após reabrir

Registro de escopo: o cenário que reproduz BUG-11 e BUG-12 permanece `@skip` na suíte, porque cada execução corrompe uma atribuição de forma irrecuperável pela interface. Foi executado sob demanda para produzir esta documentação.
