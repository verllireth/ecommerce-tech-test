import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),

  description: z
    .string()
    .min(10, "La descripción debe tener al menos 10 caracteres"),

  price: z.number().positive("El precio debe ser mayor que 0"),

  stock: z.number().int().min(0, "El stock no puede ser negativo"),

  category: z.string().min(3, "La categoría es obligatoria"),

  image: z.string().optional(),
});