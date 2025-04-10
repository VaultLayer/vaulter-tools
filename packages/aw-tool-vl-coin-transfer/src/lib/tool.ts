import { z } from 'zod';
import {
  type AwTool,
  type SupportedLitNetwork,
  NETWORK_CONFIGS,
  NetworkConfig,
} from '@lit-protocol/aw-tool';

import { VlCoinTransferPolicy, type VlCoinTransferPolicyType } from './policy';
import { IPFS_CIDS } from './ipfs';

interface VlCoinTransferParameters {
  pkpEthAddress: string;
  rpcUrl: string;
  chain: string;
  chainId: string;
  recipientAddress: string;
  value?: string;
}

const VlCoinTransferSchema = z.object({
  pkpEthAddress: z
    .string()
    .regex(/^0x[a-fA-F0-9]{40}$/, 'Must be a valid Ethereum address'),
  rpcUrl: z.string().url().startsWith('https://'),
  chain: z.string().min(1),
  chainId: z.string().regex(/^\d+$/, 'Must be a valid chain ID'),
  recipientAddress: z
    .string()
    .regex(/^0x[a-fA-F0-9]{40}$/, 'Must be a valid Ethereum address'),
  value: z.string().optional(),
});

const VlCoinTransferDescriptions = {
  pkpEthAddress:
    'The Ethereum address of the PKP that will sign and send the transaction.',
  rpcUrl: 'The RPC endpoint of the blockchain network to connect to.',
  chain: 'The chain name of the blockchain network.',
  chainId: 'The chain ID of the blockchain network.',
  recipientAddress: 'The address to send the native coin transfer to.',
  value: 'The native coin value (in wei) to send with the transaction. Optional.',
};

const validateVlCoinTransferParameters = (
  params: unknown
): true | Array<{ param: string; error: string }> => {
  const result = VlCoinTransferSchema.safeParse(params);
  if (result.success) {
    return true;
  }
  return result.error.issues.map((issue) => ({
    param: issue.path[0] as string,
    error: issue.message,
  }));
};

const createNetworkTool = (
  network: SupportedLitNetwork,
  config: NetworkConfig
): AwTool<VlCoinTransferParameters, VlCoinTransferPolicyType> => ({
  name: 'VlCoinTransfer',
  description: `A Lit Action that sends a native coin transfer.`,
  ipfsCid: IPFS_CIDS[network].tool,
  defaultPolicyIpfsCid: IPFS_CIDS[network].defaultPolicy,
  chain: 'ethereum',
  parameters: {
    type: {} as VlCoinTransferParameters,
    schema: VlCoinTransferSchema,
    descriptions: VlCoinTransferDescriptions,
    validate: validateVlCoinTransferParameters,
  },
  policy: VlCoinTransferPolicy,
});

export const VlCoinTransfer = Object.entries(NETWORK_CONFIGS).reduce(
  (acc, [network, config]) => ({
    ...acc,
    [network]: createNetworkTool(network as SupportedLitNetwork, config),
  }),
  {} as Record<
    SupportedLitNetwork,
    AwTool<VlCoinTransferParameters, VlCoinTransferPolicyType>
  >
);