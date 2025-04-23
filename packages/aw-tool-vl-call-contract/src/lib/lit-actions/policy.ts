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
    contractAddress: string;
    functionAbi: string;
    functionName: string;
    functionArgs: any[];
    value?: string;
    chain: string; // New chain parameter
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

  let maxValue: any = policyParameters.vlCallContractMaxValue;
  let allowedContracts: string[] = policyParameters.vlCallContractAllowedContracts;
  let allowedFunctions: string[] = policyParameters.vlCallContractAllowedFunctions;
  let allowedChains: string[] = policyParameters.vlCallContractAllowedChains;

  if (allowedContracts.length > 0) {
    const userContract = ethers.utils.getAddress(toolParams.contractAddress);
    console.log(`Checking if ${userContract} is an allowed contract...`);

    if (!allowedContracts.includes(userContract)) {
      throw new Error(
        `Contract ${userContract} not allowed. Allowed contracts: ${allowedContracts.join(', ')}`
      );
    }
  }

  if (allowedFunctions.length > 0) {
    console.log(`Checking if ${toolParams.functionName} is an allowed function...`);

    if (!allowedFunctions.includes(toolParams.functionName)) {
      throw new Error(
        `Function ${toolParams.functionName} not allowed. Allowed functions: ${allowedFunctions.join(', ')}`
      );
    }
  }

  // New check: ensure the provided chain is allowed
  if (allowedChains.length > 0) {
    console.log(`Checking if ${toolParams.chain} is an allowed chain...`);

    if (!allowedChains.includes(toolParams.chain)) {
      throw new Error(
        `Chain ${toolParams.chain} not allowed. Allowed chains: ${allowedChains.join(', ')}`
      );
    }
  }

  if (maxValue) {
    const valueToCheck = toolParams.value || '0';
    const valueBN = ethers.BigNumber.from(valueToCheck);
    console.log(`Checking if value ${valueBN.toString()} exceeds maxValue ${maxValue.toString()}...`);

    if (valueBN.gt(maxValue)) {
      throw new Error(
        `Transaction value ${ethers.utils.formatUnits(valueBN)} exceeds max allowed ${ethers.utils.formatUnits(maxValue)}`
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
