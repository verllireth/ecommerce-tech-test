"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Product } from "@/types/product";

interface ProductFormProps {
  product?: Product;
}

export default function ProductForm({ product }: ProductFormProps) {
  const router = useRouter();

  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(
    product?.description ?? ""
  );
  const [price, setPrice] = useState(
    product?.price?.toString() ?? ""
  );
  const [stock, setStock] = useState(
    product?.stock?.toString() ?? ""
  );
  const [category, setCategory] = useState(
    product?.category ?? ""
  );
  const [image, setImage] = useState(product?.image ?? "");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEditing = Boolean(product);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Usuario no autenticado");
      }

      const payload = {
        name,
        description,
        price: Number(price),
        stock: Number(stock),
        category,
        image: image || undefined,
      };

      const url = isEditing
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/products/${product!.id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/products`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "No se pudo guardar el producto"
        );
      }

      router.push("/admin");
      router.refresh();
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Ocurrió un error");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
    >
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Nombre */}
        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Nombre
          </label>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={3}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            placeholder="Ej. MacBook Pro"
          />
        </div>

        {/* Descripción */}
        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Descripción
          </label>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            minLength={10}
            rows={4}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            placeholder="Describe el producto..."
          />
        </div>

        {/* Precio */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Precio
          </label>

          <input
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            placeholder="0"
          />
        </div>

        {/* Stock */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Stock
          </label>

          <input
            type="number"
            min="0"
            step="1"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            required
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            placeholder="0"
          />
        </div>

        {/* Categoría */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Categoría
          </label>

          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            minLength={3}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            placeholder="Ej. Laptop"
          />
        </div>

        {/* Imagen */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Imagen
          </label>

          <input
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            placeholder="imagen.jpg"
          />
        </div>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push("/admin")}
          className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancelar
        </button>

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? "Guardando..."
            : isEditing
              ? "Guardar cambios"
              : "Crear producto"}
        </button>
      </div>
    </form>
  );
}