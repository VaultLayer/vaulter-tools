# AW-Tool EVM Coin Transfer Documentation

The `aw-tool-vl-coin-transfer` package provides utilities for signing and broadcasting native coin transfers (like ETH, MATIC) on EVM networks using Lit Protocol.

---

## Files Overview (in src/lib)

### 1. **`ipfs.ts`**
Manages IPFS CIDs for different environments.

#### Key Features:
- **Environment CIDs**: Maintains CIDs for development, testing, and production.
- **Dynamic Loading**: Loads CIDs from build output when available.
- **Fallback System**: Uses default CIDs when build files are unavailable.

---

### 2. **`lit-action.ts`**
Core logic for signing native coin transfers using Lit Actions.

#### Key Features:
- **PKP Integration**: Retrieves PKP data from PubkeyRouter contract.
- **Policy Validation**: Ensures transfers comply with PKP Tool Registry policies.
- **Transaction Handling**: Creates, signs, and broadcasts native coin transfers.
- **Gas Management**: Estimates and applies appropriate gas parameters.

---

### 3. **`policy.ts`**
Defines validation schema for coin transfer policies.

#### Key Features:
- **Schema Definition**: Validates `maxAmount` and `allowedRecipients`.
- **Policy Encoding**: Handles ABI encoding/decoding of policy data.
- **Type Validation**: Uses Zod for runtime checks and TypeScript types.

---

### 4. **`tool.ts`**
Main tool configuration for different Lit networks.

#### Key Features:
- **Input Validation**: Verifies PKP addresses, amounts, and recipient addresses.
- **Network Support**: Configures tools for multiple Lit environments.
- **Policy Enforcement**: Integrates transfer policies with PKP permissions.
- **Transaction Builder**: Creates and validates native coin transfer transactions.

