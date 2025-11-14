"use client";
import "./globals.css";
import { MetaMaskProvider } from "../contexts/MetaMaskContext";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <MetaMaskProvider>
          {children}
        </MetaMaskProvider>
      </body>
    </html>
  );
}
