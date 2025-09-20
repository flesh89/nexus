'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, Wand2, Key, Check } from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import type { TreasureHunt } from '@/lib/types';
import QRCode from 'qrcode.react';

export default function TreasureHuntPage() {
  const [topic, setTopic] = React.useState('');
  const [hunt, setHunt] = React.useState<TreasureHunt | null>(null);
  const [currentEnigma, setCurrentEnigma] = React.useState(0);
  const [userAnswer, setUserAnswer] = React.useState('');
  const [isFinished, setIsFinished] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();
  const { logActivity, checkAiUsage } = useAppContext();

  const handleGenerateHunt = () => {
    if (!topic.trim()) {
      toast({ title: 'Argomento mancante', description: 'Inserisci un argomento per la caccia al tesoro.', variant: 'destructive' });
      return;
    }
    checkAiUsage(async () => {
        setIsLoading(true);
        setHunt(null);
        try {
          const response = await fetch('/api/generate-treasure-hunt', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topic }),
          });
          if (!response.ok) throw new Error('Impossibile generare la caccia al tesoro.');
          const data: TreasureHunt = await response.json();
          setHunt(data);
          setCurrentEnigma(0);
          setIsFinished(false);
          setUserAnswer('');
          logActivity(`Iniziata una Caccia al Tesoro su: "${topic}"`);
        } catch (error) {
          toast({ title: 'Generazione Fallita', description: error instanceof Error ? error.message : 'Errore.', variant: 'destructive' });
        } finally {
          setIsLoading(false);
        }
    });
  };

  const handleCheckAnswer = () => {
    if (!hunt) return;
    const correctAnswer = hunt.enigmas[currentEnigma].answer;
    if (userAnswer.trim().toLowerCase() === correctAnswer.toLowerCase()) {
      if (currentEnigma < hunt.enigmas.length - 1) {
        setCurrentEnigma(currentEnigma + 1);
        setUserAnswer('');
        toast({ title: 'Corretto!', description: 'Hai sbloccato il prossimo enigma.' });
      } else {
        setIsFinished(true);
        logActivity(`Completata Caccia al Tesoro su "${topic}"`);
      }
    } else {
      toast({ title: 'Risposta sbagliata', description: 'Riprova! Leggi attentamente l\'enigma.', variant: 'destructive' });
    }
  };
  
  const resetGame = () => {
      setHunt(null);
      setTopic('');
  }

  if (hunt) {
    if (isFinished) {
      return (
        <Card className="max-w-2xl mx-auto text-center">
            <CardHeader>
                <CardTitle className="text-2xl">Tesoro Sbloccato!</CardTitle>
                <CardDescription>Congratulazioni, hai completato la caccia al tesoro su "{hunt.topic}"!</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
                <p>Ecco il tuo "tesoro": un QR code che porta a una risorsa a sorpresa sull'argomento.</p>
                <div className="p-4 bg-white rounded-lg">
                    <QRCode
                        value={`https://www.google.com/search?q=${encodeURIComponent(hunt.topic)}`}
                        size={128}
                    />
                </div>
                 <p className="text-sm text-muted-foreground">Scansionalo per scoprire di più!</p>
            </CardContent>
            <CardFooter>
                 <Button onClick={resetGame} className="w-full">Crea una nuova Caccia</Button>
            </CardFooter>
        </Card>
      );
    }

    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Caccia al Tesoro: {hunt.topic}</CardTitle>
          <CardDescription>Enigma {currentEnigma + 1} di {hunt.enigmas.length}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-lg font-medium text-center italic">"{hunt.enigmas[currentEnigma].riddle}"</p>
          <div className="flex gap-2">
            <Input
              placeholder="La tua risposta..."
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCheckAnswer()}
            />
            <Button onClick={handleCheckAnswer}><Key className="mr-2 h-4 w-4" /> Controlla</Button>
          </div>
        </CardContent>
        <CardFooter>
            <Button onClick={resetGame} variant="outline" className="w-full">Annulla Caccia</Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Key className="h-6 w-6"/> Generatore di Cacce al Tesoro</CardTitle>
        <CardDescription>Trasforma lo studio in un'avventura. Inserisci un argomento e l'AI creerà una serie di enigmi da risolvere.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <Label htmlFor="topic">Argomento della Caccia</Label>
          <Input
            id="topic"
            placeholder="Es. L'Antico Egitto, I buchi neri..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            disabled={isLoading}
          />
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleGenerateHunt} disabled={isLoading || !topic.trim()} className="w-full">
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
          Crea Caccia al Tesoro
        </Button>
      </CardFooter>
    </Card>
  );
}
