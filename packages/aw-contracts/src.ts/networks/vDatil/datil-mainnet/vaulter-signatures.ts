/**
 * Generated Contract Method Signatures for Vaulter SDK
 * This file is auto-generated. DO NOT EDIT UNLESS YOU KNOW WHAT YOU'RE DOING.
 */

export const vaulterDiamondAddress = '0x5272C5B41C0F962c2E46e24A362a495858BB3b9E';

export const vaulterSignatures = {
  "VaulterUserFacet": {
    "address": "0x35e1dca5ded643dacd0614ea230dcf2b9a052f1c",
    "methods": {
      "permitAppVersion": {
        "type": "function",
        "name": "permitAppVersion",
        "inputs": [
          {
            "name": "pkpEthAddress",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "toolIpfsCids",
            "type": "string[]",
            "internalType": "string[]"
          },
          {
            "name": "policyIpfsCids",
            "type": "string[][]",
            "internalType": "string[][]"
          },
          {
            "name": "policyParameterNames",
            "type": "string[][][]",
            "internalType": "string[][][]"
          },
          {
            "name": "policyParameterValues",
            "type": "bytes[][][]",
            "internalType": "bytes[][][]"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      },
      "removeToolPolicyParameters": {
        "type": "function",
        "name": "removeToolPolicyParameters",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "pkpEthAddress",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "toolIpfsCids",
            "type": "string[]",
            "internalType": "string[]"
          },
          {
            "name": "policyIpfsCids",
            "type": "string[][]",
            "internalType": "string[][]"
          },
          {
            "name": "policyParameterNames",
            "type": "string[][][]",
            "internalType": "string[][][]"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      },
      "setToolPolicyParameters": {
        "type": "function",
        "name": "setToolPolicyParameters",
        "inputs": [
          {
            "name": "pkpEthAddress",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "toolIpfsCids",
            "type": "string[]",
            "internalType": "string[]"
          },
          {
            "name": "policyIpfsCids",
            "type": "string[][]",
            "internalType": "string[][]"
          },
          {
            "name": "policyParameterNames",
            "type": "string[][][]",
            "internalType": "string[][][]"
          },
          {
            "name": "policyParameterValues",
            "type": "bytes[][][]",
            "internalType": "bytes[][][]"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      },
      "unPermitAppVersion": {
        "type": "function",
        "name": "unPermitAppVersion",
        "inputs": [
          {
            "name": "pkpEthAddress",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      }
    },
    "events": [
      {
        "type": "event",
        "name": "AppVersionPermitted",
        "inputs": [
          {
            "name": "pkpEthAddress",
            "type": "address",
            "indexed": true,
            "internalType": "address"
          },
          {
            "name": "appId",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "AppVersionUnPermitted",
        "inputs": [
          {
            "name": "pkpEthAddress",
            "type": "address",
            "indexed": true,
            "internalType": "address"
          },
          {
            "name": "appId",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "ToolPolicyParameterRemoved",
        "inputs": [
          {
            "name": "pkpEthAddress",
            "type": "address",
            "indexed": true,
            "internalType": "address"
          },
          {
            "name": "appId",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "hashedToolIpfsCid",
            "type": "bytes32",
            "indexed": false,
            "internalType": "bytes32"
          },
          {
            "name": "hashedPolicyParameterName",
            "type": "bytes32",
            "indexed": false,
            "internalType": "bytes32"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "ToolPolicyParameterSet",
        "inputs": [
          {
            "name": "pkpEthAddress",
            "type": "address",
            "indexed": true,
            "internalType": "address"
          },
          {
            "name": "appId",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "hashedToolIpfsCid",
            "type": "bytes32",
            "indexed": false,
            "internalType": "bytes32"
          },
          {
            "name": "hashedPolicyParameterName",
            "type": "bytes32",
            "indexed": false,
            "internalType": "bytes32"
          }
        ],
        "anonymous": false
      }
    ],
    "errors": [
      {
        "type": "error",
        "name": "AppHasBeenDeleted",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "AppNotRegistered",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "AppVersionAlreadyPermitted",
        "inputs": [
          {
            "name": "pkpEthAddress",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "AppVersionNotEnabled",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "AppVersionNotPermitted",
        "inputs": [
          {
            "name": "pkpEthAddress",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "AppVersionNotRegistered",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "EmptyParameterName",
        "inputs": []
      },
      {
        "type": "error",
        "name": "EmptyParameterValue",
        "inputs": [
          {
            "name": "parameterName",
            "type": "string",
            "internalType": "string"
          }
        ]
      },
      {
        "type": "error",
        "name": "EmptyPolicyIpfsCid",
        "inputs": []
      },
      {
        "type": "error",
        "name": "EmptyToolIpfsCid",
        "inputs": []
      },
      {
        "type": "error",
        "name": "InvalidInput",
        "inputs": []
      },
      {
        "type": "error",
        "name": "NotAllRegisteredToolsProvided",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "NotPkpOwner",
        "inputs": [
          {
            "name": "pkpEthAddress",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "msgSender",
            "type": "address",
            "internalType": "address"
          }
        ]
      },
      {
        "type": "error",
        "name": "ParameterArrayLengthMismatch",
        "inputs": [
          {
            "name": "toolIndex",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "policyIndex",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "paramNamesLength",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "paramValuesLength",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "PolicyArrayLengthMismatch",
        "inputs": [
          {
            "name": "toolIndex",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "policiesLength",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "paramNamesLength",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "paramValuesLength",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "PolicyParameterNameNotRegisteredForAppVersion",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "toolIpfsCid",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "toolPolicyIpfsCid",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "policyParameterName",
            "type": "string",
            "internalType": "string"
          }
        ]
      },
      {
        "type": "error",
        "name": "ToolNotRegisteredForAppVersion",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "toolIpfsCid",
            "type": "string",
            "internalType": "string"
          }
        ]
      },
      {
        "type": "error",
        "name": "ToolPolicyNotRegisteredForAppVersion",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "toolIpfsCid",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "toolPolicyIpfsCid",
            "type": "string",
            "internalType": "string"
          }
        ]
      },
      {
        "type": "error",
        "name": "ToolsAndPoliciesLengthMismatch",
        "inputs": []
      }
    ]
  },
  "VaulterLitActionFacet": {
    "address": "0x84613ba919128aaea94d803770ce3a126f1d97c8",
    "methods": {
      "approveLitActions": {
        "type": "function",
        "name": "approveLitActions",
        "inputs": [
          {
            "name": "litActionIpfsCids",
            "type": "string[]",
            "internalType": "string[]"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      },
      "removeLitActionApprovals": {
        "type": "function",
        "name": "removeLitActionApprovals",
        "inputs": [
          {
            "name": "litActionIpfsCids",
            "type": "string[]",
            "internalType": "string[]"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      },
      "updateApprovedLitActionsManager": {
        "type": "function",
        "name": "updateApprovedLitActionsManager",
        "inputs": [
          {
            "name": "newManager",
            "type": "address",
            "internalType": "address"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      }
    },
    "events": [
      {
        "type": "event",
        "name": "ApprovedLitActionsManagerUpdated",
        "inputs": [
          {
            "name": "previousManager",
            "type": "address",
            "indexed": true,
            "internalType": "address"
          },
          {
            "name": "newManager",
            "type": "address",
            "indexed": true,
            "internalType": "address"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "LitActionApprovalRemoved",
        "inputs": [
          {
            "name": "litActionIpfsCidHash",
            "type": "bytes32",
            "indexed": true,
            "internalType": "bytes32"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "LitActionApproved",
        "inputs": [
          {
            "name": "litActionIpfsCidHash",
            "type": "bytes32",
            "indexed": true,
            "internalType": "bytes32"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "NewLitActionRegistered",
        "inputs": [
          {
            "name": "litActionIpfsCidHash",
            "type": "bytes32",
            "indexed": true,
            "internalType": "bytes32"
          }
        ],
        "anonymous": false
      }
    ],
    "errors": [
      {
        "type": "error",
        "name": "EmptyLitActionIpfsCid",
        "inputs": []
      },
      {
        "type": "error",
        "name": "EmptyLitActionIpfsCidsArray",
        "inputs": []
      },
      {
        "type": "error",
        "name": "InvalidApprovedLitActionsManager",
        "inputs": [
          {
            "name": "manager",
            "type": "address",
            "internalType": "address"
          }
        ]
      },
      {
        "type": "error",
        "name": "LitActionAlreadyApproved",
        "inputs": [
          {
            "name": "litActionIpfsCidHash",
            "type": "bytes32",
            "internalType": "bytes32"
          }
        ]
      },
      {
        "type": "error",
        "name": "LitActionAlreadyRegistered",
        "inputs": [
          {
            "name": "litActionIpfsCidHash",
            "type": "bytes32",
            "internalType": "bytes32"
          }
        ]
      },
      {
        "type": "error",
        "name": "LitActionNotApproved",
        "inputs": [
          {
            "name": "litActionIpfsCidHash",
            "type": "bytes32",
            "internalType": "bytes32"
          }
        ]
      },
      {
        "type": "error",
        "name": "LitActionNotRegistered",
        "inputs": [
          {
            "name": "litActionIpfsCidHash",
            "type": "bytes32",
            "internalType": "bytes32"
          }
        ]
      },
      {
        "type": "error",
        "name": "NotApprovedLitActionsManager",
        "inputs": [
          {
            "name": "caller",
            "type": "address",
            "internalType": "address"
          }
        ]
      }
    ]
  },
  "VaulterLitActionViewFacet": {
    "address": "0x76bff53f2e8fa36f2b88a0f21ccfc60586ab40a5",
    "methods": {
      "getAllApprovedLitActions": {
        "type": "function",
        "name": "getAllApprovedLitActions",
        "inputs": [],
        "outputs": [
          {
            "name": "litActionIpfsCids",
            "type": "string[]",
            "internalType": "string[]"
          }
        ],
        "stateMutability": "view"
      },
      "getApprovedLitActionsManager": {
        "type": "function",
        "name": "getApprovedLitActionsManager",
        "inputs": [],
        "outputs": [
          {
            "name": "manager",
            "type": "address",
            "internalType": "address"
          }
        ],
        "stateMutability": "view"
      },
      "getLitActionIpfsCidByHash": {
        "type": "function",
        "name": "getLitActionIpfsCidByHash",
        "inputs": [
          {
            "name": "litActionIpfsCidHash",
            "type": "bytes32",
            "internalType": "bytes32"
          }
        ],
        "outputs": [
          {
            "name": "",
            "type": "string",
            "internalType": "string"
          }
        ],
        "stateMutability": "view"
      },
      "isLitActionApproved": {
        "type": "function",
        "name": "isLitActionApproved",
        "inputs": [
          {
            "name": "litActionIpfsCid",
            "type": "string",
            "internalType": "string"
          }
        ],
        "outputs": [
          {
            "name": "isApproved",
            "type": "bool",
            "internalType": "bool"
          }
        ],
        "stateMutability": "view"
      }
    },
    "events": [],
    "errors": [
      {
        "type": "error",
        "name": "EmptyLitActionIpfsCid",
        "inputs": []
      },
      {
        "type": "error",
        "name": "LitActionHashNotFound",
        "inputs": [
          {
            "name": "litActionIpfsCidHash",
            "type": "bytes32",
            "internalType": "bytes32"
          }
        ]
      },
      {
        "type": "error",
        "name": "NoLitActionsApproved",
        "inputs": []
      },
      {
        "type": "error",
        "name": "NoLitActionsRegistered",
        "inputs": []
      }
    ]
  },
  "VaulterAppViewFacet": {
    "address": "0x8187b072ae4a9fe3d6b3fecef00c460cf19cf21c",
    "methods": {
      "getAppByDelegatee": {
        "type": "function",
        "name": "getAppByDelegatee",
        "inputs": [
          {
            "name": "delegatee",
            "type": "address",
            "internalType": "address"
          }
        ],
        "outputs": [
          {
            "name": "app",
            "type": "tuple",
            "internalType": "struct VaulterAppViewFacet.App",
            "components": [
              {
                "name": "id",
                "type": "uint256",
                "internalType": "uint256"
              },
              {
                "name": "name",
                "type": "string",
                "internalType": "string"
              },
              {
                "name": "description",
                "type": "string",
                "internalType": "string"
              },
              {
                "name": "isDeleted",
                "type": "bool",
                "internalType": "bool"
              },
              {
                "name": "deploymentStatus",
                "type": "uint8",
                "internalType": "enum VaulterAppStorage.DeploymentStatus"
              },
              {
                "name": "manager",
                "type": "address",
                "internalType": "address"
              },
              {
                "name": "latestVersion",
                "type": "uint256",
                "internalType": "uint256"
              },
              {
                "name": "delegatees",
                "type": "address[]",
                "internalType": "address[]"
              },
              {
                "name": "authorizedRedirectUris",
                "type": "string[]",
                "internalType": "string[]"
              }
            ]
          }
        ],
        "stateMutability": "view"
      },
      "getAppById": {
        "type": "function",
        "name": "getAppById",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ],
        "outputs": [
          {
            "name": "app",
            "type": "tuple",
            "internalType": "struct VaulterAppViewFacet.App",
            "components": [
              {
                "name": "id",
                "type": "uint256",
                "internalType": "uint256"
              },
              {
                "name": "name",
                "type": "string",
                "internalType": "string"
              },
              {
                "name": "description",
                "type": "string",
                "internalType": "string"
              },
              {
                "name": "isDeleted",
                "type": "bool",
                "internalType": "bool"
              },
              {
                "name": "deploymentStatus",
                "type": "uint8",
                "internalType": "enum VaulterAppStorage.DeploymentStatus"
              },
              {
                "name": "manager",
                "type": "address",
                "internalType": "address"
              },
              {
                "name": "latestVersion",
                "type": "uint256",
                "internalType": "uint256"
              },
              {
                "name": "delegatees",
                "type": "address[]",
                "internalType": "address[]"
              },
              {
                "name": "authorizedRedirectUris",
                "type": "string[]",
                "internalType": "string[]"
              }
            ]
          }
        ],
        "stateMutability": "view"
      },
      "getAppVersion": {
        "type": "function",
        "name": "getAppVersion",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "version",
            "type": "uint256",
            "internalType": "uint256"
          }
        ],
        "outputs": [
          {
            "name": "app",
            "type": "tuple",
            "internalType": "struct VaulterAppViewFacet.App",
            "components": [
              {
                "name": "id",
                "type": "uint256",
                "internalType": "uint256"
              },
              {
                "name": "name",
                "type": "string",
                "internalType": "string"
              },
              {
                "name": "description",
                "type": "string",
                "internalType": "string"
              },
              {
                "name": "isDeleted",
                "type": "bool",
                "internalType": "bool"
              },
              {
                "name": "deploymentStatus",
                "type": "uint8",
                "internalType": "enum VaulterAppStorage.DeploymentStatus"
              },
              {
                "name": "manager",
                "type": "address",
                "internalType": "address"
              },
              {
                "name": "latestVersion",
                "type": "uint256",
                "internalType": "uint256"
              },
              {
                "name": "delegatees",
                "type": "address[]",
                "internalType": "address[]"
              },
              {
                "name": "authorizedRedirectUris",
                "type": "string[]",
                "internalType": "string[]"
              }
            ]
          },
          {
            "name": "appVersion",
            "type": "tuple",
            "internalType": "struct VaulterAppViewFacet.AppVersion",
            "components": [
              {
                "name": "version",
                "type": "uint256",
                "internalType": "uint256"
              },
              {
                "name": "enabled",
                "type": "bool",
                "internalType": "bool"
              },
              {
                "name": "delegatedAgentPkps",
                "type": "address[]",
                "internalType": "address[]"
              },
              {
                "name": "tools",
                "type": "tuple[]",
                "internalType": "struct VaulterAppViewFacet.Tool[]",
                "components": [
                  {
                    "name": "toolIpfsCid",
                    "type": "string",
                    "internalType": "string"
                  },
                  {
                    "name": "policies",
                    "type": "tuple[]",
                    "internalType": "struct VaulterAppViewFacet.Policy[]",
                    "components": [
                      {
                        "name": "policyIpfsCid",
                        "type": "string",
                        "internalType": "string"
                      },
                      {
                        "name": "parameterNames",
                        "type": "string[]",
                        "internalType": "string[]"
                      },
                      {
                        "name": "parameterTypes",
                        "type": "uint8[]",
                        "internalType": "enum VaulterAppStorage.ParameterType[]"
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ],
        "stateMutability": "view"
      },
      "getAppsByManager": {
        "type": "function",
        "name": "getAppsByManager",
        "inputs": [
          {
            "name": "manager",
            "type": "address",
            "internalType": "address"
          }
        ],
        "outputs": [
          {
            "name": "appsWithVersions",
            "type": "tuple[]",
            "internalType": "struct VaulterAppViewFacet.AppWithVersions[]",
            "components": [
              {
                "name": "app",
                "type": "tuple",
                "internalType": "struct VaulterAppViewFacet.App",
                "components": [
                  {
                    "name": "id",
                    "type": "uint256",
                    "internalType": "uint256"
                  },
                  {
                    "name": "name",
                    "type": "string",
                    "internalType": "string"
                  },
                  {
                    "name": "description",
                    "type": "string",
                    "internalType": "string"
                  },
                  {
                    "name": "isDeleted",
                    "type": "bool",
                    "internalType": "bool"
                  },
                  {
                    "name": "deploymentStatus",
                    "type": "uint8",
                    "internalType": "enum VaulterAppStorage.DeploymentStatus"
                  },
                  {
                    "name": "manager",
                    "type": "address",
                    "internalType": "address"
                  },
                  {
                    "name": "latestVersion",
                    "type": "uint256",
                    "internalType": "uint256"
                  },
                  {
                    "name": "delegatees",
                    "type": "address[]",
                    "internalType": "address[]"
                  },
                  {
                    "name": "authorizedRedirectUris",
                    "type": "string[]",
                    "internalType": "string[]"
                  }
                ]
              },
              {
                "name": "versions",
                "type": "tuple[]",
                "internalType": "struct VaulterAppViewFacet.AppVersion[]",
                "components": [
                  {
                    "name": "version",
                    "type": "uint256",
                    "internalType": "uint256"
                  },
                  {
                    "name": "enabled",
                    "type": "bool",
                    "internalType": "bool"
                  },
                  {
                    "name": "delegatedAgentPkps",
                    "type": "address[]",
                    "internalType": "address[]"
                  },
                  {
                    "name": "tools",
                    "type": "tuple[]",
                    "internalType": "struct VaulterAppViewFacet.Tool[]",
                    "components": [
                      {
                        "name": "toolIpfsCid",
                        "type": "string",
                        "internalType": "string"
                      },
                      {
                        "name": "policies",
                        "type": "tuple[]",
                        "internalType": "struct VaulterAppViewFacet.Policy[]",
                        "components": [
                          {
                            "name": "policyIpfsCid",
                            "type": "string",
                            "internalType": "string"
                          },
                          {
                            "name": "parameterNames",
                            "type": "string[]",
                            "internalType": "string[]"
                          },
                          {
                            "name": "parameterTypes",
                            "type": "uint8[]",
                            "internalType": "enum VaulterAppStorage.ParameterType[]"
                          }
                        ]
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ],
        "stateMutability": "view"
      },
      "getAuthorizedRedirectUriByHash": {
        "type": "function",
        "name": "getAuthorizedRedirectUriByHash",
        "inputs": [
          {
            "name": "redirectUriHash",
            "type": "bytes32",
            "internalType": "bytes32"
          }
        ],
        "outputs": [
          {
            "name": "redirectUri",
            "type": "string",
            "internalType": "string"
          }
        ],
        "stateMutability": "view"
      },
      "getAuthorizedRedirectUrisByAppId": {
        "type": "function",
        "name": "getAuthorizedRedirectUrisByAppId",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ],
        "outputs": [
          {
            "name": "redirectUris",
            "type": "string[]",
            "internalType": "string[]"
          }
        ],
        "stateMutability": "view"
      },
      "getTotalAppCount": {
        "type": "function",
        "name": "getTotalAppCount",
        "inputs": [],
        "outputs": [
          {
            "name": "",
            "type": "uint256",
            "internalType": "uint256"
          }
        ],
        "stateMutability": "view"
      }
    },
    "events": [],
    "errors": [
      {
        "type": "error",
        "name": "AppHasBeenDeleted",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "AppNotRegistered",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "AppVersionNotRegistered",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "DelegateeNotRegistered",
        "inputs": [
          {
            "name": "delegatee",
            "type": "address",
            "internalType": "address"
          }
        ]
      },
      {
        "type": "error",
        "name": "NoAppsFoundForManager",
        "inputs": [
          {
            "name": "manager",
            "type": "address",
            "internalType": "address"
          }
        ]
      },
      {
        "type": "error",
        "name": "NoAuthorizedRedirectUrisFoundForApp",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "RedirectUriNotFound",
        "inputs": [
          {
            "name": "redirectUriHash",
            "type": "bytes32",
            "internalType": "bytes32"
          }
        ]
      },
      {
        "type": "error",
        "name": "ZeroAddressNotAllowed",
        "inputs": []
      }
    ]
  },
  "VaulterUserViewFacet": {
    "address": "0xee52e760a1c59eaae2dda18480dc5d6eacae13ba",
    "methods": {
      "getAllPermittedAppIdsForPkp": {
        "type": "function",
        "name": "getAllPermittedAppIdsForPkp",
        "inputs": [
          {
            "name": "pkpEthAddress",
            "type": "address",
            "internalType": "address"
          }
        ],
        "outputs": [
          {
            "name": "",
            "type": "uint256[]",
            "internalType": "uint256[]"
          }
        ],
        "stateMutability": "view"
      },
      "getAllRegisteredAgentPkps": {
        "type": "function",
        "name": "getAllRegisteredAgentPkps",
        "inputs": [
          {
            "name": "userAddress",
            "type": "address",
            "internalType": "address"
          }
        ],
        "outputs": [
          {
            "name": "",
            "type": "address[]",
            "internalType": "address[]"
          }
        ],
        "stateMutability": "view"
      },
      "getAllToolsAndPoliciesForApp": {
        "type": "function",
        "name": "getAllToolsAndPoliciesForApp",
        "inputs": [
          {
            "name": "pkpEthAddress",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ],
        "outputs": [
          {
            "name": "tools",
            "type": "tuple[]",
            "internalType": "struct VaulterUserViewFacet.ToolWithPolicies[]",
            "components": [
              {
                "name": "toolIpfsCid",
                "type": "string",
                "internalType": "string"
              },
              {
                "name": "policies",
                "type": "tuple[]",
                "internalType": "struct VaulterUserViewFacet.PolicyWithParameters[]",
                "components": [
                  {
                    "name": "policyIpfsCid",
                    "type": "string",
                    "internalType": "string"
                  },
                  {
                    "name": "parameters",
                    "type": "tuple[]",
                    "internalType": "struct VaulterUserViewFacet.PolicyParameter[]",
                    "components": [
                      {
                        "name": "name",
                        "type": "string",
                        "internalType": "string"
                      },
                      {
                        "name": "paramType",
                        "type": "uint8",
                        "internalType": "enum VaulterAppStorage.ParameterType"
                      },
                      {
                        "name": "value",
                        "type": "bytes",
                        "internalType": "bytes"
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ],
        "stateMutability": "view"
      },
      "getPermittedAppVersionForPkp": {
        "type": "function",
        "name": "getPermittedAppVersionForPkp",
        "inputs": [
          {
            "name": "pkpEthAddress",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ],
        "outputs": [
          {
            "name": "",
            "type": "uint256",
            "internalType": "uint256"
          }
        ],
        "stateMutability": "view"
      },
      "validateToolExecutionAndGetPolicies": {
        "type": "function",
        "name": "validateToolExecutionAndGetPolicies",
        "inputs": [
          {
            "name": "delegatee",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "pkpEthAddress",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "toolIpfsCid",
            "type": "string",
            "internalType": "string"
          }
        ],
        "outputs": [
          {
            "name": "validation",
            "type": "tuple",
            "internalType": "struct VaulterUserViewFacet.ToolExecutionValidation",
            "components": [
              {
                "name": "isPermitted",
                "type": "bool",
                "internalType": "bool"
              },
              {
                "name": "appId",
                "type": "uint256",
                "internalType": "uint256"
              },
              {
                "name": "appVersion",
                "type": "uint256",
                "internalType": "uint256"
              },
              {
                "name": "policies",
                "type": "tuple[]",
                "internalType": "struct VaulterUserViewFacet.PolicyWithParameters[]",
                "components": [
                  {
                    "name": "policyIpfsCid",
                    "type": "string",
                    "internalType": "string"
                  },
                  {
                    "name": "parameters",
                    "type": "tuple[]",
                    "internalType": "struct VaulterUserViewFacet.PolicyParameter[]",
                    "components": [
                      {
                        "name": "name",
                        "type": "string",
                        "internalType": "string"
                      },
                      {
                        "name": "paramType",
                        "type": "uint8",
                        "internalType": "enum VaulterAppStorage.ParameterType"
                      },
                      {
                        "name": "value",
                        "type": "bytes",
                        "internalType": "bytes"
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ],
        "stateMutability": "view"
      }
    },
    "events": [],
    "errors": [
      {
        "type": "error",
        "name": "AppHasBeenDeleted",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "AppNotRegistered",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "AppVersionNotRegistered",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "DelegateeNotAssociatedWithApp",
        "inputs": [
          {
            "name": "delegatee",
            "type": "address",
            "internalType": "address"
          }
        ]
      },
      {
        "type": "error",
        "name": "EmptyToolIpfsCid",
        "inputs": []
      },
      {
        "type": "error",
        "name": "InvalidAppId",
        "inputs": []
      },
      {
        "type": "error",
        "name": "InvalidPkpEthAddress",
        "inputs": []
      },
      {
        "type": "error",
        "name": "NoRegisteredPkpsFound",
        "inputs": [
          {
            "name": "userAddress",
            "type": "address",
            "internalType": "address"
          }
        ]
      },
      {
        "type": "error",
        "name": "PkpNotPermittedForAppVersion",
        "inputs": [
          {
            "name": "pkpEthAddress",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "PolicyParameterNotSetForPkp",
        "inputs": [
          {
            "name": "pkpEthAddress",
            "type": "address",
            "internalType": "address"
          },
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "policyIpfsCid",
            "type": "string",
            "internalType": "string"
          },
          {
            "name": "parameterName",
            "type": "string",
            "internalType": "string"
          }
        ]
      },
      {
        "type": "error",
        "name": "ZeroAddressNotAllowed",
        "inputs": []
      }
    ]
  },
  "VaulterAppFacet": {
    "address": "0x8da03aca65508989e717b8a82d12690f09641d30",
    "methods": {
      "addAuthorizedRedirectUri": {
        "type": "function",
        "name": "addAuthorizedRedirectUri",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "redirectUri",
            "type": "string",
            "internalType": "string"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      },
      "addDelegatee": {
        "type": "function",
        "name": "addDelegatee",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "delegatee",
            "type": "address",
            "internalType": "address"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      },
      "deleteApp": {
        "type": "function",
        "name": "deleteApp",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      },
      "enableAppVersion": {
        "type": "function",
        "name": "enableAppVersion",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "enabled",
            "type": "bool",
            "internalType": "bool"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      },
      "registerApp": {
        "type": "function",
        "name": "registerApp",
        "inputs": [
          {
            "name": "appInfo",
            "type": "tuple",
            "internalType": "struct VaulterAppFacet.AppInfo",
            "components": [
              {
                "name": "name",
                "type": "string",
                "internalType": "string"
              },
              {
                "name": "description",
                "type": "string",
                "internalType": "string"
              },
              {
                "name": "deploymentStatus",
                "type": "uint8",
                "internalType": "enum VaulterAppStorage.DeploymentStatus"
              },
              {
                "name": "authorizedRedirectUris",
                "type": "string[]",
                "internalType": "string[]"
              },
              {
                "name": "delegatees",
                "type": "address[]",
                "internalType": "address[]"
              }
            ]
          },
          {
            "name": "versionTools",
            "type": "tuple",
            "internalType": "struct VaulterAppFacet.AppVersionTools",
            "components": [
              {
                "name": "toolIpfsCids",
                "type": "string[]",
                "internalType": "string[]"
              },
              {
                "name": "toolPolicies",
                "type": "string[][]",
                "internalType": "string[][]"
              },
              {
                "name": "toolPolicyParameterNames",
                "type": "string[][][]",
                "internalType": "string[][][]"
              },
              {
                "name": "toolPolicyParameterTypes",
                "type": "uint8[][][]",
                "internalType": "enum VaulterAppStorage.ParameterType[][][]"
              }
            ]
          }
        ],
        "outputs": [
          {
            "name": "newAppId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "newAppVersion",
            "type": "uint256",
            "internalType": "uint256"
          }
        ],
        "stateMutability": "nonpayable"
      },
      "registerNextAppVersion": {
        "type": "function",
        "name": "registerNextAppVersion",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "versionTools",
            "type": "tuple",
            "internalType": "struct VaulterAppFacet.AppVersionTools",
            "components": [
              {
                "name": "toolIpfsCids",
                "type": "string[]",
                "internalType": "string[]"
              },
              {
                "name": "toolPolicies",
                "type": "string[][]",
                "internalType": "string[][]"
              },
              {
                "name": "toolPolicyParameterNames",
                "type": "string[][][]",
                "internalType": "string[][][]"
              },
              {
                "name": "toolPolicyParameterTypes",
                "type": "uint8[][][]",
                "internalType": "enum VaulterAppStorage.ParameterType[][][]"
              }
            ]
          }
        ],
        "outputs": [
          {
            "name": "newAppVersion",
            "type": "uint256",
            "internalType": "uint256"
          }
        ],
        "stateMutability": "nonpayable"
      },
      "removeAuthorizedRedirectUri": {
        "type": "function",
        "name": "removeAuthorizedRedirectUri",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "redirectUri",
            "type": "string",
            "internalType": "string"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      },
      "removeDelegatee": {
        "type": "function",
        "name": "removeDelegatee",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "delegatee",
            "type": "address",
            "internalType": "address"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      },
      "updateAppDeploymentStatus": {
        "type": "function",
        "name": "updateAppDeploymentStatus",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "deploymentStatus",
            "type": "uint8",
            "internalType": "enum VaulterAppStorage.DeploymentStatus"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      },
      "updateAppDescription": {
        "type": "function",
        "name": "updateAppDescription",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "newDescription",
            "type": "string",
            "internalType": "string"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      },
      "updateAppName": {
        "type": "function",
        "name": "updateAppName",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "newName",
            "type": "string",
            "internalType": "string"
          }
        ],
        "outputs": [],
        "stateMutability": "nonpayable"
      }
    },
    "events": [
      {
        "type": "event",
        "name": "AppDeleted",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "AppDeploymentStatusUpdated",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "deploymentStatus",
            "type": "uint8",
            "indexed": true,
            "internalType": "uint8"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "AppDescriptionUpdated",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "newDescription",
            "type": "string",
            "indexed": false,
            "internalType": "string"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "AppEnabled",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "enabled",
            "type": "bool",
            "indexed": true,
            "internalType": "bool"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "AppNameUpdated",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "newName",
            "type": "string",
            "indexed": false,
            "internalType": "string"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "AuthorizedRedirectUriAdded",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "hashedRedirectUri",
            "type": "bytes32",
            "indexed": true,
            "internalType": "bytes32"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "AuthorizedRedirectUriRemoved",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "hashedRedirectUri",
            "type": "bytes32",
            "indexed": true,
            "internalType": "bytes32"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "DelegateeAdded",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "delegatee",
            "type": "address",
            "indexed": true,
            "internalType": "address"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "DelegateeRemoved",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "delegatee",
            "type": "address",
            "indexed": true,
            "internalType": "address"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "NewAppRegistered",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "manager",
            "type": "address",
            "indexed": true,
            "internalType": "address"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "NewAppVersionRegistered",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "indexed": true,
            "internalType": "uint256"
          },
          {
            "name": "manager",
            "type": "address",
            "indexed": true,
            "internalType": "address"
          }
        ],
        "anonymous": false
      },
      {
        "type": "event",
        "name": "NewLitActionRegistered",
        "inputs": [
          {
            "name": "litActionIpfsCidHash",
            "type": "bytes32",
            "indexed": true,
            "internalType": "bytes32"
          }
        ],
        "anonymous": false
      }
    ],
    "errors": [
      {
        "type": "error",
        "name": "AppAlreadyInRequestedDeploymentStatus",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "deploymentStatus",
            "type": "uint8",
            "internalType": "uint8"
          }
        ]
      },
      {
        "type": "error",
        "name": "AppHasBeenDeleted",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "AppNotRegistered",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "AppVersionAlreadyInRequestedState",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "enabled",
            "type": "bool",
            "internalType": "bool"
          }
        ]
      },
      {
        "type": "error",
        "name": "AppVersionHasDelegatedAgents",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "AppVersionNotRegistered",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "appVersion",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "CannotRemoveLastRedirectUri",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "DelegateeAlreadyRegisteredToApp",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "delegatee",
            "type": "address",
            "internalType": "address"
          }
        ]
      },
      {
        "type": "error",
        "name": "DelegateeNotRegisteredToApp",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "delegatee",
            "type": "address",
            "internalType": "address"
          }
        ]
      },
      {
        "type": "error",
        "name": "EmptyAppDescriptionNotAllowed",
        "inputs": []
      },
      {
        "type": "error",
        "name": "EmptyAppNameNotAllowed",
        "inputs": []
      },
      {
        "type": "error",
        "name": "EmptyParameterNameNotAllowed",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "toolIndex",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "policyIndex",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "paramIndex",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "EmptyPolicyIpfsCidNotAllowed",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "toolIndex",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "EmptyRedirectUriNotAllowed",
        "inputs": []
      },
      {
        "type": "error",
        "name": "EmptyToolIpfsCidNotAllowed",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "toolIndex",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "NoRedirectUrisProvided",
        "inputs": []
      },
      {
        "type": "error",
        "name": "NoToolsProvided",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "NotAppManager",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "msgSender",
            "type": "address",
            "internalType": "address"
          }
        ]
      },
      {
        "type": "error",
        "name": "ParameterArrayLengthMismatch",
        "inputs": [
          {
            "name": "toolIndex",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "policyIndex",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "paramNamesLength",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "paramTypesLength",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "PolicyArrayLengthMismatch",
        "inputs": [
          {
            "name": "toolIndex",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "policiesLength",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "paramNamesLength",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "paramTypesLength",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "RedirectUriAlreadyAuthorizedForApp",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "redirectUri",
            "type": "string",
            "internalType": "string"
          }
        ]
      },
      {
        "type": "error",
        "name": "RedirectUriNotRegisteredToApp",
        "inputs": [
          {
            "name": "appId",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "redirectUri",
            "type": "string",
            "internalType": "string"
          }
        ]
      },
      {
        "type": "error",
        "name": "ToolArrayDimensionMismatch",
        "inputs": [
          {
            "name": "toolsLength",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "policiesLength",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "paramNamesLength",
            "type": "uint256",
            "internalType": "uint256"
          },
          {
            "name": "paramTypesLength",
            "type": "uint256",
            "internalType": "uint256"
          }
        ]
      },
      {
        "type": "error",
        "name": "ZeroAddressDelegateeNotAllowed",
        "inputs": []
      }
    ]
  }
} as const;