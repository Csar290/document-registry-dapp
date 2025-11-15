"use client";

import { useState } from "react";
import FileUploader from "../components/FileUploader";
import DocumentSigner from "../components/DocumentSigner";
import { useMetaMask } from "../contexts/MetaMaskContext";
import DocumentVerifier from "../components/DocumentVerifier";
import DicumentHistory  from "../components/DocumentHistory";

export default function HomePage() {
  const [hash, setHash] = useState("");

  const { ANVIL_WALLETS, currentWallet, connect, disconnect } = useMetaMask();
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <div className="p-10 space-y-6">
      <h1 className="text-3xl font-bold text-white">Upload & Sign Document</h1>

      {/* 🔹 WALLET SELECTOR */}
      <div className="p-4 border rounded-xl bg-gray-900/40 backdrop-blur space-y-3">
        <label className="text-white font-medium">Select Wallet</label>

        <select
          value={selectedIndex}
          onChange={(e) => setSelectedIndex(Number(e.target.value))}
          className="p-2 rounded bg-gray-800 text-white"
        >
          {ANVIL_WALLETS.map((w) => (
            <option key={w.index} value={w.index}>
              {w.address}
            </option>
          ))}
        </select>

        {!currentWallet ? (
          <button
            onClick={() => connect(selectedIndex)}
            className="px-4 py-2 bg-blue-600 rounded text-white"
          >
            Connect Wallet
          </button>
        ) : (
          <button
            onClick={disconnect}
            className="px-4 py-2 bg-red-600 rounded text-white"
          >
            Disconnect
          </button>
        )}

        <div className="text-gray-300">
          <strong>Current Wallet:</strong>{" "}
          {currentWallet ? currentWallet.address : "None"}
        </div>
      </div>

      <FileUploader onHashCalculated={setHash} />

      {hash && <DocumentSigner hash={hash} />}
      <DocumentVerifier />
      <DicumentHistory />
    </div>
  );
}
