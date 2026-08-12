"use client";

import { ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface AuthGuardProps {
  children: ReactNode;
  requiredRole?: "CLIENT" | "ADMIN";
}

export default function AuthGuard({
  children,
  requiredRole,
}: AuthGuardProps) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userJson = localStorage.getItem("user");

    if (!token || !userJson) {
      router.replace("/login");
      return;
    }

    if (requiredRole) {
      try {
        const user = JSON.parse(userJson);

        if (user.role !== requiredRole) {
          router.replace("/products");
          return;
        }
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.replace("/login");
        return;
      }
    }

    setChecking(false);
  }, [router, requiredRole]);

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-500">
          Verificando acceso...
        </p>
      </main>
    );
  }

  return <>{children}</>;
}