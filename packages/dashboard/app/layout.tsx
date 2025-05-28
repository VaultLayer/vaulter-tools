'use client';

import './dashboard.css'; // Dashboard-specific styling
import Header from '@/components/layout/Header';
import { WagmiProvider } from 'wagmi';
import { http, createConfig } from 'wagmi';
import { injected } from 'wagmi/connectors';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RainbowKitProvider, getDefaultConfig, midnightTheme } from '@rainbow-me/rainbowkit';
import '@rainbow-me/rainbowkit/styles.css';
import {
  arbitrum,
  base,
  avalanche,
  coreDao,
  optimism,
  bsc
} from 'wagmi/chains';
import { usePathname } from 'next/navigation';
import { ErrorPopupProvider } from '@/providers/error-popup';
import React from 'react';

const CORE_CHAIN_ID = 1116;

export const wagmiConfig = getDefaultConfig({
  appName: 'VaultLayer',
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ? process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID : '7514766637e1620e79647cf6641dc7e1',
  chains: [
    {
      ...coreDao, 
      iconUrl: '/core.png',
    },
    arbitrum,
    bsc, 
    avalanche, 
    base,
    optimism
  ],
  ssr: true,
  
});

export const queryClient = new QueryClient();


// Shared provider component that can be used by both layouts
export function SharedProviders({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
      <RainbowKitProvider
              theme={midnightTheme({
              accentColor: '#DD622D'
              })}
              initialChain={CORE_CHAIN_ID}
            >
          <ErrorPopupProvider>
            {children}
          </ErrorPopupProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  
  // Don't apply this layout to appId routes - let them use their own layout
  if (pathname?.startsWith('/appId/')) {
    return <>{children}</>;
  }
  
  return (
    <html lang="en" >
      <head>
        <title>Vaulter Dashboard</title>
      </head>
      <body>
        <SharedProviders>
          <Header />
          <main className="max-w-screen-xl mx-auto p-6">{children}</main>
        </SharedProviders>
      </body>
    </html>
  );
}
