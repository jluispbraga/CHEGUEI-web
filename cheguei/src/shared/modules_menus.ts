export const MODULES_MENUS = [
  {
    module: 'CONTROLE_ACESSO',
    menus: [
      {name: 'Grupos', route: '/access_control/group'},
      {name: 'Usuarios', route: '/access_control/user'},
    ]
  },
  {
    module: 'CADASTROS',
    menus: [
      {name: 'Empresas', route: '/registration/enterprise'},
      {name: 'Funcionários', route: '/registration/employee'},
    ]
  },
  {
    module: 'PONTO',
    menus: [
      {name: 'Jornadas', route: '/registration/beat'},
      {name: 'Registro', route: '/registration/employee_beat'}
    ]
  },
  {
    module: 'RELATORIOS',
    menus: [
      {name: 'Espelho de Ponto', route: '/registration/employee_beat'},
      {name: 'Faltas', route: '/registration/employee_beat'},
      {name: 'Funcionários', route: '/registration/employee_beat'}
    ]
  }
]
