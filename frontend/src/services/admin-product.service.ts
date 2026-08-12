import { Product } from "@/types/product";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getToken(): string {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Usuario no autenticado");
  }

  return token;
}

async function request(
  url: string,
  options: RequestInit = {}
) {
  const token = getToken();

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message || "Error en la solicitud"
    );
  }

  return result;
}

export interface CreateProductDTO {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  image?: string;
}

export async function createProduct(
  data: CreateProductDTO
): Promise<Product> {
  const result = await request("/api/products", {
    method: "POST",
    body: JSON.stringify(data),
  });

  return result.data;
}

export async function updateProduct(
  id: number,
  data: CreateProductDTO
): Promise<Product> {
  const result = await request(`/api/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

  return result.data;
}

export async function deleteProduct(
  id: number
): Promise<void> {
  await request(`/api/products/${id}`, {
    method: "DELETE",
  });
}