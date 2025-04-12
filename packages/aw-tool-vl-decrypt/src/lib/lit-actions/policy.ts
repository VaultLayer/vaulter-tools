import {
  checkLitAuthAddressIsDelegatee,
  getPkpToolRegistryContract,
  getPolicyParameters,
} from '@lit-protocol/aw-tool';

declare global {
  // Required Inputs
  const parentToolIpfsCid: string;
  const pkpToolRegistryContractAddress: string;
  const pkpToolRegistryContractChain: string;
  const pkpEthAddress: string;
  const delegateeAddress: string;
  const toolParameters: {
    secretPrefix: string;
  };
}

(async () => {
  const pkpToolRegistryContract = await getPkpToolRegistryContract(
    pkpToolRegistryContractAddress,
    pkpToolRegistryContractChain
  );

  const isDelegatee = await checkLitAuthAddressIsDelegatee(
    pkpToolRegistryContract,
    pkpEthAddress
  );
  if (!isDelegatee) {
    throw new Error(
      `Session signer ${ethers.utils.getAddress(
        LitAuth.authSigAddress
      )} is not a delegatee for PKP ${pkpEthAddress}`
    );
  }

  // Get allowed prefixes from policy parameters
  const policyParameters = await getPolicyParameters(
    pkpToolRegistryContract,
    pkpEthAddress,
    parentToolIpfsCid,
    delegateeAddress,
    ['allowedPrefixes']
  );

  // Extract and parse allowedPrefixes
  const allowedPrefixesParam = policyParameters.find(
    (p: { name: string; value: Uint8Array }) => p.name === 'allowedPrefixes'
  );
  if (!allowedPrefixesParam) {
    throw new Error('No allowedPrefixes parameter found in policy');
  }

  const allowedPrefixes: string[] = JSON.parse(
    ethers.utils.toUtf8String(allowedPrefixesParam.value)
  );
  if (!allowedPrefixes.length) {
    throw new Error('No allowed prefixes defined in policy');
  }

  // Check if secretPrefix starts with any allowed prefix
  const secretPrefixHasAllowedPrefix = allowedPrefixes.some((prefix) =>
    toolParameters.secretPrefix.startsWith(prefix)
  );

  if (!secretPrefixHasAllowedPrefix) {
    throw new Error(
      `Secret prefix must start with one of these prefixes: ${allowedPrefixes.join(
        ', '
      )}`
    );
  }

  console.log('Secret prefix prefix validated successfully');
})();