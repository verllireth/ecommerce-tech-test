"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";

interface ProductForm {
  name: string;
  description: string;
  price: string;
  stock: string;
  category: string;
  image: string;
}

interface JwtPayload {
  id: number;
  role: string;
  exp?: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const [form, setForm] = useState<ProductForm>({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "",
    image: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // VERIFICAR TOKEN Y ROL ADMIN
  // ==========================================
  useEffect(() => {
    function checkAuthorization() {
      const token = localStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const payloadBase64 = token.split(".")[1];

        if (!payloadBase64) {
          throw new Error("Token inválido");
        }

        const payload: JwtPayload = JSON.parse(
          atob(
            payloadBase64
              .replace(/-/g, "+")
              .replace(/_/g, "/")
          )
        );

        // Verificar expiración
        if (
          payload.exp &&
          payload.exp * 1000 < Date.now()
        ) {
          localStorage.removeItem("token");
          router.replace("/login");
          return;
        }

        // Verificar rol
        if (payload.role !== "ADMIN") {
          router.replace("/");
          return;
        }

        // Usuario autorizado
        loadProduct();
      } catch {
        localStorage.removeItem("token");
        router.replace("/login");
      }
    }

    async function loadProduct() {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");

        if (!token) {
          router.replace("/login");
          return;
        }

        const response = await fetch(
          `${API_URL}/api/products/${id}`,
          {
            cache: "no-store",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message ||
              "No se pudo cargar el producto"
          );
        }

        const product = result.data;

        setForm({
          name: product.name ?? "",
          description: product.description ?? "",
          price: String(product.price ?? ""),
          stock: String(product.stock ?? ""),
          category: product.category ?? "",
          image: product.image ?? "",
        });
      } catch (error) {
        if (error instanceof Error) {
          setError(error.message);
        } else {
          setError("No se pudo cargar el producto");
        }
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      checkAuthorization();
    }
  }, [id, router]);

  // ==========================================
  // CAMBIAR CAMPOS
  // ==========================================
  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  // ==========================================
  // ACTUALIZAR PRODUCTO
  // ==========================================
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/products/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: form.name,
            description: form.description,
            price: Number(form.price),
            stock: Number(form.stock),
            category: form.category,
            image: form.image || undefined,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "No se pudo actualizar el producto"
        );
      }

      setSuccess(
        "Producto actualizado correctamente."
      );

      // IMPORTANTE:
      // Tu panel está en /admin, NO en /admin/products
      setTimeout(() => {
        router.push("/admin");
        router.refresh();
      }, 800);
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Error al actualizar el producto");
      }
    } finally {
      setSaving(false);
    }
  }

  // ==========================================
  // CARGANDO
  // ==========================================
  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <Header />

        <section className="mx-auto max-w-3xl px-6 py-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <p className="text-slate-500">
              Verificando permisos...
            </p>
          </div>
        </section>
      </main>
    );
  }

  // ==========================================
  // PÁGINA
  // ==========================================
  return (
    <main className="min-h-screen bg-slate-50">
      <Header />

      <section className="mx-auto max-w-3xl px-6 py-12">
        {/* Encabezado */}
        <div className="mb-8">
          <Link
            href="/admin"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            ← Volver al inventario
          </Link>

          <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-blue-600">
            Administración
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Editar producto
          </h1>

          <p className="mt-2 text-slate-500">
            Modifica la información del producto.
          </p>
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

        {/* Success */}
        {success && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-600"
          >
            {success}
          </div>
        )}

        {/* Formulario */}
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {/* Nombre */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Nombre
              </label>

              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                required
                minLength={3}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            {/* Descripción */}
            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Descripción
              </label>

              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                minLength={10}
                rows={4}
                className="w-full resize-none rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            {/* Precio + Stock */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="price"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Precio
                </label>

                <input
                  id="price"
                  name="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="stock"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Stock
                </label>

                <input
                  id="stock"
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Categoría */}
            <div>
              <label
                htmlFor="category"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Categoría
              </label>

              <input
                id="category"
                name="category"
                type="text"
                value={form.category}
                onChange={handleChange}
                required
                minLength={3}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            {/* Imagen */}
            <div>
              <label
                htmlFor="image"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Imagen
              </label>

              <input
                id="image"
                name="image"
                type="text"
                value={form.image}
                onChange={handleChange}
                placeholder="iphone16.jpg"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />

              <p className="mt-2 text-xs text-slate-400">
                Nombre o URL de la imagen del producto.
              </p>
            </div>

            {/* Botones */}
            <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
              <Link
                href="/admin"
                className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancelar
              </Link>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Guardando..."
                  : "Guardar cambios"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}