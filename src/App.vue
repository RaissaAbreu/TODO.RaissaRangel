<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import CatLogo from '@/components/CatLogo.vue'
</script>

<template>
  <header class="nav-wrap">
    <nav class="nav" aria-label="Navegação principal">
      <RouterLink to="/" class="brand">
        <CatLogo :size="40" />
        <span>Todo List</span>
      </RouterLink>
      <div class="links">
        <RouterLink to="/">Tarefas</RouterLink>
        <RouterLink to="/board">Painel</RouterLink>
        <RouterLink to="/profile">Perfil</RouterLink>
      </div>
    </nav>
  </header>
  <main class="container">
    <RouterView />
  </main>
  <footer class="footer">Todo List · feito com Vue.js 🐾</footer>
</template>

<style scoped>
.nav-wrap {
  border-bottom: 1px solid var(--border);
  background: var(--card);
}

.nav {
  max-width: 1040px;
  margin: 0 auto;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 800;
  font-size: 1.15rem;
  color: var(--ink);
  text-decoration: none;
}

.links {
  display: flex;
  gap: 6px;
}

.links a {
  padding: 8px 14px;
  border-radius: 999px;
  color: var(--ink-soft);
  font-weight: 700;
  text-decoration: none;
}

.links a:hover {
  background: var(--surface);
}

.links a.router-link-exact-active {
  background: var(--lilac);
  color: #4a3f5c;
}

.container {
  max-width: 1040px;
  margin: 0 auto;
  padding: 28px 16px 16px;
}

.footer {
  text-align: center;
  color: var(--ink-soft);
  font-size: 0.85rem;
  padding: 16px;
}
</style>
