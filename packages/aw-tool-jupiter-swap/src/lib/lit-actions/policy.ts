import {
  validatePolicyIsPermitted,
  decodePolicyParameters,
} from '@lit-protocol/aw-tool';
import { type Policy, type DecodedPolicyParams } from '@lit-protocol/aw-tool';

//import { PublicKey } from "@solana/web3.js";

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

function validateToken(token: string, allowedTokens: string[], tokenType: string): string {
  try {
    if (!allowedTokens.includes(token)) {
      throw new Error(
        `${tokenType} token ${token} not allowed. Must be one of: ${allowedTokens.join(', ')}`
      );
    }
    return token;
  } catch (error) {
    throw new Error(`Invalid Solana token address for ${tokenType}: ${token}`);
  }
}

function toAtomicAmount(amount: string, decimals: number = 9): string {
  // Convert decimal string to atomic units
  const [whole, fraction = ''] = amount.split('.');
  const paddedFraction = fraction.padEnd(decimals, '0');
  const atomicAmount = `${whole}${paddedFraction}`;
  // Remove leading zeros
  return atomicAmount.replace(/^0+/, '') || '0';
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

  try {
    let maxAmount = policyParameters.maxAmount;
    let allowedTokens: string[] = policyParameters.allowedTokens;

    
    const atomicAmount = toAtomicAmount(toolParams.amountIn);
    console.log(`Converting amount ${toolParams.amountIn} to atomic units: ${atomicAmount}`);
    const amountBigInt = BigInt(atomicAmount);

    if (maxAmount !== BigInt(0)) {
      console.log(
        `Checking if amount ${amountBigInt.toString()} exceeds maxAmount ${maxAmount.toString()}...`
      );

      if (amountBigInt > maxAmount) {
        throw new Error(
          `Amount ${toolParams.amountIn} exceeds the maximum amount ${maxAmount.toString()}`
        );
      }
    }

    if (allowedTokens.length > 0) {
      console.log('Validating input and output tokens against allowed list...');
      validateToken(toolParams.tokenIn, allowedTokens, 'input');
      validateToken(toolParams.tokenOut, allowedTokens, 'output');
    }

    console.log('Policy parameters validated');
  } catch (error) {
    throw new Error(`Policy validation failed: ${error instanceof Error ? error.message : String(error)}`);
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
