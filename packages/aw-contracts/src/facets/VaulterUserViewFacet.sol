// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import "@openzeppelin/contracts/utils/structs/EnumerableSet.sol";

import "../LibVaulterDiamondStorage.sol";
import "../VaulterBase.sol";

/**
 * @title VaulterUserViewFacet
 * @dev View functions for user-related data stored in the VaulterUserStorage
 */
contract VaulterUserViewFacet is VaulterBase {
    using VaulterUserStorage for VaulterUserStorage.UserStorage;
    using EnumerableSet for EnumerableSet.UintSet;
    using EnumerableSet for EnumerableSet.Bytes32Set;
    using EnumerableSet for EnumerableSet.AddressSet;

    /**
     * @notice Thrown when a PKP is not permitted for a specific app version
     * @param pkpEthAddress The PKP address
     * @param appId The app ID
     * @param appVersion The app version
     */
    error PkpNotPermittedForAppVersion(address pkpEthAddress, uint256 appId, uint256 appVersion);

    /**
     * @notice Thrown when a policy parameter is not set for a PKP
     * @param pkpEthAddress The PKP address
     * @param appId The app ID
     * @param appVersion The app version
     * @param policyIpfsCid The policy IPFS CID
     * @param parameterName The parameter name
     */
    error PolicyParameterNotSetForPkp(
        address pkpEthAddress, uint256 appId, uint256 appVersion, string policyIpfsCid, string parameterName
    );

    /**
     * @notice Thrown when a delegatee is not associated with any app
     * @param delegatee The delegatee address
     */
    error DelegateeNotAssociatedWithApp(address delegatee);

    /**
     * @notice Thrown when an invalid PKP token ID is provided
     */
    error InvalidPkpEthAddress();

    /**
     * @notice Thrown when an invalid app ID is provided
     */
    error InvalidAppId();

    /**
     * @notice Thrown when an empty tool IPFS CID is provided
     */
    error EmptyToolIpfsCid();

    /**
     * @notice Thrown when a zero address is provided
     */
    error ZeroAddressNotAllowed();

    /**
     * @notice Thrown when no registered PKPs are found for a user
     * @param userAddress The user address
     */
    error NoRegisteredPkpsFound(address userAddress);

    // Struct to hold the result of tool execution validation and policy retrieval
    struct ToolExecutionValidation {
        bool isPermitted; // Whether the delegatee is permitted to use the PKP to execute the tool
        uint256 appId; // The ID of the app associated with the delegatee
        uint256 appVersion; // The permitted app version
        PolicyWithParameters[] policies; // All policies with their parameters
    }

    // Struct to represent a tool with all its policies and parameters
    struct ToolWithPolicies {
        string toolIpfsCid; // The IPFS CID of the tool
        PolicyWithParameters[] policies; // All policies associated with this tool and their parameters
    }

    // Struct to represent a policy with its parameters
    struct PolicyWithParameters {
        string policyIpfsCid;
        PolicyParameter[] parameters;
    }

    // Struct to hold a parameter name, type, and value
    struct PolicyParameter {
        string name;
        VaulterAppStorage.ParameterType paramType;
        bytes value;
    }

        /**
     * @dev Gets all PKP tokens that are registered as agents in the system
     * @return An array of PKP token IDs that are registered as agents
     */
    function getAllRegisteredAgentPkps(address userAddress) external view returns (address[] memory) {
        // Check for zero address
        if (userAddress == address(0)) {
            revert ZeroAddressNotAllowed();
        }

        address[] memory pkps;
        pkps[0] = userAddress;
        return pkps;
    }

    /**
     * @dev Gets all permitted app versions for a specific app and PKP token
     * @param pkpEthAddress The PKP address
     * @param appId The app ID
     * @return An array of app versions that are permitted for the PKP token
     */
    function getPermittedAppVersionForPkp(address pkpEthAddress, uint256 appId)
        external
        view
        appNotDeleted(appId)
        returns (uint256)
    {
        // Check for invalid PKP token ID and app ID
        if (pkpEthAddress == address(0)) {
            revert InvalidPkpEthAddress();
        }

        if (appId == 0) {
            revert InvalidAppId();
        }

        VaulterUserStorage.UserStorage storage us_ = VaulterUserStorage.userStorage();
        return us_.pkpEthAddressToAgentStorage[pkpEthAddress].permittedAppVersion[appId];
    }

    /**
     * @dev Gets all app IDs that have permissions for a specific PKP token, excluding deleted apps
     * @param pkpEthAddress The PKP address
     * @return An array of app IDs that have permissions for the PKP token and haven't been deleted
     */
    function getAllPermittedAppIdsForPkp(address pkpEthAddress) external view returns (uint256[] memory) {
        // Check for invalid PKP token ID
        if (pkpEthAddress == address(0)) {
            revert InvalidPkpEthAddress();
        }

        VaulterUserStorage.UserStorage storage us_ = VaulterUserStorage.userStorage();
        VaulterAppStorage.AppStorage storage as_ = VaulterAppStorage.appStorage();

        // Get all permitted app IDs
        uint256[] memory allPermittedAppIds = us_.pkpEthAddressToAgentStorage[pkpEthAddress].permittedApps.values();

        // Create dynamic array for active apps
        uint256[] memory nonDeletedAppIds = new uint256[](allPermittedAppIds.length);
        uint256 nonDeletedCount = 0;

        // Single loop to collect non-deleted apps
        for (uint256 i = 0; i < allPermittedAppIds.length; i++) {
            if (!as_.appIdToApp[allPermittedAppIds[i]].isDeleted) {
                nonDeletedAppIds[nonDeletedCount] = allPermittedAppIds[i];
                nonDeletedCount++;
            }
        }

        // Resize array to actual size
        assembly {
            mstore(nonDeletedAppIds, nonDeletedCount)
        }

        return nonDeletedAppIds;
    }

    /**
     * @dev Gets all permitted tools, policies, and policy parameters for a specific app and PKP
     * @param pkpEthAddress The PKP address
     * @param appId The app ID
     * @return tools An array of tools with their policies and parameters
     */
    function getAllToolsAndPoliciesForApp(address pkpEthAddress, uint256 appId)
        external
        view
        returns (ToolWithPolicies[] memory tools)
    {
        // Check for invalid PKP token ID and app ID
        if (pkpEthAddress == address(0)) {
            revert InvalidPkpEthAddress();
        }

        if (appId == 0) {
            revert InvalidAppId();
        }

        VaulterAppStorage.AppStorage storage as_ = VaulterAppStorage.appStorage();

        if (as_.appIdToApp[appId].isDeleted) {
            revert AppHasBeenDeleted(appId);
        }

        VaulterUserStorage.UserStorage storage us_ = VaulterUserStorage.userStorage();
        VaulterLitActionStorage.LitActionStorage storage ls_ = VaulterLitActionStorage.litActionStorage();

        // Get the permitted app version for this PKP and app
        uint256 appVersion = us_.pkpEthAddressToAgentStorage[pkpEthAddress].permittedAppVersion[appId];

        // If no version is permitted (appVersion == 0), return an empty array
        if (appVersion == 0) {
            return new ToolWithPolicies[](0);
        }

        // Get the app version
        VaulterAppStorage.VersionedApp storage versionedApp =
            as_.appIdToApp[appId].versionedApps[getVersionedAppIndex(appVersion)];

        // Get all tool hashes for this app version
        bytes32[] memory toolHashes = versionedApp.toolIpfsCidHashes.values();
        uint256 toolCount = toolHashes.length;

        // Create the result array
        tools = new ToolWithPolicies[](toolCount);

        // For each tool, get its policies and parameters
        for (uint256 i = 0; i < toolCount; i++) {
            bytes32 toolHash = toolHashes[i];
            tools[i] = _getToolWithPolicies(toolHash, pkpEthAddress, appId, appVersion, versionedApp, us_, ls_);
        }

        return tools;
    }

    /**
     * @dev Validates if a delegatee is permitted to execute a tool with a PKP and returns all relevant policies
     * @param delegatee The address of the delegatee
     * @param pkpEthAddress The PKP address
     * @param toolIpfsCid The IPFS CID of the tool
     * @return validation A struct containing validation result and policy information
     */
    function validateToolExecutionAndGetPolicies(address delegatee, address pkpEthAddress, string calldata toolIpfsCid)
        external
        view
        returns (ToolExecutionValidation memory validation)
    {
        // Check for invalid inputs
        if (delegatee == address(0)) {
            revert ZeroAddressNotAllowed();
        }

        if (pkpEthAddress == address(0)) {
            revert InvalidPkpEthAddress();
        }

        if (bytes(toolIpfsCid).length == 0) {
            revert EmptyToolIpfsCid();
        }

        VaulterAppStorage.AppStorage storage as_ = VaulterAppStorage.appStorage();
        VaulterUserStorage.UserStorage storage us_ = VaulterUserStorage.userStorage();
        VaulterLitActionStorage.LitActionStorage storage ls_ = VaulterLitActionStorage.litActionStorage();

        // Initialize the validation result
        validation.isPermitted = false;

        // Get the app ID that the delegatee belongs to
        uint256 appId = as_.delegateeAddressToAppId[delegatee];
        validation.appId = appId;

        // If appId is 0, delegatee is not associated with any app
        if (appId == 0) {
            revert DelegateeNotAssociatedWithApp(delegatee);
        }

        if (as_.appIdToApp[appId].isDeleted) {
            revert AppHasBeenDeleted(appId);
        }

        // Hash the tool IPFS CID once to avoid repeated hashing
        bytes32 hashedToolIpfsCid = keccak256(abi.encodePacked(toolIpfsCid));

        // Get the permitted app version for this PKP and app
        uint256 appVersion = us_.pkpEthAddressToAgentStorage[pkpEthAddress].permittedAppVersion[appId];

        // If no version is permitted (appVersion == 0), return early with isPermitted = false
        if (appVersion == 0) {
            return validation;
        }

        validation.appVersion = appVersion;

        // Check if the app version is enabled and the tool is registered for this app version
        VaulterAppStorage.VersionedApp storage versionedApp =
            as_.appIdToApp[appId].versionedApps[getVersionedAppIndex(appVersion)];

        if (!versionedApp.enabled || !versionedApp.toolIpfsCidHashes.contains(hashedToolIpfsCid)) {
            return validation;
        }

        // If we've reached here, the tool is permitted
        validation.isPermitted = true;

        // Get all policies registered for this tool in the app version
        VaulterAppStorage.ToolPolicies storage appToolPolicies =
            versionedApp.toolIpfsCidHashToToolPolicies[hashedToolIpfsCid];

        // Get all policy hashes for this tool from the app version
        bytes32[] memory allPolicyHashes = appToolPolicies.policyIpfsCidHashes.values();
        uint256 policyCount = allPolicyHashes.length;

        // Create the policies array
        validation.policies = new PolicyWithParameters[](policyCount);

        // Get the tool policy storage for this PKP, app, app version, and tool
        VaulterUserStorage.ToolPolicyStorage storage toolPolicyStorage =
            us_.pkpEthAddressToAgentStorage[pkpEthAddress].toolPolicyStorage[appId][appVersion][hashedToolIpfsCid];

        // For each policy, get all its parameters
        for (uint256 i = 0; i < policyCount; i++) {
            bytes32 policyHash = allPolicyHashes[i];

            // Get the policy IPFS CID
            validation.policies[i].policyIpfsCid = ls_.ipfsCidHashToIpfsCid[policyHash];

            // Check if this policy has parameters set
            if (toolPolicyStorage.policyIpfsCidHashesWithParameters.contains(policyHash)) {
                // Get the policy parameters storage
                VaulterUserStorage.PolicyParametersStorage storage policyParametersStorage =
                    toolPolicyStorage.policyIpfsCidHashToPolicyParametersStorage[policyHash];

                // Get parameter names hashes
                bytes32[] memory paramNameHashes = policyParametersStorage.policyParameterNameHashes.values();
                uint256 paramCount = paramNameHashes.length;

                // Create the parameters array for this policy
                validation.policies[i].parameters = new PolicyParameter[](paramCount);

                // For each parameter, get its name, type, and value
                for (uint256 j = 0; j < paramCount; j++) {
                    bytes32 paramHash = paramNameHashes[j];

                    // Get the policy data to access parameter type
                    VaulterAppStorage.Policy storage policy = versionedApp.toolIpfsCidHashToToolPolicies[hashedToolIpfsCid]
                        .policyIpfsCidHashToPolicy[policyHash];

                    // Get parameter name, type, and value
                    validation.policies[i].parameters[j].name = ls_.policyParameterNameHashToName[paramHash];
                    validation.policies[i].parameters[j].paramType = policy.policyParameterNameHashToType[paramHash];
                    validation.policies[i].parameters[j].value =
                        policyParametersStorage.policyParameterNameHashToValue[paramHash];
                }
            } else {
                // Policy has no parameters, initialize an empty array
                validation.policies[i].parameters = new PolicyParameter[](0);
            }
        }

        return validation;
    }

    /**
     * @dev Internal function to get a tool with its policies and parameters
     * @param toolHash The hash of the tool IPFS CID
     * @param pkpEthAddress The PKP address
     * @param appId The app ID
     * @param appVersion The app version
     * @param versionedApp The versioned app storage
     * @param us_ The user storage
     * @param ls_ The lit action storage
     * @return toolWithPolicies The tool with its policies and parameters
     */
    function _getToolWithPolicies(
        bytes32 toolHash,
        address pkpEthAddress,
        uint256 appId,
        uint256 appVersion,
        VaulterAppStorage.VersionedApp storage versionedApp,
        VaulterUserStorage.UserStorage storage us_,
        VaulterLitActionStorage.LitActionStorage storage ls_
    ) internal view returns (ToolWithPolicies memory toolWithPolicies) {
        // Get the tool IPFS CID
        toolWithPolicies.toolIpfsCid = ls_.ipfsCidHashToIpfsCid[toolHash];

        // Get all policies registered for this tool in the app version
        VaulterAppStorage.ToolPolicies storage appToolPolicies = versionedApp.toolIpfsCidHashToToolPolicies[toolHash];

        // Get all policy hashes for this tool from the app version
        bytes32[] memory allPolicyHashes = appToolPolicies.policyIpfsCidHashes.values();
        uint256 policyCount = allPolicyHashes.length;

        // Create the policies array for this tool
        toolWithPolicies.policies = new PolicyWithParameters[](policyCount);

        // Get the tool policy storage for this PKP, app, and tool
        VaulterUserStorage.ToolPolicyStorage storage toolPolicyStorage =
            us_.pkpEthAddressToAgentStorage[pkpEthAddress].toolPolicyStorage[appId][appVersion][toolHash];

        // For each policy, get all its parameters
        for (uint256 i = 0; i < policyCount; i++) {
            bytes32 policyHash = allPolicyHashes[i];
            toolWithPolicies.policies[i] =
                _getPolicyWithParameters(policyHash, toolHash, toolPolicyStorage, versionedApp, ls_);
        }
    }

    /**
     * @dev Internal function to get a policy with its parameters
     * @param policyHash The hash of the policy IPFS CID
     * @param toolHash The hash of the tool IPFS CID
     * @param toolPolicyStorage The tool policy storage
     * @param versionedApp The versioned app storage
     * @param ls_ The lit action storage
     * @return policyWithParameters The policy with its parameters
     */
    function _getPolicyWithParameters(
        bytes32 policyHash,
        bytes32 toolHash,
        VaulterUserStorage.ToolPolicyStorage storage toolPolicyStorage,
        VaulterAppStorage.VersionedApp storage versionedApp,
        VaulterLitActionStorage.LitActionStorage storage ls_
    ) internal view returns (PolicyWithParameters memory policyWithParameters) {
        // Get the policy IPFS CID
        policyWithParameters.policyIpfsCid = ls_.ipfsCidHashToIpfsCid[policyHash];

        // Check if this policy has parameters set
        if (toolPolicyStorage.policyIpfsCidHashesWithParameters.contains(policyHash)) {
            // Get the policy parameters storage
            VaulterUserStorage.PolicyParametersStorage storage policyParametersStorage =
                toolPolicyStorage.policyIpfsCidHashToPolicyParametersStorage[policyHash];

            // Get parameter names hashes
            bytes32[] memory paramNameHashes = policyParametersStorage.policyParameterNameHashes.values();
            uint256 paramCount = paramNameHashes.length;

            // Create the parameters array for this policy
            policyWithParameters.parameters = new PolicyParameter[](paramCount);

            // Get the policy data to access parameter type
            VaulterAppStorage.Policy storage policy =
                versionedApp.toolIpfsCidHashToToolPolicies[toolHash].policyIpfsCidHashToPolicy[policyHash];

            // For each parameter, get its name, type, and value
            for (uint256 i = 0; i < paramCount; i++) {
                bytes32 paramHash = paramNameHashes[i];
                policyWithParameters.parameters[i] = PolicyParameter({
                    name: ls_.policyParameterNameHashToName[paramHash],
                    paramType: policy.policyParameterNameHashToType[paramHash],
                    value: policyParametersStorage.policyParameterNameHashToValue[paramHash]
                });
            }
        } else {
            // Policy has no parameters, initialize an empty array
            policyWithParameters.parameters = new PolicyParameter[](0);
        }
    }
}
