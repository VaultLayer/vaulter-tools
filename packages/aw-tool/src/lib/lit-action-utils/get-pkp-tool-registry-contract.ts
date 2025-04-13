import { getRandomRpcUrl } from './get-rpc-url';

export const PKP_TOOL_REGISTRY: any = {
  'coreDao': '0xa286D213Cb6e12D81Ca92b714412d1CFa4579F0C',
  'yellowstone': '0xBDEd44A02b64416C831A0D82a630488A854ab4b1',
}
  

/**
 * Creates an instance of the PKP Tool Registry contract.
 * This function initializes a contract instance with the core functions needed for
 * delegatee verification and policy management within Lit Actions.
 * 
 * @param pkpToolRegistryAddress - The Ethereum address of the PKP Tool Registry contract.
 * @returns A promise that resolves to an ethers Contract instance connected to the PKP Tool Registry.
 */
export const getPkpToolRegistryContract = async (
  pkpToolRegistryChain: string,
) => {
  // Create contract instance
  const PKP_TOOL_REGISTRY_ABI = [
    // Tool Facet Functions
    'function registerTools(address pkpEthAddress, string[] calldata toolIpfsCids, bool enabled) external',
    'function removeTools(address pkpEthAddress, string[] calldata toolIpfsCids) external',

    'function enableTools(address pkpEthAddress, string[] calldata toolIpfsCids) external',
    'function disableTools(address pkpEthAddress, string[] calldata toolIpfsCids) external',

    'function permitToolsForDelegatees(address pkpEthAddress, string[] calldata toolIpfsCids, address[] calldata delegatees) external',
    'function unpermitToolsForDelegatees(address pkpEthAddress, string[] calldata toolIpfsCids, address[] calldata delegatees) external',

    'function getRegisteredTools(address pkpEthAddress, string[] calldata toolIpfsCids) external view returns (tuple(string toolIpfsCid, bool toolEnabled)[] memory toolsInfo)',
    'function getAllRegisteredTools(address pkpEthAddress) external view returns (tuple(string toolIpfsCid, bool toolEnabled)[] memory toolsInfo)',
    'function getRegisteredToolsAndDelegatees(address pkpEthAddress, string[] calldata toolIpfsCids) external view returns (tuple(string toolIpfsCid, bool toolEnabled, address[] delegatees, string[] delegateesPolicyIpfsCids, bool[] delegateesPolicyEnabled) memory toolInfo)',
    'function getAllRegisteredToolsAndDelegatees(address pkpEthAddress) external view returns (tuple(string toolIpfsCid, bool toolEnabled, address[] delegatees, string[] delegateesPolicyIpfsCids, bool[] delegateesPolicyEnabled)[] memory toolsInfo)',
    'function getToolsWithPolicy(address pkpEthAddress) external view returns (tuple(string toolIpfsCid, bool toolEnabled, address[] delegatees, string[] delegateesPolicyIpfsCids, bool[] delegateesPolicyEnabled)[] memory toolsInfo)',
    'function getToolsWithoutPolicy(address pkpEthAddress) external view returns (tuple(string toolIpfsCid, bool toolEnabled, address[] delegatees)[] memory toolsWithoutPolicy)',

    'function isToolRegistered(address pkpEthAddress, string calldata toolIpfsCid) external view returns (bool isRegistered, bool isEnabled)',
    'function isToolPermittedForDelegatee(address pkpEthAddress, string calldata toolIpfsCid, address delegatee) external view returns (bool isPermitted, bool isEnabled)',
    'function getPermittedToolsForDelegatee(address pkpEthAddress, address delegatee) external view returns (tuple(string toolIpfsCid, bool toolEnabled, address delegatee, string policyIpfsCid, bool policyEnabled)[] memory permittedTools)',

    // Delegatee Facet Functions
    'function addDelegatees(address pkpEthAddress, address[] calldata delegatees) external',
    'function removeDelegatees(address pkpEthAddress, address[] calldata delegatees) external',
    'function getDelegatees(address pkpEthAddress) external view returns (address[] memory)',
    'function getDelegatedPkps(address delegatee) external view returns (uint256[] memory)',
    'function isPkpDelegatee(address pkpEthAddress, address delegatee) external view returns (bool)',

    // Policy Facet Functions
    'function getToolPoliciesForDelegatees(address pkpEthAddress, string[] calldata toolIpfsCids, address[] calldata delegatees) external view returns (tuple(string toolIpfsCid, string policyIpfsCid, address delegatee, bool enabled)[] memory toolPolicies)',
    'function setToolPoliciesForDelegatees(address pkpEthAddress, string[] calldata toolIpfsCids, address[] calldata delegatees, string[] calldata policyIpfsCids, bool enablePolicies) external',
    'function removeToolPoliciesForDelegatees(address pkpEthAddress, string[] calldata toolIpfsCids, address[] calldata delegatees) external',
    'function enableToolPoliciesForDelegatees(address pkpEthAddress, string[] calldata toolIpfsCids, address[] calldata delegatees) external',
    'function disableToolPoliciesForDelegatees(address pkpEthAddress, string[] calldata toolIpfsCids, address[] calldata delegatees) external',

    // Policy Parameter Facet Functions
    'function getToolPolicyParameters(address pkpEthAddress, string calldata toolIpfsCid, address delegatee, string[] calldata parameterNames) external view returns (tuple(string name, bytes value)[] memory parameters)',
    'function getAllToolPolicyParameters(address pkpEthAddress, string calldata toolIpfsCid, address delegatee) external view returns (tuple(string name, bytes value)[] memory parameters)',
    'function setToolPolicyParametersForDelegatee(address pkpEthAddress, string calldata toolIpfsCid, address delegatee, string[] calldata parameterNames, bytes[] calldata parameterValues) external',
    'function removeToolPolicyParametersForDelegatee(address pkpEthAddress, string calldata toolIpfsCid, address delegatee, string[] calldata parameterNames) external',

    // Error Signatures
    'error InvalidDelegatee()',
    'error EmptyDelegatees()',
    'error DelegateeAlreadyExists(address pkpEthAddress, address delegatee)',
    'error DelegateeNotFound(address pkpEthAddress, address delegatee)',
    'error EmptyIPFSCID()',
    'error ToolNotFound(string toolIpfsCid)',
    'error ToolAlreadyRegistered(string toolIpfsCid)',
    'error ArrayLengthMismatch()',
    'error InvalidPolicyParameters()',
    'error PolicyParameterAlreadySet(string parameterName)',
    'error InvalidPolicyValue()',
    'error NoPolicySet(address pkpEthAddress, string toolIpfsCid, address delegatee)',
    'error PolicyAlreadySet(address pkpEthAddress, string toolIpfsCid, address delegatee)',
    'error PolicySameEnabledState(address pkpEthAddress, string toolIpfsCid, address delegatee)',
    'error EmptyPolicyIPFSCID()',
    'error NotPKPOwner()',

    // Events
    'event ToolsRegistered(address indexed pkpEthAddress, bool enabled, string[] toolIpfsCids)',
    'event ToolsRemoved(address indexed pkpEthAddress, string[] toolIpfsCids)',
    'event ToolsEnabled(address indexed pkpEthAddress, string[] toolIpfsCids)',
    'event ToolsDisabled(address indexed pkpEthAddress, string[] toolIpfsCids)',
    'event ToolsPermitted(address indexed pkpEthAddress, string[] toolIpfsCids, address[] delegatees)',
    'event AddedDelegatees(address indexed pkpEthAddress, address[] delegatees)',
    'event RemovedDelegatees(address indexed pkpEthAddress, address[] delegatees)',
    'event ToolPoliciesSet(address indexed pkpEthAddress, string[] toolIpfsCids, address[] delegatees, string[] policyIpfsCids)',
    'event ToolPoliciesRemoved(address indexed pkpEthAddress, string[] toolIpfsCids, address[] delegatees)',
    'event PoliciesEnabled(address indexed pkpEthAddress, string[] toolIpfsCids, address[] delegatees)',
    'event PoliciesDisabled(address indexed pkpEthAddress, string[] toolIpfsCids, address[] delegatees)',
    'event PolicyParametersSet(address indexed pkpEthAddress, string toolIpfsCids, address delegatee, string[] parameterNames, bytes[] parameterValues)',
    'event PolicyParametersRemoved(address indexed pkpEthAddress, string toolIpfsCids, address delegatee, string[] parameterNames)',
    'event ToolsUnpermitted(address indexed pkpEthAddress, string[] toolIpfsCids, address[] delegatees)',
  ];
  const pkpToolRegistryAddress = PKP_TOOL_REGISTRY[pkpToolRegistryChain];
  return new ethers.Contract(
    pkpToolRegistryAddress,
    PKP_TOOL_REGISTRY_ABI,
    new ethers.providers.JsonRpcProvider(
      await getRandomRpcUrl(pkpToolRegistryChain)
    )
  );
};
