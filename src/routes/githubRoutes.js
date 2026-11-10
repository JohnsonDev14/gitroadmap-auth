
import { Router } from "express";

import githubController from "../controllers/githubController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = Router();

// Inicia a instalação. Exige JWT.
router.get(
    "/install",
    authMiddleware,
    githubController.install
);

// Retorno do GitHub. Não exige JWT,
// pois é uma navegação feita pelo próprio GitHub.
router.get(
    "/setup",
    githubController.setup
);

export default router;
