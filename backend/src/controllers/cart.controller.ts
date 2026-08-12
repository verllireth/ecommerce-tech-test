import { Response } from "express";
import { AuthRequest } from "../middlewares/auth.middleware";
import {
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart,
  checkout,
} from "../services/cart.service";

export async function create(
  req: AuthRequest,
  res: Response
) {
  try {
    const { productId, quantity } = req.body;

    const item = await addToCart({
      userId: req.user!.id,
      productId,
      quantity,
    });

    return res.status(201).json({
      success: true,
      message: "Producto agregado al carrito",
      data: item,
    });
  } catch (error) {
    if (error instanceof Error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Error interno del servidor",
    });
  }
}

export async function findAll(
  req: AuthRequest,
  res: Response
) {
  const cart = await getCart(req.user!.id);

  return res.json({
    success: true,
    data: cart,
  });
}

export async function update(
  req: AuthRequest,
  res: Response
) {
  try {
    const { quantity } = req.body;

    const item = await updateCartItem(
    Number(req.params.id),
    req.user!.id,
    quantity
    );

    return res.json({
      success: true,
      message: "Cantidad actualizada",
      data: item,
    });
  } catch (error) {
    if (error instanceof Error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Error interno del servidor",
    });
  }
}

export async function remove(
  req: AuthRequest,
  res: Response
) {
  try {
  await removeFromCart(
  Number(req.params.id),
  req.user!.id
  );

    return res.json({
      success: true,
      message: "Producto eliminado del carrito",
    });
  } catch (error) {
    if (error instanceof Error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Error interno del servidor",
    });
  }

  
}

export async function checkoutCart(
  req: AuthRequest,
  res: Response
) {
  try {
    const result = await checkout(req.user!.id);

    return res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    if (error instanceof Error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Error interno del servidor",
    });
  }
}