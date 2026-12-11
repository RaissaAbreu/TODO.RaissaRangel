<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useTodoStore } from '@/stores/todo'
import CatLogo from '@/components/CatLogo.vue'

const store = useTodoStore()
const newTitle = ref('')

onMounted(() => {
  store.fetchTodos()
})

async function handleAdd() {
  await store.addTodo(newTitle.value)
  if (!store.error) newTitle.value = ''
}
</script>

<template>
  <section class="page">
    <header class="top">
      <div class="brand">
        <CatLogo :size="56" />
        <div>
          <h1>Minhas tarefas</h1>
          <p class="subtitle">{{ store.pendingCount }} pendente(s) de {{ store.total }}</p>
        </div>
      </div>
      <RouterLink to="/profile" class="btn btn-soft">Meu perfil</RouterLink>
    </header>

    <div class="card">
      <form class="add-form" @submit.prevent="handleAdd">
        <label for="new-todo" class="sr-only">Nova tarefa</label>
        <input
          id="new-todo"
          v-model="newTitle"
          type="text"
          placeholder="O que você precisa fazer?"
          maxlength="120"
          autocomplete="off"
        />
        <button type="submit" class="btn btn-primary" :disabled="!newTitle.trim()">
          Adicionar
        </button>
      </form>

      <p v-if="store.error" class="error" role="alert">{{ store.error }}</p>

      <p v-if="store.loading" class="status">Carregando tarefas…</p>

      <p v-else-if="store.total === 0 && !store.error" class="status empty">
        Nenhuma tarefa ainda. Que tal adicionar a primeira? 🐾
      </p>

      <ul v-else class="list">
        <li
          v-for="todo in store.todos"
          :key="todo.id"
          class="item"
          :class="{ done: todo.completed }"
        >
          <label class="check">
            <input type="checkbox" :checked="todo.completed" @change="store.toggleTodo(todo.id)" />
            <span class="box" aria-hidden="true"></span>
            <span class="title">{{ todo.title }}</span>
          </label>
          <button
            class="delete"
            type="button"
            :aria-label="`Apagar tarefa ${todo.title}`"
            @click="store.deleteTodo(todo.id)"
          >
            ✕
          </button>
        </li>
      </ul>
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
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 14px;
}

h1 {
  margin: 0;
  font-size: 1.6rem;
}

.subtitle {
  margin: 0;
  color: var(--ink-soft);
}

.add-form {
  display: flex;
  gap: 10px;
}

.add-form input {
  flex: 1;
  min-width: 0;
  padding: 12px 16px;
  border: 1.5px solid var(--outline);
  border-radius: var(--radius-md);
  background: var(--surface);
}

.add-form input:focus {
  outline: none;
  border-color: var(--primary);
}

.error {
  margin: 16px 0 0;
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  background: var(--error-bg);
  color: var(--error);
  font-weight: 600;
}

.status {
  margin: 20px 0 4px;
  text-align: center;
  color: var(--ink-soft);
}

.list {
  list-style: none;
  margin: 18px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius-md);
  background: var(--surface);
  border-left: 5px solid var(--lilac-deep);
  transition: background 0.2s;
}

.item.done {
  background: var(--done-bg);
  border-left-color: var(--aqua-deep);
}

.check {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  min-width: 0;
}

.check input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.box {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border-radius: 7px;
  border: 2px solid var(--lilac-deep);
  display: grid;
  place-items: center;
}

.check input:checked + .box {
  background: var(--aqua-deep);
  border-color: var(--aqua-deep);
}

.check input:checked + .box::after {
  content: '✓';
  color: #fff;
  font-size: 14px;
  font-weight: 800;
}

.check input:focus-visible + .box {
  outline: 3px solid var(--lilac-deep);
  outline-offset: 2px;
}

.title {
  overflow-wrap: anywhere;
}

.done .title {
  text-decoration: line-through;
  color: var(--ink-soft);
}

.delete {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--ink-soft);
}

.delete:hover {
  background: var(--pink);
  color: #4a3f5c;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

@media (max-width: 480px) {
  .add-form {
    flex-direction: column;
  }
}
</style>
