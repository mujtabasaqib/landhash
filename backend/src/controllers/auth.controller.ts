import { Response } from "express";
import { AuthRequest } from "../types";
import * as authService from "../services/auth.service";

export async function loginHandler(req: AuthRequest, res: Response) {
  try {
    const { cnic, password } = req.body;

    if (!cnic || !password) {
      res.status(400).json({ message: "CNIC and password are required." });
      return;
    }

    const result = await authService.login(cnic, password);
    res.json(result);
  } catch (err: any) {
    res.status(401).json({ message: err.message });
  }
}

export async function changePasswordHandler(req: AuthRequest, res: Response) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res
        .status(400)
        .json({ message: "currentPassword and newPassword are required." });
      return;
    }

    await authService.changePassword(req.user!.userId, currentPassword, newPassword);
    res.json({ message: "Password changed successfully." });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export async function meHandler(req: AuthRequest, res: Response) {
  try {
    const { userId, role } = req.user!;
    res.json({ userId, role });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
}
