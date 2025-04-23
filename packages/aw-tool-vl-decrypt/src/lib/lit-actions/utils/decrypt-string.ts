
/*
 * Only this Lit Action will be able to decrypt the data, based on the policies
*/
export async function decryptString(pkpEthAddress: string, pkpToolRegistryChain: string): Promise<String> {
  
  const accessControlConditions = {
    contractAddress: '',
    standardContractType: '',
    chain: 'ethereum',
    method: '',
    parameters: [':currentActionIpfsId'],
    returnValueTest: {
      comparator: '=',
      value: LitAuth.actionIpfsIds[0],
    },
  };

  const decryptedString = await Lit.Actions.decryptAndCombine({
    accessControlConditions: accessControlConditions,
    ciphertext: params.ciphertext,
    dataToEncryptHash: params.dataToEncryptHash,
    authSig: null,
    chain: pkpToolRegistryChain,
  });
  return decryptedString;
}