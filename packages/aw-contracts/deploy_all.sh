#!/usr/bin/env bash
set -euo pipefail

# ─── LOAD .env ────────────────────────────────────────────────────────
if [ -f .env ]; then
  set -o allexport
  source .env
  set +o allexport
fi

NETWORKS=(coredao arbitrum bsc avalanche base optimism)

# require jq for parsing
if ! command -v jq &>/dev/null; then
  echo "Error: this script requires 'jq'. Install it and re-run." >&2
  exit 1
fi

# make a folder for logs
mkdir -p logs

for NET in "${NETWORKS[@]}"; do
  UPPER="${NET^^}"
  RPC_VAR="${UPPER}_RPC_URL"
  RPC_URL="${!RPC_VAR:-}"

  if [ -z "$RPC_URL" ]; then
    echo "⏭ Skipping $NET: \$$RPC_VAR not set"
    continue
  fi

  echo
  echo "=== Deploying VaulterDiamond to $NET @ $RPC_URL ==="
  echo "→ Using Foundry profile: $NET"

  LOGFILE="logs/deploy_${NET}_$(date +%Y%m%d%H%M%S).log"
  echo "→ Capturing full output to $LOGFILE"

  # run the script, silencing warnings but writing all to LOGFILE
  if FOUNDRY_SILENT=1 \
     FOUNDRY_PROFILE=$NET \
     forge script \
       script/DeployVaulterDiamond.sol:DeployVaulterDiamond \
       --broadcast \
       --rpc-url "$RPC_URL" \
       --private-key "$VAULTER_DEPLOYER_PRIVATE_KEY" \
       --json \
     > "$LOGFILE" 2>&1; then

    echo "✅ forge script finished without error"
    # extract the first contract_address (your Diamond)
    ADDR=$(grep -m1 '"contract_address"' "$LOGFILE" \
           | jq -r '.contract_address')

    if [ -z "$ADDR" ] || [ "$ADDR" = "null" ]; then
      echo "‼️  Could not parse deployed Diamond address for $NET"
      echo "  See full log: $LOGFILE"
      exit 1
    fi

    echo "✔️  Diamond deployed at: $ADDR"
    # update .env
    sed -i "/^VAULTER_DIAMOND_ADDRESS_${UPPER}=/d" .env
    printf "VAULTER_DIAMOND_ADDRESS_%s=%s\n" "$UPPER" "$ADDR" >> .env
    echo "✅  .env updated: VAULTER_DIAMOND_ADDRESS_${UPPER}=$ADDR"

  else
    echo "❌ Deployment FAILED on $NET"
    echo "  Check log for details: $LOGFILE"
    exit 1
  fi
done

echo
echo "🎉 All done!"
