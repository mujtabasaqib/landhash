import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import {
  loginHandler,
  changePasswordHandler,
  meHandler,
} from "../controllers/auth.controller";

const router = Router();

// POST /api/auth/login
router.post("/login", loginHandler);

// POST /api/auth/change-password  (requires login)
router.post("/change-password", authenticate, changePasswordHandler);

// GET /api/auth/me  (requires login)
router.get("/me", authenticate, meHandler);

export default router;