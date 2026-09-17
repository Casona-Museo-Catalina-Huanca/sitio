import Image from "next/image";

export default function Home() {
  return (
    <div className="text-dark">
      
      <Image
        src="/images/casona-tejido.jpg"
        alt="Casona Museo"
        width={800}
        height={600}
        className="w-full h-auto"
      />
      <div className="d-flex flex-column gap-4 p-3">
        <div>
          <h5>BIENVENIDOS</h5>
          <div>
            Una casona llena de vida y arte a pocos minutos del centro de Huancayo. 
            Áreas para eventos sociales y culturales. Hospedaje y comida andina.
          </div>
        </div>
        <div>
          <h5>ZORAIDA</h5>
          <div>
            La dueña de la casona. Es su proyecto de pasión a lo largo de su vida.
          </div>
        </div>
      </div>
    </div>
  );
}

