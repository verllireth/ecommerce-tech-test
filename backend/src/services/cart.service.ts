import { Cart } from "../models/Cart";
import { Product } from "../models/Product";

interface AddToCartDTO {
  userId: number;
  productId: number;
  quantity: number;
}

export async function addToCart(data: AddToCartDTO) {
  const product = await Product.findByPk(data.productId);

  if (!product) {
    throw new Error("Producto no encontrado");
  }

  // Validar que no agregue más del stock disponible
  if (data.quantity > product.stock) {
    throw new Error("Stock insuficiente");
  }

  const itemExists = await Cart.findOne({
    where: {
      userId: data.userId,
      productId: data.productId,
    },
  });

  if (itemExists) {
    const newQuantity = itemExists.quantity + data.quantity;

    // Validar que la suma no supere el stock
    if (newQuantity > product.stock) {
      throw new Error("Stock insuficiente");
    }

    await itemExists.update({
      quantity: newQuantity,
    });

    return itemExists;
  }

  const item = await Cart.create(data);

  return item;
}

export async function getCart(userId: number) {
  return await Cart.findAll({
    where: {
      userId,
    },
    include: [
      {
        model: Product,
      },
    ],
  });
}

export async function updateCartItem(
  id: number,
  userId: number,
  quantity: number
) {
  const item = await Cart.findOne({
    where: {
      id,
      userId,
    },
  });

  if (!item) {
    throw new Error("Producto no encontrado en el carrito");
  }

  const product = await Product.findByPk(item.productId);

  if (!product) {
    throw new Error("Producto no encontrado");
  }

  // Validar el stock antes de actualizar
  if (quantity > product.stock) {
    throw new Error("Stock insuficiente");
  }

  await item.update({
    quantity,
  });

  return item;
}

export async function removeFromCart(
  id: number,
  userId: number
) {
  const item = await Cart.findOne({
    where: {
      id,
      userId,
    },
  });

  if (!item) {
    throw new Error("Producto no encontrado en el carrito");
  }

  await item.destroy();

}

export async function checkout(userId: number) {
  const cartItems = await Cart.findAll({
    where: {
      userId,
    },
    include: [
      {
        model: Product,
      },
    ],
  });

  if (cartItems.length === 0) {
    throw new Error("El carrito está vacío");
  }

  // Validar stock de todos los productos
  for (const item of cartItems) {
    const product = item.product;

    if (!product) {
      throw new Error("Producto no encontrado");
    }

    if (item.quantity > product.stock) {
      throw new Error(
        `Stock insuficiente para el producto: ${product.name}`
      );
    }
  }

  // Descontar stock
  for (const item of cartItems) {
    const product = item.product;

    if (!product) {
      continue;
    }

    await product.update({
      stock: product.stock - item.quantity,
    });
  }

  // Vaciar carrito
  await Cart.destroy({
    where: {
      userId,
    },
  });

  return {
    message: "Compra realizada correctamente",
  };
}