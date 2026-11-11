import { Router } from "express";
import compareController from "../controllers/compareController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = Router();

router.get(
    "/:owner/:repo/commits/:base/:head",
    authMiddleware,
    compareController.compareCommits
);

export default router;