import { ethers } from "ethers";
import { WalletInfo } from "./wallet";

export interface MetaMaskContextType {
  provider: ethers.JsonRpcProvider;
  currentWallet: ethers.Wallet | null;
  ANVIL_WALLETS: WalletInfo[];
  connect: (index: number) => void;
  disconnect: () => void;
  signMessage: (message: string | Uint8Array) => Promise<string>;
  getSigner: () => ethers.Signer;
  switchWallet: (index: number) => void;
}