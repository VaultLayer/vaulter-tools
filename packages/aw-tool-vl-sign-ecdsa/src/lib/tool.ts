import { z } from 'zod';
import {
  type AwTool,
  type SupportedLitNetwork,
  NETWORK_CONFIGS,
  NetworkConfig,
} from '@lit-protocol/aw-tool';

import { VlSignEcdsaPolicy, type VlSignEcdsaPolicyType } from './policy';
import { IPFS_CIDS } from './ipfs';

/**
 * Parameters required for the VlSignEcdsa Lit Action.
 * @property {string} pkpEthAddress - The Ethereum address of the PKP.
 * @property {string} message - 
 * @property {string} authSig - 
 */
export interface VlSignEcdsaLitActionParameters {
  pkpEthAddress: string;
  message: string;
  authSig: string;
}

/**
 * Zod schema for validating `VlSignEcdsaLitActionParameters`.
 */
const VlSignEcdsaLitActionSchema = z.object({
  pkpEthAddress: z
    .string()
    .regex(
      /^0x[a-fA-F0-9]{40}$/,
      'Must be a valid Ethereum address (0x followed by 40 hexadecimal characters)'
    ),
  message: z.string(),
  authSig: z.string()
});

/**
 * Descriptions of each parameter for the VlSignEcdsa Lit Action.
 * These descriptions are designed to be consumed by LLMs (Language Learning Models) to understand the required parameters.
 */
const VlSignEcdsaLitActionParameterDescriptions = {
  pkpEthAddress:
    'The Ethereum address of the PKP that will be used to perform the action.',
  message: '',
  authSig: ''
} as const;

/**
 * Validates the parameters for the VlSignEcdsa Lit Action.
 * @param params - The parameters to validate.
 * @returns `true` if the parameters are valid, or an array of errors if invalid.
 */
const validateVlSignEcdsaParameters = (
  params: unknown
): true | Array<{ param: string; error: string }> => {
  const result = VlSignEcdsaLitActionSchema.safeParse(params);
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
 * Creates a network-specific VlSignEcdsa tool.
 * @param network - The supported Lit network (e.g., `datil-dev`, `datil-test`, `datil`).
 * @param config - The network configuration.
 * @returns A configured `AwTool` instance for the VlSignEcdsa Lit Action.
 */
const createNetworkTool = (
  network: SupportedLitNetwork,
  config: NetworkConfig
): AwTool<VlSignEcdsaLitActionParameters, VlSignEcdsaPolicyType> => ({
  name: 'VlSignEcdsa',
  description: `VlSignEcdsa Tool`,
  ipfsCid: IPFS_CIDS[network].tool,
  defaultPolicyIpfsCid: IPFS_CIDS[network].defaultPolicy,
  chain: 'ethereum',
  parameters: {
    type: {} as VlSignEcdsaLitActionParameters,
    schema: VlSignEcdsaLitActionSchema,
    descriptions: VlSignEcdsaLitActionParameterDescriptions,
    validate: validateVlSignEcdsaParameters,
  },
  policy: VlSignEcdsaPolicy,
});

/**
 * Exports network-specific VlSignEcdsa tools.
 * Each tool is configured for a specific Lit network (e.g., `datil-dev`, `datil-test`, `datil`).
 */
export const VlSignEcdsa = Object.entries(NETWORK_CONFIGS).reduce(
  (acc, [network, config]) => ({
    ...acc,
    [network]: createNetworkTool(network as SupportedLitNetwork, config),
  }),
  {} as Record<
    SupportedLitNetwork,
    AwTool<VlSignEcdsaLitActionParameters, VlSignEcdsaPolicyType>
  >
);