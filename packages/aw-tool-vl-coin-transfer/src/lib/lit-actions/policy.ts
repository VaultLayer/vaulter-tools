import {
  validatePolicyIsPermitted,
  decodePolicyParameters,
} from '@lit-protocol/aw-tool';
import { type Policy, type DecodedPolicyParams } from '@lit-protocol/aw-tool';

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
    recipientAddress: string;
    value?: string;
    chain: string;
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

  let maxAmount: any = policyParameters.vlCoinTransferMaxAmount;
  let allowedRecipients: string[] = policyParameters.vlCoinTransferAllowedRecipients;
  let allowedChains: string[] = policyParameters.vlCoinTransferAllowedChains;


  if (allowedRecipients.length > 0) {
    const recipient = ethers.utils.getAddress(toolParams.recipientAddress);
    console.log(`Checking if ${recipient} is an allowed recipient...`);

    if (!allowedRecipients.includes(recipient)) {
      throw new Error(
        `Recipient ${recipient} not allowed. Allowed recipients: ${allowedRecipients.join(', ')}`
      );
    }
  }

  // Check that the provided chain is allowed
  if (allowedChains.length > 0) {
    console.log(`Checking if ${toolParams.chain} is an allowed chain...`);

    if (!allowedChains.includes(toolParams.chain)) {
      throw new Error(
        `Chain ${toolParams.chain} not allowed. Allowed chains: ${allowedChains.join(', ')}`
      );
    }
  }

  if (maxAmount) {
    const valueToCheck = toolParams.value || '0';
    const valueBN = ethers.BigNumber.from(valueToCheck);
    console.log(
      `Checking if value ${valueBN.toString()} exceeds maxAmount ${maxAmount.toString()}...`
    );

    if (valueBN.gt(maxAmount)) {
      throw new Error(
        `Transaction value ${ethers.utils.formatUnits(
          valueBN
        )} exceeds max allowed ${ethers.utils.formatUnits(maxAmount)}`
      );
    }
  }

  console.log(`Policy ${policy.policyIpfsCid} executed successfully`);
  policySuccessDetails.push(`Policy ${policy.policyIpfsCid} executed successfully`);

  Lit.Actions.setResponse({
    response: JSON.stringify({
      allow: true,
      details: policySuccessDetails,
    }),
  });

})();
