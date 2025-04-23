import { z } from 'zod';
import { ethers } from 'ethers';
import {
  type AwTool,
  type SupportedLitNetwork,
  NETWORK_CONFIGS,
  NetworkConfig,
} from '@lit-protocol/aw-tool';

import { VlCallContractPolicy, type VlCallContractPolicyType } from './policy';
import { IPFS_CIDS } from './ipfs';

interface VlCallContractParameters {
  pkpEthAddress: string;
  rpcUrl: string;
  chain: string;
  chainId: string;
  contractAddress: string;
  functionAbi: string;
  functionName: string;
  functionArgs?: any[];
  functionArgsBase64?: string;
  value?: string;
}

const VlCallContractSchema = z.object({
  pkpEthAddress: z
    .string()
    .regex(/^0x[a-fA-F0-9]{40}$/, 'Must be a valid Ethereum address'),
  rpcUrl: z.string().url().startsWith('https://'),
  chain: z.string().min(1),
  chainId: z.string().regex(/^\d+$/, 'Must be a valid chain ID'),
  contractAddress: z
    .string()
    .regex(/^0x[a-fA-F0-9]{40}$/, 'Must be a valid Ethereum address'),
  functionAbi: z.string().min(1),
  functionName: z.string().min(1),
  functionArgs: z.array(z.any()),
  functionArgsBase64: z.string().min(1),
  value: z.string().optional(),
});

const VlCallContractDescriptions = {
  pkpEthAddress:
    'The Ethereum address of the PKP that will sign and send the transaction.',
  rpcUrl: 'The RPC endpoint of the blockchain network to connect to.',
  chain: 'The chain name of the blockchain network.',
  chainId: 'The chain ID of the blockchain network.',
  contractAddress: 'The contract address to call.',
  functionAbi: 'The ABI fragment of the contract function.',
  functionName: 'The name of the function to call.',
  functionArgs: 'An array of arguments to pass to the function.',
  functionArgsBase64: 'The base64+hexlify encoded arguments to pass to the function when args complex tuples.',
  value: 'The ETH value (in wei) to send with the transaction. Optional.',
};

export const getFunctionArgsBase64 = (functionArgs: any): string =>{
  // Convert any BigInt → string
  const json = JSON.stringify(functionArgs, (_key, val) =>
    typeof val === 'bigint' ? val.toString() : val
  );

  const b64 = Buffer.from(json, 'utf8').toString('base64');
  const utf8Bytes = ethers.utils.toUtf8Bytes(b64);
  return ethers.utils.hexlify(utf8Bytes);
}

const validateVlCallContractParameters = (
  params: unknown
): true | Array<{ param: string; error: string }> => {
  const result = VlCallContractSchema.safeParse(params);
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
): AwTool<VlCallContractParameters, VlCallContractPolicyType> => ({
  name: 'VlCallContract',
  description: `A Lit Action that calls any contract function, optionally sending ETH.`,
  ipfsCid: IPFS_CIDS[network].tool,
  defaultPolicyIpfsCid: IPFS_CIDS[network].defaultPolicy,
  chain: 'ethereum',
  parameters: {
    type: {} as VlCallContractParameters,
    schema: VlCallContractSchema,
    descriptions: VlCallContractDescriptions,
    validate: validateVlCallContractParameters,
  },
  policy: VlCallContractPolicy,
});

export const VlCallContract = Object.entries(NETWORK_CONFIGS).reduce(
  (acc, [network, config]) => ({
    ...acc,
    [network]: createNetworkTool(network as SupportedLitNetwork, config),
  }),
  {} as Record<
    SupportedLitNetwork,
    AwTool<VlCallContractParameters, VlCallContractPolicyType>
  >
);
