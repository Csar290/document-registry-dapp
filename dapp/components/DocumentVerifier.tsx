"use client";

import { useState } from "react";
import { useContract } from "../hooks/useContract";
import { DocumentInfo } from "../types/Document";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import FileUploader from "./FileUploader";

// Componente DocumentVerifier
export default function DocumentVerifier() {
  // Contextos y hooks
  const { isDocumentStored, getDocumentInfo, verifyDocument } = useContract();

  // Estado del componente
  const [hash, setHash] = useState<string>("");
  const [expectedSigner, setExpectedSigner] = useState<string>("");
  const [result, setResult] = useState<null | "valid" | "invalid">(null);
  const [loading, setLoading] = useState(false);

  // 1️ - Hash ya viene generado desde FileUploader
  const handleHashCalculated = (hash: string) => {
    setHash(hash);
    setResult(null); // limpiar resultado anterior
  };

  // 2️ - Verificación
  const handleVerify = async () => {
    try {
      if (!hash) {
        toast("Please upload a file first.");
        return;
      }

      if (!expectedSigner) {
        toast("Please enter the expected signer address.");
        return;
      }

      setLoading(true);
      setResult(null);

      // 2.1 Verificar si está almacenado
      const exists = await isDocumentStored(hash);
      if (!exists) {
        setResult("invalid");
        return;
      }

      // 2.2 Obtener info del documento
      const doc = (await getDocumentInfo(hash)) as DocumentInfo;
      const storedSignature = doc.signature;

      // 2.3 Validar firma (ECDSA)
      const isValid = await verifyDocument(hash, expectedSigner, storedSignature);

      setResult(isValid ? "valid" : "invalid");
    } catch (err) {
      console.error(err);
      toast.error("Error verifying document");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 border rounded-xl bg-gray-900/40 backdrop-blur mt-6 space-y-6">
      <h2 className="text-xl font-semibold text-white">Verify Document</h2>

      {/* FileUploader profesional */}
      <FileUploader onHashCalculated={handleHashCalculated} />

      {/* Hash calculado */}
      {hash && (
        <div className="text-gray-300 break-all">
          <strong>Hash:</strong> {hash}
        </div>
      )}

      {/* Expected Signer */}
      <div>
        <label className="block text-sm text-white mb-1">Expected signer address</label>
        <input
          type="text"
          value={expectedSigner}
          onChange={(e) => setExpectedSigner(e.target.value)}
          className="p-2 w-full rounded bg-gray-800 text-white border border-gray-700"
          placeholder="0x1234..."
        />
      </div>

      {/* Verify button */}
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={handleVerify}
        disabled={loading}
        className="px-4 py-2 bg-blue-600 rounded text-white disabled:bg-gray-500"
      >
        {loading ? "Verifying..." : "Verify Document"}
      </motion.button>

      {/* Result */}
      {result === "valid" && (
        <div className="text-green-400 font-bold mt-4">
          ✔ The document is valid and signed by the expected signer.
        </div>
      )}

      {result === "invalid" && (
        <div className="text-red-400 font-bold mt-4">
          ❌ Invalid document or signer does not match.
        </div>
      )}
    </div>
  );
}