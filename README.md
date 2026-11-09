# gitroadmap-auth
API de autenticação de usuarios

## Autenticação

A API de autenticação do GitRoadmap disponibiliza três endpoints para cadastro, login e consulta dos dados do usuário autenticado.

### 1. Registrar usuário

**Endpoint:** `POST /api/auth/register`

Cadastra um novo usuário na plataforma.

**Body (JSON):**

```json
{
  "nome": "João Silva",
  "username": "joaosilva",
  "email": "joao@email.com",
  "senha": "MinhaSenha123"
}
```

**Requisitos:**
- `nome`: nome do usuário.
- `username`: nome de usuário único.
- `email`: endereço de email único.
- `senha`: senha com no mínimo 8 caracteres.

**Resposta de sucesso:** `201 Created`

```json
{
  "message": "Usuário cadastrado com sucesso.",
  "user": {
    "id": 1,
    "nome": "João Silva",
    "username": "joaosilva",
    "email": "joao@email.com",
    "bio": null,
    "foto_url": null,
    "criado_em": "2026-11-03T12:00:00.000Z"
  }
}
```

**Possíveis erros:**

| Código HTTP | Descrição |
|---|---|
| `400` | Campos obrigatórios ausentes ou senha inválida. |
| `409` | Email ou username já cadastrado. |
| `500` | Erro interno do servidor. |

---

### 2. Login

**Endpoint:** `POST /api/auth/login`

Autentica um usuário cadastrado e retorna um JSON Web Token (JWT), utilizado para acessar os endpoints privados da API.

**Body (JSON):**

```json
{
  "identifier": "joaosilva",
  "senha": "MinhaSenha123"
}
```

**Requisitos:**
- `identifier`: email ou username cadastrado.
- `senha`: senha correspondente à conta.

**Resposta de sucesso:** `200 OK`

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

**Possíveis erros:**

| Código HTTP | Descrição |
|---|---|
| `400` | Identificador ou senha não informados. |
| `401` | Credenciais inválidas. |
| `500` | Erro interno do servidor. |

---

### 3. Consultar usuário autenticado

**Endpoint:** `GET /api/auth/me`

Retorna os dados do usuário atualmente autenticado, utilizando seu identificador presente no JWT.

**Headers obrigatórios:**

```http
Authorization: Bearer SEU_TOKEN_JWT
```

**Body:** Não necessita de Body.

**Resposta de sucesso:** `200 OK`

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

**Possíveis erros:**

| Código HTTP | Descrição |
|---|---|
| `401` | Token ausente, inválido ou expirado. |
| `404` | Usuário não encontrado. |
| `500` | Erro interno do servidor. |

---

### Fluxo de autenticação

O processo de autenticação segue esta sequência:

1. O usuário realiza o cadastro através de `POST /api/auth/register`.
2. O usuário envia suas credenciais através de `POST /api/auth/login`.
3. A API valida as credenciais e gera um JWT.
4. O cliente armazena o token recebido.
5. Nas requisições privadas, o cliente envia o JWT no cabeçalho `Authorization`.
6. O middleware valida o token e identifica o usuário autenticado.

**Observações de segurança:**
- As senhas são armazenadas utilizando hash com bcrypt, nunca em texto puro.
- O JWT é assinado utilizando uma chave secreta definida em `JWT_SECRET`.
- O token possui prazo de validade configurável através de `JWT_EXPIRES_IN`.
- Os endpoints de cadastro e login são públicos.
- O endpoint `/me` exige autenticação.

