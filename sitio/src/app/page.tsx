import Header from "../components/header";

export default function Home() {
  const menuItems = [
    { name: "Quienes somos", href: "/" },
    { name: "Exhibiciones", href: "/exhibiciones" },
    { name: "Eventos", href: "/eventos" },
    { name: "Recursos educativos", href: "/recursos" },
    { name: "Visitar y contactar", href: "/visitar" },
  ];

  return (
    <div>
      <Header menuItems={menuItems} />
    </div>
  );
}

