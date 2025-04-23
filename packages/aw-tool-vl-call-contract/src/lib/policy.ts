import { BaseEthereumAddressSchema } from '@lit-protocol/aw-tool';
import { z } from 'zod';
import { ethers } from 'ethers';

/**
 * Schema for validating a generic contract call policy.
 */
const policySchema = z.object({
  type: z.literal('VlCallContract'),
  version: z.string(),
  vlCallContractMaxValue: z.string().refine(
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
  vlCallContractAllowedContracts: z.array(BaseEthereumAddressSchema),
  vlCallContractAllowedFunctions: z.array(z.string()),
  vlCallContractAllowedChains: z.array(z.string()), 
});

export type VlCallContractPolicyType = z.infer<typeof policySchema>;

export const VlCallContractPolicy = {
  type: {} as VlCallContractPolicyType,
  version: '1.0.0',
  schema: policySchema,
};