/** Erro de preenchimento, mostrado ao lado do campo que o causou. */
export interface ErroCampo { campo: string; mensagem: string }

export const MAX_DEPENDENTES = 20;

/** Regra comum a todas as calculadoras: dependentes é um inteiro de 0 a 20. */
export function validarDependentes(dependentes: number): ErroCampo[] {
  if (Number.isInteger(dependentes) && dependentes >= 0 && dependentes <= MAX_DEPENDENTES) return [];
  return [{ campo: 'dependentes', mensagem: `Informe um número de dependentes entre 0 e ${MAX_DEPENDENTES}.` }];
}
