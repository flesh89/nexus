'use client';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAppContext } from '@/context/app-context';

export default function Home() {
  const { state } = useAppContext();
  const router = useRouter();

  useEffect(() => {
    // This effect handles the redirection once the user state is initialized
    if (state.isInitialized && state.user) {
      router.replace('/assistant');
    }
  }, [state.isInitialized, state.user, router]);

  // Always show a loader on initial render (both server and client)
  // to prevent any hydration mismatch. The logic in RootLayout
  // will handle showing the WelcomePopup if there's no user.
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="flex flex-col items-center gap-4 text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-muted-foreground">Caricamento dell'applicazione in corso...</p>
      </div>
    </div>
  );
}
