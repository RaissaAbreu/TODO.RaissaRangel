<script setup lang="ts">
import { onMounted } from 'vue'
import { useTodoStore } from '@/stores/todo'
import type { Todo, TodoStatus } from '@/types/todo'
import { STATUS_OPTIONS, formatDate, isOverdue, priorityLabel } from '@/utils/todo'

const store = useTodoStore()

onMounted(() => {
  store.fetchTodos()
})

const ORDER: TodoStatus[] = ['todo', 'doing', 'done']

const COLUMN_STYLE: Record<TodoStatus, { icon: string; className: string }> = {
  todo: { icon: '📝', className: 'col-todo' },
  doing: { icon: '⏳', className: 'col-doing' },
  done: { icon: '✅', className: 'col-done' },
}

function count(status: TodoStatus): number {
  if (status === 'todo') return store.todoCount
  if (status === 'doing') return store.doingCount
  return store.completedCount
}

function move(todo: Todo, step: -1 | 1) {
  const next = ORDER[ORDER.indexOf(todo.status) + step]
  if (next) store.setStatus(todo.id, next)
}

function labelOf(status: TodoStatus | undefined): string {
  return STATUS_OPTIONS.find((o) => o.value === status)?.label ?? ''
}

function prevLabel(todo: Todo) {
  return labelOf(ORDER[ORDER.indexOf(todo.status) - 1])
}

function nextLabel(todo: Todo) {
  return labelOf(ORDER[ORDER.indexOf(todo.status) + 1])
}
</script>

<template>
  <section class="page">
    <header class="top">
      <div>
        <h1>Painel de tarefas</h1>
        <p class="subtitle">Mova as tarefas entre as colunas com as setas.</p>
      </div>
      <label class="sort">
        Ordenar por:
        <select v-model="store.sortBy" class="input">
          <option value="dueDate">Prazo</option>
          <option value="priority">Prioridade</option>
        </select>
      </label>
    </header>

    <p v-if="store.error" class="error-box" role="alert">{{ store.error }}</p>
    <p v-if="store.loading" class="status">Carregando tarefas…</p>

    <div v-else class="board">
      <section
        v-for="col in STATUS_OPTIONS"
        :key="col.value"
        class="column"
        :class="COLUMN_STYLE[col.value].className"
        :aria-label="col.label"
      >
        <h2>
          <span>{{ COLUMN_STYLE[col.value].icon }} {{ col.label }}</span>
          <span class="count">{{ count(col.value) }}</span>
        </h2>

        <p v-if="count(col.value) === 0" class="empty">Nenhuma tarefa aqui.</p>

        <ul class="cards">
          <li
            v-for="todo in store.byStatus(col.value)"
            :key="todo.id"
            class="task"
            :class="{ overdue: isOverdue(todo) }"
          >
            <span class="title">{{ todo.title }}</span>
            <div class="meta">
              <span class="badge" :class="`prio-${todo.priority}`">
                {{ priorityLabel(todo.priority) }}
              </span>
              <span v-if="isOverdue(todo)" class="badge badge-overdue">
                ⚠ Atrasada · {{ formatDate(todo.dueDate) }}
              </span>
              <span v-else-if="todo.dueDate" class="badge badge-date">
                📅 {{ formatDate(todo.dueDate) }}
              </span>
            </div>
            <div class="moves">
              <button
                v-if="todo.status !== 'todo'"
                type="button"
                class="btn btn-ghost btn-sm"
                :aria-label="`Mover ${todo.title} para ${prevLabel(todo)}`"
                @click="move(todo, -1)"
              >
                ← {{ prevLabel(todo) }}
              </button>
              <button
                v-if="todo.status !== 'done'"
                type="button"
                class="btn btn-soft btn-sm next"
                :aria-label="`Mover ${todo.title} para ${nextLabel(todo)}`"
                @click="move(todo, 1)"
              >
                {{ nextLabel(todo) }} →
              </button>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </section>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

h1 {
  margin: 0;
  font-size: 1.6rem;
}

.subtitle {
  margin: 0;
  color: var(--ink-soft);
}

.sort {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--ink-soft);
}

.sort .input {
  width: auto;
  padding: 6px 10px;
}

.status {
  text-align: center;
  color: var(--ink-soft);
}

.board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  align-items: start;
}

.column {
  border-radius: var(--radius-lg);
  padding: 14px;
  background: var(--card);
  border: 1px solid var(--border);
  border-top: 6px solid var(--lilac-deep);
  box-shadow: var(--shadow);
}

.col-doing {
  border-top-color: var(--blue-deep);
}

.col-done {
  border-top-color: var(--aqua-deep);
}

h2 {
  margin: 0 0 12px;
  font-size: 1.05rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.count {
  min-width: 28px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--lilac);
  color: #4a3f5c;
  font-size: 0.85rem;
  text-align: center;
}

.col-doing .count {
  background: var(--blue);
}

.col-done .count {
  background: var(--aqua);
}

.empty {
  margin: 8px 0;
  color: var(--ink-soft);
  font-size: 0.9rem;
  text-align: center;
}

.cards {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.task {
  background: var(--surface);
  border-radius: var(--radius-md);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border: 1px solid transparent;
}

.task.overdue {
  border-color: var(--error);
}

.title {
  font-weight: 600;
  overflow-wrap: anywhere;
}

.col-done .title {
  text-decoration: line-through;
  color: var(--ink-soft);
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.moves {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.moves .next {
  margin-left: auto;
}

@media (max-width: 820px) {
  .board {
    grid-template-columns: 1fr;
  }
}
</style>
