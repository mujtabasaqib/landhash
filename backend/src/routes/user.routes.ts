import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate, authorize } from "../middleware/auth.middleware";
import {
  createGovtActorHandler,
  listGovtActorsHandler,
  toggleGovtActorStatusHandler,
  registerLandownerHandler,
  listParcelsForOwnerHandler,
  listParcelsForGovtActorHandler,
  listParcelsForGovtActorApprovalHandler,
  listParcelsForTransferApprovalHandler,
  listMyTransferRequestsHandler,
  generatePdf
} from "../controllers/user.controller";

const router = Router();

router.post("/register", registerLandownerHandler);
router.get("/my-parcels", authenticate, listParcelsForOwnerHandler);
router.get("/parcels", authenticate, listParcelsForGovtActorHandler);
router.get("/parcels/approval", authenticate, listParcelsForGovtActorApprovalHandler);
router.get("/parcels/transfer/approval", authenticate, listParcelsForTransferApprovalHandler);
router.get("/parcels/transfer/mine", authenticate, listMyTransferRequestsHandler);
router.get('/my-parcels/:id/pdf', generatePdf);

// All user management routes require admin
router.use(authenticate, authorize(Role.ADMIN));

// POST /api/users/govt-actors
router.post("/govt-actors", createGovtActorHandler);

// GET /api/users/govt-actors
router.get("/govt-actors", listGovtActorsHandler);

// PATCH /api/users/govt-actors/:id/toggle-status
router.patch("/govt-actors/:id/toggle-status", toggleGovtActorStatusHandler);

export default router;
