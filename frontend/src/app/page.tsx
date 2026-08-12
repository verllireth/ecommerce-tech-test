import { getProducts } from "@/services/product.service";
import ProductCard from "@/components/ProductCard";

export default async function ProductsPage() {
  const response = await getProducts();

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">
          Catálogo de productos
        </h1>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {response.data.products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      </div>
    </main>
  );
}