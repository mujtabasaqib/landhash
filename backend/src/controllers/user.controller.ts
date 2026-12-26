import { response, Response } from "express";
import { Role } from "@prisma/client";
import { AuthRequest } from "../types";
import * as userService from "../services/user.service";
import { generateParcelPdf } from "../services/pdfService";

export async function createGovtActorHandler(req: AuthRequest, res: Response) {
  try {
    const { cnic, name, phone, email, address, role } = req.body;

    if (!cnic || !name || !phone || !email || !role) {
      res.status(400).json({ message: "cnic, name, phone, email and role are required." });
      return;
    }

    if (![Role.PATWARI, Role.TEHSILDAR].includes(role)) {
      res.status(400).json({ message: "Role must be PATWARI or TEHSILDAR." });
      return;
    }

    const user = await userService.createGovtActor({
      cnic,
      name,
      phone,
      email,
      address,
      role,
    });

    res.status(201).json({ message: "Govt actor created successfully.", user });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export async function registerLandownerHandler(req: AuthRequest, res: Response) {
  try {
    const { cnic, name, phone, email, password, address } = req.body;

    if (!cnic || !name || !phone || !password) {
      res.status(400).json({ message: "cnic, name, phone and password are required." });
      return;
    }

    const user = await userService.registerLandowner({
      cnic, name, phone, email, password, address,
    });

    res.status(201).json({ message: "Registration successful.", user });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export async function listGovtActorsHandler(req: AuthRequest, res: Response) {
  try {
    const users = await userService.listGovtActors();
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
}

export async function toggleGovtActorStatusHandler(
  req: AuthRequest,
  res: Response
) {
  try {
    const userId = Number(req.params.id);
    if (isNaN(userId)) {
      res.status(400).json({ message: "Invalid user ID." });
      return;
    }

    const result = await userService.toggleGovtActorStatus(
      userId,
      req.user!.userId
    );
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export async function listParcelsForOwnerHandler(req: AuthRequest, res: Response){
    try {  
    const userId = req.user!.userId;
    const parcels = await userService.listParcelsForOwner(userId);
    res.status(200).json({ parcels });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch parcels" });
  }
}

export async function listParcelsForGovtActorHandler(req: AuthRequest, res: Response){
    try {  
    const userId = req.user!.userId;
    const parcels = await userService.listParcelsForGovtActor(userId);
    res.status(200).json({ parcels });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch parcels" });
  }
}

export async function listParcelsForGovtActorApprovalHandler(req: AuthRequest, res: Response){
    try {  
    const parcels = await userService.listParcelsForGovtActorApproval();
    res.status(200).json({ parcels });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch parcels" });
  }
}

export async function listParcelsForTransferApprovalHandler(req: AuthRequest, res: Response){
    try {  
    const requests = await userService.listParcelsForTransferApproval();
    res.status(200).json({ requests });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch parcels" });
  }
}

export async function listMyTransferRequestsHandler(req: AuthRequest, res: Response) {
  try {
    const requests = await userService.listMyTransferRequests(req.user!.userId);
    res.status(200).json({ requests });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch transfer requests" });
  }
}

export async function generatePdf(req: AuthRequest, res: Response){
  try {
  const { id } = req.params;
  await generateParcelPdf(Number(id), res);
  } catch(error) {
    console.log(error);
    res.status(500).json({ message: "Failed to generate pdf" });
  }
}