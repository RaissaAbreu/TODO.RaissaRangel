import { defineStore } from 'pinia'
import { API_URL } from '@/api'
import type { NewTodo, Todo } from '@/types/todo'

interface TodoState {
  todos: Todo[]
  loading: boolean
  error: string | null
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
  }),

  getters: {
    total: (state) => state.todos.length,
    completedCount: (state) => state.todos.filter((t) => t.completed).length,
    pendingCount: (state) => state.todos.filter((t) => !t.completed).length,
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

    /** Cria uma nova tarefa. Ignora títulos vazios. */
    async addTodo(title: string) {
      const clean = title.trim()
      if (!clean) return
      this.error = null
      try {
        const body: NewTodo = { title: clean, completed: false }
        const created = await request<Todo>('/todos', {
          method: 'POST',
          body: JSON.stringify(body),
        })
        this.todos.push(created)
      } catch (e) {
        this.error = `Não foi possível adicionar a tarefa. ${toMessage(e)}`
      }
    },

    /** Marca ou desmarca uma tarefa como concluída. */
    async toggleTodo(id: number) {
      const todo = this.todos.find((t) => t.id === id)
      if (!todo) return
      this.error = null
      try {
        const updated = await request<Todo>(`/todos/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ completed: !todo.completed }),
        })
        todo.completed = updated.completed
      } catch (e) {
        this.error = `Não foi possível atualizar a tarefa. ${toMessage(e)}`
      }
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
