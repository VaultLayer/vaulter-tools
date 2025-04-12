import { z } from 'zod';
import { ethers } from 'ethers';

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
  allowedPrefixes: z.array(z.string())
});

/**
 * Encodes a VlDecrypt policy into a format suitable for on-chain storage.
 * @param policy - The VlDecrypt policy to encode.
 * @returns The encoded policy as a hex string.
 * @throws If the policy does not conform to the schema.
 */
function encodePolicy(policy: VlDecryptPolicyType): string {
  // Validate the policy against the schema
  policySchema.parse(policy);

  return ethers.utils.defaultAbiCoder.encode(
    ['tuple(string[] allowedPrefixes)'],
    [policy]
  );
}

/**
 * Decodes a VlDecrypt policy from its on-chain encoded format.
 * @param encodedPolicy - The encoded policy as a hex string.
 * @returns The decoded VlDecrypt policy.
 * @throws If the encoded policy is invalid or does not conform to the schema.
 */
function decodePolicy(encodedPolicy: string): VlDecryptPolicyType {
  const decoded = ethers.utils.defaultAbiCoder.decode(
    ['tuple(string[] allowedPrefixes)'],
    encodedPolicy
  )[0];

  const policy: VlDecryptPolicyType = {
    type: 'VlDecrypt',
    version: '1.0.0',
    allowedPrefixes: decoded.allowedPrefixes
  };

  return policySchema.parse(policy);
}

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

  /** Encodes a VlDecrypt policy into a format suitable for on-chain storage. */
  encode: encodePolicy,

  /** Decodes a VlDecrypt policy from its on-chain encoded format. */
  decode: decodePolicy,
};