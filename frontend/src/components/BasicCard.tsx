export type BasicCardProps = {
  name: string;
  email: string;
  onViewInfo: () => void;
  onDelete: () => void;
  children?: React.ReactNode;
};

export function BasicCard({ name, email, children, onDelete, onViewInfo }: BasicCardProps) {
  return (
    <div className="flex flex-col text-center bg-cards rounded-md w-60 shadow-md p-4">
      <h2 className="text-white text-xl font-semibold">{name}</h2>
      <p className="text-neutral-300">{email}</p>

      {children}

      <button
        type="button"
        className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 cursor-pointer mt-4"
        onClick={onViewInfo}
      >
        Ver información
      </button>

      <button
        type="button"
        onClick={onDelete}
        className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-700 cursor-pointer mt-4"
      >
        Eliminar Usuario
      </button>
    </div>
  );
}
