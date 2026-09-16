import Image from "next/image";

export default function Home() {
  return (
    <div>
      
      <Image
        src="/images/casona-tejido.jpg"
        alt="Casona Museo"
        width={800}
        height={600}
        className="w-full h-auto"
      />
      <div className="fs-2 my-4 px-5 text-lg text-secondary">
        Una casona llena de vida y arte a pocos minutos del centro de Huancayo. 
        Áreas para eventos sociales y culturales. Hospedaje y comida andina.
      </div>
    </div>
  );
}

