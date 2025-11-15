"use client";
import React, { createContext, useContext, useState } from "react";
import { ethers } from "ethers";
import { MetaMaskContextType } from "../types/context";
import { WalletInfo } from "../types/wallet";

// 1️ - Derivar wallets desde el mnemonic de Anvil
const ANVIL_MNEMONIC = process.env.NEXT_PUBLIC_MNEMONIC || "";
const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || "http://localhost:8545";

//Conecta directamente con Anvil vía HTTP, sin MetaMask ni extensión del navegador
const provider = new ethers.JsonRpcProvider(RPC_URL);

//Crear las 10 wallets de prueba
const ANVIL_WALLETS: WalletInfo[] = Array.from({ length: 10 }, (_, i) => {
  const path = `m/44'/60'/0'/0/${i}`;
  const wallet = ethers.HDNodeWallet.fromPhrase(ANVIL_MNEMONIC, undefined, path);
  return {
    index: i,
    address: wallet.address,
    privateKey: wallet.privateKey,
  };
});

// 2️ - Crear contexto
const MetaMaskContext = createContext<MetaMaskContextType | null>(null);

export function MetaMaskProvider({ children }: { children: React.ReactNode }) {
  //currentWallet Guarda la wallet actualmente conectada
  const [currentWallet, setCurrentWallet] = useState<ethers.Wallet | null>(null);

  //Conectar una wallet por su indice
  const connect = () => {
    const selected = ANVIL_WALLETS[0];
    //Crea una instancia asociada a la wallet seleccionada y proveedor
    const wallet = new ethers.Wallet(selected.privateKey, provider);
    //Setear la wallet actual
    setCurrentWallet(wallet);
  };

  //Desconectar la wallet actual
  const disconnect = () => setCurrentWallet(null);

  //Firmar un mensaje con la wallet actual
  const signMessage = async (message: string | Uint8Array) => {
    if (!currentWallet) throw new Error("No wallet connected");
    return await currentWallet.signMessage(message);
  };

  //Obtener el signer (wallet conectada con el provider)
  const getSigner = () => {
    if (!currentWallet) throw new Error("No wallet connected");
    return currentWallet.connect(provider);
  };

  //Cambiar de wallet conectada
  const switchWallet = (index: number) => {
    const selected = ANVIL_WALLETS[index];
    const wallet = new ethers.Wallet(selected.privateKey, provider);
    setCurrentWallet(wallet);
  };

  const wallets = ANVIL_WALLETS.map((w) => ({
    address: w.address,
    privateKey: w.privateKey,
  }));

  //Aquí se expone todo lo que otros componentes necesitan
  return (
    <MetaMaskContext.Provider
      value={{
        provider,
        currentWallet,
        connect,
        disconnect,
        signMessage,
        getSigner,
        switchWallet,
        ANVIL_WALLETS,
        wallets
      }}
    >
      {children}
    </MetaMaskContext.Provider>
  );
}

// 3️ - Hook personalizado
//Para usar el contexto en otros componentes
export const useMetaMask = () => {
  const context = useContext(MetaMaskContext);
  if (!context) {
    throw new Error("useMetaMask must be used within a MetaMaskProvider");
  }
  return context;
};