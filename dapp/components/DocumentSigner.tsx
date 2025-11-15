"use client";

import { useState } from "react";
import { ethers } from "ethers";
import { useMetaMask } from "../contexts/MetaMaskContext";
import { useContract } from "../hooks/useContract";
//import { toast } from "sonner"; // Opcional si quieres notificaciones bonitas

interface Props {
  hash: string;            // hash del documento recibido del FileUploader
}

export default function DocumentSigner({ hash }: Props) {
  const { currentWallet, signMessage } = useMetaMask();
  const { storeDocumentHash } = useContract();

  const [signature, setSignature] = useState("");
  const [loading, setLoading] = useState(false);

  // 1️ - Firmar el hash
  const handleSign = async () => {
    try {
      if (!currentWallet) {
        alert("Connect a wallet first.");
        return;
      }

      if (!hash) {
        alert("You must upload a file first.");
        return;
      }

      const confirmSign = window.confirm(`
        You are about to sign the following document hash:

        ${hash}

        Do you want to continue?
      `);

      if (!confirmSign) return;

      // firmamos mensaje en formato string (ethers lo maneja)
      const bytes = ethers.getBytes(hash);
      const sig = await signMessage(bytes);
      setSignature(sig);

      alert("Signature created successfully!");
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error(error.message);
      } else {
        console.error(error);
      }

      alert("Error signing document");
    }
  };

  // 2️ - Guardar en blockchain
  const handleStore = async () => {
    try {
      if (!signature) {
        alert("You must sign the document first.");
        return;
      }

      const confirmStore = window.confirm(`
        You are about to store the document on the blockchain.
        This will cost gas (fake on Anvil).
        
        Continue?
      `);

      if (!confirmStore) return;
      setLoading(true);

      const timestamp = Math.floor(Date.now() / 1000);
      if (!currentWallet) {
        throw new Error("No wallet connected");
      }

      const signerAddress = currentWallet.address;


      await storeDocumentHash(hash, timestamp, signature, signerAddress);

      alert("Document stored on blockchain!");
    } catch (error) {
      console.error(error);
      alert("Error storing document on blockchain");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 mt-4 border rounded-xl bg-gray-900/40 backdrop-blur">
      <h2 className="text-xl font-semibold text-white mb-3">Document Signer</h2>

      <div className="text-gray-300 mb-3 break-all">
        <strong>Hash:</strong> {hash || "No file selected"}
      </div>

      <button
        onClick={handleSign}
        className="px-4 py-2 bg-blue-600 rounded text-white disabled:bg-gray-500"
        disabled={!hash}
      >
        Sign Document
      </button>

      {signature && (
        <div className="mt-4 text-green-400 break-all">
          <strong>Signature:</strong> {signature}
        </div>
      )}

      <button
        onClick={handleStore}
        className="px-4 py-2 mt-4 bg-green-600 rounded text-white disabled:bg-gray-500"
        disabled={!signature || loading}
      >
        {loading ? "Storing..." : "Store on Blockchain"}
      </button>
    </div>
  );
}
