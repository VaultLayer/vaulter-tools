
// VaultLayer ERC721 AuthMethodType
const ERC721_AUTH_METHOD_TYPE = "ERC721_V0_31";

/**
 * Checks if the current Lit Auth session signer is the ERC721 owner for the specified PKP.
 * This function verifies whether the address associated with the current authentication
 * signature has ERC721-owner permissions for the given PKP token.
 * 
 * @param pkpPermissionsContract - The PKP Tool Registry contract instance used to check ERC721-owner status.
 * @param pkpTokenId - The token ID of the PKP to check ERC721-owner status against.
 * @param chain - chain of ERC721
 * @param contractAddress - contract address of of ERC721
 * @param erc721TokenId - The ID of ERC721 token.
 * @returns A promise that resolves to true if the session signer is a ERC721-owner, false otherwise.
 */
export const checkLitAuthAddressIsErc721Owner = async (
  pkpPermissionsContract: any,
  pkpTokenId: string,
  rpcUrl: string,
  chain: string,
  contractAddress: string,
  erc721TokenId: string,
) => {
  // Check if the session signer is a ERC721 owner
  const sessionSigner = ethers.utils.getAddress(LitAuth.authSigAddress);

  console.log(
    `Checking if Lit Auth address: ${sessionSigner} is a ERC721-owner for PKP ${pkpTokenId}...`
  );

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
          `erc721:${chain}:${contractAddress}:${erc721TokenId}`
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
