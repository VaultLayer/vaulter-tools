declare global {
  // Injected By Lit
  const Lit: any;
  const LitAuth: any;

  // Injected by build script
  const LIT_NETWORK: string;

  const ethers: {
    providers: {
      JsonRpcProvider: any;
    };
    utils: {
      Interface: any;
      parseUnits: any;
      formatUnits: any;
      formatEther: any;
      arrayify: any;
      keccak256: any;
      serializeTransaction: any;
      joinSignature: any;
      isHexString: any;
      getAddress: any;
      defaultAbiCoder: any;
      toUtf8Bytes: any;
      toUtf8String: any;
    };
    BigNumber: any;
    Contract: any;
  };
}

export * from './get-pkp-info';
export * from './network-config';
export * from './get-pkp-permissions-contract';
export * from './check-lit-auth-address-is-erc721-owner';
export * from './get-rpc-url';
export * from './get-pkp-tool-policies';
export * from './validate-pkp-tool-policies';
export * from './validate-policy-is-permitted';
export * from './decode-policy-parameters';
export * from './types';
export * from './check-erc721-is-not-collaterized';