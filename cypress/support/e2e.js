import './commands';
import 'cypress-mochawesome-reporter/register';

// A tela Ativos > Novo Ativo registra um handler global de `change` que mexe em
// #os e #label — dois elementos que NÃO existem naquela página. Qualquer change
// ali (selecionar o Tipo, por exemplo) estoura. O mesmo defeito aparece com duas
// mensagens diferentes, conforme o ramo do if: "Cannot read properties of null
// (reading 'disabled')" e "Cannot set properties of null (setting 'disabled')".
// Ver BUG de JS na tela de Ativos no BUGS.md.
//
// O Cypress derruba o teste ao detectar exceção não tratada da aplicação, o que
// é o comportamento correto e queremos manter. A exceção aqui é deliberadamente
// estreita — casa só com acesso a `disabled` em null, e só porque vem do módulo
// de Ativos, que está fora do escopo de teste (seção 1 do plano) e é usado
// apenas para provisionar massa. Qualquer outro erro de aplicação, inclusive nas
// telas de Atribuições que são o objeto real dos testes, continua derrubando.
const ERRO_JS_TELA_DE_ATIVOS = /Cannot (read|set) properties of null \((reading|setting) 'disabled'\)/;

Cypress.on('uncaught:exception', erro => !ERRO_JS_TELA_DE_ATIVOS.test(erro.message));
