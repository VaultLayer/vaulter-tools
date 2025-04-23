import {
  validatePolicyIsPermitted,
  decodePolicyParameters,
} from '@lit-protocol/aw-tool';
import { type Policy, type DecodedPolicyParams } from '@lit-protocol/aw-tool';
import { getAddress } from 'ethers/lib/utils';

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
    amountIn: string;
    tokenIn: string;
    tokenOut: string;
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

  let allowedTokens: string[] = policyParameters.allowedTokens;

  if (allowedTokens.length > 0) {
    console.log(`Checking if ${toolParams.tokenIn} is an allowed token...`);
    if (!allowedTokens.includes(getAddress(toolParams.tokenIn))) {
      throw new Error(
        `Token ${
          toolParams.tokenIn
        } not allowed. Allowed tokens: ${allowedTokens.join(', ')}`
      );
    }

    console.log(
      `Checking if ${toolParams.tokenOut} is an allowed token...`
    );
    if (!allowedTokens.includes(getAddress(toolParams.tokenOut))) {
      throw new Error(
        `Token ${
          toolParams.tokenOut
        } not allowed. Allowed tokens: ${allowedTokens.join(', ')}`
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

