"use client";

import { useState } from "react";
import { ethers } from "ethers";

interface FileUploaderProps {
  onHashCalculated: (hash: string) => void; // callback al padre
}

export default function FileUploader({ onHashCalculated }: FileUploaderProps) {
  const [fileName, setFileName] = useState("");
  const [hash, setHash] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);

    // 1. Leer contenido del archivo como ArrayBuffer
    const buffer = await file.arrayBuffer();

    // 2. Convertir a Uint8Array para ethers
    const bytes = new Uint8Array(buffer);

    // 3. Calcular hash keccak256
    const fileHash = ethers.keccak256(bytes);

    // 4. Guardar estado interno y enviar al padre
    setHash(fileHash);
    onHashCalculated(fileHash);
  };

  return (
    <div className="p-4 border rounded-xl bg-gray-900/40 backdrop-blur">
      <label className="block text-sm font-medium text-white mb-2">
        Select a file
      </label>

      <input
        type="file"
        onChange={handleFileChange}
        className="text-white"
      />

      {fileName && (
        <div className="mt-3 text-gray-300">
          <p><strong>File:</strong> {fileName}</p>
        </div>
      )}

      {hash && (
        <div className="mt-3 text-green-400 break-all">
          <strong>Hash:</strong> {hash}
        </div>
      )}
    </div>
  );
}