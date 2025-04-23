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
    secretPrefix: string;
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

  const allowedPrefixes: string[] = policyParameters.vlDecryptAllowedPrefixes;

  if (!allowedPrefixes.length) {
    throw new Error('No allowed prefixes defined in policy');
  }

  // Check if secretPrefix starts with any allowed prefix
  const secretPrefixHasAllowedPrefix = allowedPrefixes.some((prefix) =>
    toolParams.secretPrefix.startsWith(prefix)
  );

  if (!secretPrefixHasAllowedPrefix) {
    throw new Error(
      `Secret prefix must start with one of these prefixes: ${allowedPrefixes.join(
        ', '
      )}`
    );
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