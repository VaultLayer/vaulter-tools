import { abiToSignatures } from './utils/abiToSignatures';
import { abiToTypeAssertions } from './utils/abiToTypeAssertions';

const targetAndOutputDir = [
  {
    target:
      './broadcast/DeployVaulterDiamond.sol/1116/run-latest.json',
    outputDir: './src.ts/networks/vDatil/datil-mainnet',
  },

  // ... other networks
  // {
  //   target: './broadcast/DeployVaulterDiamond.sol/175188/deployToNaga-latest.json',
  //   outputDir: './networks/vNaga/naga-mainnet'
  // }
];

targetAndOutputDir.forEach(({ target, outputDir }) => {
  console.log(`Generating signatures for ${target} to ${outputDir}`);
  abiToSignatures(target, outputDir);
  abiToTypeAssertions(target, outputDir);
});
