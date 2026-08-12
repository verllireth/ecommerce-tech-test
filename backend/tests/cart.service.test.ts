import {
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart,
  checkout,
} from "../src/services/cart.service";

import { Cart } from "../src/models/Cart";
import { Product } from "../src/models/Product";

describe("Cart Service", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("addToCart", () => {
    test("debe agregar un producto al carrito", async () => {
      const product = {
        id: 1,
        stock: 10,
      };

      const createdItem = {
        id: 1,
        userId: 1,
        productId: 1,
        quantity: 2,
      };

      jest.spyOn(Product, "findByPk").mockResolvedValue(product as any);

      jest.spyOn(Cart, "findOne").mockResolvedValue(null);

      jest
        .spyOn(Cart, "create")
        .mockResolvedValue(createdItem as any);

      const result = await addToCart({
        userId: 1,
        productId: 1,
        quantity: 2,
      });

      expect(result).toEqual(createdItem);
      expect(Cart.create).toHaveBeenCalledWith({
        userId: 1,
        productId: 1,
        quantity: 2,
      });
    });

    test("debe rechazar un producto inexistente", async () => {
      jest.spyOn(Product, "findByPk").mockResolvedValue(null);

      await expect(
        addToCart({
          userId: 1,
          productId: 999,
          quantity: 1,
        })
      ).rejects.toThrow("Producto no encontrado");
    });

    test("debe rechazar una cantidad mayor al stock", async () => {
      const product = {
        id: 1,
        stock: 3,
      };

      jest.spyOn(Product, "findByPk").mockResolvedValue(product as any);

      await expect(
        addToCart({
          userId: 1,
          productId: 1,
          quantity: 5,
        })
      ).rejects.toThrow("Stock insuficiente");
    });

    test("debe sumar cantidad si el producto ya existe en el carrito", async () => {
      const product = {
        id: 1,
        stock: 10,
      };

      const itemExists = {
        quantity: 2,
        update: jest.fn().mockResolvedValue(undefined),
      };

      jest.spyOn(Product, "findByPk").mockResolvedValue(product as any);

      jest
        .spyOn(Cart, "findOne")
        .mockResolvedValue(itemExists as any);

      const result = await addToCart({
        userId: 1,
        productId: 1,
        quantity: 3,
      });

      expect(itemExists.update).toHaveBeenCalledWith({
        quantity: 5,
      });

      expect(result).toBe(itemExists);
    });

    test("debe rechazar si la nueva cantidad supera el stock", async () => {
      const product = {
        id: 1,
        stock: 4,
      };

      const itemExists = {
        quantity: 3,
        update: jest.fn(),
      };

      jest.spyOn(Product, "findByPk").mockResolvedValue(product as any);

      jest
        .spyOn(Cart, "findOne")
        .mockResolvedValue(itemExists as any);

      await expect(
        addToCart({
          userId: 1,
          productId: 1,
          quantity: 2,
        })
      ).rejects.toThrow("Stock insuficiente");

      expect(itemExists.update).not.toHaveBeenCalled();
    });
  });

  describe("getCart", () => {
    test("debe obtener el carrito del usuario", async () => {
      const cartItems = [
        {
          id: 1,
          userId: 1,
          productId: 1,
          quantity: 2,
        },
      ];

      jest
        .spyOn(Cart, "findAll")
        .mockResolvedValue(cartItems as any);

      const result = await getCart(1);

      expect(result).toEqual(cartItems);

      expect(Cart.findAll).toHaveBeenCalledWith({
        where: {
          userId: 1,
        },
        include: [
          {
            model: Product,
          },
        ],
      });
    });
  });

  describe("updateCartItem", () => {
    test("debe actualizar la cantidad del carrito", async () => {
      const item = {
        productId: 1,
        update: jest.fn().mockResolvedValue(undefined),
      };

      const product = {
        id: 1,
        stock: 10,
      };

      jest
        .spyOn(Cart, "findOne")
        .mockResolvedValue(item as any);

      jest
        .spyOn(Product, "findByPk")
        .mockResolvedValue(product as any);

      const result = await updateCartItem(1, 1, 5);

      expect(item.update).toHaveBeenCalledWith({
        quantity: 5,
      });

      expect(result).toBe(item);
    });

    test("no debe permitir actualizar un carrito de otro usuario", async () => {
      jest.spyOn(Cart, "findOne").mockResolvedValue(null);

      await expect(
        updateCartItem(1, 2, 5)
      ).rejects.toThrow(
        "Producto no encontrado en el carrito"
      );
    });

    test("debe rechazar una cantidad mayor al stock", async () => {
      const item = {
        productId: 1,
        update: jest.fn(),
      };

      const product = {
        id: 1,
        stock: 3,
      };

      jest
        .spyOn(Cart, "findOne")
        .mockResolvedValue(item as any);

      jest
        .spyOn(Product, "findByPk")
        .mockResolvedValue(product as any);

      await expect(
        updateCartItem(1, 1, 5)
      ).rejects.toThrow("Stock insuficiente");

      expect(item.update).not.toHaveBeenCalled();
    });
  });

  describe("removeFromCart", () => {
    test("debe eliminar un producto del carrito", async () => {
      const item = {
        destroy: jest.fn().mockResolvedValue(undefined),
      };

      jest
        .spyOn(Cart, "findOne")
        .mockResolvedValue(item as any);

      await removeFromCart(1, 1);

      expect(item.destroy).toHaveBeenCalled();
    });

    test("no debe permitir eliminar un carrito de otro usuario", async () => {
      jest.spyOn(Cart, "findOne").mockResolvedValue(null);

      await expect(
        removeFromCart(1, 2)
      ).rejects.toThrow(
        "Producto no encontrado en el carrito"
      );
    });
  });

  describe("checkout", () => {
    test("debe rechazar un carrito vacío", async () => {
      jest.spyOn(Cart, "findAll").mockResolvedValue([]);

      await expect(
        checkout(1)
      ).rejects.toThrow("El carrito está vacío");
    });

    test("debe rechazar checkout cuando no hay stock suficiente", async () => {
      const product = {
        id: 1,
        name: "Producto prueba",
        stock: 2,
      };

      const cartItem = {
        quantity: 5,
        product,
      };

      jest
        .spyOn(Cart, "findAll")
        .mockResolvedValue([cartItem] as any);

      await expect(
        checkout(1)
      ).rejects.toThrow(
        "Stock insuficiente para el producto: Producto prueba"
      );
    });

    test("debe realizar checkout correctamente", async () => {
      const product = {
        id: 1,
        name: "Producto prueba",
        stock: 10,
        update: jest.fn().mockResolvedValue(undefined),
      };

      const cartItem = {
        quantity: 3,
        product,
      };

      jest
        .spyOn(Cart, "findAll")
        .mockResolvedValue([cartItem] as any);

      jest.spyOn(Cart, "destroy").mockResolvedValue(1);

      const result = await checkout(1);

      expect(product.update).toHaveBeenCalledWith({
        stock: 7,
      });

      expect(Cart.destroy).toHaveBeenCalledWith({
        where: {
          userId: 1,
        },
      });

      expect(result).toEqual({
        message: "Compra realizada correctamente",
      });
    });
  });
});