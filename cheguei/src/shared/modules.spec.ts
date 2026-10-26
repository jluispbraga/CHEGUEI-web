import {resolveModuleFromUrl} from './modules';

describe('resolveModuleFromUrl', () => {
  it('resolve o módulo pelo prefixo da rota', () => {
    expect(resolveModuleFromUrl('/registration/enterprises')).toBe('CADASTROS');
    expect(resolveModuleFromUrl('/reports/absences?start_date=2026-10-01')).toBe('RELATORIOS');
    expect(resolveModuleFromUrl('/beat/journey-record/12')).toBe('PONTO');
    expect(resolveModuleFromUrl('/access_control/external-user')).toBe('CONTROLE_ACESSO');
  });

  it('resolve a página do módulo pelo slug', () => {
    expect(resolveModuleFromUrl('/module/cadastros')).toBe('CADASTROS');
  });

  it('retorna null fora de um módulo', () => {
    expect(resolveModuleFromUrl('/home')).toBeNull();
    expect(resolveModuleFromUrl('/module/inexistente')).toBeNull();
    expect(resolveModuleFromUrl('/registrationx')).toBeNull();
  });
});
