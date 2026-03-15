import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { digitize, verify } from "../controllers/parcel.controller";

const router = Router();

router.get("/verify", verify);
router.post("/verify", verify);

router.use(authenticate, authorize(Role.PATWARI, Role.TEHSILDAR));

router.post("/register", digitize);

export default router;
