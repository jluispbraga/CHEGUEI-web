import {AbstractControl, ValidationErrors, ValidatorFn} from '@angular/forms';

const CNPJ_LENGTH = 14;
const FIRST_DIGIT_WEIGHTS = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const SECOND_DIGIT_WEIGHTS = [6, ...FIRST_DIGIT_WEIGHTS];

export function onlyDigits(value: string | null | undefined): string {
  return (value ?? '').replace(/\D/g, '');
}

function checkDigit(digits: string, weights: number[]): string {
  const remainder = weights.reduce((sum, weight, i) => sum + Number(digits[i]) * weight, 0) % 11;
  return remainder < 2 ? '0' : String(11 - remainder);
}

/** Mesma regra de dígitos verificadores aplicada pela API (registration/validators.py). */
export function isValidCnpj(digits: string): boolean {
  if (digits.length !== CNPJ_LENGTH || /^(\d)\1+$/.test(digits)) return false;
  const first = checkDigit(digits, FIRST_DIGIT_WEIGHTS);
  const second = checkDigit(digits.slice(0, 12) + first, SECOND_DIGIT_WEIGHTS);
  return digits.endsWith(first + second);
}

/** CNPJ opcional: só valida quando preenchido. */
export const cnpjValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const digits = onlyDigits(control.value);
  return !digits || isValidCnpj(digits) ? null : {cnpj: true};
};

/** Formata progressivamente como 00.000.000/0000-00. */
export function formatCnpj(value: string | null | undefined): string {
  const d = onlyDigits(value).slice(0, CNPJ_LENGTH);
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}
