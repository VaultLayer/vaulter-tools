import { BaseEthereumAddressSchema } from '@lit-protocol/aw-tool';
import { z } from 'zod';
import { ethers } from 'ethers';

/**
 * Schema for validating a native coin transfer policy.
 */
const policySchema = z.object({
  type: z.literal('VlCoinTransfer'),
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
  allowedRecipients: z.array(BaseEthereumAddressSchema),
  allowedChains: z.array(z.string()),
});

function encodePolicy(policy: VlCoinTransferPolicyType): string {
  policySchema.parse(policy);

  return ethers.utils.defaultAbiCoder.encode(
    [
      'tuple(uint256 maxAmount, address[] allowedRecipients, string[] allowedChains)',
    ],
    [
      {
        maxAmount: policy.maxAmount,
        allowedRecipients: policy.allowedRecipients,
        allowedChains: policy.allowedChains,
      },
    ]
  );
}

function decodePolicy(encodedPolicy: string): VlCoinTransferPolicyType {
  const decoded = ethers.utils.defaultAbiCoder.decode(
    [
      'tuple(uint256 maxAmount, address[] allowedRecipients, string[] allowedChains)',
    ],
    encodedPolicy
  )[0];

  const policy: VlCoinTransferPolicyType = {
    type: 'VlCoinTransfer',
    version: '1.0.0',
    maxAmount: decoded.maxAmount.toString(),
    allowedRecipients: decoded.allowedRecipients,
    allowedChains: decoded.allowedChains,
  };

  return policySchema.parse(policy);
}

export type VlCoinTransferPolicyType = z.infer<typeof policySchema>;

export const VlCoinTransferPolicy = {
  type: {} as VlCoinTransferPolicyType,
  version: '1.0.0',
  schema: policySchema,
  encode: encodePolicy,
  decode: decodePolicy,
};