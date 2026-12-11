# 🐾 Todo List com Vue.js

Projeto final: aplicação de gerenciamento de tarefas feita com **Vue 3**, **TypeScript**,
**Pinia**, **Vue Router**, **Vitest** e **json-server**.

- Criar, listar, editar e apagar tarefas (CRUD)
- **Situação** de cada tarefa: A fazer, Em andamento ou Concluída
- **Prioridade**: Baixa, Média, Alta ou Urgente, cada uma com uma cor
- **Prazo** opcional, com aviso de tarefa **atrasada**
- **Ordenação** escolhida na tela: por prazo ou por prioridade
- **Painel** com uma coluna para cada situação e botões para mover as tarefas
- Página de perfil com dados do usuário **editáveis** e estatísticas reais das tarefas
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
  types/todo.ts          # tipos TypeScript (Todo, User, situação, prioridade)
  utils/todo.ts          # rótulos, ordenação, datas e cálculo de atraso
  stores/todo.ts         # store Pinia das tarefas (CRUD, loading, erros, ordenação)
  stores/user.ts         # store Pinia do perfil (buscar, editar e validar)
  components/TodoList.vue     # página principal (formulário + lista)
  components/TodoItem.vue     # uma tarefa da lista (situação, edição, apagar)
  components/TaskBoard.vue    # página do painel (3 colunas)
  components/UserProfile.vue  # página de perfil (com edição)
  components/CatLogo.vue      # logo da gatinha (SVG)
  router/index.ts        # rotas: "/", "/board" e "/profile"
  App.vue                # componente raiz com <RouterView />
  assets/main.css        # cores e estilos globais
tests/todo.test.ts       # testes da store de tarefas
tests/user.test.ts       # testes da store do perfil
tests/utils.test.ts      # testes de ordenação, datas e atraso
```

## Endpoints da API

| Método | Rota | Ação |
| --- | --- | --- |
| GET | `/todos` | Lista as tarefas |
| POST | `/todos` | Cria uma tarefa |
| PATCH | `/todos/:id` | Atualiza (situação, título, prioridade, prazo) |
| DELETE | `/todos/:id` | Apaga uma tarefa |
| GET | `/user` | Dados do perfil |
| PUT | `/user` | Salva os dados do perfil |

## Formato de uma tarefa

```json
{
  "id": 1,
  "title": "Entregar o projeto final",
  "status": "todo",
  "priority": "urgent",
  "dueDate": "2026-12-15"
}
```

- `status`: `todo` (A fazer), `doing` (Em andamento) ou `done` (Concluída)
- `priority`: `low` (Baixa), `medium` (Média), `high` (Alta) ou `urgent` (Urgente)
- `dueDate`: data no formato AAAA-MM-DD, ou `null` para tarefa sem prazo

## Problemas comuns

- **"Não foi possível carregar as tarefas. Failed to fetch"**: o json-server não está ligado.
  Use `npm run dev:all` (e não só `npm run dev`).
- **Porta em uso**: feche outro terminal que esteja rodando o projeto.
