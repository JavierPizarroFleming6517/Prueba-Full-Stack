type ServiceCardProps = {
  servicio: string;
  description: string;
};

export function ServiceCard({ servicio, description }: ServiceCardProps) {
  return (
    <div className="text-white flex-wrap bg-cards rounded-md shadow-md p-4 gap-10">
      <h2 className=" text-xl font-semibold">{servicio}</h2>
      <p className="text-neutral-300">{description}</p>
    </div>
  );
}
