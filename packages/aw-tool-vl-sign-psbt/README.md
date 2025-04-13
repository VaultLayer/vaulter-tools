# AW-Tool Sign PSBT Documentation

The `aw-tool-vl-sign-psbt` package enables Bitcoin PSBT (Partially Signed Bitcoin Transaction) signing using Lit Protocol's PKPs (Programmable Key Pairs). This tool allows secure transaction signing while enforcing policy-based controls.

---

## Files Overview (in src/lib)

### 1. **`ipfs.ts`**
Manages IPFS CIDs for different environments (development, testing, production).

#### Key Features:
- **Default CIDs**: Predefined CIDs for each environment
- **Dynamic Loading**: Runtime CID loading from `dist/ipfs.json`
- **Fallback Mechanism**: Uses default CIDs when needed

---

### 2. **`lit-action.ts`**
Implements the Lit Action logic for Bitcoin PSBT signing.

#### Key Features:
- **PKP Integration**: Fetches and validates PKP details
- **PSBT Processing**: Validates and signs PSBTs
- **Policy Enforcement**: Ensures transactions comply with defined policies
- **Network Validation**: Verifies Bitcoin network parameters
- **Output Validation**: Checks transaction outputs against policy rules

---

### 3. **`policy.ts`**
Defines the PSBT signing policy schema using Zod.

#### Key Features:
- **Policy Schema**: Validates:
  - `type`: Must be 'SignPSBT'
  - `version`: Policy version
  - `network`: Bitcoin network (mainnet/testnet)
  - `outputRules`: Allowed output patterns
- **Policy Encoding**: ABI encoding/decoding support

---

### 4. **`tool.ts`**
Configures the PSBT signing tool for different networks.

#### Key Features:
- **Parameter Schema**:
  - `pkpEthAddress`: PKP's Ethereum address
  - `psbtBase64`: Base64-encoded PSBT
  - `broadcast`: Optional boolean for transaction broadcasting
  - `isRedeemTx`: Optional boolean indicating if it's a redeem transaction
- **Network Support**: Mainnet and testnet configurations
- **Broadcasting**: Optional transaction broadcasting after signing

---

## Usage Example

```typescript
const tool = new SignPsbtTool();
const result = await tool.run({
  pkpEthAddress: "0x...",
  psbtBase64: "cHNidP8...",
  broadcast: true,
  isRedeemTx: false
});
```
