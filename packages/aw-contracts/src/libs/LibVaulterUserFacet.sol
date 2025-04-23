// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

/**
 * @title LibUserFacet
 * @notice Library containing errors and events for the VaulterUserFacet
 */
library LibVaulterUserFacet {
    /**
     * @notice Emitted when a new user agent PKP is registered
     * @param userAddress The user's address who registered the PKP
     * @param pkpEthAddress The address of the registered PKP
     */
    event NewUserAgentPkpRegistered(address indexed userAddress, address indexed pkpEthAddress);

    /**
     * @notice Emitted when an app version is permitted for a PKP
     * @param pkpEthAddress The address of the PKP
     * @param appId The ID of the app being permitted
     * @param appVersion The version number of the app being permitted
     */
    event AppVersionPermitted(address indexed pkpEthAddress, uint256 indexed appId, uint256 indexed appVersion);

    /**
     * @notice Emitted when an app version permission is removed from a PKP
     * @param pkpEthAddress The address of the PKP
     * @param appId The ID of the app being unpermitted
     * @param appVersion The version of the app being unpermitted
     */
    event AppVersionUnPermitted(address indexed pkpEthAddress, uint256 indexed appId, uint256 indexed appVersion);

    /**
     * @notice Emitted when a tool policy parameter is set
     * @param pkpEthAddress The address of the PKP
     * @param appId The ID of the app
     * @param appVersion The version of the app
     * @param hashedToolIpfsCid The keccak256 hash of the tool's IPFS CID
     * @param hashedPolicyParameterName The keccak256 hash of the policy parameter name
     */
    event ToolPolicyParameterSet(
        address indexed pkpEthAddress,
        uint256 indexed appId,
        uint256 indexed appVersion,
        bytes32 hashedToolIpfsCid,
        bytes32 hashedPolicyParameterName
    );

    /**
     * @notice Emitted when a tool policy parameter is removed
     * @param pkpEthAddress The address of the PKP
     * @param appId The ID of the app
     * @param appVersion The version of the app
     * @param hashedToolIpfsCid The keccak256 hash of the tool's IPFS CID
     * @param hashedPolicyParameterName The keccak256 hash of the policy parameter name being removed
     */
    event ToolPolicyParameterRemoved(
        address indexed pkpEthAddress,
        uint256 indexed appId,
        uint256 indexed appVersion,
        bytes32 hashedToolIpfsCid,
        bytes32 hashedPolicyParameterName
    );

    /**
     * @notice Error thrown when caller is not the owner of the specified PKP
     * @param pkpEthAddress The address of the PKP
     * @param msgSender The address of the caller
     */
    error NotPkpOwner(address pkpEthAddress, address msgSender);

    /**
     * @notice Error thrown when an app version is already permitted for a PKP
     * @param pkpEthAddress The address of the PKP
     * @param appId The ID of the app
     * @param appVersion The version of the app
     */
    error AppVersionAlreadyPermitted(address pkpEthAddress, uint256 appId, uint256 appVersion);

    /**
     * @notice Error thrown when an app version is not permitted for a PKP
     * @param pkpEthAddress The address of the PKP
     * @param appId The ID of the app
     * @param appVersion The version of the app
     */
    error AppVersionNotPermitted(address pkpEthAddress, uint256 appId, uint256 appVersion);

    /**
     * @notice Error thrown when an app version is not enabled
     * @param appId The ID of the app
     * @param appVersion The version of the app
     */
    error AppVersionNotEnabled(uint256 appId, uint256 appVersion);

    /**
     * @notice Error thrown when tool and policy array lengths do not match
     */
    error ToolsAndPoliciesLengthMismatch();

    /**
     * @notice Error thrown when policy-related arrays for a specific tool have mismatched lengths
     * @param toolIndex Index of the tool in the tools array
     * @param policiesLength Length of the policies array for this tool
     * @param paramNamesLength Length of the parameter names array for this tool
     * @param paramValuesLength Length of the parameter values array for this tool
     */
    error PolicyArrayLengthMismatch(
        uint256 toolIndex, uint256 policiesLength, uint256 paramNamesLength, uint256 paramValuesLength
    );

    /**
     * @notice Error thrown when parameter arrays for a specific policy have mismatched lengths
     * @param toolIndex Index of the tool in the tools array
     * @param policyIndex Index of the policy in the policies array
     * @param paramNamesLength Length of the parameter names array for this policy
     * @param paramValuesLength Length of the parameter values array for this policy
     */
    error ParameterArrayLengthMismatch(
        uint256 toolIndex, uint256 policyIndex, uint256 paramNamesLength, uint256 paramValuesLength
    );

    /**
     * @notice Error thrown when a tool is not registered for an app version
     * @param appId The ID of the app
     * @param appVersion The version of the app
     * @param toolIpfsCid The IPFS CID of the tool
     */
    error ToolNotRegisteredForAppVersion(uint256 appId, uint256 appVersion, string toolIpfsCid);

    /**
     * @notice Error thrown when a tool policy is not registered for an app version
     * @param appId The ID of the app
     * @param appVersion The version of the app
     * @param toolIpfsCid The IPFS CID of the tool
     * @param toolPolicyIpfsCid The IPFS CID of the tool policy
     */
    error ToolPolicyNotRegisteredForAppVersion(
        uint256 appId, uint256 appVersion, string toolIpfsCid, string toolPolicyIpfsCid
    );

    /**
     * @notice Error thrown when a policy parameter name is not registered for an app version
     * @param appId The ID of the app
     * @param appVersion The version of the app
     * @param toolIpfsCid The IPFS CID of the tool
     * @param toolPolicyIpfsCid The IPFS CID of the tool policy
     * @param policyParameterName The name of the policy parameter
     */
    error PolicyParameterNameNotRegisteredForAppVersion(
        uint256 appId, uint256 appVersion, string toolIpfsCid, string toolPolicyIpfsCid, string policyParameterName
    );

    /**
     * @notice Error thrown when invalid input is provided
     */
    error InvalidInput();

    /**
     * @notice Error thrown when a policy parameter value is empty
     * @param parameterName The name of the parameter with an empty value
     */
    error EmptyParameterValue(string parameterName);

    /**
     * @notice Error thrown when a zero PKP token ID is provided
     */
    error ZeroPkpEthAddress();

    /**
     * @notice Error thrown when a PKP token ID does not exist
     * @param pkpEthAddress The address of the non-existent PKP
     */
    error PkpTokenDoesNotExist(address pkpEthAddress);

    /**
     * @notice Error thrown when an empty tool IPFS CID is provided
     */
    error EmptyToolIpfsCid();

    /**
     * @notice Error thrown when an empty policy IPFS CID is provided
     */
    error EmptyPolicyIpfsCid();

    /**
     * @notice Error thrown when an empty parameter name is provided
     */
    error EmptyParameterName();

    /**
     * @notice Error thrown when not all registered tools for an app version are provided
     * @param appId The ID of the app
     * @param appVersion The version of the app
     */
    error NotAllRegisteredToolsProvided(uint256 appId, uint256 appVersion);
}
