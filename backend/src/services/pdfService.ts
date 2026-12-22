import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client';
import { Response } from 'express';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';

const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

export interface LandRecord {
  ownerName: string;
  fatherName: string;
  cnic: string;
  khasraNumber: string;
  khataNumber: string;
  khewatNumber?: string;
  mauza: string;
  tehsil: string;
  district: string;
  area: string;
  areaUnit: string;
  landUse?: string;
  latitude?: string;
  longitude?: string;
  documentPath: string;
}

export async function generateParcelPdf(parcelId: number, res: Response) {
   const parcel = await prisma.landParcel.findUnique(
    { where: { id: parcelId } }
   );

     if (!parcel) {
    console.log("Parcel not found in db");
    return;
   }

  const anchoredDoc = await prisma.anchoredDocument.findFirst({
     where: { parcelId: parcel.id, documentType: 'FARD' }
  });
 
   if (!anchoredDoc) {
    console.log("Anchored Doc not found in db");
     return;
   }
 
    //document hash in qr code url
     const qrBuffer = await buildQrPayload(anchoredDoc.sha256Hash);

      const doc = new PDFDocument({ margin: 50, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="parcel-${parcel.khasraNumber}.pdf"`
    );
    doc.pipe(res);

      // ── Title ──────────────────────────────────────────────
    doc
      .fontSize(18)
      .font('Helvetica-Bold')
      .text('Land Record Certificate - FARD', { align: 'center' });

    doc.moveDown(0.5);
    doc
      .fontSize(10)
      .font('Helvetica')
      .fillColor('grey')
      .text(`Status: ${parcel.status}`, { align: 'center' });

    doc.moveDown(1).fillColor('black');
    doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
    doc.moveDown(1);

     // ── Section helper ─────────────────────────────────────
    const sectionTitle = (title: string) => {
      doc.fontSize(12).font('Helvetica-Bold').text(title);
      doc.moveDown(0.3);
    };

    const field = (label: string, value: string | number | null) => {
      if (value === null || value === undefined) return;
      doc
        .fontSize(10)
        .font('Helvetica-Bold')
        .text(`${label}: `, { continued: true })
        .font('Helvetica')
        .text(String(value));
      doc.moveDown(0.3);
    };

    // ── Parcel Identification ──────────────────────────────
    sectionTitle('Parcel Identification');
    field('Khasra Number', parcel.khasraNumber);
    field('Khata Number', parcel.khataNumber);
    field('Khewat Number', parcel.khewatNumber ?? 'N/A');
    doc.moveDown(0.5);

    // ── Location ───────────────────────────────────────────
    sectionTitle('Location');
    field('Mauza', parcel.mauza);
    field('Tehsil', parcel.tehsil);
    field('District', parcel.district);
    doc.moveDown(0.5);

    // ── Owner Information ──────────────────────────────────
    sectionTitle('Owner Information');
    field('CNIC', parcel.ownerCnic);
    doc.moveDown(0.5);

    // ── Land Details ───────────────────────────────────────
    sectionTitle('Land Details');
    field('Area', `${parcel.area} ${parcel.areaUnit}`);
    field('Land Use', parcel.landUse ?? 'N/A');
    doc.moveDown(0.5);

    // ── Coordinates ───────────────────────────
    if (parcel.latitude !== null && parcel.longitude !== null) {
      sectionTitle('Coordinates');
      field('Latitude', parcel.latitude);
      field('Longitude', parcel.longitude);
      doc.moveDown(0.5);
    }

    // ── Divider ────────────────────────────────────────────
    doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
    doc.moveDown(1);

    // ── Footer: QR + meta ──────────────────────────────────
    const qrX = 50;
    const qrY = doc.y;

    doc.image(qrBuffer, qrX, qrY, { width: 100 });

    doc
      .fontSize(9)
      .font('Helvetica')
      .fillColor('grey')
      .text(`Record ID: ${parcel.id}`, qrX + 115, qrY)
      .text(
        `Generated: ${new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })}`,
        qrX + 115,
        qrY + 30
      );

    doc.end();
}

export async function buildQrPayload(hash: string) {
  const verifyUrl = `${process.env.BASE_URL}/verify/${hash}`;
  const qrBuffer = await QRCode.toBuffer(verifyUrl, { width: 120, margin: 1 });
  return qrBuffer; 
}