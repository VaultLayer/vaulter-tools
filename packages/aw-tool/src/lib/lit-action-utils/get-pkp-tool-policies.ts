const VINCENT_CONTRACT_ADDRESS = '0x78Cd1d270Ff12BA55e98BDff1f3646426E25D932';

const VINCENT_CONTRACT_ABI = [
    `function validateToolExecutionAndGetPolicies(address delegatee, uint256 pkpTokenId, string calldata toolIpfsCid) external view returns (tuple(bool isPermitted, uint256 appId, uint256 appVersion, tuple(string policyIpfsCid, tuple(string name, uint8 paramType, bytes value)[] parameters)[] policies) validation)`,
];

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
    delegateeAddress: string,
    pkpTokenId: string,
    toolIpfsCid: string
): Promise<ToolExecutionResult> => {
    console.log(`Using Vincent Tool Contract Address: ${VINCENT_CONTRACT_ADDRESS}`);
      
    const toolPoliciesContract = new ethers.Contract(
        VINCENT_CONTRACT_ADDRESS,
        VINCENT_CONTRACT_ABI,
        new ethers.providers.JsonRpcProvider(
            await Lit.Actions.getRpcUrl({
              chain: 'yellowstone',
            })
          )
    );

    const policies = await toolPoliciesContract.validateToolExecutionAndGetPolicies(
        delegateeAddress,
        pkpTokenId,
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