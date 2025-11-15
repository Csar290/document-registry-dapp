"use client";

import { useState } from "react";
import { ethers } from "ethers";
import { useContract } from "../hooks/useContract";
import { DocumentInfo } from "../types/Document"

export default function DocumentVerifier() {
    const { isDocumentStored, getDocumentInfo, verifyDocument } = useContract();

    const [/*selectedFile*/, setSelectedFile] = useState<File | null>(null);
    const [expectedSigner, setExpectedSigner] = useState<string>("");
    const [hash, setHash] = useState<string>("");

    const [result, setResult] = useState<null | "valid" | "invalid">(null);
    const [loading, setLoading] = useState(false);

    // 1️ - Leer archivo y calcular hash
    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setSelectedFile(file);

        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const computedHash = ethers.keccak256(bytes);

        setHash(computedHash);
    };

    // 2️ - Verificar documento
    const handleVerify = async () => {
        try {
            if (!hash) {
                alert("Please upload a file first.");
                return;
            }

            if (!expectedSigner) {
                alert("Please enter the expected signer address.");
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
            //const storedSigner = doc.signer;
            const storedSignature = doc.signature;


            // 2.3 Verificación de firma (ECDSA)
            const isValid = await verifyDocument(hash, expectedSigner, storedSignature);

            setResult(isValid ? "valid" : "invalid");
        } catch (err: unknown) {
            console.error(err);
            alert("Error verifying document");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 border rounded-xl bg-gray-900/40 backdrop-blur mt-6 space-y-4">

            <h2 className="text-xl font-semibold text-white">Verify Document</h2>

            {/* Subir archivo */}
            <div>
                <label className="block text-sm text-white mb-2">Select file</label>
                <input type="file" onChange={handleFileChange} className="text-white" />
            </div>

            {/* Hash calculado */}
            {hash && (
                <div className="text-gray-300 break-all">
                    <strong>Hash:</strong> {hash}
                </div>
            )}

            {/* Campo firmante esperado */}
            <div className="mt-3">
                <label className="block text-sm text-white mb-1">
                    Expected signer address
                </label>
                <input
                    type="text"
                    value={expectedSigner}
                    onChange={(e) => setExpectedSigner(e.target.value)}
                    className="p-2 w-full rounded bg-gray-800 text-white"
                    placeholder="0x1234..."
                />
            </div>

            {/* Botón verificar */}
            <button
                onClick={handleVerify}
                disabled={loading || !hash}
                className="px-4 py-2 bg-blue-600 rounded text-white disabled:bg-gray-500"
            >
                {loading ? "Verifying..." : "Verify Document"}
            </button>

            {/* Resultado */}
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