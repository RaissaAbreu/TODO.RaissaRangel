<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useTodoStore } from '@/stores/todo'
import { useUserStore } from '@/stores/user'
import CatLogo from '@/components/CatLogo.vue'

const todoStore = useTodoStore()
const userStore = useUserStore()

onMounted(() => {
  userStore.fetchUser()
  // Garante estatísticas reais mesmo se a pessoa abrir /profile direto
  todoStore.fetchTodos()
})

const progress = computed(() =>
  todoStore.total === 0 ? 0 : Math.round((todoStore.completedCount / todoStore.total) * 100),
)
</script>

<template>
  <section class="page">
    <RouterLink to="/" class="btn btn-soft back">← Voltar para as tarefas</RouterLink>

    <div class="card profile">
      <p v-if="userStore.loading" class="status">Carregando perfil…</p>
      <p v-else-if="userStore.error" class="error" role="alert">{{ userStore.error }}</p>

      <template v-else-if="userStore.user">
        <div class="avatar">
          <CatLogo :size="110" />
          <span class="initials">{{ userStore.initials }}</span>
        </div>
        <h1>{{ userStore.user.name }}</h1>
        <p class="bio">{{ userStore.user.bio }}</p>

        <dl class="info">
          <div>
            <dt>E-mail</dt>
            <dd>
              <a :href="`mailto:${userStore.user.email}`">{{ userStore.user.email }}</a>
            </dd>
          </div>
          <div>
            <dt>Curso</dt>
            <dd>{{ userStore.user.course }}</dd>
          </div>
          <div>
            <dt>Instituição</dt>
            <dd>{{ userStore.user.institution }}</dd>
          </div>
        </dl>
      </template>
    </div>

    <div class="stats">
      <div class="stat total">
        <span class="num">{{ todoStore.total }}</span>
        <span class="label">Total de tarefas</span>
      </div>
      <div class="stat completed">
        <span class="num">{{ todoStore.completedCount }}</span>
        <span class="label">Concluídas</span>
      </div>
      <div class="stat pending">
        <span class="num">{{ todoStore.pendingCount }}</span>
        <span class="label">Pendentes</span>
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
    </div>
  </section>
</template>

<style scoped>
.page {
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

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.stat {
  border-radius: var(--radius-lg);
  padding: 18px 10px;
  text-align: center;
  color: #4a3f5c;
  display: flex;
  flex-direction: column;
}

.stat.total {
  background: var(--lilac);
}

.stat.completed {
  background: var(--aqua);
}

.stat.pending {
  background: var(--pink);
}

.num {
  font-size: 2rem;
  font-weight: 800;
  line-height: 1.1;
}

.label {
  font-size: 0.85rem;
  font-weight: 600;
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

.status {
  color: var(--ink-soft);
}

.error {
  color: var(--error);
  font-weight: 600;
}

@media (max-width: 420px) {
  .stats {
    grid-template-columns: 1fr;
  }
}
</style>
