import { Product } from "./product";

export interface CartItem {
  id: number;
  userId: number;
  productId: number;
  quantity: number;
  product?: Product;
}

export interface AddToCartDTO {
  productId: number;
  quantity: number;
}

export interface UpdateCartDTO {
  quantity: number;
}