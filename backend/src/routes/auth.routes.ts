import { Router } from "express";
import { register, login } from "../controllers/auth.controller";
import { verifyToken, AuthRequest } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const router = Router();

router.post("/register", register);
router.post("/login", login);

router.get("/profile", verifyToken, (req: AuthRequest, res) => {
  res.json({
    success: true,
    message: "Ruta protegida",
    user: req.user,
  });
});

router.get(
  "/admin",
  verifyToken,
  authorizeRoles("ADMIN"),
  (req: AuthRequest, res) => {
    res.json({
      success: true,
      message: "Bienvenido Administrador",
    });
  }
);

export default router;