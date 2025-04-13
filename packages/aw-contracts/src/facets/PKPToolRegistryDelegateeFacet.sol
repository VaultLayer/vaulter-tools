// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/utils/structs/EnumerableSet.sol";
import "../abstract/PKPToolRegistryBase.sol";
import "../libraries/PKPToolRegistryStorage.sol";

library LibPKPToolRegistryDelegateeFacet {
    error InvalidDelegatee();
    error EmptyDelegatees();
    error DelegateeAlreadyExists(address pkpEthAddress, address delegatee);
    error DelegateeNotFound(address pkpEthAddress, address delegatee);

    event AddedDelegatees(address indexed pkpEthAddress, address[] delegatees);
    event RemovedDelegatees(address indexed pkpEthAddress, address[] delegatees);
}

/// @title PKP Tool Policy Delegatee Management Facet
/// @notice Diamond facet for managing delegatees in the PKP tool policy system
/// @dev Inherits from PKPToolRegistryBase for common functionality
/// @custom:security-contact security@litprotocol.com
contract PKPToolRegistryDelegateeFacet is PKPToolRegistryBase {
    using PKPToolRegistryStorage for PKPToolRegistryStorage.Layout;
    using EnumerableSet for EnumerableSet.AddressSet;
    using EnumerableSet for EnumerableSet.UintSet;
    using EnumerableSet for EnumerableSet.Bytes32Set;

    /// @notice Get all delegatees for a PKP
    /// @dev Returns an array of all addresses that have been granted delegatee status
    /// @param pkpEthAddress The PKP Address
    /// @return Array of delegatee addresses in no particular order
    function getDelegatees(address pkpEthAddress) external view returns (address[] memory) {
        PKPToolRegistryStorage.Layout storage l = PKPToolRegistryStorage.layout();
        PKPToolRegistryStorage.PKPData storage pkpData = l.pkpStore[pkpEthAddress];
        return pkpData.delegatees.values();
    }

    /// @notice Check if an address is a delegatee of a PKP
    /// @dev Verifies if the address has been granted delegatee status
    /// @param pkpEthAddress The PKP Address
    /// @param delegatee The address to check
    /// @return bool True if the address is a delegatee, false otherwise
    function isPkpDelegatee(address pkpEthAddress, address delegatee) external view returns (bool) {
        PKPToolRegistryStorage.Layout storage l = PKPToolRegistryStorage.layout();
        return l.pkpStore[pkpEthAddress].delegatees.contains(delegatee);
    }

    /// @notice Get all PKPs that have delegated to an address
    /// @dev Returns all PKP token IDs that have granted delegatee status to this address
    /// @param delegatee The delegatee address to query
    /// @return Array of PKP token IDs in no particular order
    function getDelegatedPkps(address delegatee) external view returns (address[] memory) {
        PKPToolRegistryStorage.Layout storage l = PKPToolRegistryStorage.layout();
        PKPToolRegistryStorage.Delegatee storage delegateeData = l.delegatees[delegatee];
        return delegateeData.delegatedPkps.values();
    }

    /// @notice Add delegatees to a PKP
    /// @dev Only callable by PKP owner. For single delegatee operations, pass an array with one element
    /// @param pkpEthAddress The PKP Address
    /// @param delegatees Array of delegatee addresses to add
    /// @custom:throws EmptyDelegatees if delegatees array is empty
    /// @custom:throws ZeroAddressCannotBeDelegatee if any delegatee is the zero address
    /// @custom:throws NotPKPOwner if caller is not the PKP owner
    function addDelegatees(
        address pkpEthAddress,
        address[] calldata delegatees
    ) external onlyPKPOwner(pkpEthAddress) {
        if (delegatees.length == 0) revert LibPKPToolRegistryDelegateeFacet.EmptyDelegatees();

        PKPToolRegistryStorage.Layout storage l = PKPToolRegistryStorage.layout();
        PKPToolRegistryStorage.PKPData storage pkpData = l.pkpStore[pkpEthAddress];

        for (uint256 i = 0; i < delegatees.length;) {
            address delegatee = delegatees[i];
            if (delegatee == address(0)) revert LibPKPToolRegistryDelegateeFacet.InvalidDelegatee();
            
            // Check if delegatee already exists
            if (pkpData.delegatees.contains(delegatee)) {
                revert LibPKPToolRegistryDelegateeFacet.DelegateeAlreadyExists(pkpEthAddress, delegatee);
            }

            // Add delegatee to PKP's set
            pkpData.delegatees.add(delegatee);
            // Add PKP to delegatee's set
            PKPToolRegistryStorage.Delegatee storage delegateeData = l.delegatees[delegatee];
            delegateeData.delegatedPkps.add(pkpEthAddress);

            unchecked { ++i; }
        }

        emit LibPKPToolRegistryDelegateeFacet.AddedDelegatees(pkpEthAddress, delegatees);
    }

    /// @notice Remove delegatees from a PKP
    /// @dev Only callable by PKP owner. For single delegatee operations, pass an array with one element
    /// @dev Removes all policies and permissions for the delegatees being removed
    /// @param pkpEthAddress The PKP Address
    /// @param delegatees Array of delegatee addresses to remove
    /// @custom:throws EmptyDelegatees if delegatees array is empty
    /// @custom:throws ZeroAddressCannotBeDelegatee if any delegatee is the zero address
    /// @custom:throws NotPKPOwner if caller is not the PKP owner
    function removeDelegatees(
        address pkpEthAddress,
        address[] calldata delegatees
    ) external onlyPKPOwner(pkpEthAddress) {
        if (delegatees.length == 0) revert LibPKPToolRegistryDelegateeFacet.EmptyDelegatees();

        PKPToolRegistryStorage.Layout storage l = PKPToolRegistryStorage.layout();
        PKPToolRegistryStorage.PKPData storage pkpData = l.pkpStore[pkpEthAddress];

        for (uint256 i = 0; i < delegatees.length;) {
            address delegatee = delegatees[i];
            if (delegatee == address(0)) revert LibPKPToolRegistryDelegateeFacet.InvalidDelegatee();

            // Check if delegatee exists
            if (!pkpData.delegatees.contains(delegatee)) {
                revert LibPKPToolRegistryDelegateeFacet.DelegateeNotFound(pkpEthAddress, delegatee);
            }

            // Remove delegatee from PKP's set
            pkpData.delegatees.remove(delegatee);

            // Clean up policies and permissions
            PKPToolRegistryStorage.Delegatee storage delegateeData = l.delegatees[delegatee];
            
            // Remove policies for all tools
            bytes32[] memory allTools = pkpData.toolCids.values();
            for (uint256 j = 0; j < allTools.length;) {
                PKPToolRegistryStorage.ToolInfo storage tool = pkpData.toolMap[allTools[j]];
                if (tool.delegateesWithCustomPolicy.remove(delegatee)) {
                    PKPToolRegistryStorage.Policy storage policy = tool.delegateeCustomPolicies[delegatee];
                    
                    // Get all parameter hashes before we start cleaning up
                    bytes32[] memory paramHashes = new bytes32[](policy.parameterNameHashes.length());
                    uint256 numParams = policy.parameterNameHashes.length();
                    for (uint256 k = 0; k < numParams;) {
                        paramHashes[k] = policy.parameterNameHashes.at(k);
                        unchecked { ++k; }
                    }
                    
                    // Clean up all parameters
                    for (uint256 k = 0; k < numParams;) {
                        bytes32 paramNameHash = paramHashes[k];
                        policy.parameterNameHashes.remove(paramNameHash);
                        delete l.hashedParameterNameToOriginalName[paramNameHash];
                        delete policy.parameters[paramNameHash];
                        unchecked { ++k; }
                    }
                    
                    // Finally delete the policy struct
                    delete tool.delegateeCustomPolicies[delegatee];
                }
                unchecked { ++j; }
            }

            // Remove tool permissions
            EnumerableSet.Bytes32Set storage permittedTools = delegateeData.permittedToolsForPkp[pkpEthAddress];
            bytes32[] memory toolsToRemove = permittedTools.values();
            for (uint256 j = 0; j < toolsToRemove.length;) {
                permittedTools.remove(toolsToRemove[j]);
                unchecked { ++j; }
            }

            // Remove PKP from delegatee's set
            delegateeData.delegatedPkps.remove(pkpEthAddress);

            unchecked { ++i; }
        }

        emit LibPKPToolRegistryDelegateeFacet.RemovedDelegatees(pkpEthAddress, delegatees);
    }
} 