import { PKP_TOOL_REGISTRY } from './get-pkp-tool-registry-contract';

/**
 * Gets the access control conditions for a PKP token ID.
 * These conditions check if a tool is permitted for a delegatee and if it's enabled.
 * @param pkpEthAddress - The PKP Address to check permissions for
 * @param pkpToolRegistryChain - The Lit network to use (datil-dev, datil-test, or datil)
 * @returns The access control conditions array
 */
export function getAccessControlConditions(pkpEthAddress: string, pkpToolRegistryChain: string): any[] {
  const pkpToolRegistryAddress = PKP_TOOL_REGISTRY[pkpToolRegistryChain];

  return [
    {
      contractAddress: pkpToolRegistryAddress,
      functionName: "isToolPermittedForDelegatee",
      functionParams: [pkpEthAddress, ":currentActionIpfsId", ":userAddress"],
      functionAbi: {
        name: "isToolPermittedForDelegatee",
        inputs: [
          { name: "pkpEthAddress", type: "uint256" },
          { name: "toolIpfsCid", type: "string" },
          { name: "delegatee", type: "address" }
        ],
        outputs: [
          { name: "isPermitted", type: "bool" },
          { name: "isEnabled", type: "bool" }
        ],
        stateMutability: "view",
        type: "function",
      },
      chain: pkpToolRegistryChain,
      returnValueTest: {
        key: "isPermitted",
        comparator: "=",
        value: "true"
      }
    },
    {"operator": "and"},
    {
      contractAddress: pkpToolRegistryAddress,
      functionName: "isToolPermittedForDelegatee",
      functionParams: [pkpEthAddress, ":currentActionIpfsId", ":userAddress"],
      functionAbi: {
        name: "isToolPermittedForDelegatee",
        inputs: [
          { name: "pkpEthAddress", type: "uint256" },
          { name: "toolIpfsCid", type: "string" },
          { name: "delegatee", type: "address" }
        ],
        outputs: [
          { name: "isPermitted", type: "bool" },
          { name: "isEnabled", type: "bool" }
        ],
        stateMutability: "view",
        type: "function",
      },
      chain: pkpToolRegistryChain,
      returnValueTest: {
        key: "isEnabled",
        comparator: "=",
        value: "true"
      }
    },
  ];
} 