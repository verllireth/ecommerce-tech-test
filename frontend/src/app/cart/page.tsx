"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import AuthGuard from "@/components/AuthGuard";

import {
  getCart,
  updateCartItem,
  removeFromCart,
  checkout,
} from "@/services/cart.service";

import { CartItem } from "@/types/cart";

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);

  async function loadCart() {
    try {
      setLoading(true);
      setError("");

      const response = await getCart();

      setCart(response.data);
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("No se pudo cargar el carrito");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCart();
  }, []);

  async function handleQuantityChange(
    id: number,
    quantity: number
  ) {
    if (quantity < 1) return;

    try {
      setError("");

      await updateCartItem(id, { quantity });
      await loadCart();
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      }
    }
  }

  async function handleRemove(id: number) {
    try {
      setError("");

      await removeFromCart(id);
      await loadCart();
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      }
    }
  }

  async function handleCheckout() {
    try {
      setCheckingOut(true);
      setError("");

      await checkout();

      await loadCart();

      alert("Compra realizada correctamente");
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message);
      }
    } finally {
      setCheckingOut(false);
    }
  }

  const total = cart.reduce((sum, item) => {
    return sum + (item.product?.price ?? 0) * item.quantity;
  }, 0);

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <AuthGuard>
      <main className="min-h-screen bg-slate-50">
        <Header />

        <section className="mx-auto max-w-7xl px-6 py-12">
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              Tu compra
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Mi carrito
            </h1>

            <p className="mt-2 text-slate-500">
              Revisa tus productos antes de finalizar la compra.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <p className="text-slate-500">
                Cargando carrito...
              </p>
            </div>
          ) : cart.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
              <div className="text-5xl">🛒</div>

              <h2 className="mt-4 text-xl font-semibold text-slate-900">
                Tu carrito está vacío
              </h2>

              <p className="mt-2 text-slate-500">
                Agrega algunos productos para comenzar tu compra.
              </p>

              <Link
                href="/products"
                className="mt-6 inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Ver productos
              </Link>
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
              <div className="space-y-4">
                {cart.map((item) => {
                  const product = item.product;

                  if (!product) return null;

                  const subtotal =
                    product.price * item.quantity;

                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                            {product.category}
                          </p>

                          <h2 className="mt-1 text-xl font-semibold text-slate-900">
                            {product.name}
                          </h2>

                          <p className="mt-1 text-sm leading-6 text-slate-500">
                            {product.description}
                          </p>
                        </div>

                        <div className="sm:text-right">
                          <p className="text-lg font-bold text-slate-900">
                            $
                            {product.price.toLocaleString(
                              "es-CO"
                            )}
                          </p>

                          <p className="mt-1 text-sm text-slate-500">
                            Subtotal: $
                            {subtotal.toLocaleString(
                              "es-CO"
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              handleQuantityChange(
                                item.id,
                                item.quantity - 1
                              )
                            }
                            disabled={item.quantity <= 1}
                            className="h-9 w-9 rounded-lg border border-slate-300 text-lg text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            −
                          </button>

                          <span className="w-8 text-center font-semibold text-slate-900">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              handleQuantityChange(
                                item.id,
                                item.quantity + 1
                              )
                            }
                            className="h-9 w-9 rounded-lg border border-slate-300 text-lg text-slate-700 transition hover:bg-slate-50"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleRemove(item.id)
                          }
                          className="text-sm font-semibold text-red-500 transition hover:text-red-600"
                        >
                          Eliminar
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-6">
                <h2 className="text-lg font-bold text-slate-900">
                  Resumen de compra
                </h2>

                <div className="mt-6 flex justify-between text-sm">
                  <span className="text-slate-500">
                    Productos
                  </span>

                  <span className="font-medium text-slate-900">
                    {totalItems}
                  </span>
                </div>

                <div className="mt-4 flex justify-between border-t border-slate-100 pt-4">
                  <span className="font-semibold text-slate-900">
                    Total
                  </span>

                  <span className="text-2xl font-bold text-slate-900">
                    ${total.toLocaleString("es-CO")}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={checkingOut}
                  className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {checkingOut
                    ? "Procesando compra..."
                    : "Finalizar compra"}
                </button>

                <Link
                  href="/products"
                  className="mt-3 block w-full rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Seguir comprando
                </Link>
              </aside>
            </div>
          )}
        </section>
      </main>
    </AuthGuard>
  );
}