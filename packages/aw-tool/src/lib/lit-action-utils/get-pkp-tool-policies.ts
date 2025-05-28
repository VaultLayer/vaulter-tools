import { getRandomRpcUrl } from './get-rpc-url';

export const VAULTER_TOOL_POLICY_ADDRESS: any = {
    'coreDao': '0xb03DC1DBC35619B56c8d6A17d202c2B6d5EA6e3d',
    'arbitrum': '0xff9Edb48f006C4dF02853F90f9ce23078C0AeCD3',
    'bsc': '0x7567A8eF8AECdb98504eBB8fb9B1e9Ff14dE7384',
    'avalanche': '0x1db8E00bb7055741681dda16a405ff506678840f',
    'base': '0x1db8E00bb7055741681dda16a405ff506678840f',
    'optimism': '0x1db8E00bb7055741681dda16a405ff506678840f'
  }
  
export interface PolicyParameter {
    name: string;
    paramType: number;
    value: string;
}

export interface Policy {
    policyIpfsCid: string;
    parameters: PolicyParameter[];
}

export interface ToolExecutionResult {
    isPermitted: boolean;
    appId: any;
    appVersion: any;
    policies: Policy[];
}

// Define Parameter Type enum values
export enum ParameterType {
    INT256 = 0,
    INT256_ARRAY = 1,
    UINT256 = 2,
    UINT256_ARRAY = 3,
    BOOL = 4,
    BOOL_ARRAY = 5,
    ADDRESS = 6,
    ADDRESS_ARRAY = 7,
    STRING = 8,
    STRING_ARRAY = 9,
    BYTES = 10,
    BYTES_ARRAY = 11
  }

export const getPkpToolPolicies = async (
    vaulterContractChain: string,
    delegateeAddress: string,
    pkpEthAddress: string,
    toolIpfsCid: string
): Promise<ToolExecutionResult> => {
    const VAULTER_CONTRACT_ABI = [
        `function validateToolExecutionAndGetPolicies(address delegatee, address pkpEthAddress, string calldata toolIpfsCid) external view returns (tuple(bool isPermitted, uint256 appId, uint256 appVersion, tuple(string policyIpfsCid, tuple(string name, uint8 paramType, bytes value)[] parameters)[] policies) validation)`,
    ];

    const vaulterToolAddress = VAULTER_TOOL_POLICY_ADDRESS[vaulterContractChain];
    console.log(`Using Vaulter Tool Contract Address: ${vaulterToolAddress}`);
      
    const vaulterContract = new ethers.Contract(
        vaulterToolAddress,
        VAULTER_CONTRACT_ABI,
        new ethers.providers.JsonRpcProvider(
            await getRandomRpcUrl(vaulterContractChain)
          )
    );

    const policies = await vaulterContract.validateToolExecutionAndGetPolicies(
        delegateeAddress,
        pkpEthAddress,
        toolIpfsCid
    );

    const transformedPolicies = policies.policies.map((policy: { policyIpfsCid: string; parameters: { name: string; paramType: number; value: string }[] }) => ({
        policyIpfsCid: policy.policyIpfsCid,
        parameters: policy.parameters.map((param: { name: string; paramType: number; value: string }) => ({
            name: param.name,
            paramType: param.paramType,
            value: param.value
        }))
    }));

    return {
        ...policies,
        policies: transformedPolicies
    } as ToolExecutionResult;
}