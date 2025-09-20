'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import { Starfield } from '@/components/ui/starfield';


export default function WelcomePopup() {
    const { initializeUser } = useAppContext();
    const [name, setName] = React.useState('');
    const [isLoading, setIsLoading] = React.useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        setIsLoading(true);
        initializeUser(name);
    }

    return (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
            <Starfield />
            <Card className="w-full max-w-sm z-10">
                <form onSubmit={handleSubmit}>
                    <CardHeader>
                        <CardTitle>Benvenuto in Nexus!</CardTitle>
                        <CardDescription>Scegli un nome utente per iniziare e unisciti alla classe virtuale per collaborare.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="username">Nome Utente</Label>
                            <Input 
                                id="username"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Il tuo nome..."
                                autoFocus
                            />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" className="w-full" disabled={isLoading || !name.trim()}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Entra
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    )
}
