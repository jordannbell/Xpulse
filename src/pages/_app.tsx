import type { AppProps } from "next/app";
import { Toaster } from "react-hot-toast";

import { AuthProvider } from "@/context/AuthContext";
import { DashboardContextProvider } from "@/context/DashboardContext";
import { LayoutContextProvider } from "@/context/LayoutContext";

import "@/styles/globals.css";
import "prismjs/themes/prism-tomorrow.css";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <main className={`font-sans`}>
      <AuthProvider>
        <LayoutContextProvider>
          <DashboardContextProvider>
            <Component {...pageProps} />
            
            {/* Configuration des notifications toast */}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: '#4ade80',
                    secondary: '#fff',
                  },
                },
                error: {
                  duration: 5000,
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </DashboardContextProvider>
        </LayoutContextProvider>
      </AuthProvider>
    </main>
  );
}
