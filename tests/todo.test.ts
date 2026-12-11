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

function makeTodo(partial: Partial<Todo> & { id: number }): Todo {
  return {
    title: `Tarefa ${partial.id}`,
    status: 'todo',
    priority: 'medium',
    dueDate: null,
    ...partial,
  }
}

const fetchMock = vi.fn<typeof fetch>()

/** Corpo JSON enviado na chamada número `n` do fetch. */
function sentBody(n = 0) {
  return JSON.parse(fetchMock.mock.calls[n]![1]!.body as string)
}

describe('Todo Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 11, 10, 0)) // 11/12/2026
  })

  it('começa vazia, sem carregamento e sem erro', () => {
    const store = useTodoStore()
    expect(store.todos).toEqual([])
    expect(store.loading).toBe(false)
    expect(store.error).toBeNull()
    expect(store.sortBy).toBe('dueDate')
  })

  it('busca as tarefas da API e calcula as contagens', async () => {
    const todos: Todo[] = [
      makeTodo({ id: 1, status: 'todo', dueDate: '2026-12-01' }),
      makeTodo({ id: 2, status: 'doing' }),
      makeTodo({ id: 3, status: 'done', dueDate: '2026-12-01' }),
    ]
    fetchMock.mockReturnValueOnce(mockResponse(todos))
    const store = useTodoStore()

    await store.fetchTodos()

    expect(fetchMock).toHaveBeenCalledWith('http://localhost:3000/todos', expect.any(Object))
    expect(store.todos).toEqual(todos)
    expect(store.loading).toBe(false)
    expect(store.total).toBe(3)
    expect(store.todoCount).toBe(1)
    expect(store.doingCount).toBe(1)
    expect(store.completedCount).toBe(1)
    expect(store.pendingCount).toBe(2)
    // a concluída com prazo vencido não conta como atrasada
    expect(store.overdueCount).toBe(1)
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

  it('adiciona uma tarefa com prioridade e prazo', async () => {
    const created = makeTodo({ id: 3, title: 'Nova', priority: 'urgent', dueDate: '2026-12-20' })
    fetchMock.mockReturnValueOnce(mockResponse(created))
    const store = useTodoStore()

    const ok = await store.addTodo('  Nova  ', 'urgent', '2026-12-20')

    expect(ok).toBe(true)
    expect(fetchMock.mock.calls[0]![0]).toBe('http://localhost:3000/todos')
    expect(fetchMock.mock.calls[0]![1]!.method).toBe('POST')
    expect(sentBody()).toEqual({
      title: 'Nova',
      status: 'todo',
      priority: 'urgent',
      dueDate: '2026-12-20',
    })
    expect(store.todos).toEqual([created])
  })

  it('cria tarefa sem prazo e com prioridade média por padrão', async () => {
    fetchMock.mockReturnValueOnce(mockResponse(makeTodo({ id: 1 })))
    const store = useTodoStore()

    await store.addTodo('Sem prazo')

    expect(sentBody()).toMatchObject({ priority: 'medium', dueDate: null, status: 'todo' })
  })

  it('não adiciona tarefa com título vazio', async () => {
    const store = useTodoStore()

    const ok = await store.addTodo('   ')

    expect(ok).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('muda a situação de uma tarefa', async () => {
    const store = useTodoStore()
    store.todos = [makeTodo({ id: 1 })]
    fetchMock.mockReturnValueOnce(mockResponse(makeTodo({ id: 1, status: 'doing' })))

    await store.setStatus(1, 'doing')

    expect(fetchMock.mock.calls[0]![0]).toBe('http://localhost:3000/todos/1')
    expect(fetchMock.mock.calls[0]![1]!.method).toBe('PATCH')
    expect(sentBody()).toEqual({ status: 'doing' })
    expect(store.todos[0]!.status).toBe('doing')
  })

  it('edita título, prioridade e prazo', async () => {
    const store = useTodoStore()
    store.todos = [makeTodo({ id: 1, dueDate: '2026-12-01' })]
    const updated = makeTodo({ id: 1, title: 'Editada', priority: 'high', dueDate: null })
    fetchMock.mockReturnValueOnce(mockResponse(updated))

    const ok = await store.updateTodo(1, { title: ' Editada ', priority: 'high', dueDate: '' })

    expect(ok).toBe(true)
    // prazo vazio vira null (tarefa sem prazo)
    expect(sentBody()).toEqual({ title: 'Editada', priority: 'high', dueDate: null })
    expect(store.todos[0]).toEqual(updated)
  })

  it('não salva edição com título vazio', async () => {
    const store = useTodoStore()
    store.todos = [makeTodo({ id: 1 })]

    const ok = await store.updateTodo(1, { title: '  ' })

    expect(ok).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('ordena pela escolha da tela (prazo ou prioridade)', () => {
    const store = useTodoStore()
    store.todos = [
      makeTodo({ id: 1, priority: 'low', dueDate: '2026-12-12' }),
      makeTodo({ id: 2, priority: 'urgent', dueDate: '2026-12-30' }),
      makeTodo({ id: 3, priority: 'high', dueDate: null }),
    ]

    store.sortBy = 'dueDate'
    expect(store.sortedTodos.map((t) => t.id)).toEqual([1, 2, 3])

    store.sortBy = 'priority'
    expect(store.sortedTodos.map((t) => t.id)).toEqual([2, 3, 1])
  })

  it('separa as tarefas por situação para o painel', () => {
    const store = useTodoStore()
    store.todos = [
      makeTodo({ id: 1, status: 'done' }),
      makeTodo({ id: 2, status: 'doing' }),
      makeTodo({ id: 3, status: 'doing' }),
    ]

    expect(store.byStatus('todo')).toEqual([])
    expect(store.byStatus('doing').map((t) => t.id)).toEqual([2, 3])
    expect(store.byStatus('done').map((t) => t.id)).toEqual([1])
  })

  it('apaga uma tarefa', async () => {
    const store = useTodoStore()
    store.todos = [makeTodo({ id: 1 }), makeTodo({ id: 2 })]
    fetchMock.mockReturnValueOnce(mockResponse({}))

    await store.deleteTodo(1)

    expect(fetchMock.mock.calls[0]![1]!.method).toBe('DELETE')
    expect(store.todos.map((t) => t.id)).toEqual([2])
  })

  it('mantém a tarefa se a exclusão falhar', async () => {
    const store = useTodoStore()
    store.todos = [makeTodo({ id: 1 })]
    fetchMock.mockReturnValueOnce(mockResponse({}, false, 404))

    await store.deleteTodo(1)

    expect(store.todos).toHaveLength(1)
    expect(store.error).toContain('Não foi possível apagar a tarefa')
  })
})
