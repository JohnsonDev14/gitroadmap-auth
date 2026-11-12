
import { Router } from "express";
import graphController from "../controllers/graphController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = Router();

router.get(
    "/:owner/:repo",
    authMiddleware,
    graphController.graph
);

export default router;
