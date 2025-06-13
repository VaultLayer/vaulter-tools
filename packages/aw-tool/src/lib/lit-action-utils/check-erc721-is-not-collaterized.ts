export type NFTLendingMarket = {
  chain: string;
  chainId: number;
  address: string;
};

export const NFT_LENDING_MARKETS: NFTLendingMarket[] = [
  { chain: "coreDao", chainId: 1116, address: "0x485BDcF3134D56a5743Bbfe8614D6e8453a87B99" },
  { chain: "arbitrum", chainId: 42161, address: "0x12500049BDC5CD660B806697D7e82eea41c433eC" },
  { chain: "bsc", chainId: 56, address: "0xea252DA102748C84152260615D7E76958FE09597" },
  { chain: "avalanche", chainId: 43114, address: "0xBb7A6Ddb6ED2089Cc2AB9A67F31c08E702F444b0" },
  { chain: "base", chainId: 8453, address: "0xBb7A6Ddb6ED2089Cc2AB9A67F31c08E702F444b0" },
  { chain: "optimism", chainId: 10, address: "0xBb7A6Ddb6ED2089Cc2AB9A67F31c08E702F444b0" },
  { chain: "ethereum", chainId: 1, address: "0x0Cf14D297D2c17B66c7158A1A17C82a3e8Ad259F" },
  { chain: "polygon", chainId: 137, address: "0xA5E2Bc2BbB8F72de7a899730EAE35dC710AEee35" },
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
