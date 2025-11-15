import { ethers } from "ethers";
import { WalletInfo } from "./wallet";

export interface MetaMaskContextType {
  provider: ethers.JsonRpcProvider;
  currentWallet: ethers.Wallet | null;
  ANVIL_WALLETS: WalletInfo[];
  wallets: { address: string; privateKey: string }[];
  connect: () => void;
  disconnect: () => void;
  signMessage: (message: string | Uint8Array) => Promise<string>;
  getSigner: () => ethers.Signer;
  switchWallet: (index: number) => void;
}