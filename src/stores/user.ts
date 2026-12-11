import { defineStore } from 'pinia'
import { API_URL } from '@/api'
import type { User } from '@/types/todo'

interface UserState {
  user: User | null
  loading: boolean
  saving: boolean
  error: string | null
}

function toMessage(e: unknown): string {
  return e instanceof Error ? e.message : 'Erro inesperado'
}

/** Confere os dados antes de salvar. Retorna a mensagem de erro ou null se estiver tudo certo. */
export function validateUser(data: User): string | null {
  if (!data.name.trim()) return 'Informe o nome.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) return 'Informe um e-mail válido.'
  return null
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    user: null,
    loading: false,
    saving: false,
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
        this.error = `Não foi possível carregar o perfil. ${toMessage(e)}`
      } finally {
        this.loading = false
      }
    },

    /** Salva os dados do perfil no db.json. Retorna true se deu certo. */
    async updateUser(data: User): Promise<boolean> {
      const clean: User = {
        name: data.name.trim(),
        email: data.email.trim(),
        course: data.course.trim(),
        institution: data.institution.trim(),
        bio: data.bio.trim(),
      }
      const invalid = validateUser(clean)
      if (invalid) {
        this.error = invalid
        return false
      }
      this.saving = true
      this.error = null
      try {
        const response = await fetch(`${API_URL}/user`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(clean),
        })
        if (!response.ok) throw new Error(`Erro ${response.status} ao acessar a API`)
        this.user = (await response.json()) as User
        return true
      } catch (e) {
        this.error = `Não foi possível salvar o perfil. ${toMessage(e)}`
        return false
      } finally {
        this.saving = false
      }
    },
  },
})
