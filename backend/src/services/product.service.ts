import { Op } from "sequelize";
import { Product } from "../models/Product";

export interface CreateProductDTO {
  name: string;
  description: string;
  price: number;
  stock: number;
  image?: string;
  category: string;
}

// ==========================================
// CREAR PRODUCTO
// ==========================================

export async function createProduct(data: CreateProductDTO) {
  const product = await Product.create(data);

  return product;
}

// ==========================================
// OBTENER PRODUCTOS
// ==========================================

export async function getProducts(
  category?: string,
  search?: string,
  page: number = 1,
  limit: number = 10
) {
  const where: any = {};

  if (category) {
    where.category = category;
  }

  if (search) {
    where.name = {
      [Op.like]: `%${search}%`,
    };
  }

  const offset = (page - 1) * limit;

  const { rows, count } = await Product.findAndCountAll({
    where,
    limit,
    offset,
    order: [["createdAt", "DESC"]],
  });

  return {
  products: rows,
  total: count,
  page,
  limit,
  totalPages: Math.ceil(count / limit),
};
}

// ==========================================
// OBTENER PRODUCTO POR ID
// ==========================================

export async function getProductById(id: number) {
  return await Product.findByPk(id);
}

// ==========================================
// ACTUALIZAR PRODUCTO
// ==========================================

export async function updateProduct(
  id: number,
  data: CreateProductDTO
) {
  const product = await Product.findByPk(id);

  if (!product) {
    throw new Error("Producto no encontrado");
  }

  await product.update(data);

  return product;
}

// ==========================================
// ELIMINAR PRODUCTO
// ==========================================

export async function deleteProduct(id: number) {
  const product = await Product.findByPk(id);

  if (!product) {
    throw new Error("Producto no encontrado");
  }

  await product.destroy();

  return product;
}