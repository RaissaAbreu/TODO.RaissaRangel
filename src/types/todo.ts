/** Situação da tarefa (as três colunas do painel). */
export type TodoStatus = 'todo' | 'doing' | 'done'

/** Nível de prioridade. */
export type TodoPriority = 'low' | 'medium' | 'high' | 'urgent'

/** Uma tarefa da lista, no mesmo formato salvo no db.json. */
export interface Todo {
  id: number
  title: string
  status: TodoStatus
  priority: TodoPriority
  /** Prazo no formato AAAA-MM-DD, ou null se não tiver prazo. */
  dueDate: string | null
}

/** Dados para criar uma tarefa (o json-server gera o id). */
export type NewTodo = Omit<Todo, 'id'>

/** Campos que podem ser alterados numa tarefa existente. */
export type TodoChanges = Partial<NewTodo>

/** Critério de ordenação escolhido na tela. */
export type SortBy = 'dueDate' | 'priority'

/** Dados do perfil do usuário, vindos do db.json. */
export interface User {
  name: string
  email: string
  course: string
  institution: string
  bio: string
}
