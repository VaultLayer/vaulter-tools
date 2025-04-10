import { z } from 'zod';
import {
  type AwTool,
  type SupportedLitNetwork,
  NETWORK_CONFIGS,
  NetworkConfig,
} from '@lit-protocol/aw-tool';

import { VlSignPsbtPolicy, type VlSignPsbtPolicyType } from './policy';
import { IPFS_CIDS } from './ipfs';

/**
 * Parameters required for the VlSignPsbt Lit Action.
 * @property {string} pkpEthAddress - The Ethereum address of the PKP.
 * @property {string} psbtBase64 - 
 * @property {string} authSig - 
 * @property {string} btcNetwork - 
 */
export interface VlSignPsbtLitActionParameters {
  pkpEthAddress: string;
  psbtBase64: string;
  authSig: string;
  btcNetwork: string;
  isRedeemTx?: boolean;
}

/**
 * Zod schema for validating `VlSignPsbtLitActionParameters`.
 */
const VlSignPsbtLitActionSchema = z.object({
  pkpEthAddress: z
    .string()
    .regex(
      /^0x[a-fA-F0-9]{40}$/,
      'Must be a valid Ethereum address (0x followed by 40 hexadecimal characters)'
    ),
  psbtBase64: z.string(),
  authSig: z.string(),
  btcNetwork: z.string(),
  isRedeemTx: z.boolean().optional(),
});

/**
 * Descriptions of each parameter for the VlSignPsbt Lit Action.
 * These descriptions are designed to be consumed by LLMs (Language Learning Models) to understand the required parameters.
 */
const VlSignPsbtLitActionParameterDescriptions = {
  pkpEthAddress:
    'The Ethereum address of the PKP that will be used to perform the action.',
  psbtBase64: 'The Bitcoin PSBT to sign',
  authSig: '',
  btcNetwork: 'The Bitcoin network: testnet or livenet',
  isRedeemTx:
    'Indicates whether the transaction is a redeem sktaed btc transaction. Optional.',
} as const;

/**
 * Validates the parameters for the VlSignPsbt Lit Action.
 * @param params - The parameters to validate.
 * @returns `true` if the parameters are valid, or an array of errors if invalid.
 */
const validateVlSignPsbtParameters = (
  params: unknown
): true | Array<{ param: string; error: string }> => {
  const result = VlSignPsbtLitActionSchema.safeParse(params);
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
 * Creates a network-specific VlSignPsbt tool.
 * @param network - The supported Lit network (e.g., `datil-dev`, `datil-test`, `datil`).
 * @param config - The network configuration.
 * @returns A configured `AwTool` instance for the VlSignPsbt Lit Action.
 */
const createNetworkTool = (
  network: SupportedLitNetwork,
  config: NetworkConfig
): AwTool<VlSignPsbtLitActionParameters, VlSignPsbtPolicyType> => ({
  name: 'VlSignPsbt',
  description: `VlSignPsbt Tool`,
  ipfsCid: IPFS_CIDS[network].tool,
  defaultPolicyIpfsCid: IPFS_CIDS[network].defaultPolicy,
  chain: 'ethereum',
  parameters: {
    type: {} as VlSignPsbtLitActionParameters,
    schema: VlSignPsbtLitActionSchema,
    descriptions: VlSignPsbtLitActionParameterDescriptions,
    validate: validateVlSignPsbtParameters,
  },
  policy: VlSignPsbtPolicy,
});

/**
 * Exports network-specific VlSignPsbt tools.
 * Each tool is configured for a specific Lit network (e.g., `datil-dev`, `datil-test`, `datil`).
 */
export const VlSignPsbt = Object.entries(NETWORK_CONFIGS).reduce(
  (acc, [network, config]) => ({
    ...acc,
    [network]: createNetworkTool(network as SupportedLitNetwork, config),
  }),
  {} as Record<
    SupportedLitNetwork,
    AwTool<VlSignPsbtLitActionParameters, VlSignPsbtPolicyType>
  >
);