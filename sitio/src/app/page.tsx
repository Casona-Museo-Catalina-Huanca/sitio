import Link from "next/link";
import Header from "../components/header";

export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-4xl font-bold mb-8">Casona Museo</h1>
      <nav className="space-y-4">
        <div>
          <Header />
          <Link href="/events" className="text-xl font-semibold hover:underline text-blue-600">
            Events
          </Link>
          <p className="text-gray-600">Explore cultural events at the museum</p>
        </div>
      </nav>
    </main>
  );
}
