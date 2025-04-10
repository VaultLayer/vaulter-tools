import { ethers } from 'ethers';

/**
 * Estimates the gas limit for a native coin transfer.
 * @param {ethers.providers.Provider} provider - An ethers provider instance.
 * @param {string} recipientAddress - The recipient's address for the native coin transfer.
 * @param {string} fromAddress - The sender's address (used as `from`).
 * @param {string} value - Optional native coin value to send with the transfer (default '0').
 * @returns {Promise<ethers.BigNumber>} Estimated gas limit with 20% buffer.
 */
export const estimateGasLimit = async (
  provider: ethers.providers.Provider,
  recipientAddress: string,
  fromAddress: string,
  value: string = '0'
): Promise<ethers.BigNumber> => {
  console.log(`Estimating gas for native coin transfer...`);

  try {
    // Construct a transaction object for a native coin transfer.
    const tx = {
      to: recipientAddress,
      from: fromAddress,
      value: value,
    };

    const estimatedGas: ethers.BigNumber = await provider.estimateGas(tx);
    console.log('Estimated gas limit:', estimatedGas.toString());
    return estimatedGas.mul(120).div(100); // add 20% buffer
  } catch (error) {
    console.error(
      `Could not estimate gas for native coin transfer. Using fallback gas limit of 21000.`,
      error
    );
    return ethers.BigNumber.from('21000');
  }
};
