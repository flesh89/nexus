'use client';

import * as React from 'react';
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
import { useAppContext } from "@/context/app-context";
import { Zap, ShieldCheck, Gem, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { useToast } from '@/hooks/use-toast';

export function PaywallDialog() {
    const { state, setPaywallVisible } = useAppContext();
    const { isPaywallVisible, user } = state;
    const { toast } = useToast();
    const [isLoading, setIsLoading] = React.useState(false);

    const handlePremiumCheckout = async () => {
        if (!user) return;
        setIsLoading(true);

        try {
            const response = await fetch('/api/create-checkout-session', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ userId: user.id }),
            });

            const { checkoutUrl, error } = await response.json();

            if (error) {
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
            setIsLoading(false);
        }
    };

    return (
        <AlertDialog open={isPaywallVisible} onOpenChange={setPaywallVisible}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                        <Zap className="text-primary" />
                        Hai raggiunto il limite di utilizzo
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        Hai raggiunto il limite di 40 utilizzi giornalieri delle funzionalità AI per il piano gratuito. Passa a Premium per sbloccare utilizzi illimitati e supportare lo sviluppo dell'app!
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="p-6 border rounded-lg bg-secondary/50 hover:border-primary transition-all">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="font-semibold text-lg flex items-center gap-2"><Gem className="h-5 w-5" /> Piano Premium</h3>
                            <p className="text-2xl font-bold">€10<span className="text-sm font-normal text-muted-foreground">/mese</span></p>
                        </div>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-green-500" /> Utilizzi AI illimitati</li>
                            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-green-500" /> Accesso anticipato a nuove funzionalità</li>
                            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-green-500" /> Supporta uno sviluppatore indipendente</li>
                        </ul>
                        <Button className="w-full mt-4" size="lg" onClick={handlePremiumCheckout} disabled={isLoading}>
                             {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Gem className="mr-2 h-4 w-4" />}
                            Passa a Premium
                        </Button>
                    </div>
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>Resta Utente Gratuito</AlertDialogCancel>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
