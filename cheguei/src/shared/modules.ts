/** Fonte única dos módulos do painel: chave, slug da URL, rótulos e prefixo de rotas. */
export interface ModuleInfo {
  key: string;
  slug: string;
  displayName: string;
  description: string;
  routePrefix: string;
}

export const MODULES: ModuleInfo[] = [
  {
    key: 'CONTROLE_ACESSO',
    slug: 'controle-acesso',
    displayName: 'Controle de Acesso',
    description: 'Gerencie usuários, grupos e permissões do sistema',
    routePrefix: '/access_control',
  },
  {
    key: 'CADASTROS',
    slug: 'cadastros',
    displayName: 'Cadastros',
    description: 'Cadastre empresas e funcionários',
    routePrefix: '/registration',
  },
  {
    key: 'PONTO',
    slug: 'ponto',
    displayName: 'Ponto',
    description: 'Configure jornadas de trabalho e registre pontos',
    routePrefix: '/beat',
  },
  {
    key: 'RELATORIOS',
    slug: 'relatorios',
    displayName: 'Relatórios',
    description: 'Visualize e exporte relatórios de ponto e faltas',
    routePrefix: '/reports',
  },
];

export const DEFAULT_MODULE_KEY = 'CONTROLE_ACESSO';

export function moduleByKey(key: string | null | undefined): ModuleInfo | undefined {
  return MODULES.find(m => m.key === key);
}

/** Resolve o módulo a partir da URL (`/module/<slug>` ou prefixo de rota); `null` se a URL não pertence a um módulo. */
export function resolveModuleFromUrl(url: string): string | null {
  const path = url.split(/[?#]/)[0];
  const moduleHome = /^\/module\/([^/]+)/.exec(path);
  if (moduleHome) {
    return MODULES.find(m => m.slug === moduleHome[1])?.key ?? null;
  }
  return MODULES.find(m => path === m.routePrefix || path.startsWith(m.routePrefix + '/'))?.key ?? null;
}
