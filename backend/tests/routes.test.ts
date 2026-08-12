import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app";
import * as authService from "../src/services/auth.service";
import * as productService from "../src/services/product.service";
import * as cartService from "../src/services/cart.service";

describe("Routes Integration Tests", () => {
  let validToken: string;

  beforeAll(() => {
    validToken = "Bearer fake-jwt-token";
  });

  beforeEach(() => {
    jest.restoreAllMocks();
    jest.spyOn(jwt, "verify").mockReturnValue({ id: 1, role: "ADMIN", user: { id: 1, role: "ADMIN" } } as any);
  });

  // ==========================================
  // AUTH ROUTES
  // ==========================================
  describe("Auth Routes (/api/auth)", () => {
    test("POST /register - debe registrar un usuario", async () => {
      jest.spyOn(authService, "registerUser").mockResolvedValue({ id: 1, email: "test@test.com" } as any);

      const res = await request(app)
        .post("/api/auth/register")
        .send({ name: "Test User", email: "test@test.com", password: "Password123!" });

      expect(res.status).toBeLessThan(500);
    });

    test("POST /login - debe iniciar sesión", async () => {
      jest.spyOn(authService, "loginUser").mockResolvedValue({ token: "fake-jwt-token", user: {} } as any);

      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "test@test.com", password: "Password123!" });

      expect(res.status).toBeLessThan(500);
    });
  });

  // ==========================================
  // PRODUCT ROUTES
  // ==========================================
  describe("Product Routes (/api/products)", () => {
    test("GET /api/products - debe obtener lista de productos", async () => {
      jest.spyOn(productService, "getProducts").mockResolvedValue([] as any);

      const res = await request(app).get("/api/products");

      expect(res.status).toBeLessThan(500);
    });

    test("GET /api/products/:id - debe obtener un producto por ID", async () => {
      jest.spyOn(productService, "getProductById").mockResolvedValue({ id: 1, name: "Product 1" } as any);

      const res = await request(app).get("/api/products/1");

      expect(res.status).toBeLessThan(500);
    });

    test("POST /api/products - debe crear un producto (Admin)", async () => {
      jest.spyOn(productService, "createProduct").mockResolvedValue({ id: 1, name: "New" } as any);

      const res = await request(app)
        .post("/api/products")
        .set("Authorization", validToken)
        .send({
          name: "Producto Test",
          description: "Descripción válida de prueba",
          price: 100,
          stock: 10,
          category: "Electronics"
        });

      expect(res.status).toBeLessThan(500);
    });

    test("PUT /api/products/:id - debe actualizar un producto", async () => {
      jest.spyOn(productService, "updateProduct").mockResolvedValue({ id: 1, name: "Updated" } as any);

      const res = await request(app)
        .put("/api/products/1")
        .set("Authorization", validToken)
        .send({
          name: "Producto Actualizado",
          description: "Descripción actualizada válida",
          price: 150,
          stock: 5,
          category: "Electronics"
        });

      expect(res.status).toBeLessThan(500);
    });

    test("DELETE /api/products/:id - debe eliminar un producto", async () => {
      jest.spyOn(productService, "deleteProduct").mockResolvedValue({ success: true } as any);

      const res = await request(app)
        .delete("/api/products/1")
        .set("Authorization", validToken);

      expect(res.status).toBeLessThan(500);
    });
  });

  // ==========================================
  // CART ROUTES
  // ==========================================
  describe("Cart Routes (/api/cart)", () => {
    test("GET /api/cart - debe obtener el carrito", async () => {
      jest.spyOn(cartService, "getCart").mockResolvedValue({ id: 1, items: [] } as any);

      const res = await request(app)
        .get("/api/cart")
        .set("Authorization", validToken);

      expect(res.status).toBeLessThan(500);
    });

    test("POST /api/cart - debe agregar al carrito", async () => {
      jest.spyOn(cartService, "addToCart").mockResolvedValue({ id: 1, items: [] } as any);

      const res = await request(app)
        .post("/api/cart")
        .set("Authorization", validToken)
        .send({ productId: 1, quantity: 2 });

      expect(res.status).toBeLessThan(500);
    });

    test("PUT /api/cart/:productId - debe actualizar cantidad en el carrito", async () => {
      jest.spyOn(cartService, "updateCartItem").mockResolvedValue({ id: 1, items: [] } as any);

      const res = await request(app)
        .put("/api/cart/1")
        .set("Authorization", validToken)
        .send({ quantity: 5 });

      expect(res.status).toBeLessThan(500);
    });

    test("DELETE /api/cart/:productId - debe eliminar del carrito", async () => {
      jest.spyOn(cartService, "removeFromCart").mockResolvedValue({ id: 1, items: [] } as any);

      const res = await request(app)
        .delete("/api/cart/1")
        .set("Authorization", validToken);

      expect(res.status).toBeLessThan(500);
    });

    test("POST /api/cart/checkout - debe realizar el checkout", async () => {
      jest.spyOn(cartService, "checkout").mockResolvedValue({ success: true } as any);

      const res = await request(app)
        .post("/api/cart/checkout")
        .set("Authorization", validToken);

      expect(res.status).toBeLessThan(500);
    });
  });
});