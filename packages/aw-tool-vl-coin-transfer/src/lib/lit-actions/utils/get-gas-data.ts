/**
 * Retrieves gas data (maxFeePerGas, maxPriorityFeePerGas, and nonce).
 * @returns {Promise<{ maxFeePerGas: string, maxPriorityFeePerGas: string, nonce: number }>} Gas data.
 */
export const getGasData = async (provider: any, pkpEthAddress: string) => {
  console.log(`Getting gas data...`);

  const gasData = await Lit.Actions.runOnce(
    { waitForResponse: true, name: 'gasPriceGetter' },
    async () => {
      const maxPriorityFee = await provider.send('eth_maxPriorityFeePerGas', []);
      const baseFee = await provider.getFeeData().then((fd: { lastBaseFeePerGas: any; gasPrice: any; }) => fd.lastBaseFeePerGas ?? fd.gasPrice);
      const nonce = await provider.getTransactionCount(pkpEthAddress);

      const priorityFee = ethers.BigNumber.from(maxPriorityFee);
      const maxFee = baseFee.add(priorityFee);

      return JSON.stringify({
        maxFeePerGas: maxFee.toHexString(),
        maxPriorityFeePerGas: priorityFee.toHexString(),
        nonce,
      });
    }
  );

  console.log(`Gas data: ${gasData}`);
  return JSON.parse(gasData);
};
