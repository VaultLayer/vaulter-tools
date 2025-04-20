import {
  fetchToolPolicyFromRegistry,
  getPkpInfo,
  getPkpToolRegistryContract,
  NETWORK_CONFIG,
  getPkpPermissionsContract,
  getRandomRpcUrl,
  checkLitAuthAddressIsErc721Owner,
  checkToolStatusFromRegistry,  
} from '@lit-protocol/aw-tool';
import { ENSO_API_KEY, ENSO_ETH, ENSO_SUPPORTED_CHAINS } from '../../constants';
import { getToken } from './utils/get-token';
import { EnsoClient } from '@ensofinance/sdk';
import { parseUnits } from 'ethers/lib/utils';
import { getRoute } from './utils/get-route';
import { createApproveTx } from './utils/approve';
import { signTx } from './utils/sign-tx';
import { broadcastTransaction } from './utils/broadcast-tx';
import { getGasData } from './utils/get-gas-data';
import { createRouteTx } from './utils/create-route-tx';

declare global {
  // Required Inputs
  const params: {
    pkpEthAddress: string;
    authSig: string;
    chainId: string;
    rpcUrl: string;
    tokenIn: string;
    tokenOut: string;
    amountIn: string;
  };
}

(async () => {
  try {
    console.log(`Using Lit Network: ${LIT_NETWORK}`);
    console.log(
      `Using Pubkey Router Address: ${NETWORK_CONFIG[LIT_NETWORK as keyof typeof NETWORK_CONFIG].pubkeyRouterAddress}`
    );

    if (!ENSO_SUPPORTED_CHAINS.has(Number(params.chainId))) {
      throw new Error(`ChainId ${params.chainId} is not supported by Enso`);
    }
    const ensoClient = new EnsoClient({ apiKey: ENSO_API_KEY });
    const chainId = Number(params.chainId);
    const provider = new ethers.providers.JsonRpcProvider(params.rpcUrl);

    const tokenInData = await getToken(ensoClient, chainId, params.tokenIn);
    const amountInWei = parseUnits(
      params.amountIn,
      tokenInData.decimals
    ).toString();

    // ERC721 Authsig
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
        authSig.chain,
        );
      console.log(`Using PKP Tool Registry Contract: ${pkpToolRegistryContract}`);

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
        await Lit.Actions.call({
          ipfsId: toolPolicy.policyIpfsCid,
          params: {
            parentToolIpfsCid: toolIpfsCid,
            pkpToolRegistryContractChain: authSig.chain,
            pkpEthAddress: pkp.ethAddress,
            delegateeAddress,
            toolParameters: {
              amountIn: amountInWei,
              tokenIn: params.tokenIn,
              tokenOut: params.tokenOut,
            },
          },
        });
      } else {
        throw new Error(
          `Invalid or no policy found for tool ${toolIpfsCid} on PKP ${pkp.tokenId} for delegatee ${delegateeAddress}`
      );  
      }
    }

    // Add your tool execution logic here
    const routeData = await getRoute(
      ensoClient,
      chainId,
      pkp.ethAddress,
      params.tokenIn,
      amountInWei,
      params.tokenOut
    );

    if (params.tokenIn.toLowerCase() !== ENSO_ETH) {
      const gasData = await getGasData(provider, pkp.ethAddress);

      const approveTx = await createApproveTx(
        ensoClient,
        chainId,
        gasData,
        pkp.ethAddress,
        tokenInData.address,
        amountInWei
      );

      const signedApprovalTx = await signTx(
        pkp.publicKey,
        approveTx,
        'erc20ApprovalSig'
      );

      const approvalHash = await broadcastTransaction(
        provider,
        signedApprovalTx
      );
      console.log('Approval transaction hash:', approvalHash);

      // Wait for approval confirmation
      console.log('Waiting for approval confirmation...');
      const approvalConfirmation = await provider.waitForTransaction(
        approvalHash,
        1
      );

      if (approvalConfirmation.status === 0) {
        throw new Error('Approval transaction failed');
      }
    }

    const gasData = await getGasData(provider, pkp.ethAddress);
    const routeTx = await createRouteTx(routeData, gasData, chainId);
    const signedRouteTx = await signTx(pkp.publicKey, routeTx, 'erc20RouteSig');
    const routeHash = await broadcastTransaction(provider, signedRouteTx);
    console.log('Route transaction hash', routeHash);

    Lit.Actions.setResponse({
      response: JSON.stringify({
        routeHash,
        status: 'success',
      }),
    });
  } catch (err: any) {
    console.error('Error:', err);

    // Extract detailed error information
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
