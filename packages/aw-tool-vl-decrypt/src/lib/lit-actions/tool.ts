import {
  fetchToolPolicyFromRegistry,
  getPkpInfo,
  getPkpToolRegistryContract,
  NETWORK_CONFIG,
  getPkpPermissionsContract,
  checkLitAuthAddressIsErc721Owner,
  getRandomRpcUrl,
} from '@lit-protocol/aw-tool';

import { decryptString } from './utils';

// Required Inputs
declare global {
  const params: {
    pkpEthAddress: string;
    authSig: string;
    secretPrefix: string;
    ciphertext: string;
    dataToEncryptHash: string;
  };
}

(async () => {
  try {
    console.log(`Using Lit Network: ${LIT_NETWORK}`);
    console.log(`Using PKP Tool Registry Chain: ${PKP_TOOL_REGISTRY_CHAIN}`);
    console.log(`Using PKP Tool Registry Address: ${PKP_TOOL_REGISTRY_ADDRESS}`);
    console.log(
      `Using Pubkey Router Address: ${NETWORK_CONFIG[LIT_NETWORK as keyof typeof NETWORK_CONFIG].pubkeyRouterAddress}`
    );

    console.log("ERC721 authSig:", params.authSig);
    const authSig = JSON.parse(params.authSig);

    // Get PKP info.
    const pkp = await getPkpInfo(params.pkpEthAddress);

    // Check if session signer is the ERC721 owner.
    const pkpPermissionsContract = await getPkpPermissionsContract(
      LIT_NETWORK as "datil-dev" | "datil-test" | "datil"
    );
  
    // Randomly select an RPC URL from the available options.
    const authSigRpcUrl = await getRandomRpcUrl(authSig.chain);
    const isErc721Owner = await checkLitAuthAddressIsErc721Owner(
      pkpPermissionsContract,
      pkp.tokenId,
      authSigRpcUrl,
      authSig.chain,
      authSig.contractAddress,
      authSig.erc721TokenId,
    );
    if (!isErc721Owner) {
      const delegateeAddress = ethers.utils.getAddress(LitAuth.authSigAddress);
      const toolIpfsCid = LitAuth.actionIpfsIds[0];
      const pkpToolRegistryContract = await getPkpToolRegistryContract(
        PKP_TOOL_REGISTRY_ADDRESS,
        PKP_TOOL_REGISTRY_CHAIN
      );
      const pkp = await getPkpInfo(params.pkpEthAddress);

      const toolPolicy = await fetchToolPolicyFromRegistry(
        pkpToolRegistryContract,
        pkp.ethAddress,
        delegateeAddress,
        toolIpfsCid
      );

      if (
        toolPolicy.enabled &&
        toolPolicy.policyIpfsCid !== undefined &&
        toolPolicy.policyIpfsCid !== '0x' &&
        toolPolicy.policyIpfsCid !== ''
      ) {
        console.log(`Executing policy ${toolPolicy.policyIpfsCid}`);
        await Lit.Actions.call({
          ipfsId: toolPolicy.policyIpfsCid,
          params: {
            parentToolIpfsCid: toolIpfsCid,
            pkpToolRegistryContractAddress: PKP_TOOL_REGISTRY_ADDRESS,
            pkpToolRegistryContractChain: PKP_TOOL_REGISTRY_CHAIN,
            pkpEthAddress: pkp.ethAddress,
            delegateeAddress,
            toolParameters: params,
          },
        });
      } else {
        throw new Error(
          `No policy found for tool ${toolIpfsCid} on PKP ${pkp.tokenId} for delegatee ${delegateeAddress}`
        );  
      }
    }

    const decryptedString = await decryptString(pkp.tokenId, PKP_TOOL_REGISTRY_CHAIN);
    // Check if Decrypted starts with secretPrefix
    if (!decryptedString.startsWith(params.secretPrefix)) {
      throw new Error(
        `Decrypted string must start with the secretPrefix: ${params.secretPrefix}`
      );
    }
    
    Lit.Actions.setResponse({
      response: JSON.stringify({
        response: 'Success!',
        decrypted: decryptedString,
      }),
    });
  } catch (err: any) {
    console.error('Error:', err);
    Lit.Actions.setResponse({
      response: JSON.stringify({
        status: 'error',
        error: err.message || String(err),
      }),
    });
  }
})();