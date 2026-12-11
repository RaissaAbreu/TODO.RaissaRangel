import { defineStore } from 'pinia'
import { API_URL } from '@/api'
import type { NewTodo, SortBy, Todo, TodoChanges, TodoPriority, TodoStatus } from '@/types/todo'
import { isOverdue, sortTodos } from '@/utils/todo'

interface TodoState {
  todos: Todo[]
  loading: boolean
  error: string | null
  sortBy: SortBy
}

/** Faz a requisição e lança um erro se a resposta não for 2xx. */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!response.ok) {
    throw new Error(`Erro ${response.status} ao acessar a API`)
  }
  return (await response.json()) as T
}

/** Transforma qualquer erro em uma mensagem amigável. */
function toMessage(e: unknown): string {
  if (e instanceof Error) return e.message
  return 'Erro inesperado'
}

export const useTodoStore = defineStore('todo', {
  state: (): TodoState => ({
    todos: [],
    loading: false,
    error: null,
    sortBy: 'dueDate',
  }),

  getters: {
    total: (state) => state.todos.length,
    todoCount: (state) => state.todos.filter((t) => t.status === 'todo').length,
    doingCount: (state) => state.todos.filter((t) => t.status === 'doing').length,
    completedCount: (state) => state.todos.filter((t) => t.status === 'done').length,
    pendingCount: (state) => state.todos.filter((t) => t.status !== 'done').length,
    overdueCount: (state) => state.todos.filter((t) => isOverdue(t)).length,
    /** Lista ordenada conforme o critério escolhido na tela. */
    sortedTodos: (state) => sortTodos(state.todos, state.sortBy),
    /** Tarefas de uma situação, já ordenadas (usado no painel). */
    byStatus: (state) => (status: TodoStatus) =>
      sortTodos(
        state.todos.filter((t) => t.status === status),
        state.sortBy,
      ),
  },

  actions: {
    /** Busca todas as tarefas da API. */
    async fetchTodos() {
      this.loading = true
      this.error = null
      try {
        this.todos = await request<Todo[]>('/todos')
      } catch (e) {
        this.error = `Não foi possível carregar as tarefas. ${toMessage(e)}`
      } finally {
        this.loading = false
      }
    },

    /** Cria uma nova tarefa. Ignora títulos vazios. Retorna true se deu certo. */
    async addTodo(
      title: string,
      priority: TodoPriority = 'medium',
      dueDate: string | null = null,
    ): Promise<boolean> {
      const clean = title.trim()
      if (!clean) return false
      this.error = null
      try {
        const body: NewTodo = { title: clean, status: 'todo', priority, dueDate: dueDate || null }
        const created = await request<Todo>('/todos', {
          method: 'POST',
          body: JSON.stringify(body),
        })
        this.todos.push(created)
        return true
      } catch (e) {
        this.error = `Não foi possível adicionar a tarefa. ${toMessage(e)}`
        return false
      }
    },

    /** Altera campos de uma tarefa (título, situação, prioridade, prazo). */
    async updateTodo(id: number, changes: TodoChanges): Promise<boolean> {
      const todo = this.todos.find((t) => t.id === id)
      if (!todo) return false
      const body: TodoChanges = { ...changes }
      if (body.title !== undefined) {
        body.title = body.title.trim()
        if (!body.title) return false
      }
      if (body.dueDate !== undefined) body.dueDate = body.dueDate || null
      this.error = null
      try {
        const updated = await request<Todo>(`/todos/${id}`, {
          method: 'PATCH',
          body: JSON.stringify(body),
        })
        Object.assign(todo, updated)
        return true
      } catch (e) {
        this.error = `Não foi possível atualizar a tarefa. ${toMessage(e)}`
        return false
      }
    },

    /** Muda a situação (A fazer, Em andamento, Concluída). */
    setStatus(id: number, status: TodoStatus) {
      return this.updateTodo(id, { status })
    },

    /** Apaga uma tarefa. */
    async deleteTodo(id: number) {
      this.error = null
      try {
        await request<unknown>(`/todos/${id}`, { method: 'DELETE' })
        this.todos = this.todos.filter((t) => t.id !== id)
      } catch (e) {
        this.error = `Não foi possível apagar a tarefa. ${toMessage(e)}`
      }
    },
  },
})
