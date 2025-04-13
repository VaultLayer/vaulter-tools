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
  const transactionInfo: {
    recipientAddress: string;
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

  // Request allowedChains and allowedRecipients along with maxAmount
  const policyParameters = await getPolicyParameters(
    pkpToolRegistryContract,
    pkpEthAddress,
    parentToolIpfsCid,
    delegateeAddress,
    ['maxAmount', 'allowedRecipients', 'allowedChains']
  );

  let maxAmount: any;
  let allowedRecipients: string[] = [];
  let allowedChains: string[] = [];

  console.log(`Retrieved policy parameters: ${JSON.stringify(policyParameters)}`);

  for (const parameter of policyParameters) {
    const value = ethers.utils.toUtf8String(parameter.value);

    switch (parameter.name) {
      case 'maxAmount':
        maxAmount = ethers.BigNumber.from(value);
        console.log(`Formatted maxAmount: ${maxAmount.toString()}`);
        break;
      case 'allowedRecipients':
        allowedRecipients = JSON.parse(value).map((addr: string) =>
          ethers.utils.getAddress(addr)
        );
        console.log(`Formatted allowedRecipients: ${allowedRecipients.join(', ')}`);
        break;
      case 'allowedChains':
        allowedChains = JSON.parse(value);
        console.log(`Formatted allowedChains: ${allowedChains.join(', ')}`);
        break;
    }
  }

  if (allowedRecipients.length > 0) {
    const recipient = ethers.utils.getAddress(transactionInfo.recipientAddress);
    console.log(`Checking if ${recipient} is an allowed recipient...`);

    if (!allowedRecipients.includes(recipient)) {
      throw new Error(
        `Recipient ${recipient} not allowed. Allowed recipients: ${allowedRecipients.join(', ')}`
      );
    }
  }

  // Check that the provided chain is allowed
  if (allowedChains.length > 0) {
    console.log(`Checking if ${transactionInfo.chain} is an allowed chain...`);

    if (!allowedChains.includes(transactionInfo.chain)) {
      throw new Error(
        `Chain ${transactionInfo.chain} not allowed. Allowed chains: ${allowedChains.join(', ')}`
      );
    }
  }

  if (maxAmount) {
    const valueToCheck = transactionInfo.value || '0';
    const valueBN = ethers.BigNumber.from(valueToCheck);
    console.log(
      `Checking if value ${valueBN.toString()} exceeds maxAmount ${maxAmount.toString()}...`
    );

    if (valueBN.gt(maxAmount)) {
      throw new Error(
        `Transaction value ${ethers.utils.formatUnits(
          valueBN
        )} exceeds max allowed ${ethers.utils.formatUnits(maxAmount)}`
      );
    }
  }

  console.log('Policy parameters validated');
})();
