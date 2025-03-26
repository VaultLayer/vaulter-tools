import { z } from 'zod';
import { ethers } from 'ethers';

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
  allowedOutputs: z.array(z.string()),
});

/**
 * Encodes a VlSignPsbt policy into a format suitable for on-chain storage.
 * @param policy - The VlSignPsbt policy to encode.
 * @returns The encoded policy as a hex string.
 * @throws If the policy does not conform to the schema.
 */
function encodePolicy(policy: VlSignPsbtPolicyType): string {
  // Validate the policy against the schema
  policySchema.parse(policy);

  // Encode the policy using ABI encoding
  return ethers.utils.defaultAbiCoder.encode(
    ['tuple(string[] allowedOutputs)'],
    [
      {
        allowedOutputs: policy.allowedOutputs,
      },
    ]
  );
}

/**
 * Decodes a VlSignPsbt policy from its on-chain encoded format.
 * @param encodedPolicy - The encoded policy as a hex string.
 * @returns The decoded VlSignPsbt policy.
 * @throws If the encoded policy is invalid or does not conform to the schema.
 */
function decodePolicy(encodedPolicy: string): VlSignPsbtPolicyType {
  // Decode the policy using ABI decoding
  const decoded = ethers.utils.defaultAbiCoder.decode(
    ['tuple(string[] allowedOutputs)'],
    encodedPolicy
  )[0];

  // Construct the policy object
  const policy: VlSignPsbtPolicyType = {
    type: 'VlSignPsbt',
    version: '1.0.0',
    allowedOutputs: decoded.allowedOutputs,
  };

  // Validate the decoded policy against the schema
  return policySchema.parse(policy);
}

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

  /** Encodes a VlSignPsbt policy into a format suitable for on-chain storage. */
  encode: encodePolicy,

  /** Decodes a VlSignPsbt policy from its on-chain encoded format. */
  decode: decodePolicy,
};
