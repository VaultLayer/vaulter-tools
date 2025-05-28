import {
  validatePkpToolPolicies,
  getPkpInfo,
  VAULTER_TOOL_POLICY_ADDRESS,
  NETWORK_CONFIG,
  getPkpPermissionsContract,
  checkLitAuthAddressIsErc721Owner,
  getRandomRpcUrl,
  checkPermissionsContract,
  checkIsNotCollateralizedOrHasDefaulted,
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
    functionArgs?: any[];
    functionArgsBase64?: string;
    value?: string;
  };
}

export const getFunctionArgs = (functionArgsBase64: string): any =>{
 const utf8Bytes = ethers.utils.arrayify(functionArgsBase64);
 const b64 = ethers.utils.toUtf8String(utf8Bytes);
 const json = Buffer.from(b64, 'base64').toString('utf8');

 // Parse JSON, converting numeric strings back to BigInt
 return JSON.parse(json, (_key, value) => {
   if (typeof value === 'string' && /^-?\d+$/.test(value)) {
     // string of digits, treat as BigInt
     try {
       return BigInt(value);
     } catch {
       return value;
     }
   }
   return value;
 });
}

(async () => {
  try {
    console.log(`Using Lit Network: ${LIT_NETWORK}`);
    console.log(`Using Pubkey Router Address: ${NETWORK_CONFIG[LIT_NETWORK as keyof typeof NETWORK_CONFIG].pubkeyRouterAddress}`);

    console.log("ERC721 authSig:", params.authSig);
    const authSig = JSON.parse(params.authSig);
    
    if (!params.functionArgs && !params.functionArgsBase64) {
      throw new Error('Either functionArgs or functionArgsBase64 must be provided');
    }    
    const functionArgs = params.functionArgsBase64
      ? getFunctionArgs(params.functionArgsBase64) : params.functionArgs;
    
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
      // Check that the NFT is not currently collateralized and has never defaulted on our P2P Lending market,
      // so it can be used to run delegated actions with the PKP.
      // NOTE: if it has defaulted at least once, it cannot run delegated actions ever gain.
      await checkIsNotCollateralizedOrHasDefaulted(
        authSigRpcUrl,
        authSig.chain,
        authSig.contractAddress,
        authSig.erc721TokenId,
      );

      const vaulterToolAddress = VAULTER_TOOL_POLICY_ADDRESS[authSig.chain];
      console.log(`Using Vaulter PKP Tool Registry Contract: ${vaulterToolAddress}`);
      // Block if trying to change the ToolRegistry contract
      // It ensures that the delegatees cannot make changes to the Tools or Policies for this PKP.
      if (params.chain.toLowerCase() === authSig.chain.toLowerCase() && vaulterToolAddress.toLowerCase() === params.contractAddress.toLowerCase()) {
        throw new Error(
        `Changes to Vaulter Tool Registry Contract ${params.contractAddress} not allowed.`
        );
      }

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
    const gasLimit = await estimateGasLimit(
      provider,
      params.contractAddress,
      params.functionAbi,
      params.functionName,
      functionArgs,
      pkp.ethAddress,
      params.value || '0'
    );

    const signedTx = await createAndSignTransaction(
      params.contractAddress,
      params.functionAbi,
      params.functionName,
      functionArgs,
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