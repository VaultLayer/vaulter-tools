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

import { getBtcPubkey, getBtcSignature, pushTx, parseCLTVScript, finalCLTVScripts } from './utils/';

import * as bitcoin from 'bitcoinjs-lib';

declare global {
  // Required Inputs
  const params: {
    pkpEthAddress: string;
    psbtBase64: string;
    authSig: string;
    btcNetwork: "livenet" | "testnet";
    isRedeemTx: boolean;
  };
}

(async () => {
  try {
    console.log(`Using Lit Network: ${LIT_NETWORK}`);
    console.log(
      `Using Pubkey Router Address: ${
        NETWORK_CONFIG[LIT_NETWORK as keyof typeof NETWORK_CONFIG]
          .pubkeyRouterAddress
      }`
    );

    // Get pkp info
    const pkp = await getPkpInfo(params.pkpEthAddress);
    const btcNetwork = params.btcNetwork === "testnet" ? bitcoin.networks.testnet : bitcoin.networks.bitcoin;
    // Derive Bitcoin address fom pkp.publicKey
    const btcPubKey = getBtcPubkey(pkp.publicKey);
    const { address: pkpBtcAddress } = bitcoin.payments.p2wpkh({
        pubkey: btcPubKey,
        network: btcNetwork,
    });
    if (!pkpBtcAddress) {
      throw new Error('Not able to derive BTC address from publicKey');
    }
    console.log("PKP bitcoin address:", pkpBtcAddress);

    // Check if session signer is the ERC721 owner.
    const pkpPermissionsContract = await getPkpPermissionsContract(
      LIT_NETWORK as "datil-dev" | "datil-test" | "datil"
    );
    console.log("ERC721 authSig:", params.authSig);
    const authSig = JSON.parse(params.authSig);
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
            pkpBtcAddress: pkpBtcAddress,
            delegateeAddress,
            toolParameters: params,
          },
        });
      } else {
        throw new Error(
           `Invalid or no policy found for tool ${toolIpfsCid} on PKP ${pkp.tokenId} for delegatee ${delegateeAddress}`
        );    
      }
    }

    // At this point, only the ERC721 owner, or a valid Delegatee with passing policies can continue
    // Tool execution logic    
    console.log(`Is redeem transaction?: ${params.isRedeemTx}`);

    const psbt = bitcoin.Psbt.fromBase64(params.psbtBase64);
    console.log(`Psbt parsed with ${psbt.inputCount} inputs`);
    
    const currentUnixTime = Math.floor(Date.now() / 1000);
    for (let i = 0; i < psbt.inputCount; i++) {
      // Check if the input is timelocked (Bitcoin Staked UTXO)
      // If the input is a CLTV script, check if the lock time has passed
      if (params.isRedeemTx) {
        const input = psbt.data.inputs[i];
        const script = input.redeemScript || input.witnessScript;
        if (!script) {
          throw new Error(`Missing redeem or witness script for input ${i}`);
        }
    
        const { options } = parseCLTVScript({
          cltvScript: script,
          witness: !!input.witnessScript,
        });
    
        if (options.lockTime > currentUnixTime) {
          throw new Error(
            `Input ${i} is timelocked until ${new Date(
              options.lockTime * 1000
            ).toISOString()}, current time is ${new Date(
              currentUnixTime * 1000
            ).toISOString()}`
          );
        }
      }
      
      // Sign the input
      await psbt.signInputAsync(i, {
        publicKey: btcPubKey,
        sign: (hash: Buffer): Promise<Buffer> => {
          return new Promise(async (resolve, reject) => {
            try {
              //console.log(`Calling getBtcSignature for input ${i} with hash:`, hash.toString('hex'));
              const signature = await getBtcSignature(pkp.publicKey, hash);
              //console.log(`Signature for input ${i}:`, signature.toString('hex'));
              resolve(signature);
            } catch (err) {
              reject(err);
            }
          });
        },
      });

      // Finalize
      if (params.isRedeemTx) {
        psbt.finalizeInput(i, finalCLTVScripts);
      } else {
        psbt.finalizeInput(i);
      }
    }
    
    // Extract transaction
    const txHex = psbt.extractTransaction().toHex();

    // RunOnce
    let txId = await Lit.Actions.runOnce({ waitForResponse: true, name: "txnSender" }, async () => {
      return await pushTx(txHex, params.btcNetwork); //return the txId to be broadcast to all other nodes
    });
    console.log(`Bitcoin TxId: ${txId}`);  

    Lit.Actions.setResponse({
      response: JSON.stringify({
        txHash: txId,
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