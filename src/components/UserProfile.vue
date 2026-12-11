<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useTodoStore } from '@/stores/todo'
import { useUserStore } from '@/stores/user'
import type { User } from '@/types/todo'
import CatLogo from '@/components/CatLogo.vue'

const todoStore = useTodoStore()
const userStore = useUserStore()

const editing = ref(false)
const saved = ref(false)
const draft = reactive<User>({ name: '', email: '', course: '', institution: '', bio: '' })

onMounted(() => {
  userStore.fetchUser()
  // Garante estatísticas reais mesmo se a pessoa abrir /profile direto
  todoStore.fetchTodos()
})

const progress = computed(() =>
  todoStore.total === 0 ? 0 : Math.round((todoStore.completedCount / todoStore.total) * 100),
)

function startEdit() {
  if (!userStore.user) return
  Object.assign(draft, userStore.user)
  userStore.error = null
  saved.value = false
  editing.value = true
}

function cancelEdit() {
  userStore.error = null
  editing.value = false
}

async function save() {
  const ok = await userStore.updateUser({ ...draft })
  if (ok) {
    editing.value = false
    saved.value = true
  }
}
</script>

<template>
  <section class="page">
    <RouterLink to="/" class="btn btn-soft back">← Voltar para as tarefas</RouterLink>

    <div class="card profile">
      <p v-if="userStore.loading" class="status">Carregando perfil…</p>
      <p v-else-if="!userStore.user && userStore.error" class="error-box" role="alert">
        {{ userStore.error }}
      </p>

      <template v-else-if="userStore.user">
        <div class="avatar">
          <CatLogo :size="110" />
          <span class="initials">{{ userStore.initials }}</span>
        </div>

        <form v-if="editing" class="edit" @submit.prevent="save">
          <h1>Editar perfil</h1>
          <label class="field">
            Nome
            <input v-model="draft.name" class="input" required maxlength="80" />
          </label>
          <label class="field">
            E-mail
            <input v-model="draft.email" class="input" type="email" required maxlength="120" />
          </label>
          <label class="field">
            Curso
            <input v-model="draft.course" class="input" maxlength="120" />
          </label>
          <label class="field">
            Instituição
            <input v-model="draft.institution" class="input" maxlength="120" />
          </label>
          <label class="field">
            Bio
            <textarea v-model="draft.bio" class="input" rows="3" maxlength="200"></textarea>
          </label>
          <p v-if="userStore.error" class="error-box" role="alert">{{ userStore.error }}</p>
          <div class="edit-actions">
            <button type="button" class="btn btn-ghost" @click="cancelEdit">Cancelar</button>
            <button type="submit" class="btn btn-primary" :disabled="userStore.saving">
              {{ userStore.saving ? 'Salvando…' : 'Salvar' }}
            </button>
          </div>
        </form>

        <template v-else>
          <h1>{{ userStore.user.name }}</h1>
          <p class="bio">{{ userStore.user.bio }}</p>
          <p v-if="saved" class="saved" role="status">✓ Perfil atualizado!</p>

          <dl class="info">
            <div>
              <dt>E-mail</dt>
              <dd>
                <a :href="`mailto:${userStore.user.email}`">{{ userStore.user.email }}</a>
              </dd>
            </div>
            <div>
              <dt>Curso</dt>
              <dd>{{ userStore.user.course || '—' }}</dd>
            </div>
            <div>
              <dt>Instituição</dt>
              <dd>{{ userStore.user.institution || '—' }}</dd>
            </div>
          </dl>

          <button type="button" class="btn btn-primary edit-btn" @click="startEdit">
            ✎ Editar dados
          </button>
        </template>
      </template>
    </div>

    <div class="stats">
      <div class="stat total">
        <span class="num">{{ todoStore.total }}</span>
        <span class="label">Total</span>
      </div>
      <div class="stat todo">
        <span class="num">{{ todoStore.todoCount }}</span>
        <span class="label">A fazer</span>
      </div>
      <div class="stat doing">
        <span class="num">{{ todoStore.doingCount }}</span>
        <span class="label">Em andamento</span>
      </div>
      <div class="stat completed">
        <span class="num">{{ todoStore.completedCount }}</span>
        <span class="label">Concluídas</span>
      </div>
      <div class="stat overdue">
        <span class="num">{{ todoStore.overdueCount }}</span>
        <span class="label">Atrasadas</span>
      </div>
    </div>

    <div class="card">
      <div class="progress-head">
        <span>Progresso</span>
        <strong>{{ progress }}%</strong>
      </div>
      <div
        class="bar"
        role="progressbar"
        :aria-valuenow="progress"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div class="fill" :style="{ width: `${progress}%` }"></div>
      </div>
      <RouterLink to="/board" class="board-link">Ver painel de tarefas →</RouterLink>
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

.back {
  align-self: flex-start;
}

.profile {
  text-align: center;
}

.avatar {
  position: relative;
  width: 110px;
  margin: 0 auto 12px;
}

.initials {
  position: absolute;
  right: -6px;
  bottom: -2px;
  background: var(--pink-deep);
  color: #fff;
  font-weight: 800;
  font-size: 0.85rem;
  padding: 4px 10px;
  border-radius: 999px;
  border: 3px solid var(--card);
}

h1 {
  margin: 0;
  font-size: 1.6rem;
}

.bio {
  margin: 4px 0 20px;
  color: var(--ink-soft);
}

.saved {
  margin: -8px 0 16px;
  color: var(--aqua-deep);
  font-weight: 700;
}

.info {
  margin: 0;
  display: grid;
  gap: 10px;
  text-align: left;
}

.info div {
  background: var(--surface);
  border-radius: var(--radius-md);
  padding: 10px 14px;
}

dt {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--primary);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

dd {
  margin: 0;
  overflow-wrap: anywhere;
}

dd a {
  color: inherit;
}

.edit-btn {
  margin-top: 18px;
}

.edit {
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: left;
}

.edit h1 {
  text-align: center;
}

textarea.input {
  resize: vertical;
}

.edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}

.stat {
  border-radius: var(--radius-lg);
  padding: 16px 6px;
  text-align: center;
  color: #4a3f5c;
  display: flex;
  flex-direction: column;
}

.stat.total {
  background: var(--lilac);
}

.stat.todo {
  background: var(--lemon);
}

.stat.doing {
  background: var(--blue);
}

.stat.completed {
  background: var(--aqua);
}

.stat.overdue {
  background: var(--pink);
}

.num {
  font-size: 1.8rem;
  font-weight: 800;
  line-height: 1.1;
}

.label {
  font-size: 0.8rem;
  font-weight: 700;
}

.progress-head {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.bar {
  height: 14px;
  border-radius: 999px;
  background: var(--border);
  overflow: hidden;
}

.fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--lilac-deep), var(--aqua-deep));
  transition: width 0.4s;
}

.board-link {
  display: inline-block;
  margin-top: 14px;
  color: var(--primary);
  font-weight: 700;
}

.status {
  color: var(--ink-soft);
}

@media (max-width: 600px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }

  .stat.total {
    grid-column: 1 / -1;
  }
}
</style>
