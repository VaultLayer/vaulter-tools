import { encode as bip66Encode } from "bip66";
import { CURVE } from "@noble/secp256k1";
import { Buffer } from "buffer";

/**
 * Convert a BigInt to a minimal Buffer representation,
 * ensuring the integer is positive by adding a leading 0x00 byte if necessary.
 */
function bnToBuffer(num: bigint): Buffer {
  let hex = num.toString(16);
  if (hex.length % 2 === 1) hex = "0" + hex;
  let buf = Buffer.from(hex, "hex");
  // Ensure the integer is positive (DER requires a leading zero if the highest bit is set)
  if (buf[0] & 0x80) {
    buf = Buffer.concat([Buffer.from([0x00]), buf]) as Buffer;
  }
  return buf;
}

/**
 * Converts an ECDSA signature (with r and s as hex strings) into a DER-encoded signature
 * with the SIGHASH_ALL (0x01) appended.
 */
export function convertSignature(litSignature: { r: string; s: string }): Buffer {
  // Convert r and s to BigInt
  const rBN = BigInt("0x" + litSignature.r);
  const sBN = BigInt("0x" + litSignature.s);

  // Normalize s to low-s (s <= n/2) to prevent malleability
  const halfOrder = CURVE.n >> 1n;
  const normalizedS = sBN > halfOrder ? CURVE.n - sBN : sBN;

  // Convert r and normalized s to minimal Buffers (ensuring positivity)
  const rBuf = bnToBuffer(rBN);
  const sBuf = bnToBuffer(normalizedS);

  // DER-encode the signature using bip66.
  // bip66.encode returns a Uint8Array in this version.
  let derSignatureEncoded: Uint8Array;
  try {
    derSignatureEncoded = bip66Encode(rBuf, sBuf);
  } catch (error) {
    console.error("Error during DER encoding:", error);
    throw error;
  }

  // Convert the DER signature Uint8Array to a Buffer and append SIGHASH_ALL (0x01)
  const derBuffer = Buffer.from(derSignatureEncoded);
  return Buffer.concat([derBuffer, Buffer.from([0x01])]);
}

/**
 * Signs the PSBT using the PKP's public key.
 * @param pkpPublicKey - The PKP's public key.
 * @param hash - The hash to sign.
 * @returns The signature as a Buffer.
 */
export const getBtcSignature = async (pkpPublicKey: string, hash: Buffer): Promise<Buffer> => {
  const pkForLit = pkpPublicKey.startsWith('0x')
    ? pkpPublicKey.slice(2)
    : pkpPublicKey;

  const sig = await Lit.Actions.signAndCombineEcdsa({
    toSign: hash,
    publicKey: pkForLit,
    sigName: 'btcSig',
  });

  // Use the proper DER conversion rather than simple concatenation.
  // (Assumes sig.r and sig.s are hex strings.)
  return convertSignature(sig as { r: string; s: string });
};