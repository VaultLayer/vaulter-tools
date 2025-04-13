-include .env

.PHONY: help deploy-tool-registry build test deploy-dev-erc20 mint-dev-erc20 dev-erc20-balance get-abis

help: ## Display this help screen
	@grep -h -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'

deploy: ## Deploy the PKP Tool Registry contract to all Datil networks
	@if [ -z "$(PKP_TOOL_REGISTRY_DEPLOYMENT_RPC_URL)" ]; then \
		echo "Error: PKP_TOOL_REGISTRY_DEPLOYMENT_RPC_URL is not set in .env"; \
		exit 1; \
	fi
	@if [ -z "$(PKP_TOOL_REGISTRY_DEPLOYER_PRIVATE_KEY)" ]; then \
		echo "Error: PKP_TOOL_REGISTRY_DEPLOYER_PRIVATE_KEY is not set in .env"; \
		exit 1; \
	fi
	@echo "Deploying PKP Tool Policy Registry to $(PKP_TOOL_POLICY_REGISTRY_DEPLOYMENT_RPC_URL)..."
	@forge script script/DeployPKPToolRegistry.s.sol:DeployPKPToolRegistry -vvv \
		--broadcast \
		--private-key $(PKP_TOOL_REGISTRY_DEPLOYER_PRIVATE_KEY) \
		--rpc-url $(PKP_TOOL_REGISTRY_DEPLOYMENT_RPC_URL) \
		--ffi

build: ## Build the contracts
	forge build

test: ## Run the tests
	forge test

test-verbose: ## Run the tests with verbose output
	forge test -vvv

test-match: ## Run tests matching a pattern. Usage: make test-match PATTERN=MyTest
	@if [ -z "$(PATTERN)" ]; then \
		echo "Error: PATTERN parameter is required. Usage: make test-match PATTERN=MyTest"; \
		exit 1; \
	fi
	forge test --match-contract $(PATTERN) -vvv

get-abis: ## Get human-readable ABIs for all facets
	@echo "Getting ABI for PKPToolRegistryToolFacet..."
	@forge inspect PKPToolRegistryToolFacet abi --json > out/PKPToolRegistryToolFacet.abi.json
	@echo "Getting ABI for PKPToolRegistryDelegateeFacet..."
	@forge inspect PKPToolRegistryDelegateeFacet abi --json > out/PKPToolRegistryDelegateeFacet.abi.json
	@echo "Getting ABI for PKPToolRegistryPolicyFacet..."
	@forge inspect PKPToolRegistryPolicyFacet abi --json > out/PKPToolRegistryPolicyFacet.abi.json
	@echo "Getting ABI for PKPToolRegistryPolicyParameterFacet..."
	@forge inspect PKPToolRegistryPolicyParameterFacet abi --json > out/PKPToolRegistryPolicyParameterFacet.abi.json
	@echo "Getting ABI for DiamondCutFacet..."
	@forge inspect DiamondCutFacet abi --json > out/DiamondCutFacet.abi.json
	@echo "Getting ABI for DiamondLoupeFacet..."
	@forge inspect DiamondLoupeFacet abi --json > out/DiamondLoupeFacet.abi.json
	@echo "Getting ABI for OwnershipFacet..."
	@forge inspect OwnershipFacet abi --json > out/OwnershipFacet.abi.json
	@echo "ABIs written to out/*.abi.json"

flatten:
	forge flatten src/PKPToolRegistry.sol > flat/PKPToolRegistryFlattened.sol
	forge flatten src/diamond/facets/DiamondCutFacet.sol > flat/DiamondCutFacetFlattened.sol
	forge flatten src/diamond/facets/DiamondLoupeFacet.sol > flat/DiamondLoupeFacetFlattened.sol
	forge flatten src/diamond/facets/OwnershipFacet.sol > flat/OwnershipFacetFlattened.sol
	forge flatten src/facets/PKPToolRegistryPolicyFacet.sol > flat/PKPToolRegistryPolicyFacetFlattened.sol
	forge flatten src/facets/PKPToolRegistryToolFacet.sol > flat/PKPToolRegistryToolFacetFlattened.sol
	forge flatten src/facets/PKPToolRegistryDelegateeFacet.sol > flat/PKPToolRegistryDelegateeFacetFlattened.sol
	forge flatten src/facets/PKPToolRegistryPolicyParameterFacet.sol > flat/PKPToolRegistryPolicyParameterFacetFlattened.sol

