import { z } from 'zod';
import {
  type AwTool,
  type SupportedLitNetwork,
  NETWORK_CONFIGS,
  NetworkConfig,
} from '@lit-protocol/aw-tool';

import { VlDecryptPolicy, type VlDecryptPolicyType } from './policy';
import { IPFS_CIDS } from './ipfs';

/**
 * Parameters required for the VlDecrypt Lit Action.
 * @property {string} pkpEthAddress - The Ethereum address of the PKP.
 * @property {string} secretPrefix - The prefix of the string you want to decrypt.
 * @property {string} ciphertext - The encrypted key data.
 * @property {string} dataToEncryptHash - The hash of the data that was encrypted.
 */
export interface VlDecryptLitActionParameters {
  pkpEthAddress: string;
  secretPrefix: string;
  ciphertext: string;
  dataToEncryptHash: string;
}

/**
 * Zod schema for validating `VlDecryptLitActionParameters`.
 */
const VlDecryptLitActionSchema = z.object({
  pkpEthAddress: z
    .string()
    .regex(
      /^0x[a-fA-F0-9]{40}$/,
      'Must be a valid Ethereum address (0x followed by 40 hexadecimal characters)'
    ),
  secretPrefix: z.string(),
  ciphertext: z.string(),
  dataToEncryptHash: z.string(),
});

/**
 * Descriptions of each parameter for the VlDecrypt Lit Action.
 * These descriptions are designed to be consumed by LLMs (Language Learning Models) to understand the required parameters.
 */
const VlDecryptLitActionParameterDescriptions = {
  pkpEthAddress:
    'The Ethereum address of the PKP that will be used to perform the action.',
  secretPrefix: 'The prefix of the secrtr you want to decrypt.',
  ciphertext: 'The encrypted key data.',
  dataToEncryptHash: 'The hash of the data that was encrypted.',
} as const;

/**
 * Validates the parameters for the VlDecrypt Lit Action.
 * @param params - The parameters to validate.
 * @returns `true` if the parameters are valid, or an array of errors if invalid.
 */
const validateVlDecryptParameters = (
  params: unknown
): true | Array<{ param: string; error: string }> => {
  const result = VlDecryptLitActionSchema.safeParse(params);
  if (result.success) {
    return true;
  }

  // Map validation errors to a more user-friendly format
  return result.error.issues.map((issue) => ({
    param: issue.path[0] as string,
    error: issue.message,
  }));
};

/**
 * Creates a network-specific VlDecrypt tool.
 * @param network - The supported Lit network (e.g., `datil-dev`, `datil-test`, `datil`).
 * @param config - The network configuration.
 * @returns A configured `AwTool` instance for the VlDecrypt Lit Action.
 */
const createNetworkTool = (
  network: SupportedLitNetwork,
  config: NetworkConfig
): AwTool<VlDecryptLitActionParameters, VlDecryptPolicyType> => ({
  name: 'VlDecrypt',
  description: `VlDecrypt Tool`,
  ipfsCid: IPFS_CIDS[network].tool,
  defaultPolicyIpfsCid: IPFS_CIDS[network].defaultPolicy,
  chain: 'ethereum',
  parameters: {
    type: {} as VlDecryptLitActionParameters,
    schema: VlDecryptLitActionSchema,
    descriptions: VlDecryptLitActionParameterDescriptions,
    validate: validateVlDecryptParameters,
  },
  policy: VlDecryptPolicy,
});

/**
 * Exports network-specific VlDecrypt tools.
 * Each tool is configured for a specific Lit network (e.g., `datil-dev`, `datil-test`, `datil`).
 */
export const VlDecrypt = Object.entries(NETWORK_CONFIGS).reduce(
  (acc, [network, config]) => ({
    ...acc,
    [network]: createNetworkTool(network as SupportedLitNetwork, config),
  }),
  {} as Record<
    SupportedLitNetwork,
    AwTool<VlDecryptLitActionParameters, VlDecryptPolicyType>
  >
);