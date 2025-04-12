import { getAccessControlConditions } from '@lit-protocol/aw-tool';

export async function decryptString(pkpTokenId: string, chain: string): Promise<String> {
  const accessControlConditions = getAccessControlConditions(pkpTokenId, LIT_NETWORK as 'datil-dev' | 'datil-test' | 'datil');

  const decryptedString = await Lit.Actions.decryptAndCombine({
    accessControlConditions: accessControlConditions,
    ciphertext: params.ciphertext,
    dataToEncryptHash: params.dataToEncryptHash,
    authSig: null,
    chain,
  });
  return decryptedString;
}