import { BasicCard } from '../components/BasicCard'
import { useUsers } from '../hooks/useUsers'

function Home() {
  // Toda la lógica (estado, fetch, crear/eliminar) vive en el hook.
  // Home solo toma lo que necesita para mostrar.
  const {
    users,
    name,
    setName,
    email,
    setEmail,
    handleCreateUser,
    handleDeleteUser,
  } = useUsers()

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      {/* BARRA 1 */}
      <div className="flex bg-gray-800 h-16 items-center justify-center text-white">
        <h1>Vurp</h1>
      </div>
      {/* BARRA 2 */}
      <header className="flex items-center justify-center bg-gray-900 h-20">
        <span className="text-xs text-white">DESARROLLO DE SOFTWARE A MEDIDAS</span>
      </header>

      {/* Tarjetas*/}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4">
        <div className="flex justify-center gap-4 p-4">
          <h2>Vurpers</h2>
        </div>
        <div className="flex justify-center gap-4 p-4">
          <div className="flex flex-col gap-10 max-w-md mx-auto">
            {users.map((user) => (
              <BasicCard 
                key={user.id} 
                name={user.name} 
                email={user.email}>

                <strong> LAMAMA DE LAMAMA DE LAMAMA </strong>
              </BasicCard>
            ))}
          </div>
        </div>

        <div className="flex justify-center gap-4 p-4">
          <input
            type="text"
            placeholder="Nombre"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button
            onClick={handleCreateUser}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
            Agregar Usuario
          </button>

          <button
            onClick={handleDeleteUser}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
            Eliminar Usuario
          </button>
        </div>
      </main>



      <footer className="flex justify-center bg-gray-800 h-10">
        <span className="text-xs text-white">© 2023 Vurp.cl La Serena</span>
      </footer>

    </div>
  )
}

export default Home