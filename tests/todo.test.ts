import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useTodoStore } from '@/stores/todo'
import type { Todo } from '@/types/todo'

/** Cria uma resposta falsa do fetch (mock da API). */
function mockResponse(body: unknown, ok = true, status = 200) {
  return Promise.resolve({
    ok,
    status,
    json: () => Promise.resolve(body),
  } as Response)
}

const fetchMock = vi.fn<typeof fetch>()

describe('Todo Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })

  it('começa vazia, sem carregamento e sem erro', () => {
    const store = useTodoStore()
    expect(store.todos).toEqual([])
    expect(store.loading).toBe(false)
    expect(store.error).toBeNull()
  })

  it('busca as tarefas da API', async () => {
    const todos: Todo[] = [
      { id: 1, title: 'Estudar Vue', completed: false },
      { id: 2, title: 'Estudar Pinia', completed: true },
    ]
    fetchMock.mockReturnValueOnce(mockResponse(todos))
    const store = useTodoStore()

    await store.fetchTodos()

    expect(fetchMock).toHaveBeenCalledWith('http://localhost:3000/todos', expect.any(Object))
    expect(store.todos).toEqual(todos)
    expect(store.loading).toBe(false)
    expect(store.total).toBe(2)
    expect(store.completedCount).toBe(1)
    expect(store.pendingCount).toBe(1)
  })

  it('guarda uma mensagem de erro quando a API falha', async () => {
    fetchMock.mockReturnValueOnce(mockResponse({}, false, 500))
    const store = useTodoStore()

    await store.fetchTodos()

    expect(store.todos).toEqual([])
    expect(store.error).toContain('Não foi possível carregar as tarefas')
    expect(store.loading).toBe(false)
  })

  it('trata erro de rede (servidor desligado)', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Failed to fetch'))
    const store = useTodoStore()

    await store.fetchTodos()

    expect(store.error).toContain('Failed to fetch')
  })

  it('adiciona uma tarefa nova', async () => {
    fetchMock.mockReturnValueOnce(mockResponse({ id: 3, title: 'Nova', completed: false }))
    const store = useTodoStore()

    await store.addTodo('  Nova  ')

    const [url, init = {}] = fetchMock.mock.calls[0]!
    expect(url).toBe('http://localhost:3000/todos')
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body as string)).toEqual({ title: 'Nova', completed: false })
    expect(store.todos).toEqual([{ id: 3, title: 'Nova', completed: false }])
  })

  it('não adiciona tarefa com título vazio', async () => {
    const store = useTodoStore()

    await store.addTodo('   ')

    expect(fetchMock).not.toHaveBeenCalled()
    expect(store.todos).toEqual([])
  })

  it('marca uma tarefa como concluída', async () => {
    const store = useTodoStore()
    store.todos = [{ id: 1, title: 'Estudar', completed: false }]
    fetchMock.mockReturnValueOnce(mockResponse({ id: 1, title: 'Estudar', completed: true }))

    await store.toggleTodo(1)

    const [url, init = {}] = fetchMock.mock.calls[0]!
    expect(url).toBe('http://localhost:3000/todos/1')
    expect(init.method).toBe('PATCH')
    expect(JSON.parse(init.body as string)).toEqual({ completed: true })
    expect(store.todos[0]!.completed).toBe(true)
  })

  it('apaga uma tarefa', async () => {
    const store = useTodoStore()
    store.todos = [
      { id: 1, title: 'A', completed: false },
      { id: 2, title: 'B', completed: false },
    ]
    fetchMock.mockReturnValueOnce(mockResponse({}))

    await store.deleteTodo(1)

    expect(fetchMock.mock.calls[0]![1]?.method).toBe('DELETE')
    expect(store.todos.map((t) => t.id)).toEqual([2])
  })

  it('mantém a tarefa se a exclusão falhar', async () => {
    const store = useTodoStore()
    store.todos = [{ id: 1, title: 'A', completed: false }]
    fetchMock.mockReturnValueOnce(mockResponse({}, false, 404))

    await store.deleteTodo(1)

    expect(store.todos).toHaveLength(1)
    expect(store.error).toContain('Não foi possível apagar a tarefa')
  })
})
