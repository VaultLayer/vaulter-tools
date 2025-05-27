import {
  validatePkpToolPolicies,
  getPkpInfo,
  NETWORK_CONFIG,
  getPkpPermissionsContract,
  checkLitAuthAddressIsErc721Owner,
  getRandomRpcUrl,
  checkIsNotCollateralizedOrHasDefaulted,
} from '@lit-protocol/aw-tool';

import { getGasData } from './utils/get-gas-data';
import { estimateGasLimit } from './utils/estimate-gas-limit';
import { createAndSignTransaction } from './utils/create-and-sign-tx'; // now the native coin transfer version
import { broadcastTransaction } from './utils/broadcast-tx';

// Required Inputs
declare global {
  const params: {
    pkpEthAddress: string;
    authSig: string;
    chain: string;
    chainId: string;
    recipientAddress: string; // In this case, the recipient's address.
    value?: string;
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

    const rpcUrl = await getRandomRpcUrl(params.chain);
    const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
    const gasData = await getGasData(provider, pkp.ethAddress);
    // For a native coin transfer, the gas limit is typically 21000; however,
    // we call the utility function to estimate if needed.
    const gasLimit = await estimateGasLimit(
      provider,
      params.recipientAddress, // recipient address
      pkp.ethAddress,
      params.value || '0'
    );

    const signedTx = await createAndSignTransaction(
      params.recipientAddress, // recipient address
      gasLimit,
      gasData,
      params.chainId,
      pkp.publicKey,
      params.value || '0'
    );

    const result = await broadcastTransaction(provider, signedTx);

    let parsedResult;
    try {
      parsedResult = JSON.parse(result);
    } catch {
      parsedResult = result;
    }

    if (typeof parsedResult === 'object' && parsedResult.error) {
      throw new Error(parsedResult.message);
    }

    if (!parsedResult) {
      throw new Error('Transaction failed: No transaction hash returned');
    }

    if (!ethers.utils.isHexString(parsedResult)) {
      throw new Error(
        `Transaction failed: Invalid transaction hash format. Received: ${JSON.stringify(parsedResult)}`
      );
    }

    Lit.Actions.setResponse({
      response: JSON.stringify({
        status: 'success',
        txHash: parsedResult,
      }),
    });
  } catch (err: any) {
    console.error('Error:', err);

    const errorDetails = {
      message: err.message,
      code: err.code,
      reason: err.reason,
      error: err.error,
      ...(err.transaction && { transaction: err.transaction }),
      ...(err.receipt && { receipt: err.receipt }),
    };

    Lit.Actions.setResponse({
      response: JSON.stringify({
        status: 'error',
        error: err.message || String(err),
        details: errorDetails,
      }),
    });
  }
})();
