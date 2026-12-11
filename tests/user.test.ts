import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useUserStore, validateUser } from '@/stores/user'
import type { User } from '@/types/todo'

const fetchMock = vi.fn<typeof fetch>()

function mockResponse(body: unknown, ok = true, status = 200) {
  return Promise.resolve({ ok, status, json: () => Promise.resolve(body) } as Response)
}

const user: User = {
  name: 'Maria Silva',
  email: 'maria@exemplo.com',
  course: 'ADS',
  institution: 'Faculdade',
  bio: 'Estudante',
}

describe('User Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })

  it('busca o perfil e calcula as iniciais', async () => {
    fetchMock.mockReturnValueOnce(mockResponse(user))
    const store = useUserStore()

    await store.fetchUser()

    expect(store.user).toEqual(user)
    expect(store.initials).toBe('MS')
  })

  it('salva os dados alterados com PUT', async () => {
    const changed = { ...user, name: 'Maria Souza' }
    fetchMock.mockReturnValueOnce(mockResponse(changed))
    const store = useUserStore()

    const ok = await store.updateUser({ ...changed, name: '  Maria Souza  ' })

    expect(ok).toBe(true)
    expect(fetchMock.mock.calls[0]![0]).toBe('http://localhost:3000/user')
    expect(fetchMock.mock.calls[0]![1]!.method).toBe('PUT')
    expect(JSON.parse(fetchMock.mock.calls[0]![1]!.body as string).name).toBe('Maria Souza')
    expect(store.user?.name).toBe('Maria Souza')
  })

  it('não salva com nome vazio ou e-mail inválido', async () => {
    const store = useUserStore()

    expect(await store.updateUser({ ...user, name: ' ' })).toBe(false)
    expect(store.error).toBe('Informe o nome.')
    expect(await store.updateUser({ ...user, email: 'sem-arroba' })).toBe(false)
    expect(store.error).toBe('Informe um e-mail válido.')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('valida os dados', () => {
    expect(validateUser(user)).toBeNull()
  })

  it('mostra erro se a API falhar ao salvar', async () => {
    fetchMock.mockReturnValueOnce(mockResponse({}, false, 500))
    const store = useUserStore()

    expect(await store.updateUser(user)).toBe(false)
    expect(store.error).toContain('Não foi possível salvar o perfil')
    expect(store.saving).toBe(false)
  })
})
