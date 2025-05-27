import {
  validatePkpToolPolicies,
  getPkpInfo,
  NETWORK_CONFIG,
  getPkpPermissionsContract,
  checkLitAuthAddressIsErc721Owner,
  getRandomRpcUrl,
  checkIsNotCollateralizedOrHasDefaulted,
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
      // Check that the NFT is not currently collateralized and has never defaulted on our P2P Lending market,
      // so it can be used to run delegated actions with the PKP.
      // NOTE: if it has defaulted at least once, it cannot run delegated actions ever gain.
      await checkIsNotCollateralizedOrHasDefaulted(
        authSigRpcUrl,
        authSig.chain,
        authSig.contractAddress,
        authSig.erc721TokenId,
      );

      const delegateeAddress = ethers.utils.getAddress(LitAuth.authSigAddress);
      const toolIpfsCid = LitAuth.actionIpfsIds[0];

      const policiesResponse = await validatePkpToolPolicies(
        authSig.chain,
        delegateeAddress,
        pkp,
        toolIpfsCid,
        {
          ...params,
        }
      );
      console.log(`validatePkpToolPolicies response: ${JSON.stringify(policiesResponse)}`);
  
      if (policiesResponse.status === 'error') {
        throw new Error(
          `Invalid or no policies found for tool ${toolIpfsCid} on PKP ${pkp.ethAddress} for delegatee ${delegateeAddress}: ${JSON.stringify(policiesResponse.details)}`
       );  
      }
    }

    const decryptedString = await decryptString(params.ciphertext, params.dataToEncryptHash);
    if (!isErc721Owner) {
      // Check if Decrypted starts with secretPrefix
      if (!decryptedString.startsWith(params.secretPrefix)) {
        throw new Error(
          `Decrypted string must start with the secretPrefix: ${params.secretPrefix}`
        );
      }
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