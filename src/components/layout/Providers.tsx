'use client';
// src/components/layout/Providers.tsx

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { Toaster } from 'react-hot-toast';
import { useState } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 2,     // 2 min
            gcTime: 1000 * 60 * 10,        // 10 min
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3500,
          style: {
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontSize: '13px',
            background: '#1a2e28',
            color: '#e8f5f0',
            borderRadius: '12px',
            padding: '10px 16px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
          },
          success: {
            iconTheme: { primary: '#4dd4a0', secondary: '#1a2e28' },
          },
          error: {
            iconTheme: { primary: '#e05252', secondary: '#1a2e28' },
          },
        }}
      />
      
    </QueryClientProvider>
  );
}
