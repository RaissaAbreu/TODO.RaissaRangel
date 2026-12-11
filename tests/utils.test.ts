import { describe, expect, it } from 'vitest'
import type { Todo } from '@/types/todo'
import { formatDate, isOverdue, sortTodos, todayISO } from '@/utils/todo'

function makeTodo(partial: Partial<Todo> & { id: number }): Todo {
  return { title: 'x', status: 'todo', priority: 'medium', dueDate: null, ...partial }
}

describe('funções auxiliares das tarefas', () => {
  it('formata a data no padrão brasileiro', () => {
    expect(formatDate('2026-12-25')).toBe('25/12/2026')
    expect(formatDate(null)).toBe('')
  })

  it('gera a data de hoje no formato AAAA-MM-DD', () => {
    expect(todayISO(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('identifica tarefas atrasadas', () => {
    const today = '2026-12-11'
    expect(isOverdue(makeTodo({ id: 1, dueDate: '2026-12-10' }), today)).toBe(true)
    expect(isOverdue(makeTodo({ id: 1, dueDate: '2026-12-11' }), today)).toBe(false)
    expect(isOverdue(makeTodo({ id: 1, dueDate: null }), today)).toBe(false)
    expect(isOverdue(makeTodo({ id: 1, dueDate: '2026-12-01', status: 'done' }), today)).toBe(false)
  })

  it('coloca as concluídas no fim e desempata pela prioridade', () => {
    const todos = [
      makeTodo({ id: 1, status: 'done', priority: 'urgent', dueDate: '2026-01-01' }),
      makeTodo({ id: 2, priority: 'low', dueDate: '2026-12-20' }),
      makeTodo({ id: 3, priority: 'high', dueDate: '2026-12-20' }),
    ]
    expect(sortTodos(todos, 'dueDate').map((t) => t.id)).toEqual([3, 2, 1])
    // não altera a lista original
    expect(todos.map((t) => t.id)).toEqual([1, 2, 3])
  })
})
