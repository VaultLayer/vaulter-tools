#!/usr/bin/env bash
set -euo pipefail

# ─── LOAD .env ────────────────────────────────────────────────────────
if [ -f .env ]; then
  set -o allexport
  source .env
  set +o allexport
fi

# require the single V2 API key for public chains
if [ -z "${ETHERSCAN_API_KEY:-}" ]; then
  echo "Error: ETHERSCAN_API_KEY must be set (single key for all Etherscan‐compatible chains)" >&2
  exit 1
fi

NETWORKS=(coredao arbitrum bsc avalanche base optimism)

for NET in "${NETWORKS[@]}"; do
  UPPER="${NET^^}"
  CHAIN_ID_VAR="${UPPER}_CHAIN_ID"
  ADDR_VAR="VAULTER_DIAMOND_ADDRESS_${UPPER}"

  CHAIN_ID="${!CHAIN_ID_VAR:-}"
  ADDRESS="${!ADDR_VAR:-}"

  if [ -z "$CHAIN_ID" ] || [ -z "$ADDRESS" ]; then
    echo "⏭  Skipping $NET: \$${CHAIN_ID_VAR} or \$${ADDR_VAR} not set"
    continue
  fi

  echo
  echo "=== Verifying on $NET (chain-id=$CHAIN_ID) ==="
  echo "Contract: $ADDRESS"

  if [ "$NET" = "coredao" ]; then
    # CoreDAO custom endpoint
    if [ -z "${COREDAO_VERIFY_URL:-}" ] || [ -z "${COREDAO_ETHERSCAN_API_KEY:-}" ]; then
      echo "⚠️  Skipping CoreDAO: COREDAO_VERIFY_URL or COREDAO_ETHERSCAN_API_KEY not set"
      continue
    fi

    echo "→ Using CoreScan v2 at $COREDAO_VERIFY_URL"
    if forge verify-contract \
         --chain-id "$CHAIN_ID" \
         --verifier custom \
         --verifier-url "$COREDAO_VERIFY_URL" \
         --verifier-api-key "$COREDAO_ETHERSCAN_API_KEY" \
         "$ADDRESS" src/VaulterDiamond.sol:VaulterDiamond \
         --watch; then
      echo "✔️  CoreDAO Verified"
    else
      echo "⚠️  CoreDAO verification failed, moving on"
      continue
    fi

  else
    # All other chains use the unified Etherscan V2 key
    echo "→ Using Etherscan V2 with ETHERSCAN_API_KEY"
    if forge verify-contract \
         --chain-id "$CHAIN_ID" \
         --verifier etherscan \
         --etherscan-api-key "$ETHERSCAN_API_KEY" \
         "$ADDRESS" src/VaulterDiamond.sol:VaulterDiamond \
         --watch; then
      echo "✔️  Verified on $NET"
    else
      echo "⚠️  Verification failed on $NET, moving on"
      continue
    fi
  fi
done

echo
echo "🎉  All done!"
