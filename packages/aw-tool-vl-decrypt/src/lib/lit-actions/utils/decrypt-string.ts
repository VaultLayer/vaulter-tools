import { getAccessControlConditions } from '@lit-protocol/aw-tool';

export async function decryptString(pkpEthAddress: string, pkpToolRegistryChain: string): Promise<String> {
  const accessControlConditions = getAccessControlConditions(pkpEthAddress, pkpToolRegistryChain);

  const decryptedString = await Lit.Actions.decryptAndCombine({
    accessControlConditions: accessControlConditions,
    ciphertext: params.ciphertext,
    dataToEncryptHash: params.dataToEncryptHash,
    authSig: null,
    chain: pkpToolRegistryChain,
  });
  return decryptedString;
}