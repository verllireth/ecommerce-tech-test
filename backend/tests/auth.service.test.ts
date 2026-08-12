import { registerUser, loginUser } from "../src/services/auth.service";
import { User } from "../src/models/User";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

describe("Auth Service", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  // ==========================================
  // REGISTER USER
  // ==========================================
  describe("registerUser", () => {
    test("debe registrar un usuario correctamente", async () => {
      const userData = {
        name: "Juan Perez",
        email: "juan@example.com",
        password: "password123",
      };

      const hashedPassword = "hashed_password123";
      
      // Objeto creado en BD (con hash)
      const dbCreatedUser = {
        id: 1,
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
        role: "user",
      };

      // Objeto retornado por el servicio (sin password)
      const expectedUserResponse = {
        id: 1,
        name: userData.name,
        email: userData.email,
        role: "user",
      };

      jest.spyOn(User, "findOne").mockResolvedValue(null);
      jest.spyOn(bcrypt, "hash").mockImplementation(() => Promise.resolve(hashedPassword as any));
      jest.spyOn(User, "create").mockResolvedValue(dbCreatedUser as any);

      const result = await registerUser(userData);

      expect(User.findOne).toHaveBeenCalledWith({ where: { email: userData.email } });
      expect(bcrypt.hash).toHaveBeenCalledWith(userData.password, 10);
      expect(User.create).toHaveBeenCalledWith({
        ...userData,
        password: hashedPassword,
      });
      
      // Compara con la respuesta sin el campo password
      expect(result).toEqual(expectedUserResponse);
    });

    test("debe lanzar un error si el email ya está registrado", async () => {
      const userData = {
        name: "Juan Perez",
        email: "existente@example.com",
        password: "password123",
      };

      jest.spyOn(User, "findOne").mockResolvedValue({ id: 1, email: userData.email } as any);

      await expect(registerUser(userData)).rejects.toThrow();
    });
  });

  // ==========================================
  // LOGIN USER
  // ==========================================
  describe("loginUser", () => {
    test("debe autenticar al usuario y devolver un token", async () => {
      const email = "juan@example.com";
      const password = "password123";

      const user = {
        id: 1,
        name: "Juan Perez",
        email: email,
        password: "hashed_password123",
        role: "user",
      };

      const fakeToken = "jwt_token_fake";

      jest.spyOn(User, "findOne").mockResolvedValue(user as any);
      jest.spyOn(bcrypt, "compare").mockImplementation(() => Promise.resolve(true as any));
      jest.spyOn(jwt, "sign").mockImplementation(() => fakeToken as any);

      const result = await loginUser(email, password);

      expect(User.findOne).toHaveBeenCalledWith({ where: { email } });
      expect(bcrypt.compare).toHaveBeenCalledWith(password, user.password);
      expect(result).toEqual({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token: fakeToken,
      });
    });

    test("debe lanzar un error si el usuario no existe", async () => {
      jest.spyOn(User, "findOne").mockResolvedValue(null);

      await expect(
        loginUser("noexiste@example.com", "123")
      ).rejects.toThrow();
    });

    test("debe lanzar un error si la contraseña es incorrecta", async () => {
      const user = {
        id: 1,
        email: "juan@example.com",
        password: "hashed_password123",
      };

      jest.spyOn(User, "findOne").mockResolvedValue(user as any);
      jest.spyOn(bcrypt, "compare").mockImplementation(() => Promise.resolve(false as any));

      await expect(
        loginUser(user.email, "wrong_password")
      ).rejects.toThrow();
    });
  });
});