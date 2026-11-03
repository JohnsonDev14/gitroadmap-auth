import { Router } from "express";

import authController from "../controllers/authController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = Router();

// Rotas públicas
router.post("/register", authController.register);
router.post("/login", authController.login);

// Rota privada
router.get("/me", authMiddleware, authController.me);

export default router;