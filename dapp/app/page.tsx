"use client";

import { useState } from "react";
import { useMetaMask } from "@/contexts/MetaMaskContext";
import FileUploader from "@/components/FileUploader";
import DocumentSigner from "@/components/DocumentSigner";
import DocumentVerifier from "@/components/DocumentVerifier";
import DocumentHistory from "@/components/DocumentHistory";
import { motion, AnimatePresence } from "framer-motion";

// Página principal de la dApp
export default function HomePage() {
  const tabs = [
    { id: "upload", label: "Upload & Sign" },
    { id: "verify", label: "Verify" },
    { id: "history", label: "History" },
  ];

  // Estado para la pestaña activa y el hash seleccionado
  const [activeTab, setActiveTab] = useState("upload");
  const [selectedHash, setSelectedHash] = useState<string>("");

  // Contexto de MetaMask
  const { connect, disconnect, currentWallet, wallets, switchWallet } = useMetaMask();

  return (
    <div className="min-h-screen bg-slate-900 p-4 sm:p-8 text-white">

      {/* --- Header --- */}
      <div className="max-w-6xl mx-auto mb-8 text-center">
        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Document Registry dApp
        </h1>
        <p className="text-gray-400 mt-2 text-sm sm:text-base">
          Sign, verify and store document hashes securely on the blockchain.
        </p>
      </div>


      {/* --- Main Card Container - Más ancho para History --- */}
      <div className={`mx-auto bg-slate-800 shadow-lg rounded-xl p-4 sm:p-6 border border-slate-700 ${activeTab === "history" ? "max-w-7xl" : "max-w-4xl"
        }`}>

        {/* --- Wallet Controls --- */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-6">

          {/* Wallet Selector - Dirección completa */}
          <select
            className="bg-slate-700 border border-slate-600 px-3 sm:px-4 py-2 rounded-lg shadow-sm text-white focus:ring-2 
                       focus:ring-blue-500 focus:outline-none text-sm sm:text-base flex-1 min-w-[280px] font-mono"
            onChange={(e) => switchWallet(Number(e.target.value))}
            value={wallets.findIndex((w) => w.address === currentWallet?.address)}
          >
            {wallets.map((w, i) => (
              <option key={i} value={i} className="bg-slate-700 text-white font-mono">
                Wallet {i + 1} — {w.address}
              </option>
            ))}
          </select>

          {/* Connect Button */}
          {currentWallet ? (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={disconnect}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition shadow text-sm sm:text-base whitespace-nowrap"
            >
              Disconnect
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={connect}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition shadow text-sm sm:text-base whitespace-nowrap"
            >
              Connect Wallet
            </motion.button>
          )}

          {/* Connection Status */}
          <span
            className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold shadow-sm whitespace-nowrap ${currentWallet
              ? "bg-green-700 text-green-200"
              : "bg-slate-700 text-gray-400"
              }`}
          >
            {currentWallet
              ? `Connected: ${currentWallet.address.slice(0, 6)}...${currentWallet.address.slice(-4)}`
              : "Not connected"}
          </span>
        </div>

        {/* --- Tabs --- */}
        <div className="flex gap-2 sm:gap-3 mb-6 flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 sm:px-4 py-2 rounded-full border transition text-sm sm:text-base
                ${activeTab === tab.id
                  ? "bg-blue-600 text-white border-blue-600 shadow"
                  : "bg-slate-700 text-gray-300 border-slate-600 hover:bg-slate-600"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* --- Content Section --- */}
        <div className="mt-4">

          <AnimatePresence mode="wait">
            {activeTab === "upload" && (
              <motion.div
                key="upload"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <FileUploader onHashCalculated={setSelectedHash} />
                {selectedHash && <DocumentSigner hash={selectedHash} />}
              </motion.div>
            )}

            {activeTab === "verify" && (
              <motion.div
                key="verify"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <DocumentVerifier />
              </motion.div>
            )}

            {activeTab === "history" && (
              <motion.div
                key="history"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <DocumentHistory />
              </motion.div>
            )}
          </AnimatePresence>


        </div>
      </div>
    </div>
  );
}