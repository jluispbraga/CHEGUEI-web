import {ValidatorFn, Validators} from '@angular/forms';

/** Mesmo mínimo do MinimumLengthValidator padrão do Django usado pela API. */
export const PASSWORD_MIN_LENGTH = 8;

/** Senha obrigatória na criação; na edição só é validada se for preenchida. */
export function passwordValidators(isNew: boolean): ValidatorFn[] {
  const validators = [Validators.minLength(PASSWORD_MIN_LENGTH)];
  return isNew ? [Validators.required, ...validators] : validators;
}

/** Remove a senha vazia do corpo para não sobrescrevê-la na edição. */
export function withoutEmptyPassword<B extends { password?: string | null }>(body: B): B {
  const {password, ...rest} = body;
  return (password ? body : rest) as B;
}
