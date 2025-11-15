"use client";

import { useState } from "react";
import { ethers } from "ethers";
import { useMetaMask } from "../contexts/MetaMaskContext";
import { useContract } from "../hooks/useContract";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import ConfirmModal from "./ConfirmModal";

interface Props {
  hash: string; // hash del documento recibido del FileUploader
}

// Componente DocumentSigner
export default function DocumentSigner({ hash }: Props) {
  // Contextos y hooks
  const { currentWallet, signMessage } = useMetaMask();
  const { storeDocumentHash } = useContract();
  // Estado del componente
  const [signature, setSignature] = useState("");
  const [loading, setLoading] = useState(false);
  const [openConfirmSign, setOpenConfirmSign] = useState(false);
  const [openConfirmStore, setOpenConfirmStore] = useState(false);

  // 1️ - Firmar el hash
  const handleSign = async () => {
    try {
      if (!currentWallet) {
        toast("Connect a wallet first.");
        return;
      }
      if (!hash) {
        toast("You must upload a file first.");
        return;
      }
      // firmamos mensaje en formato string (ethers lo maneja)
      const bytes = ethers.getBytes(hash);
      const sig = await signMessage(bytes);
      setSignature(sig);
      toast.success("Signature created successfully!");
      
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error(error.message);
      } else {
        console.error(error);
      }

      toast.error("Error signing document");
    }
  };

  // 2️ - Guardar en blockchain
  const handleStore = async () => {
    try {
      if (!signature) {
        toast("You must sign the document first.");
        return;
      }
      setLoading(true);

      const timestamp = Math.floor(Date.now() / 1000);
      if (!currentWallet) {
        throw new Error("No wallet connected");
      }

      const signerAddress = currentWallet.address;

      await storeDocumentHash(hash, timestamp, signature, signerAddress);

      toast.success("Document stored on blockchain!");
    } catch (error) {
      console.error(error);
      toast.error("Error storing document on blockchain");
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

      <div className="flex flex-col gap-4">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setOpenConfirmSign(true)}
          disabled={!hash}
          className="px-4 py-2 bg-blue-600 rounded text-white disabled:bg-gray-500 mt-4"
        >
          Sign Document
        </motion.button>

        {signature && (
          <div className="mt-4 text-green-400 break-all">
            <strong>Signature:</strong> {signature}
          </div>
        )}

        <motion.button
          whileHover={(!signature || loading) ? undefined : { scale: 1.03 }}
          whileTap={(!signature || loading) ? undefined : { scale: 0.97 }}
          onClick={() => setOpenConfirmStore(true)}
          disabled={!signature || loading}
          className="px-4 py-2 mt-4 bg-green-600 rounded text-white 
             disabled:bg-gray-500 disabled:cursor-not-allowed"
        >
          {loading ? "Storing..." : "Store on Blockchain"}
        </motion.button>
        <ConfirmModal
          open={openConfirmSign}
          title="Sign Document"
          message={`You are about to sign this document hash:\n\n${hash}\n\nDo you want to continue?`}
          onCancel={() => setOpenConfirmSign(false)}
          onConfirm={() => {
            setOpenConfirmSign(false);
            handleSign();
          }}
        />

        <ConfirmModal
          open={openConfirmStore}
          title="Store on Blockchain"
          message={`This will permanently store the signed document on the blockchain.\n\nProceed?`}
          onCancel={() => setOpenConfirmStore(false)}
          onConfirm={() => {
            setOpenConfirmStore(false);
            handleStore();
          }}
        />
      </div>
    </div>
  );
}
