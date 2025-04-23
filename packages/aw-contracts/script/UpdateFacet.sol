// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script} from "forge-std/Script.sol";
import {console2} from "forge-std/console2.sol";

import {IDiamondCut} from "../src/diamond-base/interfaces/IDiamondCut.sol";
import {IDiamondLoupe} from "../src/diamond-base/interfaces/IDiamondLoupe.sol";

import {DiamondCutFacet} from "../src/diamond-base/facets/DiamondCutFacet.sol";
import {DiamondLoupeFacet} from "../src/diamond-base/facets/DiamondLoupeFacet.sol";
import {OwnershipFacet} from "../src/diamond-base/facets/OwnershipFacet.sol";

// Vaulter-specific facets - these are the only ones that can be updated through this script
import {VaulterAppFacet} from "../src/facets/VaulterAppFacet.sol";
import {VaulterAppViewFacet} from "../src/facets/VaulterAppViewFacet.sol";
import {VaulterLitActionFacet} from "../src/facets/VaulterLitActionFacet.sol";
import {VaulterLitActionViewFacet} from "../src/facets/VaulterLitActionViewFacet.sol";
import {VaulterUserFacet} from "../src/facets/VaulterUserFacet.sol";
import {VaulterUserViewFacet} from "../src/facets/VaulterUserViewFacet.sol";

import {DiamondInit} from "../src/diamond-base/upgradeInitializers/DiamondInit.sol";
import {Strings} from "../lib/openzeppelin-contracts/contracts/utils/Strings.sol";

// Import the VaulterDiamond to use its selector methods
import {VaulterDiamond} from "../src/VaulterDiamond.sol";
import {IERC165} from "../src/diamond-base/interfaces/IERC165.sol";
import {IERC173} from "../src/diamond-base/interfaces/IERC173.sol";

/**
 * @title UpdateFacet
 * @dev Script to update a specific Vaulter facet in the Vaulter Diamond contract.
 *      This script is restricted to only updating Vaulter-specific facets, not core Diamond facets.
 */
