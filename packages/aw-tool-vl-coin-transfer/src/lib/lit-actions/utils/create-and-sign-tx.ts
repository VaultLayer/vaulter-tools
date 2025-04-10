/**
 * Creates and signs a simple native coin transaction.
 * @param {string} recipientAddress - The address to send the native coin to.
 * @param {any} gasLimit - The gas limit for the transaction.
 * @param {any} gasData - Gas data (maxFeePerGas, maxPriorityFeePerGas, nonce).
 * @param {string} chainId - The target chain ID.
 * @param {string} pkpPublicKey - The Lit public key used to sign the transaction.
 * @param {string} value - Native coin value to send with the transaction.
 * @returns {Promise<string>} The signed serialized transaction.
 */
export const createAndSignTransaction = async (
  recipientAddress: string,
  gasLimit: any,
  gasData: any,
  chainId: string,
  pkpPublicKey: string,
  value: string
): Promise<string> => {
  console.log(`Creating and signing native coin transfer transaction to ${recipientAddress}...`);

  // Construct the transaction object for a native coin transfer.
  const tx = {
    to: recipientAddress,
    value: value,
    data: '0x', // No data payload for a native transfer.
    gasLimit: gasLimit.toHexString ? gasLimit.toHexString() : gasLimit,
    maxFeePerGas: gasData.maxFeePerGas,
    maxPriorityFeePerGas: gasData.maxPriorityFeePerGas,
    nonce: gasData.nonce,
    chainId: parseInt(chainId),
    type: 2, // EIP-1559 transaction.
  };

  // Hash the serialized transaction.
  const unsignedTxHash = ethers.utils.keccak256(
    ethers.utils.serializeTransaction(tx)
  );

  // Convert the hash to an array for signing.
  const toSign = ethers.utils.arrayify(unsignedTxHash);

  console.log(`Signing with PKP public key: ${pkpPublicKey}...`);
  const signature = await Lit.Actions.signAndCombineEcdsa({
    toSign,
    publicKey: pkpPublicKey.startsWith('0x')
      ? pkpPublicKey.slice(2)
      : pkpPublicKey,
    sigName: 'genericTxSig',
  });

  const parsedSig = JSON.parse(signature);
  const fullSignature = ethers.utils.joinSignature({
    r: '0x' + parsedSig.r.substring(2),
    s: '0x' + parsedSig.s,
    v: parsedSig.v,
  });

  // Serialize the transaction with the signature.
  const signedTx = ethers.utils.serializeTransaction(tx, fullSignature);

  console.log(`Native coin transaction signed and serialized.`);
  return signedTx;
};