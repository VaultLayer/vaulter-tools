export async function checkToolStatusFromRegistry(
    pkpToolRegistryContract: any,
    pkpEthAddress: string,
    delegateeAddress: string,
    toolIpfsCid: string
  ): Promise<{ isPermitted: boolean; isEnabled: boolean }> {
    try {
      // Call the contract function which returns a tuple [isPermitted, isEnabled]
      const [isPermitted, isEnabled]: [boolean, boolean] =
        await pkpToolRegistryContract.isToolPermittedForDelegatee(
          pkpEthAddress,
          toolIpfsCid,
          delegateeAddress
        );
  
      // Check if the delegatee is permitted to use the tool
      if (!isPermitted) {
        throw new Error(
          `Delegatee ${delegateeAddress} is not permitted to use tool ${toolIpfsCid} on PKP ${pkpEthAddress}.`
        );
      }
  
      // Check if the tool is enabled for use
      if (!isEnabled) {
        throw new Error(
          `Tool ${toolIpfsCid} is not enabled on PKP ${pkpEthAddress}.`
        );
      }
  
      // If both checks pass, return the status.
      return { isPermitted, isEnabled };
    } catch (error: any) {
      // Rethrow with additional context
      throw new Error(
        `Error checking permission for tool ${toolIpfsCid}: ${error.message}`
      );
    }
  }
  