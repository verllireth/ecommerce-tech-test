import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),

  email: z.email("Correo electrónico inválido"),

  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres"),
});

export const loginSchema = z.object({
  email: z.email("Correo electrónico inválido"),
  password: z.string().min(1, "La contraseña es obligatoria"),
});