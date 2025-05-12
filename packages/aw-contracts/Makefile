-include .env

.PHONY: help deploy-tool-registry build test deploy-dev-erc20 mint-dev-erc20 dev-erc20-balance get-abis

help: ## Display this help screen
	@grep -h -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'

deployCore: ## Deploy the PKP Tool Registry contract to all Datil networks
	@if [ -z "$(VAULTER_DEPLOYMENT_RPC_URL)" ]; then \
		echo "Error: VAULTER_DEPLOYMENT_RPC_URL is not set in .env"; \
		exit 1; \
	fi
	@if [ -z "$(VAULTER_DEPLOYER_PRIVATE_KEY)" ]; then \
		echo "Error: VAULTER_DEPLOYER_PRIVATE_KEY is not set in .env"; \
		exit 1; \
	fi
	@if [ -z "$(APPROVED_LIT_ACTIONS_MANAGER_ADDRESS)" ]; then \
		echo "Error: APPROVED_LIT_ACTIONS_MANAGER_ADDRESS is not set in .env"; \
		exit 1; \
	fi
	@echo "Deploying Vaulter PKP Tool Policy Registry to $(VAULTER_DEPLOYMENT_RPC_URL)..."
	@echo "Using approved lit actions manager: $(APPROVED_LIT_ACTIONS_MANAGER_ADDRESS)"
	@forge script script/DeployVaulterDiamond.sol:DeployVaulterDiamond -vvv \
		--broadcast \
		--private-key $(VAULTER_DEPLOYER_PRIVATE_KEY) \
		--rpc-url $(VAULTER_DEPLOYMENT_RPC_URL)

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
	@mkdir -p abis
	# @echo "Getting ABI for DiamondCutFacet..."
	# @forge inspect DiamondCutFacet abi > abis/DiamondCutFacet.abi.json
	# @echo "Getting ABI for DiamondLoupeFacet..."
	# @forge inspect DiamondLoupeFacet abi > abis/DiamondLoupeFacet.abi.json
	# @echo "Getting ABI for OwnershipFacet..."
	# @forge inspect OwnershipFacet abi > abis/OwnershipFacet.abi.json
	@echo "Getting ABI for VaulterLitActionFacet..."
	@forge inspect VaulterLitActionFacet abi --json > abis/VaulterLitActionFacet.abi.json
	@echo "Getting ABI for VaulterLitActionViewFacet..."
	@forge inspect VaulterLitActionViewFacet abi --json > abis/VaulterLitActionViewFacet.abi.json
	@echo "Getting ABI for VaulterAppFacet..."
	@forge inspect VaulterAppFacet abi --json > abis/VaulterAppFacet.abi.json
	@echo "Getting ABI for VaulterAppViewFacet..."
	@forge inspect VaulterAppViewFacet abi --json > abis/VaulterAppViewFacet.abi.json
	@echo "Getting ABI for VaulterUserFacet..."
	@forge inspect VaulterUserFacet abi --json > abis/VaulterUserFacet.abi.json
	@echo "Getting ABI for VaulterUserViewFacet..."
	@forge inspect VaulterUserViewFacet abi --json > abis/VaulterUserViewFacet.abi.json
	@echo "ABIs written to abis/*.abi.json"
	@echo "🔄 Running postbuild scripts..."
	@for script in $$(ls -v postbuild-scripts/*.ts); do \
		echo "Running $$script..."; \
		bun run $$script; \
		if [ $$? -ne 0 ]; then \
			echo "Error running $$script"; \
			exit 1; \
		fi; \
	done
	@echo "✅All postbuild scripts completed successfully." 

update-facet: ## Update a specific facet in the Vaulter Diamond contract. Usage: make update-facet NETWORK=datil FACET_NAME=VaulterAppViewFacet
	@if [ -z "$(VAULTER_DEPLOYMENT_RPC_URL)" ]; then \
		echo "Error: VAULTER_DEPLOYMENT_RPC_URL is not set in .env"; \
		exit 1; \
	fi
	@if [ -z "$(VAULTER_DEPLOYER_PRIVATE_KEY)" ]; then \
		echo "Error: VAULTER_DEPLOYER_PRIVATE_KEY is not set in .env"; \
		exit 1; \
	fi
	@if [ -z "$(NETWORK)" ]; then \
		echo "Error: NETWORK parameter is required. Usage: make update-facet NETWORK=datil FACET_NAME=VaulterAppViewFacet"; \
		echo "Available networks: datil"; \
		exit 1; \
	fi
	@if [ -z "$(FACET_NAME)" ]; then \
		echo "Error: FACET_NAME parameter is required. Usage: make update-facet NETWORK=datil FACET_NAME=VaulterAppViewFacet"; \
		echo "Available facets: VaulterAppFacet, VaulterAppViewFacet, VaulterLitActionFacet, VaulterLitActionViewFacet, VaulterUserFacet, VaulterUserViewFacet"; \
		exit 1; \
	fi
	@if [ "$(NETWORK)" = "datil" ]; then \
		if [ -z "$(VAULTER_DIAMOND_ADDRESS_DATIL)" ]; then \
			echo "Error: VAULTER_DIAMOND_ADDRESS_DATIL is not set in .env"; \
			exit 1; \
		fi; \
		export VAULTER_DIAMOND_ADDRESS=$(VAULTER_DIAMOND_ADDRESS_DATIL); \
		echo "Using Datil network with diamond address: $(VAULTER_DIAMOND_ADDRESS_DATIL)"; \
	else \
		echo "Error: Invalid NETWORK parameter. Available networks: datil"; \
		exit 1; \
	fi
	@echo "Updating facet $(FACET_NAME) in the Vaulter Diamond contract..."
	@FACET_TO_UPDATE=$(FACET_NAME) VAULTER_DIAMOND_ADDRESS=$(VAULTER_DIAMOND_ADDRESS_DATIL) forge script script/UpdateFacet.sol:UpdateFacet -vvv \
		--broadcast \
		--private-key $(VAULTER_DEPLOYER_PRIVATE_KEY) \
		--rpc-url $(VAULTER_DEPLOYMENT_RPC_URL)

verify: ## Verify all
	@if [ -z "$(VAULTER_DEPLOYMENT_RPC_URL)" ]; then \
		echo "Error: VAULTER_DEPLOYMENT_RPC_URL is not set in .env"; \
		exit 1; \
	fi
	@echo "Verifying VaulterDiamond..."
	forge verify-contract \
		--chain-id $(CHAIN_ID) \
		--compiler-version $(COMPILER_VERSION) \
		--constructor-args $(VAULTER_CONTRACT_CONSTRUCTOR_ARGS) \
		--rpc-url $(VAULTER_DEPLOYMENT_RPC_URL) \
		--verifier custom \
		--verifier-url $(VAULTER_CONTRACT_VERIFY_URL) \
		--verifier-api-key $(VAULTER_CONTRACT_VERIFY_API_KEY) \
		$(VAULTER_CONTRACT_ADDRESS) \
		src/VaulterDiamond.sol:VaulterDiamond
