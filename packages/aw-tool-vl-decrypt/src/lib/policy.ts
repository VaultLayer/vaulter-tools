import { z } from 'zod';

/**
 * Schema for validating a VlDecrypt policy.
 * Ensures the policy has the correct structure and valid values.
 */
const policySchema = z.object({
  /** The type of policy, must be `VlDecrypt`. */
  type: z.literal('VlDecrypt'),

  /** The version of the policy. */
  version: z.string(),

  /** Array of allowed secret prefixes. */
  vlDecryptAllowedPrefixes: z.array(z.string())
});

/**
 * Represents the type of a VlDecrypt policy, inferred from the schema.
 */
export type VlDecryptPolicyType = z.infer<typeof policySchema>;

/**
 * Utility object for working with VlDecrypt policies.
 * Includes the schema, encoding, and decoding functions.
 */
export const VlDecryptPolicy = {
  /** The type of the policy. */
  type: {} as VlDecryptPolicyType,

  /** The version of the policy. */
  version: '1.0.0',

  /** The schema for validating VlDecrypt policies. */
  schema: policySchema,
};