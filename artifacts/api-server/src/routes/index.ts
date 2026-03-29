import { Router, type IRouter } from "express";
import healthRouter from "./health";
import pollsRouter from "./polls";
import votesRouter from "./votes";

const router: IRouter = Router();

router.use(healthRouter);
router.use(pollsRouter);
router.use(votesRouter);

export default router;
