import { Response } from "express";
import { AuthRequest } from "../types";
import { approveParcel } from "../services/approve.service";
import { digitizeParcel, LandRecord } from "../services/digitize.service";
import { verifyParcel, verifyHash } from "../services/compare.service";
import { transferParcel, LandTransfer, approveTransferRequest } from "../services/transfer.service";
import { getParcelHistory } from "../services/history.service";

export async function digitize(req: AuthRequest, res: Response) {
  try {
    const input: LandRecord = req.body;

    const digitizerId = req.user!.userId;   

    if (!digitizerId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

   const result = await digitizeParcel(input, digitizerId);
   
   if (!result?.btcTx || !result?.btcResultHash) {
     console.log("No BTC Tx");
   }

   return res.status(201).json({
      message: 'Parcel digitized successfully',
      parcelId: result?.parcelId,
      txHash: result?.txHash,
      documentHash: result?.docHash,
     // btcTx: result?.btcTx,
    //  btcHash: result?.btcResultHash,
    });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export async function approve(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const approverId = req.user!.userId;
    const { status } = req.body;   
    
    if (status !== "APPROVED" && status !== "REJECTED") {
      return res.status(400).json({ message: "Status must be APPROVED or REJECTED" });
    }

    if (!approverId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    await approveParcel(Number(id), approverId, status);

    return res.status(200).json({ success: true });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export async function verify(req: AuthRequest, res: Response) {
  try {
    //const { khasraNumber } = req.params as { khasraNumber: string };
    const input: LandRecord = req.body;
    const khasraNumber = (req.query.khasraNumber as string) || input.khasraNumber;

    const result = await verifyParcel(khasraNumber, input);

    if ('reason' in result) {
        return res.status(200).json({ verified: false, reason: result.reason });
    }

    const { match, ...details } = result;
    return res.status(200).json({ verified: match, ...details });
    
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export async function transfer(req: AuthRequest, res: Response) {
  const sellerId = req.user?.userId;
  if (!sellerId) return res.status(401).json({ message: 'Unauthorized' });

  const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const input: LandTransfer = {
    buyerName: text(req.body.buyerName),
    buyerCnic: text(req.body.buyerCnic),
    khasraNumber: text(req.body.khasraNumber),
    transferPrice: text(req.body.transferPrice) || null,
  };

  if (!input.buyerName || !input.buyerCnic || !input.khasraNumber) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const request = await transferParcel(input, sellerId);
    return res.status(201).json({ success: true, requestId: request.id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
}

export async function approveTransfer(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const approverId = req.user!.userId;
    const { status } = req.body;   
    
    if (status !== "APPROVED" && status !== "REJECTED") {
      return res.status(400).json({ message: "Status must be APPROVED or REJECTED" });
    }

    if (!approverId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
   
    const txHash = await approveTransferRequest(Number(id), approverId, status); 

    return res.status(200).json({ success: true });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export async function verifyByHash(req: AuthRequest, res: Response){
   res.redirect(`http://192.168.100.16:3000/land/verify/${req.params.hash}`);
}

export async function verifyByHashData(req: AuthRequest, res: Response){
  try {

    const { hash } = req.params;
    const { match, ...details } = await verifyHash(hash.toString());
    return res.status(200).json({ verified: match, ...details });
  } catch (error) {
    console.log(error);
    res.status(503).json({ message: "Failed to verify" });
  }
}

export async function parcelHistory(req: AuthRequest, res: Response) {
  const { khasraNumber } = req.query;
  if (typeof khasraNumber !== 'string' || !khasraNumber.trim()) {
    return res.status(400).json({ message: 'khasraNumber is required' });
  }

  try {
    const result = await getParcelHistory(khasraNumber.trim());
    if (!result) return res.status(404).json({ message: 'Parcel not found on chain' });
    return res.status(200).json(result);
  } catch (err) {
    console.error(err);
    return res.status(503).json({ message: 'History is temporarily unavailable' });
  }
}