import {HttpErrorResponse} from '@angular/common/http';

/**
 * Extrai uma mensagem legível de um erro da API (DRF): `detail`, `error`,
 * erros por campo (`{campo: ["msg"]}`) ou corpo em texto simples.
 */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof HttpErrorResponse)) return fallback;
  if (error.status === 0) return 'Não foi possível conectar ao servidor.';

  const body = error.error;
  if (typeof body === 'string' && body.trim()) return body;
  if (!body || typeof body !== 'object') return fallback;
  if (typeof body.detail === 'string') return body.detail;
  if (typeof body.error === 'string') return body.error;

  const fieldMessages = Object.entries(body)
    .map(([field, messages]) => {
      const text = Array.isArray(messages) ? messages.join(' ') : String(messages);
      return field === 'non_field_errors' ? text : `${field}: ${text}`;
    });
  return fieldMessages.length ? fieldMessages.join(' | ') : fallback;
}
