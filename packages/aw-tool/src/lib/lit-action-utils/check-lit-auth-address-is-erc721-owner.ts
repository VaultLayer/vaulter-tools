
// VaultLayer ERC721 AuthMethodType
const ERC721_AUTH_METHOD_TYPE = "ERC721_V0_4";

/**
 * RPC URLs configuration mapping for different blockchain networks.
 * Provides predefined RPC URLs with multiple options per supported chain.
 *
 * @property core - Core blockchain RPC URLs
 * @property bob - Bob blockchain RPC URLs
 * @property bitlayer - Bitlayer blockchain RPC URLs
 */
export const RPC_URL_CONFIG: Record<string, readonly string[]> = {
  core: [
    "https://rpc.coredao.org",
    "https://1rpc.io/core",
    "https://rpc-core.icecreamswap.com",
  ],
  bob: [
    "https://rpc.gobob.xyz/",
    "https://bob-mainnet.public.blastapi.io",
  ],
  bitlayer: [
    "https://rpc.bitlayer.org",
    "https://rpc.bitlayer-rpc.com",
    "https://rpc.ankr.com/bitlayer",
  ],
};

/**
 * Fetches a random RPC URL for the specified blockchain network.
 * Falls back to Lit.Actions.getRpcUrl if no predefined URLs are available.
 *
 * @param {string} chainId - Identifier for the blockchain network (any supported by Lit.Actions).
 * @returns {Promise<string>} - A randomly selected RPC URL.
 */
export const getRandomRpcUrl = async (chainId: string) => {
  let rpcUrls = RPC_URL_CONFIG[chainId];

  if (!rpcUrls?.length) {
    const fallbackUrl = await Lit.Actions.getRpcUrl({ chain: chainId });
    rpcUrls = fallbackUrl ? [fallbackUrl] : [];
  }

  if (!rpcUrls.length) {
    throw new Error(`No RPC URLs found for chainId ${chainId}`);
  }

  return rpcUrls[Math.floor(Math.random() * rpcUrls.length)];
}

/**
 * Checks if the current Lit Auth session signer is the ERC721 owner for the specified PKP.
 * This function verifies whether the address associated with the current authentication
 * signature has ERC721-owner permissions for the given PKP token.
 * 
 * @param pkpPermissionsContract - The PKP Tool Registry contract instance used to check ERC721-owner status.
 * @param pkpTokenId - The token ID of the PKP to check ERC721-owner status against.
 * @param chainId - chainId of ERC721
 * @param contractAddress - contract address of of ERC721
 * @param erc721TokenId - The ID of ERC721 token.
 * @returns A promise that resolves to true if the session signer is a ERC721-owner, false otherwise.
 */
export const checkLitAuthAddressIsErc721Owner = async (
  pkpPermissionsContract: any,
  pkpTokenId: string,
  chainId: string,
  contractAddress: string,
  erc721TokenId: string,
) => {
  // Check if the session signer is a ERC721 owner
  const sessionSigner = ethers.utils.getAddress(LitAuth.authSigAddress);

  console.log(
    `Checking if Lit Auth address: ${sessionSigner} is a ERC721-owner for PKP ${pkpTokenId}...`
  );

  // Randomly select an RPC URL from the available options
  const rpcUrl = await getRandomRpcUrl(chainId);

  // Initialize ethers provider
  const provider = new ethers.providers.JsonRpcProvider(rpcUrl);

  // ERC721 ABI
  const ERC721_ABI = [
      "function ownerOf(uint256 tokenId) view returns (address)",
  ];

  // Initialize the contract instance
  const contract = new ethers.Contract(contractAddress, ERC721_ABI, provider);

  // Verify Ethereum address owns the tokenId
  const ownerAddress = await contract.ownerOf(erc721TokenId);

  // Compare the owner address with the provided address
  const isOwner = ownerAddress.toLowerCase() === sessionSigner.toLowerCase();

  if (!isOwner) {
      console.log(`Session signer ${sessionSigner} does not own ERC721: ${contractAddress}:${erc721TokenId}`);
      throw new Error(
        `Session signer ${sessionSigner} does not own ERC721: ${contractAddress}:${erc721TokenId}`
      );
  }

  const authMethodType =  ethers.utils.keccak256(
    ethers.utils.toUtf8Bytes(ERC721_AUTH_METHOD_TYPE)
  );

  const authMethodId = ethers.utils.keccak256(
      ethers.utils.toUtf8Bytes(
          `erc721:${chainId}:${contractAddress}:${erc721TokenId}`
      )
  );  

  let isPermitted = false;
  try {
    isPermitted = await pkpPermissionsContract.isPermittedAuthMethod(
      pkpTokenId,
      authMethodType,
      authMethodId
    );
  } catch (error) {
    throw new Error(
      `Error calling pkpPermissionsContract.isPermittedAuthMethod: ${error}`
    );
  }

  if (isPermitted) {
    console.log(
      `Session signer ${sessionSigner} is the ERC721-owner for PKP ${pkpTokenId}`
    );
    return true;
  }

  console.log(
    `Session signer ${sessionSigner} is not the ERC721-owner for PKP ${pkpTokenId}`
  );
  return false;
};
