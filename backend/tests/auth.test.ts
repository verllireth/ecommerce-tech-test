import jwt from "jsonwebtoken";
import { generateToken } from "../src/utils/jwt";

describe("JWT", () => {
  test("debe generar un token válido", () => {
    const token = generateToken({
      id: 1,
      role: "USER",
    });

    expect(token).toBeDefined();
    expect(typeof token).toBe("string");

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "MiClaveSuperSecreta2026"
    ) as {
      id: number;
      role: string;
    };

    expect(decoded.id).toBe(1);
    expect(decoded.role).toBe("USER");
  });
});