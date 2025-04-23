import { z } from 'zod';

/**
 * Schema for validating a VlSignPsbt policy.
 * Ensures the policy has the correct structure and valid values.
 */
const policySchema = z.object({
  /** The type of policy, must be `VlSignPsbt`. */
  type: z.literal('VlSignPsbt'),

  /** The version of the policy. */
  version: z.string(),

  /** An array of allowed psbtBase64 prefixes. */
  vlSignPsbtAllowedOutputs: z.array(z.string()),
});

/**
 * Represents the type of a VlSignPsbt policy, inferred from the schema.
 */
export type VlSignPsbtPolicyType = z.infer<typeof policySchema>;

/**
 * Utility object for working with VlSignPsbt policies.
 * Includes the schema, encoding, and decoding functions.
 */
export const VlSignPsbtPolicy = {
  /** The type of the policy. */
  type: {} as VlSignPsbtPolicyType,

  /** The version of the policy. */
  version: '1.0.0',

  /** The schema for validating VlSignPsbt policies. */
  schema: policySchema,
};
