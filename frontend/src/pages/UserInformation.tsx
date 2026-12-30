import { UserInfoCard } from "../components/UserInfoCard";
import { Link, useParams } from "react-router";
import { useUserById } from "../hooks/useUserById";


export function UserInformation() {

  const { id } = useParams();

  const {user, error} = useUserById(id);


  if(error){
    return <p className="min-h-screen bg-page text-white p-5">Usuario no encontrado</p>
  }

  if(!user){
    return <p className="min-h-screen bg-page text-white p-5">Cargando...</p>
  }

  return (
    <div className="flex flex-col min-h-screen bg-page text-white p-5">
      <Link
        to="/"
        className="bg-vurp rounded-3xl px-4 py-2 hover:bg-vurp-hover mb-6 self-start"
      >
        ← Volver
      </Link>

      {/*Imagen y Descripcion*/}
      <div className="flex gap-10 *:last:flex-1">
        {user.avatarUrl && (
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="h-70 w-70 shrink-0 rounded-full bg-cards"
          />
        )}

        <UserInfoCard 
          user={user} 
        />
      </div>

      {/*CV*/}
      <div className="flex-1 bg-cards mt-15 rounded-xl p-7">
        <h1 className="text-3xl font-bold px-3"> Curriculum</h1>
        <hr className="border-neutral-700 my-6"></hr>
        
        {user.cvUrl ? (
          <iframe 
          src = {user.cvUrl}
          title = {`Currículum de ${user.name}`}
          className = "w-full h-[80vh] rounde-lg"  
        />
        ) : (
          <p className="text-neutral-400 px-3"> El usuario {user.name} no tiene curriculum cargado</p>
        )}

      </div>

    </div>
  );
}