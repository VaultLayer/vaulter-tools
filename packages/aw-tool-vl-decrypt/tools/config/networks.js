/**
 * Network configurations for building and deploying Lit Actions
 */
module.exports = {
  'datil-dev': {
    pkpToolRegistryChain: 'coreDao',
    pkpToolRegistryAddress: '0xa286D213Cb6e12D81Ca92b714412d1CFa4579F0C',
    litNetwork: 'datil-dev',
    outputFiles: [
      'deployed-lit-action-datil-dev.js',
      'deployed-lit-action-policy-datil-dev.js',
    ],
  },
  'datil-test': {
    pkpToolRegistryChain: 'coreDao',
    pkpToolRegistryAddress: '0xa286D213Cb6e12D81Ca92b714412d1CFa4579F0C',
    litNetwork: 'datil-test',
    outputFiles: [
      'deployed-lit-action-datil-test.js',
      'deployed-lit-action-policy-datil-test.js',
    ],
  },
  datil: {
    pkpToolRegistryChain: 'coreDao',
    pkpToolRegistryAddress: '0xa286D213Cb6e12D81Ca92b714412d1CFa4579F0C',
    litNetwork: 'datil',
    outputFiles: [
      'deployed-lit-action-datil.js',
      'deployed-lit-action-policy-datil.js',
    ],
  },
};
