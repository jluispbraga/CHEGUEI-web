# CHEGUEI Web Dashboard (`CHEGUEI-web`)

Painel administrativo web desenvolvido em **Angular** para gestão de colaboradores, empresas, controle de acesso, parâmetros de jornada e relatórios de ponto no ecossistema **CHEGUEI**.

---

## 📌 Visão Geral

O **CHEGUEI-web** é o portal de controle para administradores de RH e gestores corporativos. Ele permite o gerenciamento completo de tenants, usuários externos, perfis de permissão, cadastros de funcionários, espelhos de jornada e relatórios de ausência.

---

## 🚀 Tecnologias Utilizadas

- **Angular 20**
- **TypeScript 5.x**
- **Angular Material** (Componentes de UI e formulários)
- **RxJS 7.x** (Programação reativa)
- **SCSS / CSS Custom Properties** (Estilização modular)
- **Jasmine & Karma** (Suíte de testes web)

---

## ✨ Funcionalidades Principais

1. **Gestão de Empresas & Multi-Tenant**: Cadastro e parametrização de empresas e filiais.
2. **Controle de Acesso & Permissões**: Administração de usuários, grupos de acesso e matriz de permissões granulares.
3. **Gestão de Colaboradores**: Cadastro de funcionários, associação de jornadas e edição de perfis.
4. **Registros de Jornada & Ausências**: Auditoria completa de batidas de ponto, justificativas de ausência e aprovação de ajustes.
5. **Relatórios Gerenciais**: Emissão e exportação de relatórios de horas trabalhadas e faltas.

---

## 📂 Arquitetura do Projeto

```text
CHEGUEI-web/
└── cheguei/
    ├── src/
    │   ├── app/
    │   │   ├── access_control/    # Módulo de controle de usuários, grupos e permissões
    │   │   ├── beat/              # Módulo de acompanhamento de jornada e ponto
    │   │   ├── registration/      # Módulo de empresas e funcionários
    │   │   ├── reports/           # Relatórios de ausências e espelhos de ponto
    │   │   ├── app.config.ts      # Configuração de rotas e providers Angular
    │   │   └── app.routes.ts      # Definição de rotas do sistema
    │   ├── models/                # Interfaces e DTOs (JourneyRecord, Usuario, Permission)
    │   ├── services/              # Serviços de comunicação HTTP e Storage
    │   └── styles.scss            # Tema global e tokens de estilo
    ├── angular.json               # Configuração da CLI do Angular
    └── package.json               # Dependências do projeto Web
```

---

## ⚙️ Como Configurar e Executar

### Pré-requisitos
- Node.js (v18+)
- npm (v9+)

### Passo a Passo

1. **Acessar a pasta do subprojeto Web**:
   ```bash
   cd CHEGUEI-web/cheguei
   ```

2. **Instalar dependências**:
   ```bash
   npm install
   ```

3. **Iniciar o servidor de desenvolvimento**:
   ```bash
   npm start
   ```

O painel web estará acessível em: `http://localhost:4200/`

---

## 🧪 Suíte de Testes Automatizados

Para executar os testes unitários do Angular via Karma/Jasmine:

```bash
npm test
```

---

## 📜 Conformidade Constitucional

O **CHEGUEI-web** adere à [Constituição CHEGUEI](file:///.specify/memory/constitution.md):
- Respeita rigorosamente o isolamento multi-tenant (**Princípio I**).
- Garante alinhamento de contrato REST com a API central (**Princípio IV**).