import { create, findAll, findOne, update, remove } from "../src/controllers/product.controller";
import * as productService from "../src/services/product.service";

describe("Product Controller", () => {
  let req: any;
  let res: any;

  beforeEach(() => {
    req = { params: {}, body: {}, query: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.restoreAllMocks();
  });

  // ==========================================
  // CREATE
  // ==========================================
  describe("create", () => {
    test("debe crear un producto correctamente y devolver estado 201", async () => {
      const validBody = {
        name: "Laptop Gamer",
        description: "Laptop de alta gama",
        price: 3500,
        stock: 5,
        image: "laptop.jpg",
        category: "Tecnología",
      };

      req.body = validBody;

      const createdProduct = { id: 1, ...validBody };
      jest.spyOn(productService, "createProduct").mockResolvedValue(createdProduct as any);

      await create(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Producto creado correctamente",
        data: createdProduct,
      });
    });

    test("debe devolver estado 400 si la validación de Zod falla", async () => {
      req.body = {}; // Body inválido

      await create(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
        })
      );
    });

    test("debe devolver estado 500 en caso de un error no mapeado", async () => {
      req.body = {
        name: "Laptop Gamer",
        description: "Laptop de alta gama",
        price: 3500,
        stock: 5,
        image: "laptop.jpg",
        category: "Tecnología",
      };

      jest.spyOn(productService, "createProduct").mockImplementation(() => {
        throw "String error throw"; // Lanza algo que no sea instancia de Error
      });

      await create(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Error interno del servidor",
      });
    });
  });

  // ==========================================
  // FIND ALL
  // ==========================================
  describe("findAll", () => {
    test("debe devolver la lista de productos con estado 200", async () => {
      req.query = { page: "1", limit: "10" };

      const mockData = { products: [], total: 0, page: 1, limit: 10, totalPages: 0 };
      jest.spyOn(productService, "getProducts").mockResolvedValue(mockData as any);

      await findAll(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockData,
      });
    });
  });

  // ==========================================
  // FIND ONE
  // ==========================================
  describe("findOne", () => {
    test("debe devolver el producto solicitado si existe", async () => {
      req.params.id = "1";
      const mockProduct = { id: 1, name: "Mouse" };
      jest.spyOn(productService, "getProductById").mockResolvedValue(mockProduct as any);

      await findOne(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockProduct,
      });
    });

    test("debe devolver estado 404 si el producto no existe", async () => {
      req.params.id = "999";
      jest.spyOn(productService, "getProductById").mockResolvedValue(null);

      await findOne(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Producto no encontrado",
      });
    });
  });

  // ==========================================
  // UPDATE
  // ==========================================
  describe("update", () => {
    test("debe actualizar el producto correctamente", async () => {
      req.params.id = "1";
      const validBody = {
        name: "Laptop Modificada",
        description: "Laptop actualizada",
        price: 3800,
        stock: 4,
        image: "laptop2.jpg",
        category: "Tecnología",
      };
      req.body = validBody;

      const updatedProduct = { id: 1, ...validBody };
      jest.spyOn(productService, "updateProduct").mockResolvedValue(updatedProduct as any);

      await update(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Producto actualizado correctamente",
        data: updatedProduct,
      });
    });

    test("debe devolver estado 400 si falla la validación en update", async () => {
      req.params.id = "1";
      req.body = {}; // Inválido

      await update(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
        })
      );
    });

    test("debe devolver estado 500 si ocurre un error no esperado en update", async () => {
      req.params.id = "1";
      req.body = {
        name: "Laptop Modificada",
        description: "Laptop actualizada",
        price: 3800,
        stock: 4,
        image: "laptop2.jpg",
        category: "Tecnología",
      };

      jest.spyOn(productService, "updateProduct").mockImplementation(() => {
        throw "String error throw";
      });

      await update(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Error interno del servidor",
      });
    });
  });

  // ==========================================
  // REMOVE
  // ==========================================
  describe("remove", () => {
    test("debe eliminar el producto correctamente", async () => {
      req.params.id = "1";
      jest.spyOn(productService, "deleteProduct").mockResolvedValue(undefined as any);

      await remove(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Producto eliminado correctamente",
      });
    });

    test("debe devolver estado 400 si el servicio lanza un Error", async () => {
      req.params.id = "999";
      jest.spyOn(productService, "deleteProduct").mockRejectedValue(new Error("Producto no encontrado"));

      await remove(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Producto no encontrado",
      });
    });

    test("debe devolver estado 500 si ocurre un error no esperado en remove", async () => {
      req.params.id = "1";
      jest.spyOn(productService, "deleteProduct").mockImplementation(() => {
        throw "String error throw";
      });

      await remove(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Error interno del servidor",
      });
    });
  });
});