export interface VaulterToolSuccess {
    status: 'success';
    details: string[];
}

export interface VaulterToolError {
    status: 'error';
    details: string[];
}

export type VaulterToolResponse = VaulterToolSuccess | VaulterToolError;

export interface VaulterToolPolicySuccess {
    allow: true;
    details: string[];
}

export interface VaulterToolPolicyError {
    allow: false;
    details: string[];
}

export type VaulterToolPolicyResponse = VaulterToolPolicySuccess | VaulterToolPolicyError;
