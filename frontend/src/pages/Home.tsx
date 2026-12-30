import { BasicCard } from "../components/BasicCard";
import { useUsers } from "../hooks/useUsers";
import { ProjectCard } from "../components/ProjectCard";
import { ServiceCard } from "../components/ServiceCard";
import { useNavigate } from "react-router";
import vurpLogo from "../assets/vurpLogo.png";

function Home() {
  // Datos de usuarios: vienen del hook (hablan con el backend)
  const {
    users,
    name,
    setName,
    email,
    setEmail,
    handleCreateUser,
    handleDeleteUser,
  } = useUsers();

  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen px-5 py-5 bg-page">
      {/*Navbar*/}
      <nav className="flex bg-cards h-16 items-center justify-between text-white rounded-xl px-6">
        <img src={vurpLogo} alt="Vurp" className="h-8 w-auto"></img>

        <div className="flex items-center justify-center gap-5">
          <a href="#">Nosotros</a>
          <a href="#">Servicios</a>
          <a href="#">Proyectos</a>

          <button className="bg-vurp text-white rounded-3xl p-2 hover:bg-vurp-hover cursor-pointer">
            Cotiza tu proyecto
          </button>
        </div>
      </nav>

      {/* Usuarios*/}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4">
        <section>
          <h2 className="text-white text-center text-2xl font-bold mt-8 mb-6">
            Vurpers
          </h2>

          <div className="grid grid-cols-3 justify-items-center ">
            {users.map((user) => (
              <BasicCard
                key={user.id}
                name={user.name}
                email={user.email}
                onDelete={() => handleDeleteUser(user.id)}
                onViewInfo={() => navigate(`/users/${user.id}`)}
              />
            ))}
          </div>

          <div className="text-white flex justify-end gap-7 py-5 px-17">
            <input
              className="border border-neutral-100 rounded-xl px-2"
              type="text"
              placeholder="Nombre"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className="border border-neutral-100 rounded-xl px-2"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <button
              onClick={handleCreateUser}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 cursor-pointer"
            >
              Agregar Vurper
            </button>
          </div>
        </section>

        {/*Servicios*/}
        <section className="flex flex-col justify-center items-center break-words">
          <h2 className="text-white text-center text-2xl font-bold mt-8 mb-6">
            Servicios
          </h2>

          <div className="grid grid-cols-3 gap-5">
            <ServiceCard
              servicio="Ciber"
              description="Seguridad de tu sistema"
            />
            <ServiceCard
              servicio="Automatizacion"
              description="Implementacion de chatbots y automatizacion de procesos"
            />
            <ServiceCard
              servicio="Desarrollo softwares"
              description="Softwares a medida"
            />
          </div>
        </section>

        {/*Proyecto Destacados*/}
        <section className="flex flex-col justify-center mb-10">
          <h2 className="text-white text-center text-2xl font-bold mt-8 mb-6">
            Proyectos Destacados
          </h2>

          <div className="flex flex-col gap-5">
            <ProjectCard
              title="Clinica Hera"
              description="Integracion de chabot"
            />
            <ProjectCard
              title="GM Express"
              description="Plataforma de logistica"
            />
            <ProjectCard title="Proyecto ADN" description="Nos cagaron" />
            <ProjectCard
              title="Malla curricular"
              description="Malla curricular para proyeccion academica"
            />
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-10 bg-cards rounded-xl">
        <div className="grid grid-cols-3 text-center text-white mt-5">
          <div>
            <h2 className="mb-4">Informacion de contacto</h2>
            <ul>
              <li>Av. Estadio #722 - La Serena</li>
              <li>Teléfono +56932012031</li>
              <li>Contacto: contacto@vurp.cl</li>
            </ul>
          </div>

          <div>
            <img src={vurpLogo} alt="Vurp" className="h-16 w-auto mx-auto" />
          </div>

          <div>
            <h2 className="mb-4">Redes sociales</h2>
            <ul>
              <li>
                <a href="#">Instagram</a>
              </li>
              <li>
                <a href="#">Facebook</a>
              </li>
              <li>
                <a href="#">Tinder</a>
              </li>
            </ul>
          </div>
        </div>

        <span className="text-xs text-white text-center mb-5">
          © 2023 Vurp.cl La Serena
        </span>
      </footer>
    </div>
  );
}

export default Home;
