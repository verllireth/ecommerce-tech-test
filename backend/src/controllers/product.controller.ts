import { Request, Response } from "express";
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../services/product.service";
import { productSchema } from "../validations/product.validation";

export async function create(req: Request, res: Response) {
  try {
    const data = productSchema.parse(req.body);

    const product = await createProduct(data);

    return res.status(201).json({
      success: true,
      message: "Producto creado correctamente",
      data: product,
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

export async function findAll(req: Request, res: Response) {
  const { category, search, page, limit } = req.query;

  const products = await getProducts(
    category as string,
    search as string,
    Number(page) || 1,
    Number(limit) || 10
  );

  return res.json({
    success: true,
    data: products,
  });
}

export async function findOne(req: Request, res: Response) {
  const product = await getProductById(Number(req.params.id));

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Producto no encontrado",
    });
  }

  return res.json({
    success: true,
    data: product,
  });
}

export async function update(req: Request, res: Response) {
  try {
    const data = productSchema.parse(req.body);

    const product = await updateProduct(
      Number(req.params.id),
      data
    );

    return res.json({
      success: true,
      message: "Producto actualizado correctamente",
      data: product,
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

export async function remove(req: Request, res: Response) {
  try {
    await deleteProduct(Number(req.params.id));

    return res.json({
      success: true,
      message: "Producto eliminado correctamente",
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