import {
  validatePolicyIsPermitted,
  decodePolicyParameters,
} from '@lit-protocol/aw-tool';
import { type Policy, type DecodedPolicyParams } from '@lit-protocol/aw-tool';

import * as bitcoin from 'bitcoinjs-lib';

declare global {
  // Required Inputs
  const parentToolIpfsCid: string;
  const vaulterContractChain: string;
  const vincentAppId: string;
  const vincentAppVersion: string;
  const userPkpInfo: { tokenId: string, ethAddress: string, publicKey: string };
  const policy: Policy;

  // This is being passed as a parameter and is the
  // Lit jsParams given to the Tool Lit Action
  const toolParams: {
    pkpEthAddress: string;
    psbtBase64: string;
    authSig: string;
    btcNetwork: string;
    isRedeemTx: boolean;
    pkpBtcAddress: string;
  };
}

(async () => {
  const policySuccessDetails = [];

  const policyValidationResult = await validatePolicyIsPermitted(vaulterContractChain, userPkpInfo.ethAddress, parentToolIpfsCid);
  if ('allow' in policyValidationResult && !policyValidationResult.allow) {
    Lit.Actions.setResponse({
      response: JSON.stringify(policyValidationResult),
    });
    return;
  }

  policySuccessDetails.push(...policyValidationResult.details);

  // Decode policy parameters
  const policyParameters: DecodedPolicyParams = decodePolicyParameters(policy.parameters);

  let allowedOutputs: string[] = policyParameters.vlSignPsbtAllowedOutputs;

  const btcNetwork = toolParams.btcNetwork === "testnet" ? bitcoin.networks.testnet : bitcoin.networks.bitcoin;
  console.log(`PKP BTC Address: ${toolParams.pkpBtcAddress}`);
  // Ensure that at least the derived pkpBtcAddress is allowed.
  // If allowedOutputs is empty, initialize it with pkpBtcAddress,
  // otherwise, add pkpBtcAddress if not already present.
  if (allowedOutputs.length === 0) {
    allowedOutputs = [toolParams.pkpBtcAddress];
  } else if (!allowedOutputs.includes(toolParams.pkpBtcAddress)) {
    allowedOutputs = allowedOutputs.concat(toolParams.pkpBtcAddress);
  }
  console.log("Allowed outputs:", allowedOutputs);

  // Parse Psbt
  const psbt = bitcoin.Psbt.fromBase64(toolParams.psbtBase64);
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

  console.log(`Policy ${policy.policyIpfsCid} executed successfully`);
  policySuccessDetails.push(`Policy ${policy.policyIpfsCid} executed successfully`);

  Lit.Actions.setResponse({
    response: JSON.stringify({
      allow: true,
      details: policySuccessDetails,
    }),
  });

})();