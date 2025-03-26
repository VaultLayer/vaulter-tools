import {
  fetchToolPolicyFromRegistry,
  getPkpInfo,
  getPkpToolRegistryContract,
  NETWORK_CONFIG,
  getPkpPermissionsContract, 
  checkLitAuthAddressIsErc721Owner,
} from '@lit-protocol/aw-tool';

import { getBtcPubkey, getBtcSignature, pushTx } from './utils/';

import * as bitcoin from 'bitcoinjs-lib';

declare global {
  // Required Inputs
  const params: {
    pkpEthAddress: string;
    psbtBase64: string;
    authSig: string;
    btcNetwork: string;
  };
}

(async () => {
  try {
    console.log(`Using Lit Network: ${LIT_NETWORK}`);
    console.log(
      `Using PKP Tool Registry Address: ${PKP_TOOL_REGISTRY_ADDRESS}`
    );
    console.log(
      `Using Pubkey Router Address: ${
        NETWORK_CONFIG[LIT_NETWORK as keyof typeof NETWORK_CONFIG]
          .pubkeyRouterAddress
      }`
    );

    // Get pkp info
    const pkp = await getPkpInfo(params.pkpEthAddress);

    // Check if session signer is the ERC721 owner.
    const pkpPermissionsContract = await getPkpPermissionsContract(
      LIT_NETWORK as "datil-dev" | "datil-test" | "datil"
    );
    console.log("ERC721 authSig:", params.authSig);
    const authSig = JSON.parse(params.authSig);
    const isErc721Owner = await checkLitAuthAddressIsErc721Owner(
      pkpPermissionsContract,
      pkp.tokenId,
      authSig.chainId,
      authSig.contractAddress,
      authSig.erc721TokenId,
    );
    if (!isErc721Owner) {
      const delegateeAddress = ethers.utils.getAddress(LitAuth.authSigAddress);
      const toolIpfsCid = LitAuth.actionIpfsIds[0];
      const pkpToolRegistryContract = await getPkpToolRegistryContract(
        PKP_TOOL_REGISTRY_ADDRESS
      );

      const toolPolicy = await fetchToolPolicyFromRegistry(
        pkpToolRegistryContract,
        pkp.tokenId,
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
            pkpTokenId: pkp.tokenId,
            delegateeAddress,
            toolParameters: params,
          },
        });
      } else {
        console.log(
          `No policy found for tool ${toolIpfsCid} on PKP ${pkp.tokenId} for delegatee ${delegateeAddress}`
        );
      }
    }

    // At this point, only the ERC721 owner, or a valid Delegatee with passing policies can continue
    // Tool execution logic
    const psbt = bitcoin.Psbt.fromBase64(params.psbtBase64);
    console.log(`Psbt parsed with ${psbt.inputCount} inputs`);

    // Derive Bitcoin pubKey fom pkp.publicKey
    const btcPubKey = getBtcPubkey(pkp.publicKey);

    await psbt.signAllInputsAsync({
      publicKey: btcPubKey,
      sign: async (hash: Buffer, lowerR: boolean): Promise<Buffer> => {
        // sign the hash externally (e.g., via Ledger, browser wallet, or WASM)
        return await getBtcSignature(pkp.publicKey, hash);
      },
    });
    
    psbt.finalizeAllInputs();
    const txHex = psbt.extractTransaction().toHex();
    console.log(`Signed Tx: ${txHex}`);

    // RunOnce
    let txId = await Lit.Actions.runOnce({ waitForResponse: true, name: "txnSender" }, async () => {
      return await pushTx(txHex); //return the txId to be broadcast to all other nodes
    });
    console.log(`Bitcoin TxId: ${txId}`);  

    Lit.Actions.setResponse({
      response: JSON.stringify({
        response: txId,
        status: 'success',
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