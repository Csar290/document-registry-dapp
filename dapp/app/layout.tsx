"use client";
import "./globals.css";
import { MetaMaskProvider } from "@/contexts/MetaMaskContext";
import { Toaster } from "react-hot-toast";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        --- MetaMask Context Provider ---
        <MetaMaskProvider>
          {children}
          --- Toaster para notificaciones ---
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "#0f172a",
                color: "#e2e8f0",
                border: "1px solid #1e3a8a"
              },
              success: {
                iconTheme: {
                  primary: "#3b82f6",
                  secondary: "white",
                },
              },
              error: {
                iconTheme: {
                  primary: "#ef4444",
                  secondary: "white",
                },
              },
            }}
          />

        </MetaMaskProvider>
      </body>
    </html>
  );
}
