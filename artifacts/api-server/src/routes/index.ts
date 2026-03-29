import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import pollsRouter from "./polls";
import votesRouter from "./votes";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

// Public routes
router.use(healthRouter);
router.use(authRouter);
router.use(votesRouter);

// Admin-only routes (all poll management)
router.use(requireAuth);
router.use(pollsRouter);

export default router;
