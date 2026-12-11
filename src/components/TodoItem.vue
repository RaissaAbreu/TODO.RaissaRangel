<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { Todo, TodoPriority, TodoStatus } from '@/types/todo'
import { useTodoStore } from '@/stores/todo'
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  formatDate,
  isOverdue,
  priorityLabel,
} from '@/utils/todo'

const props = defineProps<{ todo: Todo }>()
const store = useTodoStore()

const editing = ref(false)
const draft = reactive({ title: '', priority: 'medium' as TodoPriority, dueDate: '' })

const overdue = computed(() => isOverdue(props.todo))

function startEdit() {
  draft.title = props.todo.title
  draft.priority = props.todo.priority
  draft.dueDate = props.todo.dueDate ?? ''
  editing.value = true
}

async function saveEdit() {
  const ok = await store.updateTodo(props.todo.id, {
    title: draft.title,
    priority: draft.priority,
    dueDate: draft.dueDate || null,
  })
  if (ok) editing.value = false
}

function onStatusChange(event: Event) {
  store.setStatus(props.todo.id, (event.target as HTMLSelectElement).value as TodoStatus)
}
</script>

<template>
  <li class="item" :class="[`status-${todo.status}`, { overdue }]" :data-priority="todo.priority">
    <form v-if="editing" class="edit" @submit.prevent="saveEdit">
      <label class="field grow">
        Título
        <input v-model="draft.title" class="input" maxlength="120" required />
      </label>
      <label class="field">
        Prioridade
        <select v-model="draft.priority" class="input">
          <option v-for="o in PRIORITY_OPTIONS" :key="o.value" :value="o.value">
            {{ o.label }}
          </option>
        </select>
      </label>
      <label class="field">
        Prazo
        <input v-model="draft.dueDate" type="date" class="input" />
      </label>
      <div class="edit-actions">
        <button type="button" class="btn btn-ghost btn-sm" @click="draft.dueDate = ''">
          Sem prazo
        </button>
        <button type="button" class="btn btn-ghost btn-sm" @click="editing = false">
          Cancelar
        </button>
        <button type="submit" class="btn btn-primary btn-sm" :disabled="!draft.title.trim()">
          Salvar
        </button>
      </div>
    </form>

    <template v-else>
      <div class="main">
        <span class="title">{{ todo.title }}</span>
        <div class="meta">
          <span class="badge" :class="`prio-${todo.priority}`">
            {{ priorityLabel(todo.priority) }}
          </span>
          <span v-if="overdue" class="badge badge-overdue">
            ⚠ Atrasada · {{ formatDate(todo.dueDate) }}
          </span>
          <span v-else-if="todo.dueDate" class="badge badge-date">
            📅 {{ formatDate(todo.dueDate) }}
          </span>
        </div>
      </div>
      <div class="actions">
        <label class="sr-only" :for="`status-${todo.id}`">Situação de {{ todo.title }}</label>
        <select
          :id="`status-${todo.id}`"
          class="input status-select"
          :value="todo.status"
          @change="onStatusChange"
        >
          <option v-for="o in STATUS_OPTIONS" :key="o.value" :value="o.value">
            {{ o.label }}
          </option>
        </select>
        <button
          class="icon-btn"
          type="button"
          :aria-label="`Editar tarefa ${todo.title}`"
          title="Editar"
          @click="startEdit"
        >
          ✎
        </button>
        <button
          class="icon-btn delete"
          type="button"
          :aria-label="`Apagar tarefa ${todo.title}`"
          title="Apagar"
          @click="store.deleteTodo(todo.id)"
        >
          ✕
        </button>
      </div>
    </template>
  </li>
</template>

<style scoped>
.item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: var(--radius-md);
  background: var(--surface);
  border-left: 5px solid var(--lilac-deep);
  flex-wrap: wrap;
}

.item.status-doing {
  border-left-color: var(--blue-deep);
}

.item.status-done {
  background: var(--done-bg);
  border-left-color: var(--aqua-deep);
}

.item.overdue {
  border-left-color: var(--error);
}

.main {
  flex: 1;
  min-width: 180px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.title {
  overflow-wrap: anywhere;
  font-weight: 600;
}

.status-done .title {
  text-decoration: line-through;
  color: var(--ink-soft);
  font-weight: 400;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.status-select {
  width: auto;
  padding: 6px 10px;
  font-size: 0.9rem;
  background: var(--card);
}

.icon-btn {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--ink-soft);
  font-size: 1rem;
}

.icon-btn:hover {
  background: var(--lilac);
  color: #4a3f5c;
}

.icon-btn.delete:hover {
  background: var(--pink);
}

.edit {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: flex-end;
}

.edit .grow {
  flex: 1 1 220px;
}

.edit-actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
</style>
