import { defineStore } from 'pinia'
import { API_URL } from '@/api'
import type { User } from '@/types/todo'

interface UserState {
  user: User | null
  loading: boolean
  error: string | null
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    user: null,
    loading: false,
    error: null,
  }),

  getters: {
    /** Iniciais do nome, ex.: "Raíssa Rangel" -> "RR". */
    initials: (state) =>
      (state.user?.name ?? '')
        .split(' ')
        .filter(Boolean)
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase(),
  },

  actions: {
    async fetchUser() {
      this.loading = true
      this.error = null
      try {
        const response = await fetch(`${API_URL}/user`)
        if (!response.ok) throw new Error(`Erro ${response.status} ao acessar a API`)
        this.user = (await response.json()) as User
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Erro inesperado'
        this.error = `Não foi possível carregar o perfil. ${msg}`
      } finally {
        this.loading = false
      }
    },
  },
})
