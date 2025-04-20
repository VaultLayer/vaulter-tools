import {
  fetchToolPolicyFromRegistry,
  getPkpInfo,
  getPkpToolRegistryContract,
  NETWORK_CONFIG,
  getPkpPermissionsContract,
  checkLitAuthAddressIsErc721Owner,
  getRandomRpcUrl,
  checkPermissionsContract,
  checkToolStatusFromRegistry,
} from '@lit-protocol/aw-tool';

import { getGasData } from './utils/get-gas-data';
import { estimateGasLimit } from './utils/estimate-gas-limit';
import { createAndSignTransaction } from './utils/create-and-sign-tx';
import { broadcastTransaction } from './utils/broadcast-tx';
import { ethers } from 'ethers';

// Required Inputs
declare global {
  const params: {
    pkpEthAddress: string;
    authSig: string;
    chain: string;
    chainId: string;
    contractAddress: string;
    functionAbi: string;
    functionName: string;
    functionArgs: any[];
    value?: string;
  };
}

(async () => {
  try {
    console.log(`Using Lit Network: ${LIT_NETWORK}`);
    console.log(`Using Pubkey Router Address: ${NETWORK_CONFIG[LIT_NETWORK as keyof typeof NETWORK_CONFIG].pubkeyRouterAddress}`);

    console.log("ERC721 authSig:", params.authSig);
    const authSig = JSON.parse(params.authSig);
    
    // Block if trying to change the permissions contract
    // It ensures that no new Lit Actions or Tools can be added to the PKP.
    checkPermissionsContract(params.chain, params.contractAddress);

    // Get pkp info
    const pkp = await getPkpInfo(params.pkpEthAddress);

    // Check if session signer is the ERC721 owner.
    const pkpPermissionsContract = await getPkpPermissionsContract(
      LIT_NETWORK as "datil-dev" | "datil-test" | "datil"
    );
  
    // Randomly select an RPC URL from the available options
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
      const pkpToolRegistryContract: ethers.Contract = await getPkpToolRegistryContract(
        authSig.chain,
      );
      console.log(`Using PKP Tool Registry Contract: ${pkpToolRegistryContract.address}`);
      // Block if trying to change the ToolRegistry contract
      // It ensures that the delegatees cannot make changes to the Tools or Policies for this PKP.
      if (params.chain.toLowerCase() === authSig.chain.toLowerCase() && pkpToolRegistryContract.address.toLowerCase() === params.contractAddress.toLowerCase()) {
        throw new Error(
        `Changes to ToolRegistry Contract ${params.contractAddress} not allowed.`
        );
      }
      const delegateeAddress = ethers.utils.getAddress(LitAuth.authSigAddress);
      const toolIpfsCid = LitAuth.actionIpfsIds[0];

      await checkToolStatusFromRegistry(
        pkpToolRegistryContract,
        pkp.ethAddress,
        delegateeAddress,
        toolIpfsCid
      )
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

        const policyParams = {
          parentToolIpfsCid: toolIpfsCid,
          pkpToolRegistryContractChain: authSig.chain,
          delegateeAddress,
          pkpEthAddress: pkp.ethAddress,
          contractInfo: {
            chain: params.chain,
            contractAddress: params.contractAddress,
            functionAbi: params.functionAbi,
            functionName: params.functionName,
            functionArgs: params.functionArgs,
            value: params.value || '0',
          },
        };

        await Lit.Actions.call({
          ipfsId: toolPolicy.policyIpfsCid,
          params: policyParams,
        });
      } else {
        throw new Error(
          `Invalid or no policy found for tool ${toolIpfsCid} on PKP ${pkp.tokenId} for delegatee ${delegateeAddress}`
        ); 
      }
    }

    const rpcUrl = await getRandomRpcUrl(params.chain);
    const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
    const gasData = await getGasData(provider, pkp.ethAddress);
    const gasLimit = await estimateGasLimit(
      provider,
      params.contractAddress,
      params.functionAbi,
      params.functionName,
      params.functionArgs,
      pkp.ethAddress,
      params.value || '0'
    );

    const signedTx = await createAndSignTransaction(
      params.contractAddress,
      params.functionAbi,
      params.functionName,
      params.functionArgs,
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
      throw new Error(`Transaction failed: Invalid transaction hash format. Received: ${JSON.stringify(parsedResult)}`);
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