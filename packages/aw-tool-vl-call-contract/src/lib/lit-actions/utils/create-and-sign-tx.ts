import { ethers } from 'ethers';

/**
 * Creates and signs a generic contract transaction.
 * @param {string} contractAddress - The contract address to call.
 * @param {string[]} abi - The ABI for the contract.
 * @param {string} functionName - The function to call.
 * @param {any[]} functionArgs - The arguments for the function.
 * @param {any} gasLimit - The gas limit for the transaction.
 * @param {any} gasData - Gas data (maxFeePerGas, maxPriorityFeePerGas, nonce).
 * @param {string} chainId - The target chain ID.
 * @param {string} pkpPublicKey - The Lit public key used to sign the transaction.
 * @param {string} value - ETH value to send with transaction (optional).
 * @returns {Promise<string>} The signed serialized transaction.
 */
export const createAndSignTransaction = async (
  contractAddress: string,
  functionAbi: string,
  functionName: string,
  functionArgs: any[],
  gasLimit: any,
  gasData: any,
  chainId: string,
  pkpPublicKey: string,
  value: string = '0x0'
): Promise<string> => {
  console.log(`Creating and signing transaction for ${functionName}...`);

  const iface = new ethers.utils.Interface([functionAbi]);
  const encodedData = iface.encodeFunctionData(functionName, functionArgs);

  const tx = {
    to: contractAddress,
    data: encodedData,
    value: value,
    gasLimit: gasLimit.toHexString ? gasLimit.toHexString() : gasLimit,
    maxFeePerGas: gasData.maxFeePerGas,
    maxPriorityFeePerGas: gasData.maxPriorityFeePerGas,
    nonce: gasData.nonce,
    chainId: parseInt(chainId),
    type: 2, // EIP-1559
  };

  const unsignedTxHash = ethers.utils.keccak256(
    ethers.utils.serializeTransaction(tx)
  );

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

  const signedTx = ethers.utils.serializeTransaction(tx, fullSignature);

  console.log(`Transaction signed and serialized.`);

  return signedTx;
};
