import { BaseEthereumAddressSchema } from '@lit-protocol/aw-tool';
import { z } from 'zod';
import { ethers } from 'ethers';

/**
 * Schema for validating a generic contract call policy.
 */
const policySchema = z.object({
  type: z.literal('VlCallContract'),
  version: z.string(),
  maxAmount: z.string().refine(
    (val) => {
      try {
        const bn = ethers.BigNumber.from(val);
        return !bn.isNegative();
      } catch {
        return false;
      }
    },
    { message: 'Invalid amount format. Must be a non-negative integer.' }
  ),
  allowedContracts: z.array(BaseEthereumAddressSchema),
  allowedFunctions: z.array(z.string()),
  allowedChains: z.array(z.string()), // New allowedChains property
});

function encodePolicy(policy: VlCallContractPolicyType): string {
  policySchema.parse(policy);

  return ethers.utils.defaultAbiCoder.encode(
    [
      'tuple(uint256 maxAmount, address[] allowedContracts, string[] allowedFunctions, string[] allowedChains)',
    ],
    [
      {
        maxAmount: policy.maxAmount,
        allowedContracts: policy.allowedContracts,
        allowedFunctions: policy.allowedFunctions,
        allowedChains: policy.allowedChains, // Include allowedChains in encoding
      },
    ]
  );
}

function decodePolicy(encodedPolicy: string): VlCallContractPolicyType {
  const decoded = ethers.utils.defaultAbiCoder.decode(
    [
      'tuple(uint256 maxAmount, address[] allowedContracts, string[] allowedFunctions, string[] allowedChains)',
    ],
    encodedPolicy
  )[0];

  const policy: VlCallContractPolicyType = {
    type: 'VlCallContract',
    version: '1.0.0',
    maxAmount: decoded.maxAmount.toString(),
    allowedContracts: decoded.allowedContracts,
    allowedFunctions: decoded.allowedFunctions,
    allowedChains: decoded.allowedChains, // Include allowedChains in decoded policy
  };

  return policySchema.parse(policy);
}

export type VlCallContractPolicyType = z.infer<typeof policySchema>;

export const VlCallContractPolicy = {
  type: {} as VlCallContractPolicyType,
  version: '1.0.0',
  schema: policySchema,
  encode: encodePolicy,
  decode: decodePolicy,
};