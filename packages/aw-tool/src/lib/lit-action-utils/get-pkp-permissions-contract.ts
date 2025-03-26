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
