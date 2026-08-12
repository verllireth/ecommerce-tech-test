"use client";

import Link from "next/link";
import Header from "@/components/Header";
import ProductForm from "@/components/ProductForm";
import AuthGuard from "@/components/AuthGuard";

export default function NewProductPage() {
  return (
    <AuthGuard requiredRole="ADMIN">
      <main className="min-h-screen bg-slate-50">
        <Header />

        <section className="mx-auto max-w-4xl px-6 py-12">
          <div className="mb-8">
            <Link
              href="/admin"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              ← Volver al panel
            </Link>

            <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-blue-600">
              Administración
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Nuevo producto
            </h1>

            <p className="mt-2 text-slate-500">
              Agrega un nuevo producto al inventario.
            </p>
          </div>

          <ProductForm />
        </section>
      </main>
    </AuthGuard>
  );
}