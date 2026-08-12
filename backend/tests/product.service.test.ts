import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../src/services/product.service";

import { Product } from "../src/models/Product";

describe("Product Service", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("createProduct", () => {
    test("debe crear un producto correctamente", async () => {
      const productData = {
        name: "Laptop",
        description: "Laptop de prueba",
        price: 2500,
        stock: 10,
        image: "laptop.jpg",
        category: "Tecnología",
      };

      const productCreated = {
        id: 1,
        ...productData,
      };

      jest
        .spyOn(Product, "create")
        .mockResolvedValue(productCreated as any);

      const result = await createProduct(productData);

      expect(result).toEqual(productCreated);

      expect(Product.create).toHaveBeenCalledWith(productData);
    });
  });


describe("getProducts", () => {
  test("debe obtener los productos correctamente", async () => {
    const products = [
      {
        id: 1,
        name: "Laptop",
        price: 2500,
        stock: 10,
      },
      {
        id: 2,
        name: "Mouse",
        price: 50,
        stock: 20,
      },
    ];

    jest
      .spyOn(Product, "findAndCountAll")
      .mockResolvedValue({
        rows: products,
        count: products.length,
      } as any);

    const result = await getProducts(
      undefined,
      undefined,
      1,
      10
    );


    expect(result).toEqual({
      products,
      total: products.length,
      page: 1,
      limit: 10,
      totalPages: 1,
    });

    expect(Product.findAndCountAll).toHaveBeenCalledWith({
      where: {},
      limit: 10,
      offset: 0,
      order: [["createdAt", "DESC"]],
    });
  });
});

  
  describe("getProductById", () => {
    test("debe obtener un producto por ID", async () => {
      const product = {
        id: 1,
        name: "Laptop",
        price: 2500,
        stock: 10,
      };

      jest
        .spyOn(Product, "findByPk")
        .mockResolvedValue(product as any);

      const result = await getProductById(1);

      expect(result).toEqual(product);

      expect(Product.findByPk).toHaveBeenCalledWith(1);
    });

    test("debe devolver null si el producto no existe", async () => {
      jest
        .spyOn(Product, "findByPk")
        .mockResolvedValue(null);

      const result = await getProductById(999);

      expect(result).toBeNull();

      expect(Product.findByPk).toHaveBeenCalledWith(999);
    });
  });



  describe("updateProduct", () => {
    test("debe actualizar un producto correctamente", async () => {
      const product = {
        id: 1,
        name: "Laptop",
        description: "Laptop de prueba",
        price: 2500,
        stock: 10,
        category: "Tecnología",
        update: jest.fn().mockResolvedValue(undefined),
      };

      const updateData = {
        name: "Laptop actualizada",
        description: "Laptop actualizada",
        price: 2800,
        stock: 10,
        category: "Tecnología",
      };

      jest
        .spyOn(Product, "findByPk")
        .mockResolvedValue(product as any);

      const result = await updateProduct(1, updateData);

      expect(product.update).toHaveBeenCalledWith(updateData);

      expect(result).toBe(product);
    });

    test("debe lanzar error si el producto no existe", async () => {
      jest
        .spyOn(Product, "findByPk")
        .mockResolvedValue(null);

      await expect(
        updateProduct(999, {
          name: "Producto",
          description: "Producto de prueba",
          price: 100,
          stock: 10,
          category: "Tecnología",
        })
      ).rejects.toThrow("Producto no encontrado");
    });
  });



  describe("deleteProduct", () => {
    test("debe eliminar un producto correctamente", async () => {
      const product = {
        id: 1,
        destroy: jest.fn().mockResolvedValue(undefined),
      };

      jest
        .spyOn(Product, "findByPk")
        .mockResolvedValue(product as any);

      await deleteProduct(1);

      expect(product.destroy).toHaveBeenCalled();
    });

    test("debe lanzar error si el producto no existe", async () => {
      jest
        .spyOn(Product, "findByPk")
        .mockResolvedValue(null);

      await expect(
        deleteProduct(999)
      ).rejects.toThrow("Producto no encontrado");
    });
  });
});