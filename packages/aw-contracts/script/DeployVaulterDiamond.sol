// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/VaulterDiamond.sol";
import "../src/diamond-base/facets/DiamondCutFacet.sol";
import "../src/diamond-base/facets/DiamondLoupeFacet.sol";
import "../src/diamond-base/facets/OwnershipFacet.sol";
import "../src/facets/VaulterLitActionFacet.sol";
import "../src/facets/VaulterLitActionViewFacet.sol";
import "../src/facets/VaulterAppFacet.sol";
import "../src/facets/VaulterAppViewFacet.sol";
import "../src/facets/VaulterUserFacet.sol";
import "../src/facets/VaulterUserViewFacet.sol";
import "../src/VaulterBase.sol";
import "../src/diamond-base/interfaces/IDiamondCut.sol";
import "../src/diamond-base/interfaces/IDiamondLoupe.sol";
import "../src/diamond-base/interfaces/IERC165.sol";
import "../src/diamond-base/interfaces/IERC173.sol";

/// @title Vaulter Diamond Deployment Script
/// @notice Foundry script for deploying the Vaulter Diamond to multiple networks
/// @dev Uses environment variables for private key and PKP NFT contract addresses
/// @custom:env VAULTER_DEPLOYER_PRIVATE_KEY - Private key of the deployer
/// @custom:env APPROVED_LIT_ACTIONS_MANAGER_ADDRESS - Address of the approved lit actions manager
contract DeployVaulterDiamond is Script {
    /// @notice Error thrown when required environment variables are missing
    error MissingEnvironmentVariable(string name);

    /// @notice Deploy facets for the diamond
    /// @return facets Array of deployed facet addresses
    /// @return diamondCutFacetAddress Address of the DiamondCutFacet
    function deployFacets()
        internal
        returns (VaulterDiamond.FacetAddresses memory facets, address diamondCutFacetAddress)
    {
        // Deploy facets
        DiamondCutFacet diamondCutFacet = new DiamondCutFacet();
        DiamondLoupeFacet diamondLoupeFacet = new DiamondLoupeFacet();
        OwnershipFacet ownershipFacet = new OwnershipFacet();
        VaulterLitActionFacet litActionFacet = new VaulterLitActionFacet();
        VaulterLitActionViewFacet litActionViewFacet = new VaulterLitActionViewFacet();
        VaulterAppFacet appFacet = new VaulterAppFacet();
        VaulterAppViewFacet appViewFacet = new VaulterAppViewFacet();
        VaulterUserFacet userFacet = new VaulterUserFacet();
        VaulterUserViewFacet userViewFacet = new VaulterUserViewFacet();

        // Create facets struct
        facets = VaulterDiamond.FacetAddresses({
            diamondLoupeFacet: address(diamondLoupeFacet),
            ownershipFacet: address(ownershipFacet),
            vaulterAppFacet: address(appFacet),
            vaulterAppViewFacet: address(appViewFacet),
            vaulterLitActionFacet: address(litActionFacet),
            vaulterLitActionViewFacet: address(litActionViewFacet),
            vaulterUserFacet: address(userFacet),
            vaulterUserViewFacet: address(userViewFacet)
        });

        diamondCutFacetAddress = address(diamondCutFacet);
        console.log("Vaulter diamondCutFacetAddress:", address(diamondCutFacet));

        return (facets, diamondCutFacetAddress);
    }

    /// @notice Log deployment details
    /// @param network Network name
    /// @param diamond Diamond contract address
    /// @param approvedLitActionsManager Approved lit actions manager address
    /// @param facets Struct containing deployed facet addresses
    function logDeployment(
        string memory network,
        address diamond,
        address approvedLitActionsManager,
        VaulterDiamond.FacetAddresses memory facets
    ) internal view {
        console.log("Vaulter Diamond deployed for", network, "to:", address(diamond));
        console.log("Approved Lit Actions Manager:", approvedLitActionsManager);
        console.log("DiamondLoupeFacet:", facets.diamondLoupeFacet);
        console.log("OwnershipFacet:", facets.ownershipFacet);
        console.log("VaulterAppFacet:", facets.vaulterAppFacet);
        console.log("VaulterAppViewFacet:", facets.vaulterAppViewFacet);
        console.log("VaulterLitActionFacet:", facets.vaulterLitActionFacet);
        console.log("VaulterLitActionViewFacet:", facets.vaulterLitActionViewFacet);
        console.log("VaulterUserFacet:", facets.vaulterUserFacet);
        console.log("VaulterUserViewFacet:", facets.vaulterUserViewFacet);
    }

    /// @notice Deploy to a specific network
    /// @param network Network name for logging
    /// @return address The address of the deployed registry
    function deployToNetwork(string memory network) public returns (address) {
        // Get private key from environment variable
        uint256 deployerPrivateKey = vm.envUint("VAULTER_DEPLOYER_PRIVATE_KEY");
        if (deployerPrivateKey == 0) {
            revert MissingEnvironmentVariable("VAULTER_DEPLOYER_PRIVATE_KEY");
        }

        // Get the deployer address
        address deployerAddress = vm.addr(deployerPrivateKey);

        // Get approved lit actions manager address - this is required
        address approvedLitActionsManager;
        try vm.envAddress("APPROVED_LIT_ACTIONS_MANAGER_ADDRESS") returns (address managedAddress) {
            if (managedAddress != address(0)) {
                approvedLitActionsManager = managedAddress;
                console.log("Using approved lit actions manager:", approvedLitActionsManager);
            } else {
                revert MissingEnvironmentVariable("APPROVED_LIT_ACTIONS_MANAGER_ADDRESS (zero address provided)");
            }
        } catch {
            revert MissingEnvironmentVariable("APPROVED_LIT_ACTIONS_MANAGER_ADDRESS");
        }

        // Start broadcasting transactions
        vm.startBroadcast(deployerPrivateKey);

        // Deploy facets and get facet addresses
        (VaulterDiamond.FacetAddresses memory facets, address diamondCutFacetAddress) = deployFacets();

        // Deploy the Diamond with the diamondCut facet and all other facets in one transaction
        VaulterDiamond diamond = new VaulterDiamond(
            deployerAddress, // contract owner
            diamondCutFacetAddress, // diamond cut facet
            facets, // all other facets
            approvedLitActionsManager // approved lit actions manager
        );
        // Encode constructor arguments
        bytes memory constructorArgs = abi.encode(
            deployerAddress, // contract owner
            diamondCutFacetAddress, // diamond cut facet
            facets, // all other facets
            approvedLitActionsManager // approved lit actions manager
        );
        console.log("Constructor args:", vm.toString(constructorArgs));

        // Stop broadcasting transactions
        vm.stopBroadcast();

        // Log deployment details
        logDeployment(network, address(diamond), approvedLitActionsManager, facets);

        return address(diamond);
    }

    /// @notice Deploy to Datil network
    function deployToDatil() public returns (address) {
        return deployToNetwork("Datil");
    }

    /// @notice Main deployment function
    function run() public {
        // Deploy to all networks
        deployToDatil();
    }
}
