<script setup lang="ts">
import { onMounted, reactive } from 'vue'
import { RouterLink } from 'vue-router'
import { useTodoStore } from '@/stores/todo'
import type { TodoPriority } from '@/types/todo'
import { PRIORITY_OPTIONS } from '@/utils/todo'
import TodoItem from '@/components/TodoItem.vue'

const store = useTodoStore()
const form = reactive({ title: '', priority: 'medium' as TodoPriority, dueDate: '' })

onMounted(() => {
  store.fetchTodos()
})

async function handleAdd() {
  const ok = await store.addTodo(form.title, form.priority, form.dueDate || null)
  if (ok) {
    form.title = ''
    form.priority = 'medium'
    form.dueDate = ''
  }
}
</script>

<template>
  <section class="page">
    <header class="top">
      <div>
        <h1>Minhas tarefas</h1>
        <p class="subtitle">
          {{ store.pendingCount }} pendente(s) de {{ store.total }}
          <span v-if="store.overdueCount" class="late">· {{ store.overdueCount }} atrasada(s)</span>
        </p>
      </div>
      <div class="top-links">
        <RouterLink to="/board" class="btn btn-soft">Ver painel</RouterLink>
        <RouterLink to="/profile" class="btn btn-soft">Meu perfil</RouterLink>
      </div>
    </header>

    <div class="card">
      <form class="add-form" @submit.prevent="handleAdd">
        <label class="field title-field">
          Nova tarefa
          <input
            v-model="form.title"
            class="input"
            type="text"
            placeholder="O que você precisa fazer?"
            maxlength="120"
            autocomplete="off"
          />
        </label>
        <label class="field">
          Prioridade
          <select v-model="form.priority" class="input">
            <option v-for="o in PRIORITY_OPTIONS" :key="o.value" :value="o.value">
              {{ o.label }}
            </option>
          </select>
        </label>
        <label class="field">
          Prazo (opcional)
          <input v-model="form.dueDate" class="input" type="date" />
        </label>
        <button type="submit" class="btn btn-primary" :disabled="!form.title.trim()">
          Adicionar
        </button>
      </form>

      <div class="toolbar">
        <label class="sort">
          Ordenar por:
          <select v-model="store.sortBy" class="input">
            <option value="dueDate">Prazo</option>
            <option value="priority">Prioridade</option>
          </select>
        </label>
      </div>

      <p v-if="store.error" class="error-box" role="alert">{{ store.error }}</p>

      <p v-if="store.loading" class="status">Carregando tarefas…</p>

      <p v-else-if="store.total === 0 && !store.error" class="status">
        Nenhuma tarefa ainda. Que tal adicionar a primeira? 🐾
      </p>

      <ul v-else class="list">
        <TodoItem v-for="todo in store.sortedTodos" :key="todo.id" :todo="todo" />
      </ul>
    </div>
  </section>
</template>

<style scoped>
.page {
  max-width: 760px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.top {
  display: flex;
  align-items: center;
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

.late {
  color: var(--error);
  font-weight: 700;
}

.top-links {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.add-form {
  display: grid;
  grid-template-columns: 1fr auto auto auto;
  gap: 10px;
  align-items: start;
}

.add-form > .btn {
  align-self: end;
  height: 44px;
}

.toolbar {
  display: flex;
  justify-content: flex-end;
  margin: 18px 0 12px;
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

.error-box {
  margin-bottom: 12px;
}

.status {
  margin: 20px 0 4px;
  text-align: center;
  color: var(--ink-soft);
}

.list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

@media (max-width: 640px) {
  .add-form {
    grid-template-columns: 1fr 1fr;
  }

  .title-field,
  .add-form .btn {
    grid-column: 1 / -1;
  }
}
</style>
