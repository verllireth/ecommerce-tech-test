import * as authMiddlewareModule from "../src/middlewares/auth.middleware";
import { authorizeRoles } from "../src/middlewares/role.middleware";
import jwt from "jsonwebtoken";
import * as jwtUtils from "../src/utils/jwt";

// Intercepta jsonwebtoken para las pruebas del middleware
jest.mock("jsonwebtoken");

const getAuthMiddleware = (): any => {
  const mod = authMiddlewareModule as any;
  if (typeof mod === "function") return mod;
  return mod.authenticate || mod.authMiddleware || mod.verifyToken || mod.default || mod;
};

describe("Middlewares", () => {
  let req: any;
  let res: any;
  let next: jest.Mock;
  let authFn: any;

  beforeEach(() => {
    req = { headers: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    authFn = getAuthMiddleware();
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  // ==========================================
  // AUTH MIDDLEWARE
  // ==========================================
  describe("auth.middleware", () => {
    test("debe permitir el acceso si se provee un Bearer token válido", () => {
      req.headers.authorization = "Bearer valid_token";
      const mockPayload = { id: 1, role: "user" };

      // Mockea jsonwebtoken
      (jwt.verify as jest.Mock).mockReturnValue(mockPayload);

      // Mockea jwtUtils en caso de que use la función helper de tu proyecto
      if ("verifyToken" in jwtUtils) {
        jest.spyOn(jwtUtils as any, "verifyToken").mockReturnValue(mockPayload);
      }

      authFn(req, res, next);

      expect(next).toHaveBeenCalled();
      if (req.user) {
        expect(req.user).toEqual(mockPayload);
      }
    });

    test("debe responder con 401 si no se envía la cabecera Authorization", () => {
      authFn(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });

    test("debe responder con 401 si el token es inválido o expiró", () => {
      req.headers.authorization = "Bearer invalid_token";

      // Fuerza el error al verificar el token
      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new Error("Invalid token");
      });

      if ("verifyToken" in jwtUtils) {
        jest.spyOn(jwtUtils as any, "verifyToken").mockImplementation(() => {
          throw new Error("Invalid token");
        });
      }

      authFn(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });
  });

  // ==========================================
  // ROLE MIDDLEWARE
  // ==========================================
  describe("role.middleware", () => {
    test("debe llamar a next() si el usuario posee el rol permitido", () => {
      req.user = { id: 1, role: "admin" };
      const middleware = authorizeRoles("admin", "manager");

      middleware(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    test("debe responder con 403 si el rol del usuario no está autorizado", () => {
      req.user = { id: 1, role: "user" };
      const middleware = authorizeRoles("admin");

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "No tienes permisos para acceder",
      });
      expect(next).not.toHaveBeenCalled();
    });

    test("debe responder con 401 si el objeto req.user no existe", () => {
      req.user = undefined;
      const middleware = authorizeRoles("admin");

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });
  });
});