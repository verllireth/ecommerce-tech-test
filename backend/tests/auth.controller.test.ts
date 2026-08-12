import { register, login } from "../src/controllers/auth.controller";
import * as authService from "../src/services/auth.service";

describe("Auth Controller", () => {
  let req: any;
  let res: any;

  beforeEach(() => {
    req = { body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.restoreAllMocks();
  });

  // ==========================================
  // REGISTER
  // ==========================================
  describe("register", () => {
    test("debe registrar un usuario exitosamente y devolver estado 201", async () => {
      const validBody = {
        name: "Usuario Test",
        email: "test@example.com",
        password: "password123",
      };
      req.body = validBody;

      const registeredUser = { id: 1, name: validBody.name, email: validBody.email, role: "user" };
      jest.spyOn(authService, "registerUser").mockResolvedValue(registeredUser as any);

      await register(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Usuario registrado correctamente",
        data: registeredUser,
      });
    });

    test("debe responder con estado 400 si la validación o el servicio fallan", async () => {
      req.body = {}; // Body inválido

      await register(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          message: expect.any(String),
        })
      );
    });

    test("debe responder con estado 500 en un error no mapeado", async () => {
      req.body = {
        name: "Usuario Test",
        email: "test@example.com",
        password: "password123",
      };

      jest.spyOn(authService, "registerUser").mockImplementation(() => {
        throw "Unexpected error string";
      });

      await register(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Error interno del servidor",
      });
    });
  });

  // ==========================================
  // LOGIN
  // ==========================================
  describe("login", () => {
    test("debe autenticar al usuario correctamente", async () => {
      const validBody = {
        email: "test@example.com",
        password: "password123",
      };
      req.body = validBody;

      const authResponse = {
        user: { id: 1, email: validBody.email, role: "user" },
        token: "fake_token",
      };
      jest.spyOn(authService, "loginUser").mockResolvedValue(authResponse as any);

      await login(req, res);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Login exitoso",
        data: authResponse,
      });
    });

    test("debe responder con estado 400 si las credenciales o validación fallan", async () => {
      req.body = { email: "test@example.com", password: "123" };
      jest.spyOn(authService, "loginUser").mockRejectedValue(new Error("Credenciales inválidas"));

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Credenciales inválidas",
      });
    });

    test("debe responder con estado 500 en caso de un error interno", async () => {
      req.body = { email: "test@example.com", password: "password123" };
      jest.spyOn(authService, "loginUser").mockImplementation(() => {
        throw "Unexpected error string";
      });

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Error interno del servidor",
      });
    });
  });
});