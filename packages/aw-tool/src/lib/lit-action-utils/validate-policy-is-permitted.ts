import { getPkpToolPolicies, type VaulterToolPolicyResponse } from '.';

export const validatePolicyIsPermitted = async (
    vaulterContractChain: string,
    userPkpInfo: { tokenId: string, ethAddress: string, publicKey: string },
    parentToolIpfsCid: string,
): Promise<VaulterToolPolicyResponse> => {
    console.log(`Tool Policy is being executed by parent Lit Action tool: ${parentToolIpfsCid}`);

    const delegateeAddress = ethers.utils.getAddress(LitAuth.authSigAddress);
    const { isPermitted, appId, appVersion, policies } = await getPkpToolPolicies(delegateeAddress, userPkpInfo.tokenId, parentToolIpfsCid);

    console.log(`Retrieved Tool Policies for App ID: ${appId} App Version: ${appVersion} Delegatee: ${delegateeAddress} PKP: ${userPkpInfo.ethAddress} from Vaulter contract: ${JSON.stringify({ isPermitted, appId, appVersion, policies })}`);

    if (!isPermitted) {
        return {
            allow: false,
            details: [
                `Delegatee: ${delegateeAddress} is not permitted to execute App ID: ${appId} App Version: ${appVersion} for PKP: ${userPkpInfo.ethAddress}`
            ]
        }
    }

    if (policies.length === 0) {
        return {
            allow: false,
            details: [
                `No policies found for App ID: ${appId} App Version: ${appVersion} tool ${parentToolIpfsCid} on PKP ${userPkpInfo.ethAddress} for delegatee ${delegateeAddress}`
            ]
        }
    }

    const policyIpfsCid = LitAuth.actionIpfsIds[0];
    if (!policies.find(policy => policy.policyIpfsCid.toLowerCase() === policyIpfsCid.toLowerCase())) {
        return {
            allow: false,
            details: [
                `Policy ${policyIpfsCid} not found for App ID: ${appId} App Version: ${appVersion} tool ${parentToolIpfsCid} on PKP ${userPkpInfo.ethAddress} for delegatee ${delegateeAddress}`
            ]
        }
    }

    return {
        allow: true,
        details: [
            `Policy ${policyIpfsCid} found for App ID: ${appId} App Version: ${appVersion} tool ${parentToolIpfsCid} on PKP ${userPkpInfo.ethAddress} for delegatee ${delegateeAddress}`
        ]
    }
}