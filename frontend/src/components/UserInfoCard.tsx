import type { User } from "../types/user";

type UserInfoProps = {
  user: User;
};

export function UserInfoCard({ user }: UserInfoProps) {
  return (
    <div className="bg-cards rounded-xl px-6">

      <h1 className="text-3xl font-bold my-6 ">{user.name}</h1>
      <hr className="border-neutral-700 my-6"></hr>
      <ul>
        <li>Cargo: {user.position}</li>
        <li>Departamento: {user.department}</li>
        <li>Ciudad: {user.city}</li>
        <li>Posicion: {user.position}</li>
        <li>Briografía: {user.bio}</li>
      </ul>
    </div>
  );
}
