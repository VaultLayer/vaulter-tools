import { ethers } from 'ethers';

/**
 * Estimates the gas limit for any contract function call.
 * @param {ethers.providers.Provider} provider - An ethers provider instance.
 * @param {string} contractAddress - The address of the target contract.
 * @param {string[]} abi - The ABI of the target contract.
 * @param {string} functionName - The function to estimate gas for.
 * @param {any[]} functionArgs - The arguments to the function.
 * @param {string} fromAddress - The sender address (used as `from`).
 * @param {string} value - Optional ETH value to send with the call (default '0').
 * @returns {Promise<ethers.BigNumber>} Estimated gas limit with 20% buffer.
 */
export const estimateGasLimit = async (
  provider: ethers.providers.Provider,
  contractAddress: string,
  functionAbi: string,
  functionName: string,
  functionArgs: any[],
  fromAddress: string,
  value: string = '0'
): Promise<ethers.BigNumber> => {
  console.log(`Estimating gas for ${functionName}...`);

  const iface = new ethers.utils.Interface([functionAbi]);
  const contract = new ethers.Contract(contractAddress, iface, provider);

  try {
    const estimatedGas: ethers.BigNumber = await contract.estimateGas[functionName](
      ...functionArgs,
      { from: fromAddress, value }
    );
    console.log('Estimated gas limit:', estimatedGas.toString());
    return estimatedGas.mul(120).div(100); // add 20% buffer
  } catch (error) {
    console.error(
      `Could not estimate gas for ${functionName}. Using fallback gas limit of 1000000.`,
      error
    );
    return ethers.BigNumber.from('1000000');
  }
};
