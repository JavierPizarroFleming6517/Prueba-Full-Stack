import { useEffect, useState } from 'react'
import type { User } from '../types/user'
import { getUsers, createUser, updateUser, deleteUser } from '../services/usersApi'

// Hook personalizado: guarda el estado de los usuarios y del formulario,
// y contiene la lógica de crear, actualizar y eliminar.
// Home solo lo llama y se encarga de mostrar.
export function useUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  useEffect(() => {
    getUsers().then((data) => {
      console.log(data)
      setUsers(data)
    })
  }, [])

  // Función para crear un nuevo usuario
  const handleCreateUser = async () => {
    if (!name.trim() || !email.trim()) {
      alert('Por favor, completa todos los campos')
      return
    }

    try {
      const newUser = await createUser({ name: name, email: email })
      setUsers([...users, newUser])
      setName('')
      setEmail('')
    } catch (error) {
      alert(`Error: ${(error as Error).message}`)
    }
  }

  // Función para actualizar el email de un usuario existente
  const handleUpdateUser = async () => {
    if (!name.trim() || !email.trim()) {
      alert('Por favor, completa todos los campos')
      return
    }

    const nombreBuscado = name.trim().toLowerCase()

    const coincidencias = users.filter(
      (user) => user.name.trim().toLowerCase() === nombreBuscado
    )

    if (coincidencias.length === 0) {
      alert('No existe un usuario con ese nombre')
      return
    }

    if (coincidencias.length > 1) {
      alert(`Hay ${coincidencias.length} usuarios con ese nombre. No sé cuál actualizar.`)
      return
    }

    const id = coincidencias[0].id

    try {
      const updatedUser = await updateUser(id, { email: email.trim() })
      setUsers(users.map((user) => (user.id === id ? updatedUser : user)))
      setName('')
      setEmail('')
    } catch (error) {
      alert(`Error: ${(error as Error).message}`)
    }
  }

  // Función para eliminar un usuario existente
  const handleDeleteUser = async () => {
    // 1. Leer lo que el usuario escribió en el input Nombre (está en el estado)
    const nombreBuscado = name.trim().toLowerCase()

    if (!nombreBuscado) {
      alert('Escribe el nombre del usuario que quieres eliminar')
      return
    }

    // 2. Buscar en la lista que ya está en memoria (no se consulta la base)
    const coincidencias = users.filter(
      (user) => user.name.trim().toLowerCase() === nombreBuscado
    )

    if (coincidencias.length === 0) {
      alert(`No existe un usuario llamado "${name}"`)
      return
    }

    if (coincidencias.length > 1) {
      alert(`Hay ${coincidencias.length} usuarios con ese nombre. No sé cuál eliminar.`)
      return
    }

    // 3. Exactamente uno: sacamos su id
    const id = coincidencias[0].id

    if (!confirm(`¿Seguro que quieres eliminar a ${coincidencias[0].name}?`)) {
      return
    }

    // 4. Pedirle al back que lo borre
    try {
      await deleteUser(id)
      // 5. Quitarlo de la lista en pantalla y limpiar el input
      setUsers(users.filter((user) => user.id !== id))
      setName('')
    } catch (error) {
      alert(`Error: ${(error as Error).message}`)
    }
  }

  // Lo que Home necesita para mostrar y para conectar inputs y botones
  return {
    users,
    name,
    setName,
    email,
    setEmail,
    handleCreateUser,
    handleUpdateUser,
    handleDeleteUser,
  }
}
