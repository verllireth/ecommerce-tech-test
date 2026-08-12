import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import { getProducts } from "@/services/product.service";

export default async function ProductsPage() {
  const response = await getProducts();

  return (
    <main className="min-h-screen bg-slate-50">
      <Header />

      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="max-w-2xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-blue-600">
              Tecnología
            </p>

            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Tecnología que se adapta a ti.
            </h1>

            <p className="mt-5 text-lg leading-8 text-slate-600">
              Descubre nuestros productos tecnológicos y encuentra el equipo
              ideal para tu día a día.
            </p>
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Catálogo de productos
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {response.data.total} productos disponibles
            </p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {response.data.products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-8 text-center text-sm text-slate-500">
          © 2026 TechStore. Todos los derechos reservados.
        </div>
      </footer>
    </main>
  );
}