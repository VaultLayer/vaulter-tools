# AW-Tool Contract Call Documentation

The `aw-tool-vl-call-contract` folder contains utilities for executing arbitrary EVM contract calls using Lit Protocol, with built-in security to prevent modifications to permission-related contracts.

---

## Files Overview (in src/lib)

### 1. **`ipfs.ts`**
Manages IPFS CIDs for different environments (development, testing, production).

#### Key Features:
- Handles CID mapping for each environment (`datil-dev`, `datil-test`, `datil`)
- Loads environment-specific CIDs from build output
- Provides fallback CIDs for reliability

---

### 2. **`lit-action.ts`**
Core logic for executing contract calls via Lit Actions.

#### Key Features:
- Retrieves PKP (Programmable Key Pair) information
- Validates contract calls against security policies
- Blocks calls to permission-related contracts
- Estimates transaction gas requirements
- Signs and broadcasts transactions
- Handles transaction receipts and confirmations

---

### 3. **`policy.ts`**
Defines security policies for contract calls.

#### Key Features:
- Validates allowed contract addresses
- Verifies function signatures
- Enforces value limits for transactions
- Implements policy encoding/decoding
- Uses Zod for type-safe validation

---

### 4. **`tool.ts`**
Main tool configuration and execution interface.

#### Key Features:
- Configures contract call parameters
- Validates input data and addresses
- Supports multiple EVM networks
- Integrates with policy validation
- Provides error handling and logging

---

## Usage Example

```typescript
const tool = new ContractCallTool({
    chain: "yellowstone",
    chainId: "175188",
    contractAddress: "0x...", // Target contract address
    functionAbi: [], // ABI of the function to call
    functionName: "exampleFunction", // Name of the function to call
    functionArgs: [] // Arguments for the function call
});

const receipt = await tool.execute();
```

Note: This tool can sign and broadcast arbitrary EVM contract calls, except calls to permission or tool registry contracts.