contract UpdateFacet is Script {
    using Strings for string;

    // The address of the deployed diamond contract
    address public diamondAddress;
    // The private key of the deployer
    uint256 private deployerPrivateKey;
    // The facet name to update (from env)
    string public facetToUpdate;
    // RPC URL to use
    string public rpcUrl;

    /**
     * @dev Setup function to read environment variables
     */
    function setUp() public {
        // Read the diamond address from environment
        diamondAddress = vm.envAddress("VAULTER_DIAMOND_ADDRESS");
        require(diamondAddress != address(0), "Diamond address not set in environment");

        // Read the deployer private key from environment
        deployerPrivateKey = vm.envUint("VAULTER_DEPLOYER_PRIVATE_KEY");
        require(deployerPrivateKey != 0, "Deployer private key not set in environment");

        // Read the facet name to update from environment
        facetToUpdate = vm.envString("FACET_TO_UPDATE");
        require(bytes(facetToUpdate).length > 0, "Facet name not set in environment");

        // Read the RPC URL from environment
        rpcUrl = vm.envString("VAULTER_DEPLOYMENT_RPC_URL");
        require(bytes(rpcUrl).length > 0, "RPC URL not set in environment");

        // Validate facet name - only allow Vaulter-specific facets
        require(
            isValidFacetName(facetToUpdate), string.concat("Invalid or non-upgradeable facet name: ", facetToUpdate)
        );
    }

    /**
     * @dev Runs the update facet script
     */
    function run() public {
        console2.log("Updating Vaulter facet:", facetToUpdate);
        console2.log("Diamond address:", diamondAddress);
        console2.log("Using RPC URL:", rpcUrl);

        // Start broadcasting transactions
        vm.startBroadcast(deployerPrivateKey);

        // Deploy the new facet instance
        address facetAddress = deployFacet(facetToUpdate);
        console2.log("Deployed new facet at:", facetAddress);

        // Get the function selectors to replace
        bytes4[] memory selectors = getFacetSelectors(facetToUpdate);
        console2.log("Number of function selectors:", selectors.length);

        // Create a facet cut struct - using IDiamondCut.FacetCut
        IDiamondCut.FacetCut[] memory cut = new IDiamondCut.FacetCut[](1);
        cut[0] = IDiamondCut.FacetCut({
            facetAddress: facetAddress,
            action: IDiamondCut.FacetCutAction.Replace,
            functionSelectors: selectors
        });

        // Get the diamond cut facet instance
        IDiamondCut diamondCut = IDiamondCut(diamondAddress);

        // Execute the diamond cut
        diamondCut.diamondCut(cut, address(0), bytes(""));
        console2.log("Successfully updated facet:", facetToUpdate);

        // Stop broadcasting transactions
        vm.stopBroadcast();
    }

    /**
     * @dev Deploys a new instance of the specified facet
     * @param facetName The name of the facet to deploy
     * @return facetAddress The address of the deployed facet
     */
    function deployFacet(string memory facetName) internal returns (address facetAddress) {
        // Only allow deployment of Vaulter-specific facets
        if (compareStrings(facetName, "VaulterAppFacet")) {
            return address(new VaulterAppFacet());
        } else if (compareStrings(facetName, "VaulterAppViewFacet")) {
            return address(new VaulterAppViewFacet());
        } else if (compareStrings(facetName, "VaulterLitActionFacet")) {
            return address(new VaulterLitActionFacet());
        } else if (compareStrings(facetName, "VaulterLitActionViewFacet")) {
            return address(new VaulterLitActionViewFacet());
        } else if (compareStrings(facetName, "VaulterUserFacet")) {
            return address(new VaulterUserFacet());
        } else if (compareStrings(facetName, "VaulterUserViewFacet")) {
            return address(new VaulterUserViewFacet());
        } else {
            revert(string.concat("Invalid or non-upgradeable facet name: ", facetName));
        }
    }

    /**
     * @dev Gets the function selectors for the specified facet from the diamond
     * @param facetName The name of the facet to get selectors for
     * @return selectors The function selectors for the facet
     */
    function getFacetSelectors(string memory facetName) internal view returns (bytes4[] memory) {
        // Get the diamond loupe facet instance
        IDiamondLoupe diamondLoupe = IDiamondLoupe(diamondAddress);

        // Get all facets in the diamond
        IDiamondLoupe.Facet[] memory facets = diamondLoupe.facets();

        // Loop through each facet to find the one with a matching name
        for (uint256 i = 0; i < facets.length; i++) {
            // Get the facet address
            address facetAddress = facets[i].facetAddress;

            // Check if the facet has a matching name - only check Vaulter-specific facets
            bool isTargetFacet = false;

            if (compareStrings(facetName, "VaulterAppFacet")) {
                // Check for a common selector in VaulterAppFacet - using a selector from the library
                bytes4 registerAppSelector = VaulterAppFacet.registerApp.selector;
                isTargetFacet = isSameFacetType(facetAddress, registerAppSelector);
            } else if (compareStrings(facetName, "VaulterAppViewFacet")) {
                // Check for a common selector in VaulterAppViewFacet - using a selector from the library
                bytes4 getAppSelector = VaulterAppViewFacet.getAppById.selector;
                isTargetFacet = isSameFacetType(facetAddress, getAppSelector);
            } else if (compareStrings(facetName, "VaulterLitActionFacet")) {
                // Check for a common selector in VaulterLitActionFacet - using a selector from the library
                bytes4 approveLitActionsSelector = VaulterLitActionFacet.approveLitActions.selector;
                isTargetFacet = isSameFacetType(facetAddress, approveLitActionsSelector);
            } else if (compareStrings(facetName, "VaulterLitActionViewFacet")) {
                // Check for a common selector in VaulterLitActionViewFacet - using a selector from the library
                bytes4 getLitActionSelector = VaulterLitActionViewFacet.getLitActionIpfsCidByHash.selector;
                isTargetFacet = isSameFacetType(facetAddress, getLitActionSelector);
            } else if (compareStrings(facetName, "VaulterUserFacet")) {
                // Check for a common selector in VaulterUserFacet - using a selector from the library
                bytes4 registerUserSelector = VaulterUserFacet.permitAppVersion.selector;
                isTargetFacet = isSameFacetType(facetAddress, registerUserSelector);
            } else if (compareStrings(facetName, "VaulterUserViewFacet")) {
                // Check for a common selector in VaulterUserViewFacet - using a selector from the library
                bytes4 getUserSelector = VaulterUserViewFacet.getAllRegisteredAgentPkps.selector;
                isTargetFacet = isSameFacetType(facetAddress, getUserSelector);
            }

            if (isTargetFacet) {
                // Return the function selectors for this facet
                return facets[i].functionSelectors;
            }
        }

        // If we get here, the facet wasn't found in the diamond
        console2.log("Warning: Facet not found in diamond. Will use default selectors.");

        // Fall back to hard-coded selectors from the selector helper functions
        return getDefaultSelectors(facetToUpdate);
    }

    /**
     * @dev Checks if a facet address contains a specific function selector
     * @param facetAddress The facet address to check
     * @param selector The function selector to check for
     * @return isSameType Whether the facet contains the selector
     */
    function isSameFacetType(address facetAddress, bytes4 selector) internal view returns (bool) {
        IDiamondLoupe diamondLoupe = IDiamondLoupe(diamondAddress);
        address facetForSelector = diamondLoupe.facetAddress(selector);
        return facetForSelector == facetAddress;
    }

    /**
     * @dev Gets default function selectors for a facet if it can't be found in the diamond
     * @param facetName The name of the facet to get selectors for
     * @return selectors The function selectors for the facet
     */
    function getDefaultSelectors(string memory facetName) internal pure returns (bytes4[] memory) {
        // Using the same selector logic as in VaulterDiamond
        if (compareStrings(facetName, "VaulterAppFacet")) {
            return getVaulterAppFacetSelectors();
        } else if (compareStrings(facetName, "VaulterAppViewFacet")) {
            return getVaulterAppViewFacetSelectors();
        } else if (compareStrings(facetName, "VaulterLitActionFacet")) {
            return getVaulterLitActionFacetSelectors();
        } else if (compareStrings(facetName, "VaulterLitActionViewFacet")) {
            return getVaulterLitActionViewFacetSelectors();
        } else if (compareStrings(facetName, "VaulterUserFacet")) {
            return getVaulterUserFacetSelectors();
        } else if (compareStrings(facetName, "VaulterUserViewFacet")) {
            return getVaulterUserViewFacetSelectors();
        } else {
            revert(string.concat("Invalid or non-upgradeable facet name: ", facetName));
        }
    }

    // The following functions replicate the selector methods from VaulterDiamond

    /// @dev Get VaulterAppFacet selectors
    function getVaulterAppFacetSelectors() internal pure returns (bytes4[] memory) {
        bytes4[] memory selectors = new bytes4[](11);
        selectors[0] = VaulterAppFacet.registerApp.selector;
        selectors[1] = VaulterAppFacet.registerNextAppVersion.selector;
        selectors[2] = VaulterAppFacet.enableAppVersion.selector;
        selectors[3] = VaulterAppFacet.addAuthorizedRedirectUri.selector;
        selectors[4] = VaulterAppFacet.removeAuthorizedRedirectUri.selector;
        selectors[5] = VaulterAppFacet.addDelegatee.selector;
        selectors[6] = VaulterAppFacet.removeDelegatee.selector;
        selectors[7] = VaulterAppFacet.updateAppName.selector;
        selectors[8] = VaulterAppFacet.updateAppDescription.selector;
        selectors[9] = VaulterAppFacet.updateAppDeploymentStatus.selector;
        selectors[10] = VaulterAppFacet.deleteApp.selector;
        return selectors;
    }

    /// @dev Get VaulterAppViewFacet selectors
    function getVaulterAppViewFacetSelectors() internal pure returns (bytes4[] memory) {
        bytes4[] memory selectors = new bytes4[](7);
        selectors[0] = VaulterAppViewFacet.getTotalAppCount.selector;
        selectors[1] = VaulterAppViewFacet.getAppById.selector;
        selectors[2] = VaulterAppViewFacet.getAppVersion.selector;
        selectors[3] = VaulterAppViewFacet.getAppsByManager.selector;
        selectors[4] = VaulterAppViewFacet.getAppByDelegatee.selector;
        selectors[5] = VaulterAppViewFacet.getAuthorizedRedirectUriByHash.selector;
        selectors[6] = VaulterAppViewFacet.getAuthorizedRedirectUrisByAppId.selector;
        return selectors;
    }

    /// @dev Get VaulterLitActionFacet selectors
    function getVaulterLitActionFacetSelectors() internal pure returns (bytes4[] memory) {
        bytes4[] memory selectors = new bytes4[](3);
        selectors[0] = VaulterLitActionFacet.approveLitActions.selector;
        selectors[1] = VaulterLitActionFacet.removeLitActionApprovals.selector;
        selectors[2] = VaulterLitActionFacet.updateApprovedLitActionsManager.selector;
        return selectors;
    }

    /// @dev Get VaulterLitActionViewFacet selectors
    function getVaulterLitActionViewFacetSelectors() internal pure returns (bytes4[] memory) {
        bytes4[] memory selectors = new bytes4[](4);
        selectors[0] = VaulterLitActionViewFacet.getLitActionIpfsCidByHash.selector;
        selectors[1] = VaulterLitActionViewFacet.getAllApprovedLitActions.selector;
        selectors[2] = VaulterLitActionViewFacet.isLitActionApproved.selector;
        selectors[3] = VaulterLitActionViewFacet.getApprovedLitActionsManager.selector;
        return selectors;
    }

    /// @dev Get VaulterUserFacet selectors
    function getVaulterUserFacetSelectors() internal pure returns (bytes4[] memory) {
        bytes4[] memory selectors = new bytes4[](4);
        selectors[0] = VaulterUserFacet.permitAppVersion.selector;
        selectors[1] = VaulterUserFacet.unPermitAppVersion.selector;
        selectors[2] = VaulterUserFacet.setToolPolicyParameters.selector;
        selectors[3] = VaulterUserFacet.removeToolPolicyParameters.selector;
        return selectors;
    }

    /// @dev Get VaulterUserViewFacet selectors
    function getVaulterUserViewFacetSelectors() internal pure returns (bytes4[] memory) {
        bytes4[] memory selectors = new bytes4[](5);
        selectors[0] = VaulterUserViewFacet.getAllRegisteredAgentPkps.selector;
        selectors[1] = VaulterUserViewFacet.getPermittedAppVersionForPkp.selector;
        selectors[2] = VaulterUserViewFacet.getAllPermittedAppIdsForPkp.selector;
        selectors[3] = VaulterUserViewFacet.validateToolExecutionAndGetPolicies.selector;
        selectors[4] = VaulterUserViewFacet.getAllToolsAndPoliciesForApp.selector;
        return selectors;
    }

    /**
     * @dev Checks if a facet name is valid and upgradeable
     * @param facetName The name of the facet to check
     * @return isValid Whether the facet name is valid and upgradeable
     */
    function isValidFacetName(string memory facetName) internal pure returns (bool) {
        // Only allow Vaulter-specific facets
        return compareStrings(facetName, "VaulterAppFacet") || compareStrings(facetName, "VaulterAppViewFacet")
            || compareStrings(facetName, "VaulterLitActionFacet") || compareStrings(facetName, "VaulterLitActionViewFacet")
            || compareStrings(facetName, "VaulterUserFacet") || compareStrings(facetName, "VaulterUserViewFacet");
    }

    /**
     * @dev Compares two strings for equality
     * @param a First string
     * @param b Second string
     * @return equal Whether the strings are equal
     */
    function compareStrings(string memory a, string memory b) internal pure returns (bool) {
        return keccak256(abi.encodePacked(a)) == keccak256(abi.encodePacked(b));
    }
}
