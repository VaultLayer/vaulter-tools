
/*
 * Only this Lit Action will be able to decrypt the data, based on the policies
*/
export async function decryptString(ciphertext: string, dataToEncryptHash: string): Promise<String> {
  
  const accessControlConditions = [{
    contractAddress: '',
    standardContractType: '',
    chain: 'ethereum',
    method: '',
    parameters: [':currentActionIpfsId'],
    returnValueTest: {
      comparator: '=',
      value: LitAuth.actionIpfsIds[0],
    },
  }];
  
  const decryptedString = await Lit.Actions.decryptAndCombine({
    accessControlConditions: accessControlConditions,
    ciphertext: ciphertext,
    dataToEncryptHash: dataToEncryptHash,
    authSig: null,
    chain: 'ethereum',
  });
  return decryptedString;
}