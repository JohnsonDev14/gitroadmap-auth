# GitRoadmap Auth API

API de autenticação e integração com GitHub do **GitRoadmap**, desenvolvida em Node.js, Express, Prisma e PostgreSQL.

A API permite cadastrar e autenticar usuários, conectar contas ao GitHub por meio de uma GitHub App e consultar informações de repositórios, commits e branches.

---

## 1. Autenticação

Todas as rotas de autenticação utilizam o prefixo `/api/auth`.

| Método | Endpoint | Descrição | Autenticação |
|---|---|---|---|
| POST | `/register` | Cadastrar usuário | Não |
| POST | `/login` | Autenticar usuário | Não |
| GET | `/me` | Consultar usuário autenticado | JWT |

### Cadastro

`POST /api/auth/register`

**Body:**
```json
{
  "nome": "João Silva",
  "username": "joaosilva",
  "email": "joao@email.com",
  "senha": "MinhaSenha123"
}
```

Requisitos:
- Todos os campos são obrigatórios.
- Username e email devem ser únicos.
- Senha com no mínimo 8 caracteres.

**Resposta:** `201 Created`

### Login

`POST /api/auth/login`

**Body:**
```json
{
  "identifier": "joaosilva",
  "senha": "MinhaSenha123"
}
```

O campo `identifier` aceita email ou username.

**Resposta:** `200 OK`

```json
{
  "message": "Login realizado com sucesso.",
  "user": {
    "id": 1,
    "nome": "João Silva",
    "username": "joaosilva",
    "email": "joao@email.com"
  },
  "token": "JWT_GERADO_PELA_API"
}
```

### Usuário autenticado

`GET /api/auth/me`

Retorna os dados do usuário identificado pelo JWT, incluindo informações de perfil e preferências.

**Header obrigatório:**
```http
Authorization: Bearer SEU_TOKEN_JWT
```

**Resposta:** `200 OK`

```json
{
  "user": {
    "id": 1,
    "nome": "João Silva",
    "username": "joaosilva",
    "email": "joao@email.com",
    "bio": null,
    "foto_url": null,
    "criado_em": "2026-11-03T12:00:00.000Z",
    "ultimo_acesso": "2026-11-03T12:00:00.000Z",
    "usuario_preferencia": {
      "tema": "light",
      "notif_projeto": true,
      "notif_email": false,
      "notif_roadmap": true,
      "perfil_publico": true,
      "exibir_atividade": false
    }
  }
}
```

---

## 2. Integração com GitHub

A integração utiliza uma **GitHub App** para permitir que usuários conectem suas contas e autorizem o acesso aos repositórios.

### Tecnologias utilizadas

- **GitHub App:** autorização de acesso aos repositórios.
- **Octokit:** comunicação com a API REST do GitHub.
- **JWT:** identificação dos usuários.
- **PostgreSQL:** armazenamento das instalações.
- **Prisma ORM:** gerenciamento dos dados.

### Endpoints

| Método | Endpoint | Descrição | Autenticação |
|---|---|---|---|
| GET | `/api/github/install` | Gerar URL de instalação | JWT |
| GET | `/api/github/setup` | Finalizar instalação | Callback GitHub |
| GET | `/api/github/repositories` | Listar repositórios | JWT |
| GET | `/api/github/repositories/:owner/:repo/commits` | Consultar commits | JWT |
| GET | `/api/github/repositories/:owner/:repo/branches` | Listar branches | JWT |

### 2.1. Instalar GitHub App

`GET /api/github/install`

Gera a URL necessária para o usuário instalar a GitHub App e autorizar o acesso aos repositórios.

**Header:**
```http
Authorization: Bearer SEU_TOKEN_JWT
```

**Resposta:** `200 OK`

```json
{
  "message": "URL de instalação criada.",
  "url": "https://github.com/apps/gitroadmapapp/installations/new?state=..."
}
```

O backend gera um `state` aleatório, armazena seu hash associado ao usuário e estabelece validade de 10 minutos para a solicitação.

### 2.2. Finalizar instalação

`GET /api/github/setup`

Recebe os parâmetros enviados pelo GitHub após a instalação.

**Query parameters:**

| Parâmetro | Descrição |
|---|---|
| `installation_id` | Identificador da instalação. |
| `setup_action` | Ação realizada durante a instalação. |
| `state` | Valor temporário de validação. |

**Exemplo:**
```http
GET /api/github/setup?installation_id=180601285&setup_action=install&state=...
```

**Resposta:** `200 OK`

```json
{
  "message": "GitHub App conectado com sucesso!",
  "setup_action": "install"
}
```

O backend valida o `state`, verifica a instalação, impede vínculos duplicados e associa o `installation_id` ao usuário no PostgreSQL.

### 2.3. Listar repositórios

`GET /api/github/repositories`

Retorna os repositórios aos quais a instalação do usuário possui acesso.

**Header:**
```http
Authorization: Bearer SEU_TOKEN_JWT
```

**Resposta:** `200 OK`

