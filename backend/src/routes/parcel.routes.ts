import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { digitize, approve, verify, verifyByHash, verifyByHashData, transfer, approveTransfer, parcelHistory } from "../controllers/parcel.controller";

const router = Router();

router.get("/verify", verify);
router.post("/verify", verify);
router.get("/verify/:hash", verifyByHash);
router.get("/verify/:hash/data", verifyByHashData);
router.post("/transfer", authenticate, transfer);
router.get("/history", authenticate, parcelHistory);

router.use(authenticate, authorize(Role.PATWARI, Role.TEHSILDAR));

router.post("/register", digitize);
router.patch("/approve/:id", authorize(Role.TEHSILDAR), approve);  
router.patch("/transfer/approve/:id", authorize(Role.TEHSILDAR), approveTransfer);  

export default router;
