import {
  fetchToolPolicyFromRegistry,
  getPkpInfo,
  getPkpToolRegistryContract,
  NETWORK_CONFIG,
  getPkpPermissionsContract,
  checkLitAuthAddressIsErc721Owner,
  getRandomRpcUrl,
  checkToolStatusFromRegistry
} from '@lit-protocol/aw-tool';

import {
  signAndSendTransaction,
  getJupiterQuote,
  getJupiterSwapTransaction,
  createSolanaKeypair,
  createSolanaConnection,
  getTokenDecimals,
  toAtomicAmount
} from './utils';

declare global {
  // Required Inputs
  const params: {
    pkpEthAddress: string;
    authSig: string;
    tokenIn: string;
    tokenOut: string;
    amountIn: string;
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
              amountIn: params.amountIn,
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

    const solanaKeyPair = await createSolanaKeypair(pkp.tokenId);
    const connection = createSolanaConnection();

    const inputDecimals = await getTokenDecimals(connection, params.tokenIn);
    const atomicAmount = toAtomicAmount(params.amountIn, inputDecimals);

    const quoteResponse = await getJupiterQuote({
      inputMint: params.tokenIn,
      outputMint: params.tokenOut,
      amount: atomicAmount,
      slippageBps: "50" // Default 0.5% slippage
    });

    const transaction = await getJupiterSwapTransaction({
      quoteResponse,
      userPublicKey: solanaKeyPair.publicKey.toString()
    });
    transaction.sign([solanaKeyPair]);

    const txid = await signAndSendTransaction(connection, transaction);

    Lit.Actions.setResponse({
      response: {
        status: 'success',
        message: 'Swap transaction sent successfully',
        txid
      }
    });
  } catch (error: unknown) {
    const errorDetails = {
      message: error instanceof Error ? error.message : String(error),
      type: error instanceof Error ? error.constructor.name : 'UnknownError',
      ...(error instanceof Error && error.stack && { stack: error.stack })
    };

    Lit.Actions.setResponse({
      response: {
        status: 'error',
        error: 'Transaction failed',
        details: errorDetails
      }
    });
  }
})();