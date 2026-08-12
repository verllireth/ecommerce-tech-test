import { Router } from "express";
import {
  create,
  findAll,
  findOne,
  update,
  remove,
} from "../controllers/product.controller";

import { verifyToken } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const router = Router();

// Público
router.get("/", findAll);
router.get("/:id", findOne);

// Solo ADMIN
router.post(
  "/",
  verifyToken,
  authorizeRoles("ADMIN"),
  create
);

router.put(
  "/:id",
  verifyToken,
  authorizeRoles("ADMIN"),
  update
);

router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("ADMIN"),
  remove
);

export default router;