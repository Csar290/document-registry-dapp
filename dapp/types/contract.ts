import { ethers } from "ethers";

/**
 * Representa un documento almacenado en el contrato.
 */
export interface DocumentInfo {
  hash: string;   
  timestamp: bigint;
  signer: string;  
  signature: string;   
}

export interface DocumentRegistryContract extends ethers.BaseContract {
  storeDocumentHash: (
    hash: string,
    timestamp: number,
    signature: string,
    signerAddress: string
  ) => Promise<ethers.TransactionResponse>;

  getDocumentInfo: (hash: string) => Promise<DocumentInfo>;
  verifyDocument: (hash: string, signer: string, sig: string) => Promise<boolean>;
  isDocumentStored: (hash: string) => Promise<boolean>;
  getDocumentCount: () => Promise<number>;
  getDocumentHashByIndex: (index: number) => Promise<string>;
}