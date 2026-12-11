<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <main class="container">
    <RouterView />
  </main>
  <footer class="footer">Todo List · feito com Vue.js 🐾</footer>
</template>

<style scoped>
.container {
  max-width: 640px;
  margin: 0 auto;
  padding: 32px 16px 16px;
}

.footer {
  text-align: center;
  color: var(--ink-soft);
  font-size: 0.85rem;
  padding: 16px;
}
</style>
