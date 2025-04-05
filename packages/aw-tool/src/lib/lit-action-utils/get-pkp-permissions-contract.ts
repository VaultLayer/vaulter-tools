const LIT_PKP_PERMISSIONS_CONTRACT_ADDRESS = {
  'datil': "0x213Db6E1446928E19588269bEF7dFc9187c4829A",
  'datil-test': "0x60C1ddC8b9e38F730F0e7B70A2F84C1A98A69167",
  'datil-dev': "0xf64638F1eb3b064f5443F7c9e2Dc050ed535D891"
};

/**
 * Creates an instance of the PKP Permissions contract.
 * 
 * @param pkpPermissionsAddress - The Ethereum address of the PKP Permissions contract.
 * @returns A promise that resolves to an ethers Contract instance connected to the PKP Permissions.
 */
export const getPkpPermissionsContract = async (
  litNetwork: keyof typeof LIT_PKP_PERMISSIONS_CONTRACT_ADDRESS
) => {
  const pkpPermissionsAddress = litNetwork ? LIT_PKP_PERMISSIONS_CONTRACT_ADDRESS[litNetwork] : LIT_PKP_PERMISSIONS_CONTRACT_ADDRESS['datil-dev'];
  // Create contract instance
  const PKP_PERMISSIONS_ABI = [
    "function isPermittedAuthMethod(uint256 tokenId, uint256 authMethodType, bytes memory id) public view returns (bool)",
  ];
  return new ethers.Contract(
    pkpPermissionsAddress,
    PKP_PERMISSIONS_ABI,
    new ethers.providers.JsonRpcProvider(
      await Lit.Actions.getRpcUrl({
        chain: 'yellowstone',
      })
    )
  );
};

/**
 * Checks if the provided contract is one of the PKP Permissions contract.
 * 
 * This function verifies two conditions:
 * 1. The provided `chain` must not be 'yellowstone'.
 * 2. The provided `contractAddress` must not match any of the known addresses in LIT_PKP_PERMISSIONS_CONTRACT_ADDRESS.
 *
 * @param chain - A string representing the blockchain network. It must not be 'yellowstone'.
 * @param contractAddress - The contract address to check.
 * @throws Error if the contract address is one of the permissions contract and chain is 'yellowstone', returns void otherwise.
 */
export const checkPermissionsContract = (chain: string, contractAddress: string): void => {
  // Normalize the contract address for a case-insensitive comparison.
  const normalizedAddress = contractAddress.toLowerCase();
  // Create a list of known permissions contract addresses (normalized).
  const knownAddresses = Object.values(LIT_PKP_PERMISSIONS_CONTRACT_ADDRESS).map(addr => addr.toLowerCase());
  // Return true if the provided contract address is one of the known permissions addresses.
  if (knownAddresses.includes(normalizedAddress)) {
      // Check if the chain is 'yellowstone' (case-insensitive)
      if (chain.toLowerCase() === 'yellowstone') {
        throw new Error(
        `Changes to Permissions Contract ${contractAddress} not allowed.`
      );
    }
  }
};