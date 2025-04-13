import {
  checkLitAuthAddressIsDelegatee,
  getPkpToolRegistryContract,
  getPolicyParameters,
  getPkpInfo,
} from '@lit-protocol/aw-tool';

import { getBtcPubkey } from './utils/';

import * as bitcoin from 'bitcoinjs-lib';

declare global {
  // Required Inputs
  const parentToolIpfsCid: string;
  const pkpToolRegistryContractChain: string;
  const pkpEthAddress: string;
  const delegateeAddress: string;
  const toolParameters: {
    pkpEthAddress: string;
    psbtBase64: string;
    authSig: string;
    btcNetwork: string;
    isRedeemTx: boolean;
  };
}

(async () => {
  const pkpToolRegistryContract = await getPkpToolRegistryContract(
    pkpToolRegistryContractChain
  );

  const isDelegatee = await checkLitAuthAddressIsDelegatee(
    pkpToolRegistryContract,
    pkpEthAddress
  );
  if (!isDelegatee) {
    throw new Error(
      `Session signer ${ethers.utils.getAddress(
        LitAuth.authSigAddress
      )} is not a delegatee for PKP ${pkpEthAddress}`
    );
  }

  // Get policy parameters
  const policyParameters = await getPolicyParameters(
    pkpToolRegistryContract,
    pkpEthAddress,
    parentToolIpfsCid,
    delegateeAddress,
    [
      'allowedOutputs'
    ]
  );

  // Policy validation logic
  // Try to retrieve allowedOutputs from policy parameters
  const allowedOutputsParam = policyParameters.find(
    (p: { name: string; value: Uint8Array }) => p.name === 'allowedOutputs'
  );

  let allowedOutputs: string[] = [];
  if (allowedOutputsParam) {
    try {
      allowedOutputs = JSON.parse(ethers.utils.toUtf8String(allowedOutputsParam.value));
    } catch (error) {
      console.error('Error parsing allowedOutputs parameter, defaulting to empty array:', error);
      allowedOutputs = [];
    }
  }

  // Check if psbtBase64 has allowed outputs
  const pkp = await getPkpInfo(params.pkpEthAddress);

  const btcNetwork = params.btcNetwork === "testnet" ? bitcoin.networks.testnet : bitcoin.networks.bitcoin;
  // Derive Bitcoin address fom pkp.publicKey
  const btcPubKey = getBtcPubkey(pkp.publicKey);
  const { address: btcAddress } = bitcoin.payments.p2wpkh({
      pubkey: btcPubKey,
      network: btcNetwork,
  });
  if (!btcAddress) {
    throw new Error('Not able to derive BTC address from publicKey');
  }
  console.log("PKP bitcoin address:", btcAddress);
  
  // Ensure that at least the derived btcAddress is allowed.
  // If allowedOutputs is empty, initialize it with btcAddress,
  // otherwise, add btcAddress if not already present.
  if (allowedOutputs.length === 0) {
    allowedOutputs = [btcAddress];
  } else if (!allowedOutputs.includes(btcAddress)) {
    allowedOutputs = allowedOutputs.concat(btcAddress);
  }
  console.log("Allowed outputs:", allowedOutputs);

  // Parse Psbt
  const psbt = bitcoin.Psbt.fromBase64(params.psbtBase64);
  console.log(`Psbt parsed with ${psbt.inputCount} inputs`);

  const txOutputs = psbt.txOutputs;
  // Check all outputs  to ensure they are allowed
  txOutputs.forEach((output, index) => {
    const derivedAddress = bitcoin.address.fromOutputScript(output.script, btcNetwork);
    console.log(`Derived output address for output ${index}:`, derivedAddress);
    if (!allowedOutputs.includes(derivedAddress)) {
      throw new Error(`Output address ${derivedAddress} is not on the allowed list: ${allowedOutputs.join(
        ', '
        )}`
      );
    }
  });

  console.log('Psbt outputs validated successfully');
})();