verify: ## Verify all
	@if [ -z "$(PKP_TOOL_REGISTRY_DEPLOYMENT_RPC_URL)" ]; then \
		echo "Error: PKP_TOOL_REGISTRY_DEPLOYMENT_RPC_URL is not set in .env"; \
		exit 1; \
	fi
	@echo "Verifying PKPToolRegistry..."
	forge verify-contract \
		--chain-id $(CHAIN_ID) \
		--compiler-version $(COMPILER_VERSION) \
		--constructor-args $(PKP_TOOL_REGISTRY_CONSTRUCTOR_ARGS) \
		--rpc-url $(PKP_TOOL_REGISTRY_DEPLOYMENT_RPC_URL) \
		--verifier custom \
		--verifier-url $(PKP_TOOL_REGISTRY_VERIFY_URL) \
		--verifier-api-key $(PKP_TOOL_REGISTRY_VERIFY_API_KEY) \
		$(PKP_TOOL_REGISTRY_ADDRESS) \
		src/PKPToolRegistry.sol:PKPToolRegistry

	@echo "Verifying DiamondCutFacet..."
	forge verify-contract \
		--rpc-url $(PKP_TOOL_REGISTRY_DEPLOYMENT_RPC_URL) \
		--verifier custom \
		--verifier-url $(PKP_TOOL_REGISTRY_VERIFY_URL) \
		--verifier-api-key $(PKP_TOOL_REGISTRY_VERIFY_API_KEY) \
		$(DIAMOND_CUT_FACET_ADDRESS) \
		src/diamond/facets/DiamondCutFacet.sol:DiamondCutFacet

	@echo "Verifying DiamondLoupeFacet..."
	forge verify-contract \
		--rpc-url $(PKP_TOOL_REGISTRY_DEPLOYMENT_RPC_URL) \
		--verifier custom \
		--verifier-url $(PKP_TOOL_REGISTRY_VERIFY_URL) \
		--verifier-api-key $(PKP_TOOL_REGISTRY_VERIFY_API_KEY) \
		$(DIAMOND_LOUPE_FACET_ADDRESS) \
		src/diamond/facets/DiamondLoupeFacet.sol:DiamondLoupeFacet

	@echo "Verifying OwnershipFacet..."
	forge verify-contract \
		--rpc-url $(PKP_TOOL_REGISTRY_DEPLOYMENT_RPC_URL) \
		--verifier custom \
		--verifier-url $(PKP_TOOL_REGISTRY_VERIFY_URL) \
		--verifier-api-key $(PKP_TOOL_REGISTRY_VERIFY_API_KEY) \
		$(OWNERSHIP_FACET_ADDRESS) \
		src/diamond/facets/OwnershipFacet.sol:OwnershipFacet

	@echo "Verifying PKPToolRegistryPolicyFacet..."
	forge verify-contract \
		--rpc-url $(PKP_TOOL_REGISTRY_DEPLOYMENT_RPC_URL) \
		--verifier custom \
		--verifier-url $(PKP_TOOL_REGISTRY_VERIFY_URL) \
		--verifier-api-key $(PKP_TOOL_REGISTRY_VERIFY_API_KEY) \
		$(POLICY_FACET_ADDRESS) \
		src/facets/PKPToolRegistryPolicyFacet.sol:PKPToolRegistryPolicyFacet

	@echo "Verifying PKPToolRegistryToolFacet..."
	forge verify-contract \
		--rpc-url $(PKP_TOOL_REGISTRY_DEPLOYMENT_RPC_URL) \
		--verifier custom \
		--verifier-url $(PKP_TOOL_REGISTRY_VERIFY_URL) \
		--verifier-api-key $(PKP_TOOL_REGISTRY_VERIFY_API_KEY) \
		$(TOOL_FACET_ADDRESS) \
		src/facets/PKPToolRegistryToolFacet.sol:PKPToolRegistryToolFacet

	@echo "Verifying PKPToolRegistryDelegateeFacet..."
	forge verify-contract \
		--rpc-url $(PKP_TOOL_REGISTRY_DEPLOYMENT_RPC_URL) \
		--verifier custom \
		--verifier-url $(PKP_TOOL_REGISTRY_VERIFY_URL) \
		--verifier-api-key $(PKP_TOOL_REGISTRY_VERIFY_API_KEY) \
		$(DELEGATEE_FACET_ADDRESS) \
		src/facets/PKPToolRegistryDelegateeFacet.sol:PKPToolRegistryDelegateeFacet

	@echo "Verifying PKPToolRegistryPolicyParameterFacet..."
	forge verify-contract \
		--rpc-url $(PKP_TOOL_REGISTRY_DEPLOYMENT_RPC_URL) \
		--verifier custom \
		--verifier-url $(PKP_TOOL_REGISTRY_VERIFY_URL) \
		--verifier-api-key $(PKP_TOOL_REGISTRY_VERIFY_API_KEY) \
		$(POLICY_PARAMETER_FACET_ADDRESS) \
		src/facets/PKPToolRegistryPolicyParameterFacet.sol:PKPToolRegistryPolicyParameterFacet