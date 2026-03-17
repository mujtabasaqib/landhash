import * as bitcoin from 'bitcoinjs-lib';
import ECPairFactory from 'ecpair';
import * as ecc from 'tiny-secp256k1';
import { writeFileSync } from 'fs';

const ECPair = ECPairFactory(ecc);
const network = bitcoin.networks.testnet;

export function generateWallet() {
  const keyPair = ECPair.makeRandom({ network });
  const { address } = bitcoin.payments.p2wpkh({
    pubkey: keyPair.publicKey,
    network
  });

  const wallet = {
    address,
    privateKey: keyPair.toWIF(),
    publicKey: keyPair.publicKey.toString('hex')
  };

  // Save to file (optional)
  writeFileSync('wallet.json', JSON.stringify(wallet, null, 2));

  console.log('Wallet generated!');
  console.log('Address:', address);
  console.log('Private Key:', wallet.privateKey);
  console.log('\n⚠️  SAVE YOUR PRIVATE KEY SECURELY!');

  return wallet;
}

// Run if executed directly
if (require.main === module) {
  generateWallet();
}
