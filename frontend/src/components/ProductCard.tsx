"use client";

import { useState } from "react";
import { addToCart } from "@/services/cart.service";
import { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({
  product,
}: ProductCardProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const isOutOfStock = product.stock === 0;

  async function handleAddToCart() {
    setMessage("");
    setLoading(true);

    try {
      await addToCart({
        productId: product.id,
        quantity: 1,
      });

      setMessage("Producto agregado al carrito");
    } catch (error) {
      if (error instanceof Error) {
        setMessage(error.message);
      } else {
        setMessage("No se pudo agregar el producto");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      {/* Imagen */}
      <div className="flex h-56 items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
        <div className="text-center">
          <div className="mb-2 text-5xl">📦</div>

          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {product.category}
          </span>
        </div>
      </div>

      {/* Información */}
      <div className="p-6">
        <div className="mb-3 flex items-start justify-between gap-4">
          <h3 className="text-xl font-semibold text-slate-900">
            {product.name}
          </h3>

          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              isOutOfStock
                ? "bg-red-50 text-red-600"
                : "bg-emerald-50 text-emerald-600"
            }`}
          >
            {isOutOfStock ? "Agotado" : "Disponible"}
          </span>
        </div>

        <p className="min-h-12 text-sm leading-6 text-slate-500">
          {product.description}
        </p>

        <div className="mt-6 flex items-end justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Precio
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              ${product.price.toLocaleString("es-CO")}
            </p>
          </div>

          <p className="text-sm text-slate-500">
            Stock:{" "}
            <span className="font-semibold text-slate-700">
              {product.stock}
            </span>
          </p>
        </div>

        <button
          type="button"
          disabled={isOutOfStock || loading}
          onClick={handleAddToCart}
          className={`mt-6 w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${
            isOutOfStock || loading
              ? "cursor-not-allowed bg-slate-100 text-slate-400"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {loading
            ? "Agregando..."
            : isOutOfStock
              ? "Producto agotado"
              : "Agregar al carrito"}
        </button>

        {message && (
          <p
            className={`mt-3 text-center text-sm font-medium ${
              message.includes("agregado")
                ? "text-emerald-600"
                : "text-red-600"
            }`}
          >
            {message}
          </p>
        )}
      </div>
    </article>
  );
}