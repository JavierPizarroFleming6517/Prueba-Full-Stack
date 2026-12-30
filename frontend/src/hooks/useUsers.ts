import { useEffect, useState } from "react";
import type { User } from "../types/user";

// Hook personalizado: guarda el estado de los usuarios y del formulario,
// carga los usuarios al inicio y contiene las funciones completas
// de crear, actualizar y eliminar (con sus fetch).
export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/users`)
      .then((res) => res.json())
      .then((data) => {
        console.log(data);
        setUsers(data);
      });
  }, []);
  
  // Función para crear un nuevo usuario
  const handleCreateUser = async () => {
    if (!name.trim() || !email.trim()) {
      alert("Por favor, completa todos los campos");
      return;
    }

    const res = await fetch(`${import.meta.env.VITE_API_URL}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name, email: email }),
    });

    if (!res.ok) {
      const error = await res.json();
      alert(`Error: ${error.message}`);
      return;
    }

    const newUser = await res.json();
    setUsers([...users, newUser]);
    setName("");
    setEmail("");
  };

  // Función para eliminar un usuario existente
  const handleDeleteUser = async (id: number) => {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/users/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const error = await res.json();
      alert(`Error: ${error.message}`);
      return;
    }

    setUsers(users.filter((user) => user.id !== id));
  };

  // Lo que Home necesita para mostrar y para conectar inputs y botones
  return {
    users,
    name,
    setName,
    email,
    setEmail,
    handleCreateUser,
    handleDeleteUser,
  };
}
