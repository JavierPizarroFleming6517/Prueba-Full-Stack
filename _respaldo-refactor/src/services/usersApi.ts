import type { User } from '../types/user'

// Capa de acceso a la API: solo sabe hablar con el backend (fetch).
// No sabe nada de React, de estados ni de alerts.

const API_URL = import.meta.env.VITE_API_URL

// Si la respuesta no es 2xx, lee el mensaje de error que manda Nest y lo lanza.
async function throwIfNotOk(res: Response) {
  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.message)
  }
}

export async function getUsers(): Promise<User[]> {
  const res = await fetch(`${API_URL}/users`)
  await throwIfNotOk(res)
  return res.json()
}

export async function createUser(data: { name: string; email: string }): Promise<User> {
  const res = await fetch(`${API_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  await throwIfNotOk(res)
  return res.json()
}

export async function updateUser(id: number, data: { name?: string; email?: string }): Promise<User> {
  const res = await fetch(`${API_URL}/users/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  await throwIfNotOk(res)
  return res.json()
}

export async function deleteUser(id: number): Promise<void> {
  const res = await fetch(`${API_URL}/users/${id}`, {
    method: 'DELETE',
  })
  await throwIfNotOk(res)
}
