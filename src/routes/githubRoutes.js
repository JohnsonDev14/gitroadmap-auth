
import { Router } from "express";
import githubController from "../controllers/githubController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/install", authMiddleware, githubController.install);
router.get("/setup", githubController.setup);

router.get(
    "/repositories",
    authMiddleware,
    githubController.repositories
);

router.get(
    "/repositories/:owner/:repo/commits",
    authMiddleware,
    githubController.commits
);

router.get(
    "/repositories/:owner/:repo/branches",
    authMiddleware,
    githubController.branches
);
export default router;
