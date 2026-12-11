import { createRouter, createWebHistory } from 'vue-router'
import TodoList from '@/components/TodoList.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'todos',
      component: TodoList,
    },
    {
      path: '/profile',
      name: 'profile',
      // Carregado sob demanda (só quando a pessoa abre o perfil)
      component: () => import('@/components/UserProfile.vue'),
    },
    {
      path: '/board',
      name: 'board',
      component: () => import('@/components/TaskBoard.vue'),
    },
    {
      // Qualquer endereço desconhecido volta para a lista
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

export default router
