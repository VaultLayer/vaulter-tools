export type NFTLendingMarket = {
  chain: string;
  chainId: number;
  address: string;
};

export const NFT_LENDING_MARKETS: NFTLendingMarket[] = [
  {
    chain: "coreDao",
    chainId: 1116,
    address: "0x172B22C3F0cf0ADf8E8Ec82510254c278DD18251"
  },
  {
    chain: "arbitrum",
    chainId: 42161,
    address: "0x6e90c5f01098DfEcA6Ad3381D1d02d38D2cfD502"
  },
  {
    chain: "bsc",
    chainId: 56,
    address: "0x9B449B5f64ffCEa62b8378AB989A7003e7544d00"
  },
  {
    chain: "avalanche",
    chainId: 43114,
    address: "0x3F01060d9c5ddC855B5DD1db5aE70204D37e3E7E"
  },
  {
    chain: "base",
    chainId: 8453,
    address: "0x3F01060d9c5ddC855B5DD1db5aE70204D37e3E7E"
  },
  {
    chain: "optimism",
    chainId: 10,
    address: "0x3F01060d9c5ddC855B5DD1db5aE70204D37e3E7E"
  }
];

// Minimal ABI for the isValidCollateral view
/**
 * Returns true if the NFT:
 *   - is not currently collateralized, AND
 *   - has never defaulted on a loan.
 * In other words, it’s valid as new collateral, and can run delegated tools.
 */
const NFT_LENDING_ABI = [
  "function isValidCollateral(address nftAddress, uint256 tokenId) view returns (bool)"
];

/**
 * Throws an error if the specified NFT is currently collateralized or has defaulted.
 *
 * @param rpcUrl              RPC endpoint for the target chain.
 * @param chain               Chain identifier matching NFT_LENDING_MARKETS.chain.
 * @param contractAddress     ERC721 contract address of the NFT to check.
 * @param erc721TokenId       Token ID of the NFT to check.
 * @throws                    If the NFT is locked or has defaulted, or if the call fails.
 */
export const checkIsNotCollateralizedOrHasDefaulted = async (
  rpcUrl: string,
  chain: string,
  contractAddress: string,
  erc721TokenId: string
): Promise<void> => {
  // Find the deployed market for this chain
  const market = NFT_LENDING_MARKETS.find(m => m.chain === chain);
  if (!market) {
    throw new Error(`No NFT lending market configured for chain: ${chain}`);
  }

  // Initialize provider and contract
  const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
  const contract = new ethers.Contract(market.address, NFT_LENDING_ABI, provider);

  // Call the view
  let valid: boolean;
  try {
    valid = await contract.isValidCollateral(contractAddress, erc721TokenId);
  } catch (err) {
    throw new Error(`Failed to call isValidCollateral: ${err}`);
  }

  // If not valid, throw to block further flow
  if (!valid) {
    throw new Error(
      `NFT ${contractAddress}:${erc721TokenId} is currently collateralized or has defaulted on chain ${chain}`
    );
  }
};
