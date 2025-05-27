import { getRandomRpcUrl } from './get-rpc-url';

export const VAULTER_TOOL_ADDRESS: any = {
    'coreDao': '0x7662E35D95723fdE7356Ff4101cA8dccE93fA4A9',
    'arbitrum': '0xf88A02dd1A30A25DB029278F9665aD8308FC698E',
    'bsc': '0xee524d0b396C8F9BcfD7Ac336d17aa0397a32CbE',
    'avalanche': '0xFA2A8db6a3a9567A0dAE1D15E32D4F4F15F329fF',
    'base': '0x77DC6bC9324CeC254dF058E29C566735db008BBD',
    'optimism': '0x3eD15a303b8B150BF0bBa8Ad4aE5a0627655F3D6'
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