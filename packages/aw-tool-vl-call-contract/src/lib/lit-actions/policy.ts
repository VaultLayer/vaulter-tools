import {
  checkLitAuthAddressIsDelegatee,
  getPolicyParameters,
  getPkpToolRegistryContract,
} from '@lit-protocol/aw-tool';

declare global {
  const parentToolIpfsCid: string;
  const pkpToolRegistryContractChain: string;
  const pkpEthAddress: string;
  const delegateeAddress: string;
  const contractInfo: {
    contractAddress: string;
    functionAbi: string;
    functionName: string;
    functionArgs: any[];
    value?: string;
    chain: string; // New chain parameter
  };
}

(async () => {
  const pkpToolRegistryContract = await getPkpToolRegistryContract(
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

  // Request allowedChains along with the other policy parameters
  const policyParameters = await getPolicyParameters(
    pkpToolRegistryContract,
    pkpEthAddress,
    parentToolIpfsCid,
    delegateeAddress,
    ['maxAmount', 'allowedContracts', 'allowedFunctions', 'allowedChains']
  );

  let maxAmount: any;
  let allowedContracts: string[] = [];
  let allowedFunctions: string[] = [];
  let allowedChains: string[] = []; // New allowedChains variable

  console.log(`Retrieved policy parameters: ${JSON.stringify(policyParameters)}`);

  for (const parameter of policyParameters) {
    const value = ethers.utils.toUtf8String(parameter.value);

    switch (parameter.name) {
      case 'maxAmount':
        maxAmount = ethers.BigNumber.from(value);
        console.log(`Formatted maxAmount: ${maxAmount.toString()}`);
        break;
      case 'allowedContracts':
        allowedContracts = JSON.parse(value).map((addr: string) =>
          ethers.utils.getAddress(addr)
        );
        console.log(`Formatted allowedContracts: ${allowedContracts.join(', ')}`);
        break;
      case 'allowedFunctions':
        allowedFunctions = JSON.parse(value);
        console.log(`Formatted allowedFunctions: ${allowedFunctions.join(', ')}`);
        break;
      case 'allowedChains':
        allowedChains = JSON.parse(value);
        console.log(`Formatted allowedChains: ${allowedChains.join(', ')}`);
        break;
    }
  }

  if (allowedContracts.length > 0) {
    const userContract = ethers.utils.getAddress(contractInfo.contractAddress);
    console.log(`Checking if ${userContract} is an allowed contract...`);

    if (!allowedContracts.includes(userContract)) {
      throw new Error(
        `Contract ${userContract} not allowed. Allowed contracts: ${allowedContracts.join(', ')}`
      );
    }
  }

  if (allowedFunctions.length > 0) {
    console.log(`Checking if ${contractInfo.functionName} is an allowed function...`);

    if (!allowedFunctions.includes(contractInfo.functionName)) {
      throw new Error(
        `Function ${contractInfo.functionName} not allowed. Allowed functions: ${allowedFunctions.join(', ')}`
      );
    }
  }

  // New check: ensure the provided chain is allowed
  if (allowedChains.length > 0) {
    console.log(`Checking if ${contractInfo.chain} is an allowed chain...`);

    if (!allowedChains.includes(contractInfo.chain)) {
      throw new Error(
        `Chain ${contractInfo.chain} not allowed. Allowed chains: ${allowedChains.join(', ')}`
      );
    }
  }

  if (maxAmount) {
    const valueToCheck = contractInfo.value || '0';
    const valueBN = ethers.BigNumber.from(valueToCheck);
    console.log(`Checking if value ${valueBN.toString()} exceeds maxAmount ${maxAmount.toString()}...`);

    if (valueBN.gt(maxAmount)) {
      throw new Error(
        `Transaction value ${ethers.utils.formatUnits(valueBN)} exceeds max allowed ${ethers.utils.formatUnits(maxAmount)}`
      );
    }
  }

  console.log('Policy parameters validated');
})();
