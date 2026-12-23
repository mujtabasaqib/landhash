//import * as bitcoin from 'bitcoinjs-lib';
//import { script as bscript  } from 'bitcoinjs-lib';
//import ECPairFactory from 'ecpair';
//import * as ecc from 'tiny-secp256k1';
import 'dotenv/config';
import { hashDocument, getUTXOs, broadcastTransaction } from './bitUtils';

export async function anchorHash(
  documentContent: string | Buffer,
  privateKeyWIF: string
) : Promise<{ txid: string; hash: string } | undefined> {

  const bitcoin = await import('bitcoinjs-lib');
  //const { script: bscript } = await import('bitcoinjs-lib');
  const { default: ECPairFactory } = await import('ecpair');
  const ecc = await import('tiny-secp256k1');

  const ECPair = ECPairFactory(ecc);
  const network = bitcoin.networks.testnet;

  // 1. Import wallet
  const keyPair = ECPair.fromWIF(privateKeyWIF, network);
  const { address } = bitcoin.payments.p2wpkh({
    pubkey: keyPair.publicKey,
    network
  });

  console.log(`Using address: ${address}`);

  // 2. Hash document
  const docHash = hashDocument(documentContent);
  console.log(`Document hash: 0x${docHash.toString('hex')}`);
  
  // 3. Get UTXOs
  const utxos = await getUTXOs(address!);
  if (utxos.length === 0) {
    throw new Error('No UTXOs. Please fund the address first.');
  }

  // 4. Build transaction
  const psbt = new bitcoin.Psbt({ network });
  let totalInput = 0;

  for (const utxo of utxos) {
    const p2wpkh = bitcoin.payments.p2wpkh({
      pubkey: keyPair.publicKey,
      network
    });

    psbt.addInput({
      hash: utxo.txid,
      index: utxo.vout,
      witnessUtxo: {
        script: p2wpkh.output!,
        value: BigInt(utxo.value),
      }
    });

    totalInput += utxo.value;
  }

  //  Create OP_RETURN using script builder

  const opReturnScript = bitcoin.script.compile([
    bitcoin.opcodes.OP_RETURN,
    docHash
  ]);

  console.log("op code: ")
  console.log(bitcoin.opcodes.OP_RETURN);

  psbt.addOutput({
    //       script: data,
    script: opReturnScript,
    value: BigInt(0)

  });

  console.log("op code: ")
  console.log(bitcoin.opcodes.OP_RETURN);

  const fee = 500; //500 sats 
  const changeAmount = totalInput - fee;

  if (changeAmount < 0) {
    throw new Error('Insufficient funds for transaction fee');
  }

  psbt.addOutput({
    address: address!,
    value: BigInt(changeAmount),
  });

  console.log("output");

  // 5. Sign and broadcast
  for (let i = 0; i < utxos.length; i++) {
    psbt.signInput(i, keyPair);
  }

  psbt.finalizeAllInputs();
  const tx = psbt.extractTransaction();
  const txid = await broadcastTransaction(tx.toHex());

  console.log(`✅ Anchored! TXID: ${txid}`);
  console.log(`https://mempool.space/testnet4/tx/${txid}`);

  if(txid){
      return { txid, hash: `0x${docHash.toString('hex')}` };
  } 
  return undefined;
}
