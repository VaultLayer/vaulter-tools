-include .env

.PHONY: help build test test-verbose test-match deploy verify get-abis update-facet

help: ## Display this help screen
	@grep -h -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
	  | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'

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
	fi; \
	forge test --match-contract $(PATTERN) -vvv

deploy: ## Deploy VaulterDiamond to any NETWORK. Usage: make deploy NETWORK=arbitrum
	@if [ -z "$(NETWORK)" ]; then \
	  echo "Error: NETWORK is required. Usage: make deploy NETWORK=coredao"; \
	  exit 1; \
	fi; \
	UPPER=$$(echo $(NETWORK) | tr a-z A-Z); \
	RPC_VAR=$${UPPER}_RPC_URL; \
	RPC_URL=$${!RPC_VAR}; \
	if [ -z "$$RPC_URL" ]; then \
	  echo "Error: $$RPC_VAR not set in .env"; exit 1; \
	fi; \
	echo "→ Deploying to $$NETWORK @ $$RPC_URL"; \
	FOUNDRY_PROFILE=$(NETWORK) \
	forge script script/DeployVaulterDiamond.sol:DeployVaulterDiamond -vvv \
	  --broadcast \
	  --rpc-url $$RPC_URL \
	  --private-key $$VAULTER_DEPLOYER_PRIVATE_KEY

verify: ## Verify VaulterDiamond on explorer for NETWORK. Usage: make verify NETWORK=arbitrum
	@if [ -z "$(NETWORK)" ]; then \
	  echo "Error: NETWORK is required. Usage: make verify NETWORK=coredao"; \
	  exit 1; \
	fi; \
	UPPER=$$(echo $(NETWORK) | tr a-z A-Z); \
	CHAIN_ID_VAR=$${UPPER}_CHAIN_ID; \
	CHAIN_ID=$${!CHAIN_ID_VAR}; \
	ADDR_VAR=VAULTER_DIAMOND_ADDRESS_$${UPPER}; \
	ADDRESS=$${!ADDR_VAR}; \
	API_KEY_VAR=$${UPPER}_ETHERSCAN_API_KEY; \
	API_KEY=$${!API_KEY_VAR}; \
	VERIFY_URL_VAR=$${UPPER}_VERIFY_URL; \
	VERIFY_URL=$${!VERIFY_URL_VAR}; \
	if [ -z "$$CHAIN_ID" ] || [ -z "$$ADDRESS" ] || [ -z "$$API_KEY" ] || [ -z "$$VERIFY_URL" ]; then \
	  echo "Missing one of: $${UPPER}_CHAIN_ID, $${ADDR_VAR}, $${API_KEY_VAR}, or $${VERIFY_URL_VAR}"; \
	  exit 1; \
	fi; \
	echo "→ Verifying $$ADDRESS on chain-id=$$CHAIN_ID via $$VERIFY_URL"; \
	forge verify-contract \
	  --chain-id $$CHAIN_ID \
	  --verifier custom \
	  --verifier-url $$VERIFY_URL \
	  --verifier-api-key $$API_KEY \
	  $$ADDRESS src/VaulterDiamond.sol:VaulterDiamond \
	  --watch

get-abis: ## Get human-readable ABIs for all facets
	@mkdir -p abis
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
	    echo "Error running $$script"; exit 1; \
	  fi; \
	done
	@echo "✅ All postbuild scripts completed successfully."

update-facet: ## Update a specific facet in the Vaulter Diamond contract. Usage: make update-facet NETWORK=datil FACET_NAME=VaulterAppViewFacet
	@if [ -z "$(NETWORK)" ]; then \
	  echo "Error: NETWORK parameter is required. Usage: make update-facet NETWORK=datil FACET_NAME=VaulterAppViewFacet"; \
	  exit 1; \
	fi; \
	@if [ -z "$(FACET_NAME)" ]; then \
	  echo "Error: FACET_NAME parameter is required. Usage: make update-facet NETWORK=datil FACET_NAME=VaulterAppViewFacet"; \
	  exit 1; \
	fi; \
	if [ "$(NETWORK)" = "datil" ]; then \
	  if [ -z "$(VAULTER_DIAMOND_ADDRESS_DATIL)" ]; then \
	    echo "Error: VAULTER_DIAMOND_ADDRESS_DATIL is not set in .env"; \
	    exit 1; \
	  fi; \
	  export VAULTER_DIAMOND_ADDRESS=$(VAULTER_DIAMOND_ADDRESS_DATIL); \
	  echo "Using Datil network with diamond address: $(VAULTER_DIAMOND_ADDRESS_DATIL)"; \
	else \
	  echo "Error: Invalid NETWORK parameter. Available networks: datil"; \
	  exit 1; \
	fi; \
	echo "Updating facet $(FACET_NAME) in the Vaulter Diamond contract..."; \
	FACET_TO_UPDATE=$(FACET_NAME) \
	VAULTER_DIAMOND_ADDRESS=$(VAULTER_DIAMOND_ADDRESS_DATIL) \
	forge script script/UpdateFacet.sol:UpdateFacet \
	  --broadcast \
	  --private-key $(VAULTER_DEPLOYER_PRIVATE_KEY) \
	  --rpc-url $(VAULTER_DEPLOYMENT_RPC_URL)