```json
{
  "message": "Repositórios encontrados com sucesso.",
  "total": 1,
  "repositories": [
    {
      "id": 123456,
      "name": "SistemaAcademico",
      "full_name": "usuario/SistemaAcademico",
      "description": "Sistema acadêmico",
      "private": false,
      "html_url": "https://github.com/usuario/SistemaAcademico",
      "default_branch": "main",
      "updated_at": "2026-11-10T12:00:00Z",
      "owner": "usuario"
    }
  ]
}
```

### 2.4. Consultar commits

`GET /api/github/repositories/:owner/:repo/commits`

Recupera o histórico de commits do repositório selecionado.

**Exemplo:**
```http
GET /api/github/repositories/usuario/SistemaAcademico/commits
```

**Header:**
```http
Authorization: Bearer SEU_TOKEN_JWT
```

**Resposta:** `200 OK`

```json
{
  "message": "Commits encontrados com sucesso.",
  "repository": "usuario/SistemaAcademico",
  "total": 1,
  "commits": [
    {
      "sha": "54e4dab0b711cd9ccc857f612d6d4b45a7d1f396",
      "short_sha": "54e4dab",
      "message": "Integração com a API",
      "author": "usuario",
      "date": "2026-11-04T21:22:46Z",
      "html_url": "https://github.com/usuario/SistemaAcademico/commit/54e4dab0b711cd9ccc857f612d6d4b45a7d1f396",
      "parents": [
        "4557fe7d3035ecb5f7b161f879607b53b0c341af"
      ]
    }
  ]
}
```

Cada commit disponibiliza:
- Hash completo e abreviado.
- Mensagem e autor.
- Data de criação.
- Link para visualização no GitHub.
- Hashes dos commits anteriores (`parents`).

**Limitação atual:** até 100 commits por requisição. Sem uma branch especificada, utiliza o histórico padrão disponibilizado pela API do GitHub.

### 2.5. Listar branches

`GET /api/github/repositories/:owner/:repo/branches`

Retorna as branches do repositório e identifica o último commit de cada uma.

**Exemplo:**
```http
GET /api/github/repositories/usuario/SistemaAcademico/branches
```

**Header:**
```http
Authorization: Bearer SEU_TOKEN_JWT
```

**Resposta:** `200 OK`

```json
{
  "message": "Branches encontradas com sucesso.",
  "repository": "usuario/SistemaAcademico",
  "total": 1,
  "branches": [
    {
      "name": "main",
      "protected": false,
      "commit_sha": "54e4dab0b711cd9ccc857f612d6d4b45a7d1f396",
      "commit_short_sha": "54e4dab"
    }
  ]
}
```

Cada branch disponibiliza:
- Nome.
- Indicador de proteção.
- Hash completo do último commit.
- Hash abreviado do último commit.

---

## 3. Fluxo de integração

O processo de integração entre GitRoadmap e GitHub segue esta sequência:

1. O usuário realiza login e recebe um JWT.
2. O frontend solicita a URL de instalação da GitHub App.
3. O backend gera e armazena um `state` temporário.
4. O usuário instala a GitHub App e autoriza os repositórios.
5. O GitHub retorna o `installation_id`.
6. O backend valida a solicitação e associa a instalação ao usuário.
7. O frontend solicita os repositórios disponíveis.
8. O usuário seleciona um repositório.
9. O backend disponibiliza os commits e as branches correspondentes.

---

## 4. Segurança

A API utiliza os seguintes mecanismos de segurança:

- Senhas armazenadas com hash utilizando bcrypt.
- Autenticação por JWT.
- Chave de assinatura JWT definida em `JWT_SECRET`.
- Validade configurável por `JWT_EXPIRES_IN`.
- Chave privada da GitHub App armazenada em variáveis de ambiente.
- Validação do `state` por hash e prazo de expiração.
- Associação de cada instalação GitHub ao respectivo usuário.
- Permissões de leitura configuradas na GitHub App.
- Proteção das rotas privadas por middleware de autenticação.

**Observação:** a validação da instalação confirma que ela pertence à GitHub App configurada, mas não comprova, isoladamente, que a conta GitHub pertence à mesma pessoa cadastrada no GitRoadmap.

---

## 5. Status do desenvolvimento

| Funcionalidade | Status |
|---|---|
| Cadastro e autenticação de usuários | Implementado |
| Consulta de usuário autenticado | Implementado |
| Instalação da GitHub App | Implementado |
| Associação da instalação ao usuário | Implementado |
| Listagem de repositórios | Implementado e testado |
| Consulta de commits | Implementado e testado |
| Listagem de branches | Implementado e testado |
| Detalhamento dos arquivos modificados | Pendente |
| Recuperação completa de branches | Pendente |
| Identificação de merges | Pendente |
| Comparação entre versões | Pendente |
| Geração do roadmap visual | Pendente |
| Relatórios de versões | Pendente |

---

## 6. Próximas etapas

1. Recuperar detalhes dos commits e arquivos modificados.
2. Implementar paginação para históricos completos.
3. Consultar commits individualmente por branch.
4. Identificar merges e divergências entre branches.
5. Implementar comparação entre commits e versões.
6. Estruturar os dados para geração do roadmap.
7. Disponibilizar os dados estruturados para o frontend.

---

**GitRoadmap Auth API**  
*Autenticação, integração com GitHub e gerenciamento de dados para construção de roadmaps de desenvolvimento.*