"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import AuthGuard from "@/components/AuthGuard";
import { getProducts } from "@/services/product.service";
import { Product } from "@/types/product";

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function loadProducts() {
    try {
      setLoading(true);
      setError("");

      const response = await getProducts();

      setProducts(response.data.products);
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("No se pudieron cargar los productos");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      "¿Estás seguro de que deseas eliminar este producto?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Usuario no autenticado");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/products/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "No se pudo eliminar el producto"
        );
      }

      setProducts((currentProducts) =>
        currentProducts.filter((product) => product.id !== id)
      );
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("No se pudo eliminar el producto");
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <AuthGuard requiredRole="ADMIN">
      <main className="min-h-screen bg-slate-50">
        <Header />

        <section className="mx-auto max-w-7xl px-6 py-12">
          {/* Encabezado */}
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                Administración
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                Panel administrativo
              </h1>

              <p className="mt-2 text-slate-500">
                Gestiona el inventario y los productos de TechStore.
              </p>
            </div>

            <Link
              href="/admin/products/new"
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              + Nuevo producto
            </Link>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          {/* Contenido */}
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <p className="text-slate-500">
                Cargando productos...
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {/* Cabecera */}
              <div className="border-b border-slate-200 px-6 py-5">
                <h2 className="font-semibold text-slate-900">
                  Inventario
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {products.length} productos registrados
                </p>
              </div>

              {/* Tabla */}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                  <thead className="bg-slate-50">
                    <tr className="border-b border-slate-200 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-4">
                        Producto
                      </th>

                      <th className="px-6 py-4">
                        Categoría
                      </th>

                      <th className="px-6 py-4">
                        Precio
                      </th>

                      <th className="px-6 py-4">
                        Stock
                      </th>

                      <th className="px-6 py-4">
                        Estado
                      </th>

                      <th className="px-6 py-4 text-right">
                        Acciones
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {products.map((product) => {
                      const isOutOfStock = product.stock === 0;
                      const isDeleting =
                        deletingId === product.id;

                      return (
                        <tr
                          key={product.id}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="px-6 py-5">
                            <div>
                              <p className="font-semibold text-slate-900">
                                {product.name}
                              </p>

                              <p className="mt-1 max-w-xs truncate text-sm text-slate-500">
                                {product.description}
                              </p>
                            </div>
                          </td>

                          <td className="px-6 py-5 text-sm text-slate-600">
                            {product.category}
                          </td>

                          <td className="px-6 py-5 text-sm font-semibold text-slate-900">
                            $
                            {product.price.toLocaleString(
                              "es-CO"
                            )}
                          </td>

                          <td className="px-6 py-5 text-sm text-slate-600">
                            {product.stock}
                          </td>

                          <td className="px-6 py-5">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                isOutOfStock
                                  ? "bg-red-50 text-red-600"
                                  : "bg-emerald-50 text-emerald-600"
                              }`}
                            >
                              {isOutOfStock
                                ? "Agotado"
                                : "Disponible"}
                            </span>
                          </td>

                          <td className="px-6 py-5 text-right">
                            <div className="flex justify-end gap-2">
                              <Link
                                href={`/admin/products/${product.id}/edit`}
                                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                              >
                                Editar
                              </Link>

                              <button
                                type="button"
                                onClick={() =>
                                  handleDelete(product.id)
                                }
                                disabled={isDeleting}
                                className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {isDeleting
                                  ? "Eliminando..."
                                  : "Eliminar"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Sin productos */}
              {products.length === 0 && (
                <div className="px-6 py-12 text-center">
                  <div className="text-4xl">
                    📦
                  </div>

                  <p className="mt-4 font-semibold text-slate-900">
                    No hay productos registrados
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Puedes crear tu primer producto desde el botón
                    "Nuevo producto".
                  </p>

                  <Link
                    href="/admin/products/new"
                    className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Crear producto
                  </Link>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </AuthGuard>
  );
}