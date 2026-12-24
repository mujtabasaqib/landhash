import { Response } from "express";
import { AuthRequest } from "../types";
import { approveParcel } from "../services/approve.service";
import { digitizeParcel, LandRecord } from "../services/digitize.service";
import { verifyParcel, verifyHash } from "../services/compare.service";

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

   return res.status(200).json({
      verified: result?.match,
      computedHash: result?.computedHash,
      storedHash: result?.storedHash,
      anchoredAt: result?.anchoredAt,
      txHash: result?.txHash,
      btcTx: result?.btcTx,
    });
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
    const result = await verifyHash(hash.toString());

    return res.status(200).json({
      verified: result?.match,
      ownerCnic: result?.ownerCnic, 
     khasraNumber: result?.khasraNumber, 
     khataNumber: result?.khataNumber,
      khewatNumber: result?.khewatNumber,
      mauza: result?.mauza,
      tehsil: result?.tehsil,
        district: result?.district,
        area: result?.area,
        areaUnit: result?.areaUnit,
        landUse: result?.landUse,
    });

  } catch (error) {
    console.log(error);
    res.status(400).json({ message: "Failed to verify" });
  }
}