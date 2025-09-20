'use client';

import { useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { app } from '@/lib/firebase-config';
import { getMessaging, onMessage, isSupported } from 'firebase/messaging';
import { useAppContext } from '@/context/app-context';
import { format } from 'date-fns';
import { Button } from './ui/button';
import { ArrowRight } from 'lucide-react';

export function NotificationsManager() {
  const { toast } = useToast();
  const { state, setActivePage } = useAppContext();

  useEffect(() => {
    const setupMessaging = async () => {
      // isSupported() checks for all necessary APIs
      const supported = await isSupported();
      if (!supported) {
        console.log("Firebase Messaging is not supported in this browser.");
        return;
      }
      
      try {
        const swRegistration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
        console.log('SW registered: ', swRegistration);
        
        const messaging = getMessaging(app);

        onMessage(messaging, (payload) => {
          console.log('Foreground message received.', payload);
          if (payload.notification) {
            toast({
              title: payload.notification.title,
              description: payload.notification.body,
            });
          }
        });
      } catch (error) {
        console.error('Error setting up Firebase Messaging:', error);
      }
    };

    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      setupMessaging();
    }
  }, [toast]);

  return null;
}
