import { getRandomRpcUrl } from './get-rpc-url';

export const VAULTER_TOOL_ADDRESS: any = {
    'coreDao': '0xf9Ed835517b9c195916A6bA632e7674a6a81cF28',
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

    const vaulterToolAddress = VAULTER_TOOL_ADDRESS[vaulterContractChain];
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