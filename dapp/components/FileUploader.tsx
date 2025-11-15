"use client";

import { useState, DragEvent, ChangeEvent } from "react";
import { ethers } from "ethers";
import { motion } from "framer-motion";

// Componente FileUploader
export default function FileUploader({
  onHashCalculated,
}: {
  onHashCalculated: (hash: string) => void;
}) {
  // Estado del componente
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState("");

  // Calcular hash del archivo
  const handleFile = async (file: File) => {
    setFileName(file.name);

    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    // Hash con ethers
    const hash = ethers.keccak256(bytes);

    onHashCalculated(hash);
  };

  // Input normal
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  // Arrastrar dentro
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(true);
  };

  // Salir
  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
  };

  // Soltar archivo
  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div>
      <motion.div
        className="border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all"
        animate={{
          scale: dragActive ? 1.02 : 1,
          borderColor: dragActive ? "#3b82f6" : "#4b5563",
        }}
        transition={{ duration: 0.2 }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >

        <p className="text-gray-300 mb-4">
          {fileName
            ? `Selected: ${fileName}`
            : "Drag & Drop your file here or click to upload"}
        </p>

        {/* Input oculto */}
        <input
          type="file"
          className="hidden"
          id="fileInput"
          onChange={handleChange}
        />

        <label
          htmlFor="fileInput"
          className="px-4 py-2 bg-blue-600 text-white rounded cursor-pointer hover:bg-blue-700 transition"
        >
          Select File
        </label>
    </motion.div>
    </div >
  );
}
