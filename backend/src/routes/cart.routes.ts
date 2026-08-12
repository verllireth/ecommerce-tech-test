import { Router } from "express";
import {
  create,
  findAll,
  update,
  remove,
  checkoutCart,
} from "../controllers/cart.controller";

import { verifyToken } from "../middlewares/auth.middleware";

const router = Router();

// Todas las rutas requieren autenticación
router.use(verifyToken);

// Agregar producto al carrito
router.post("/", create);

// Ver mi carrito
router.get("/", findAll);

router.post("/checkout", checkoutCart);

// Actualizar cantidad
router.put("/:id", update);

// Eliminar producto del carrito
router.delete("/:id", remove);


export default router;