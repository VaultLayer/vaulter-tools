import { BaseEthereumAddressSchema } from '@lit-protocol/aw-tool';
import { z } from 'zod';
import { ethers } from 'ethers';

/**
 * Schema for validating a native coin transfer policy.
 */
const policySchema = z.object({
  type: z.literal('VlCoinTransfer'),
  version: z.string(),
  vlCoinTransferMaxAmount: z.string().refine(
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
  vlCoinTransferAllowedRecipients: z.array(BaseEthereumAddressSchema),
  vlCoinTransferAllowedChains: z.array(z.string()),
});

export type VlCoinTransferPolicyType = z.infer<typeof policySchema>;

export const VlCoinTransferPolicy = {
  type: {} as VlCoinTransferPolicyType,
  version: '1.0.0',
  schema: policySchema,
};