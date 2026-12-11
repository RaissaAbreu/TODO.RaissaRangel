# 🐾 Todo List com Vue.js

Projeto final: aplicação de gerenciamento de tarefas feita com **Vue 3**, **TypeScript**,
**Pinia**, **Vue Router**, **Vitest** e **json-server**.

- Criar, listar, concluir e apagar tarefas (CRUD)
- Página de perfil com dados do usuário e estatísticas reais das tarefas
- Estado centralizado com Pinia, com carregamento e tratamento de erros
- API REST simulada com json-server (dados salvos no `db.json`)
- Testes unitários da store, com a API "mockada"
- Visual pastel com tema claro/escuro automático (segue o sistema)

## 1. Instalar o Node.js (só na primeira vez)

Abra o terminal e digite:

```bash
node -v
```

- Se aparecer `v22.18.0` ou maior (ou `v24...`), está pronto.
- Se aparecer "comando não encontrado" ou uma versão menor, baixe a versão **LTS** em
  https://nodejs.org, instale e **feche e abra o terminal de novo**.

> O documento do curso pede Node 16+, mas as versões atuais do Vue/Vite exigem Node 22.18 ou mais novo.

## 2. Instalar as dependências

Dentro da pasta do projeto:

```bash
npm install
```

## 3. Rodar a aplicação

```bash
npm run dev:all
```

Isso liga dois servidores ao mesmo tempo:

| Servidor | Endereço | O que é |
| --- | --- | --- |
| `vue` | http://localhost:5173 | A aplicação (abra no navegador) |
| `api` | http://localhost:3000 | A API do json-server (`/todos` e `/user`) |

Para parar, aperte `Ctrl + C` no terminal.

## 4. Rodar os testes

```bash
npm run test:unit
```

## Todos os scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Só o servidor do Vue |
| `npm run server` | Só o json-server (banco de dados) |
| `npm run dev:all` | Os dois ao mesmo tempo |
| `npm run test:unit` | Roda os testes uma vez |
| `npm run test:watch` | Roda os testes e repete a cada alteração |
| `npm run build` | Checa os tipos e gera a versão final em `dist/` |
| `npm run lint` | Procura problemas no código |
| `npm run format` | Formata o código com Prettier |
| `npm run reset-db` | Volta o `db.json` para os dados iniciais |

## Estrutura

```
db.json                  # "banco de dados" do json-server (tarefas + perfil)
db.seed.json             # cópia dos dados iniciais (usada pelo reset-db)
src/
  api.ts                 # endereço da API
  types/todo.ts          # tipos TypeScript (Todo, User)
  stores/todo.ts         # store Pinia das tarefas (CRUD, loading, erros)
  stores/user.ts         # store Pinia do perfil
  components/TodoList.vue     # página principal
  components/UserProfile.vue  # página de perfil
  components/CatLogo.vue      # logo da gatinha (SVG)
  router/index.ts        # rotas: "/" e "/profile"
  App.vue                # componente raiz com <RouterView />
  assets/main.css        # cores e estilos globais
tests/todo.test.ts       # testes da store
```

## Endpoints da API

| Método | Rota | Ação |
| --- | --- | --- |
| GET | `/todos` | Lista as tarefas |
| POST | `/todos` | Cria uma tarefa |
| PATCH | `/todos/:id` | Atualiza (marca como concluída) |
| DELETE | `/todos/:id` | Apaga uma tarefa |
| GET | `/user` | Dados do perfil |

## Problemas comuns

- **"Não foi possível carregar as tarefas. Failed to fetch"**: o json-server não está ligado.
  Use `npm run dev:all` (e não só `npm run dev`).
- **Porta em uso**: feche outro terminal que esteja rodando o projeto.
