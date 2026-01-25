import crypto from 'crypto';
import CryptoJS from 'crypto-js';

export class HashService {
  // Hash document for blockchain storage
  static hashDocument(fileBuffer: Buffer): string {
    return '0x' + crypto.createHash('sha256')
      .update(fileBuffer)
      .digest('hex');
  }

  // Encrypt document before storing in DB
  static encryptDocument(fileBuffer: Buffer, key: string): string {
    return CryptoJS.AES.encrypt(
      fileBuffer.toString('base64'), 
      key
    ).toString();
  }

  // Decrypt document for viewing
  static decryptDocument(encrypted: string, key: string): Buffer {
    const decrypted = CryptoJS.AES.decrypt(encrypted, key);
    return Buffer.from(decrypted.toString(CryptoJS.enc.Utf8), 'base64');
  }

  //Compares hashes 
  static compareHashes(hash1: string, hash2: string): boolean {
    return hash1 === hash2;
  }
}
