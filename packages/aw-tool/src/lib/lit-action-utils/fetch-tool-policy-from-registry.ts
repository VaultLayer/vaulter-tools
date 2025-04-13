/**
 * Fetches the policy for a specific tool and delegatee from the PKP Tool Registry.
 * This function retrieves the policy configuration that defines how a delegatee
 * can use a particular tool with a PKP.
 * 
 * @param pkpToolRegistryContract - The PKP Tool Registry contract instance.
 * @param pkpEthAddress - The Address of the PKP.
 * @param delegateeAddress - The Ethereum address of the delegatee.
 * @param toolIpfsCid - The IPFS CID of the tool whose policy should be fetched.
 * @returns A promise that resolves to the tool's policy configuration for the specified delegatee.
 */
export const fetchToolPolicyFromRegistry = async (
  pkpToolRegistryContract: any,
  pkpEthAddress: string,
  delegateeAddress: string,
  toolIpfsCid: string
) => {
  console.log(
    `Fetching tool policy from PKP Tool Registry: ${pkpToolRegistryContract.address}...`,
    `PKP Token ID: ${pkpEthAddress}`,
    `Delegatee Address: ${delegateeAddress}`,
    `Tool IPFS CID: ${toolIpfsCid}`
  );

  const toolPolicy = (
    await pkpToolRegistryContract.getToolPoliciesForDelegatees(
      pkpEthAddress,
      [toolIpfsCid],
      [delegateeAddress]
    )
  )[0];

  console.log(
    'Tool Policy:',
    `Tool IPFS CID: ${toolPolicy.toolIpfsCid}`,
    `Policy IPFS CID: ${toolPolicy.policyIpfsCid}`,
    `Delegatee Address: ${toolPolicy.delegatee}`,
    `Policy Enabled: ${toolPolicy.enabled}`
  );
  return toolPolicy;
};
