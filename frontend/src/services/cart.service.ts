import {
  AddToCartDTO,
  CartItem,
  UpdateCartDTO,
} from "../types/cart";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface CartResponse {
  success: boolean;
  data: CartItem[];
}

interface CartItemResponse {
  success: boolean;
  message: string;
  data: CartItem;
}

interface MessageResponse {
  success: boolean;
  message: string;
}

function getToken(): string {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Usuario no autenticado");
  }

  return token;
}

async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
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

export async function getCart(): Promise<CartResponse> {
  return request<CartResponse>("/api/cart");
}

export async function addToCart(
  data: AddToCartDTO
): Promise<CartItemResponse> {
  return request<CartItemResponse>("/api/cart", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateCartItem(
  id: number,
  data: UpdateCartDTO
): Promise<CartItemResponse> {
  return request<CartItemResponse>(`/api/cart/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function removeFromCart(
  id: number
): Promise<MessageResponse> {
  return request<MessageResponse>(`/api/cart/${id}`, {
    method: "DELETE",
  });
}

export async function checkout(): Promise<MessageResponse> {
  return request<MessageResponse>("/api/cart/checkout", {
    method: "POST",
  });
}