export const MODULES_MENUS = [
  {
    module: 'CONTROLE_ACESSO',
    menus: [
      {name: 'Grupos', route: '/access_control/group'},
      {name: 'Usuários', route: '/access_control/user'},
      {name: 'Usuários Externos', route: '/access_control/external-user'},
    ]
  },
  {
    module: 'CADASTROS',
    menus: [
      {name: 'Empresas', route: '/registration/enterprises'},
      {name: 'Funcionários', route: '/registration/employees'},
    ]
  },
  {
    module: 'PONTO',
    menus: [
      {name: 'Jornadas', route: '/beat/journey'},
      {name: 'Registro', route: '/beat/journey-record'},
      {name: 'Feriados e pontes', route: '/beat/holiday'},
    ]
  },
  {
    module: 'RELATORIOS',
    menus: [
      {name: 'Espelho de Ponto', route: '/reports/employee-beat'},
      {name: 'Faltas', route: '/reports/absences'},
      {name: 'Calendário de feriados', route: '/reports/calendar'},
    ]
  }
]
