'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTheme } from 'next-themes';
import { useAppContext } from '@/context/app-context';
import { toast } from '@/hooks/use-toast';
import { Moon, Sun, Bell, AlertTriangle, ShieldX, Gem, Loader2 } from 'lucide-react';
import { app } from '@/lib/firebase-config';
import { getMessaging, getToken } from "firebase/messaging";
import { Progress } from '@/components/ui/progress';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

async function requestForToken() {
  if (typeof window === 'undefined' || typeof Notification === 'undefined' || !('serviceWorker' in navigator) || !('PushManager' in window)) {
    console.log("Browser does not support notifications.");
    return null;
  }
  
  try {
    const messaging = getMessaging(app);
    const permission = await Notification.requestPermission();
    
    if (permission === "granted") {
      const currentToken = await getToken(messaging);
      if (currentToken) {
        console.log('FCM Token:', currentToken);
        return currentToken;
      } else {
        console.log('Nessun token di registrazione disponibile. Richiedi il permesso per generarne uno.');
        return null;
      }
    } else {
      console.log('Impossibile ottenere il permesso di notifica.');
      return null;
    }
  } catch (err) {
    console.error('Si è verificato un errore durante il recupero del token. ', err);
    return null;
  }
};


export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { state, dispatch, t, updateUsername, unlockPremium } = useAppContext();
  const [username, setUsername] = React.useState(state.user?.name || '');
  const [notificationsSupported, setNotificationsSupported] = React.useState(true);
  const [promoCode, setPromoCode] = React.useState('');
  const [isCheckoutLoading, setCheckoutLoading] = React.useState(false);
  
  React.useEffect(() => {
    setUsername(state.user?.name || '');
  }, [state.user?.name]);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const isSupported = 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
      const isSecureContext = window.isSecureContext;
      setNotificationsSupported(isSupported && isSecureContext);

      const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('payment_success')) {
            toast({
                title: "Pagamento Riuscito!",
                description: "Benvenuto in Premium! Ora hai accesso a tutte le funzionalità senza limiti.",
            });
             if(state.user?.plan !== 'premium'){
               unlockPremium();
            }
        }
        if (urlParams.get('payment_canceled')) {
            toast({
                title: "Pagamento Annullato",
                description: "Il processo di pagamento è stato annullato. Sei ancora un utente gratuito.",
                variant: 'destructive',
            });
        }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  const handleThemeChange = (isDark: boolean) => {
    setTheme(isDark ? 'dark' : 'light');
  };

  const handleFocusModeChange = (isFocused: boolean) => {
    dispatch({ type: 'SET_FOCUS_MODE', payload: isFocused });
    toast({
        title: isFocused ? t('toast_focus_mode_enabled_title') : t('toast_focus_mode_enabled_desc'),
        description: isFocused ? t('toast_focus_mode_enabled_desc') : t('toast_focus_mode_disabled_desc'),
    })
  };

  const handleRequestNotificationPermission = async () => {
    if (!notificationsSupported) {
        toast({ title: 'Browser Non Supportato', description: "Questo browser non supporta le notifiche o sei su una connessione non sicura (non-HTTPS).", variant: 'destructive'});
        return;
    }
    const token = await requestForToken();
    if (token) {
        toast({ title: t('toast_notifications_enabled_title'), description: t('toast_notifications_enabled_desc') });
    } else {
        toast({ title: t('toast_notifications_denied_title'), description: t('toast_notifications_denied_desc'), variant: 'destructive'});
    }
  }

  const handleUsernameUpdate = async () => {
    if (!username.trim() || !state.user) return;
    try {
      updateUsername(username);
      toast({
        title: t('toast_username_updated_title'),
        description: t('toast_username_updated_desc'),
      });
    } catch (error) {
      console.error(error);
      toast({
        title: 'Errore',
        description: 'Impossibile aggiornare il nome utente.',
        variant: 'destructive',
      });
    }
  };

  const handlePromoCode = () => {
      if (promoCode === 'amicizia_eterna') {
          unlockPremium();
          toast({
              title: "Codice Magico!",
              description: "Il piano Premium è stato sbloccato permanentemente per te. Benvenuto nell'elite!",
          });
          setPromoCode('');
      } else {
           toast({
              title: "Codice non valido",
              description: "Il codice inserito non è corretto. Riprova.",
              variant: 'destructive'
          });
      }
  };

  const handlePremiumCheckout = async () => {
      if (!state.user) return;
      setCheckoutLoading(true);
      try {
           const response = await fetch('/api/create-checkout-session', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ userId: state.user.id }),
            });

            const { checkoutUrl, error } = await response.json();

            if(error) {
              throw new Error(error);
            }

            if (checkoutUrl) {
                window.location.href = checkoutUrl;
            }
      } catch (error) {
          toast({
            title: "Errore di pagamento",
            description: error instanceof Error ? error.message : "Impossibile avviare il checkout. Riprova più tardi.",
            variant: 'destructive',
          });
          setCheckoutLoading(false);
      }
  }


  return (
    <div className="grid gap-6 max-w-2xl mx-auto">
       <Card>
        <CardHeader>
          <CardTitle>Il Tuo Piano</CardTitle>
          <CardDescription>Gestisci il tuo piano di abbonamento e i limiti di utilizzo.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg bg-muted border">
             <div className='space-y-1'>
                <h3 className="text-lg font-semibold capitalize flex items-center gap-2">
                  {state.user?.plan === 'premium' && <Gem className="text-primary h-5 w-5"/>}
                  Piano {state.user?.plan}
                </h3>
                <p className="text-sm text-muted-foreground">{state.user?.plan === 'premium' ? 'Hai accesso illimitato a tutte le funzionalità.' : 'Limite di 40 chiamate AI al giorno.'}</p>
             </div>
             {state.user?.plan === 'free' && (
                <Button onClick={handlePremiumCheckout} disabled={isCheckoutLoading}>
                  {isCheckoutLoading ? <Loader2 className='mr-2 h-4 w-4 animate-spin' /> : <Gem className='mr-2 h-4 w-4'/>}
                  Passa a Premium
                </Button>
             )}
          </div>
          {state.user?.plan === 'free' && (
            <div className="space-y-2">
                <Label>Utilizzo AI Giornaliero</Label>
                <Progress value={((state.user?.aiUsage?.count || 0) / 40) * 100} />
                <p className="text-sm text-muted-foreground text-right">{state.user?.aiUsage?.count || 0} / 40</p>
            </div>
          )}
        </CardContent>
         {state.user?.plan === 'free' && (
             <CardFooter className="flex-col items-start gap-2 border-t pt-6">
                <Label htmlFor="promo-code">Hai un codice promo?</Label>
                <div className="flex w-full gap-2">
                  <Input 
                    id="promo-code" 
                    placeholder="Codice segreto..."
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    />
                  <Button onClick={handlePromoCode} variant="outline">Attiva</Button>
                </div>
            </CardFooter>
        )}
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Profilo</CardTitle>
          <CardDescription>{t('settings_username_desc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <Label htmlFor="username" className="sr-only">
                {t('settings_username')}
              </Label>
              <Input 
                id="username" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
              />
              <Button onClick={handleUsernameUpdate}>{t('settings_update_username')}</Button>
            </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Moderazione</CardTitle>
          <CardDescription>Il tuo stato di moderazione attuale.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-md bg-muted">
                <Label htmlFor="dark-mode" className="flex items-center gap-2">
                    <ShieldX />
                    Strike Ricevuti
                </Label>
                <span className="font-bold text-lg">{state.user?.strikes || 0} / 3</span>
            </div>
             {state.user?.isBlocked && (
                 <div className="flex items-center text-sm text-destructive-foreground bg-destructive border border-destructive/50 rounded-md p-3">
                    <AlertTriangle className="h-5 w-5 mr-3 flex-shrink-0" />
                    <p>Sei stato bloccato dalla chat per aver violato le linee guida della community.</p>
                </div>
            )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('settings_appearance')}</CardTitle>
          <CardDescription>{t('settings_appearance_desc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="dark-mode" className="flex items-center gap-2">
                {theme === 'dark' ? <Moon /> : <Sun />}
                {t('settings_dark_mode')}
            </Label>
            <Switch
              id="dark-mode"
              checked={theme === 'dark'}
              onCheckedChange={handleThemeChange}
            />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('settings_productivity')}</CardTitle>
          <CardDescription>{t('settings_productivity_desc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="focus-mode">{t('settings_focus_mode')}</Label>
            <Switch
              id="focus-mode"
              checked={state.focusMode}
              onCheckedChange={handleFocusModeChange}
            />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('settings_notifications')}</CardTitle>
          <CardDescription>{t('settings_notifications_desc')}</CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
            <Button onClick={handleRequestNotificationPermission} disabled={!notificationsSupported}>
                <Bell className='mr-2 h-4 w-4' />
                Abilita Notifiche
            </Button>
            {!notificationsSupported && (
                 <div className="flex items-center text-sm text-yellow-600 bg-yellow-50 border border-yellow-200 rounded-md p-3">
                    <AlertTriangle className="h-5 w-5 mr-3 flex-shrink-0" />
                    <p>Le notifiche non sono supportate in questo browser o su una connessione non sicura (non-HTTPS).</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
