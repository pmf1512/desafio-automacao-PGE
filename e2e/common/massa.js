// Massa provisionada pelos hooks de e2e/common/comum.step.js e lida pelos steps
// que a consomem. Precisa ser legível de forma síncrona e isolada por cenário —
// por que não o alias do Cypress, ver "Repetibilidade" no PLANO_DE_TESTES.md.
// O isolamento vem do resetarMassa() no Before() global.
export const massa = {
  tomboProvisionado: undefined,
  tomboSecundarioProvisionado: undefined
};

export function resetarMassa() {
  massa.tomboProvisionado = undefined;
  massa.tomboSecundarioProvisionado = undefined;
}
