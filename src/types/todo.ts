/** Uma tarefa da lista, no mesmo formato salvo no db.json. */
export interface Todo {
  id: number
  title: string
  completed: boolean
}

/** Dados enviados para criar uma tarefa (o json-server gera o id). */
export type NewTodo = Omit<Todo, 'id'>

/** Dados do perfil do usuário, vindos do db.json. */
export interface User {
  name: string
  email: string
  course: string
  institution: string
  bio: string
}
