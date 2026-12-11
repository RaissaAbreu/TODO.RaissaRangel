import type { SortBy, Todo, TodoPriority, TodoStatus } from '@/types/todo'

export const STATUS_OPTIONS: { value: TodoStatus; label: string }[] = [
  { value: 'todo', label: 'A fazer' },
  { value: 'doing', label: 'Em andamento' },
  { value: 'done', label: 'Concluída' },
]

export const PRIORITY_OPTIONS: { value: TodoPriority; label: string }[] = [
  { value: 'low', label: 'Baixa' },
  { value: 'medium', label: 'Média' },
  { value: 'high', label: 'Alta' },
  { value: 'urgent', label: 'Urgente' },
]

/** Peso de cada prioridade (maior = mais importante). */
const PRIORITY_WEIGHT: Record<TodoPriority, number> = { low: 1, medium: 2, high: 3, urgent: 4 }

export function statusLabel(status: TodoStatus): string {
  return STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status
}

export function priorityLabel(priority: TodoPriority): string {
  return PRIORITY_OPTIONS.find((o) => o.value === priority)?.label ?? priority
}

/** Data de hoje no formato AAAA-MM-DD, no fuso do computador. */
export function todayISO(now: Date = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Uma tarefa está atrasada se tem prazo antes de hoje e ainda não foi concluída. */
export function isOverdue(todo: Todo, today: string = todayISO()): boolean {
  return todo.status !== 'done' && todo.dueDate !== null && todo.dueDate < today
}

/** "2026-12-25" -> "25/12/2026". */
export function formatDate(iso: string | null): string {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

function compareDueDate(a: Todo, b: Todo): number {
  if (a.dueDate === b.dueDate) return 0
  if (a.dueDate === null) return 1 // sem prazo vai para o fim
  if (b.dueDate === null) return -1
  return a.dueDate < b.dueDate ? -1 : 1
}

function comparePriority(a: Todo, b: Todo): number {
  return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]
}

/**
 * Ordena sem alterar a lista original.
 * - "dueDate": prazo mais próximo primeiro; empate desempata pela prioridade.
 * - "priority": mais urgente primeiro; empate desempata pelo prazo.
 * Tarefas concluídas sempre vão para o fim.
 */
export function sortTodos(todos: Todo[], sortBy: SortBy): Todo[] {
  return [...todos].sort((a, b) => {
    const doneDiff = Number(a.status === 'done') - Number(b.status === 'done')
    if (doneDiff !== 0) return doneDiff
    if (sortBy === 'dueDate') return compareDueDate(a, b) || comparePriority(a, b)
    return comparePriority(a, b) || compareDueDate(a, b)
  })
}
