import type { PolicyParameter, VaulterToolPolicyError } from '.';
import { ParameterType } from '.';

export type DecodedPolicyParams = {
  [paramName: string]: 
    | any      // for INT256, UINT256
    | boolean                // for BOOL
    | string                 // for ADDRESS, STRING, BYTES
    | string[]               // for any of the array types
};

/**
 * Decode an array of on‑chain policy parameters into a JS object.
 * @param parameters Array of { name, paramType, value } from on‑chain
 * @returns Either a decoded map or a VincentToolPolicyError
 */
export const decodePolicyParameters = (
  parameters: PolicyParameter[]
): VaulterToolPolicyError | DecodedPolicyParams => {
  const decoded: DecodedPolicyParams = {};

  for (const { name, paramType, value } of parameters) {
    try {
      switch (paramType) {
        case ParameterType.INT256:
          decoded[name] = ethers.utils.defaultAbiCoder.decode(['int256'], value)[0];
          break;

        case ParameterType.UINT256:
          decoded[name] = ethers.utils.defaultAbiCoder.decode(['uint256'], value)[0];
          break;

        case ParameterType.BOOL:
          decoded[name] = ethers.utils.defaultAbiCoder.decode(['bool'], value)[0];
          break;

        case ParameterType.ADDRESS:
          decoded[name] = ethers.utils.defaultAbiCoder.decode(['address'], value)[0];
          break;

        case ParameterType.STRING:
          decoded[name] = ethers.utils.defaultAbiCoder.decode(['string'], value)[0];
          break;

        case ParameterType.INT256_ARRAY:
          decoded[name] = ethers.utils.defaultAbiCoder.decode(['int256[]'], value)[0];
          break;

        case ParameterType.UINT256_ARRAY:
          decoded[name] = ethers.utils.defaultAbiCoder.decode(['uint256[]'], value)[0];
          break;

        case ParameterType.BOOL_ARRAY:
          decoded[name] = ethers.utils.defaultAbiCoder.decode(['bool[]'], value)[0];
          break;

        case ParameterType.ADDRESS_ARRAY:
          decoded[name] = ethers.utils.defaultAbiCoder.decode(['address[]'], value)[0];
          break;

        case ParameterType.STRING_ARRAY:
          decoded[name] = ethers.utils.defaultAbiCoder.decode(['string[]'], value)[0];
          break;

        case ParameterType.BYTES:
          // raw hex string
          decoded[name] = value;
          break;

        case ParameterType.BYTES_ARRAY:
          decoded[name] = ethers.utils.defaultAbiCoder.decode(['bytes[]'], value)[0];
          break;

        default:
          // unknown types: return raw hex
          decoded[name] = value;
      }
    } catch (err) {
      return {
        allow: false,
        details: [`Failed to decode parameter "${name}": ${(err as Error).message}`],
      };
    }
  }

  return decoded;
};
