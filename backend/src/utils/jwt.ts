import jwt, { Secret, SignOptions } from "jsonwebtoken";

export interface JwtPayload {
  id: number;
  role: string;
}

const secret: Secret = process.env.JWT_SECRET as string;

if (!secret) {
  throw new Error("JWT_SECRET no está configurado");
}

export function generateToken(payload: JwtPayload): string {
  return jwt.sign(payload, secret, {
    expiresIn: "1d",
  });
}