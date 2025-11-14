import { ethers } from "ethers";
import { useMetaMask } from "../contexts/MetaMaskContext";
import contractABI from "../utils/DocumentRegistryABI.json";
import { DocumentRegistryContract } from "../types/contract";

export function useContract() {
  const { provider, getSigner } = useMetaMask();

  //La dirección del contrato desplegado (guardada en .env.local).
  const address = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as string;
  //Se crea una instancia del contrato usando
  const contract = new ethers.Contract(address, contractABI.abi, provider) as unknown as DocumentRegistryContract;

  // Almacenar documento
  // En la blockchain, esto guarda el documento firmado y su hash.
  const storeDocumentHash = async (
    hash: string,
    timestamp: number,
    signature: string,
    signerAddress: string
  ) => {
    const signer = await getSigner();
    const tx = await (contract.connect(signer) as unknown as DocumentRegistryContract)
    .storeDocumentHash(hash, timestamp, signature, signerAddress);
    await tx.wait();
  };

  // Obtener información
  //Devuelve la información completa almacenada para un hash
  const getDocumentInfo = async (hash: string) => {
    return await contract.getDocumentInfo(hash);
  };

  // Verificar documento
  // Llama la función de verificación del contrato y retorna si el documento es válido o no.
  const verifyDocument = async (
    hash: string,
    signerAddress: string,
    signature: string
  ) => {
    return await contract.verifyDocument(hash, signerAddress, signature);
  };

  // Comprobar existencia
  const isDocumentStored = async (hash: string) => {
    return await contract.isDocumentStored(hash);
  };

  // Total de documentos
  const getDocumentCount = async () => {
    return await contract.getDocumentCount();
  };

  // Hash por índice
  const getDocumentHashByIndex = async (i: number) => {
    return await contract.getDocumentHashByIndex(i);
  };

  return {
    storeDocumentHash,
    getDocumentInfo,
    verifyDocument,
    isDocumentStored,
    getDocumentCount,
    getDocumentHashByIndex,
  };
}