'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, GitBranch, ArrowLeft } from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import type { HistoricalEventStep } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function HistoricalEventSimulatorPage() {
  const [event, setEvent] = React.useState('');
  const [simulation, setSimulation] = React.useState<{ steps: { choice: string; consequence: string }[], currentStep: HistoricalEventStep | null }>({ steps: [], currentStep: null });
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();
  const { logActivity, checkAiUsage } = useAppContext();

  const handleStartSimulation = () => {
    if (!event.trim()) {
      toast({ title: 'Evento mancante', description: 'Inserisci un evento storico per iniziare.', variant: 'destructive' });
      return;
    }
    checkAiUsage(async () => {
        setIsLoading(true);
        setSimulation({ steps: [], currentStep: null });
        try {
          const response = await fetch('/api/simulate-historical-event', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event, previousSteps: [] }),
          });
          if (!response.ok) throw new Error('Impossibile avviare la simulazione.');
          const data = await response.json();
          setSimulation({ steps: [], currentStep: data });
          logActivity(`Iniziata una simulazione storica su: "${event}"`);
        } catch (error) {
          toast({ title: 'Errore', description: error instanceof Error ? error.message : "Errore sconosciuto", variant: 'destructive' });
        } finally {
          setIsLoading(false);
        }
    });
  };

  const handleMakeChoice = (choiceIndex: number) => {
    if (!simulation.currentStep) return;

    checkAiUsage(async () => {
        setIsLoading(true);
        const chosenOption = simulation.currentStep.options[choiceIndex];
        const newSteps = [...simulation.steps, { choice: chosenOption.text, consequence: chosenOption.consequence }];

        try {
          const response = await fetch('/api/simulate-historical-event', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event, previousSteps: newSteps }),
          });
          if (!response.ok) throw new Error('Impossibile continuare la simulazione.');
          const data = await response.json();
          setSimulation({ steps: newSteps, currentStep: data });
        } catch (error) {
          toast({ title: 'Errore', description: error instanceof Error ? error.message : "Errore sconosciuto", variant: 'destructive' });
        } finally {
          setIsLoading(false);
        }
    });
  }

  const resetSimulation = () => {
    setEvent('');
    setSimulation({ steps: [], currentStep: null });
  };
  
  const lastStep = simulation.steps[simulation.steps.length - 1];

  if (simulation.currentStep) {
    return (
      <Card className="w-full max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle>Simulazione: {event}</CardTitle>
          {lastStep && (
            <CardDescription className="pt-2">
                <strong>La tua ultima azione:</strong> {lastStep.choice}
                <br/>
                <strong>Conseguenza:</strong> {lastStep.consequence}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
            <Alert>
                <AlertTitle className="mb-2">Situazione Attuale</AlertTitle>
                <AlertDescription className="text-base">
                    {simulation.currentStep.situation}
                </AlertDescription>
            </Alert>
            <div className="space-y-2">
                <Label>Cosa fai ora?</Label>
                {simulation.currentStep.options.map((option, index) => (
                    <Button 
                        key={index}
                        variant="outline"
                        className="w-full h-auto py-3 justify-start text-left whitespace-normal"
                        onClick={() => handleMakeChoice(index)}
                        disabled={isLoading}
                    >
                        {option.text}
                    </Button>
                ))}
            </div>
             {isLoading && <div className="flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>}
        </CardContent>
        <CardFooter>
            <Button variant="ghost" onClick={resetSimulation}><ArrowLeft className="mr-2 h-4 w-4"/> Nuova Simulazione</Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><GitBranch className="h-6 w-6" /> Simulatore di Eventi Storici</CardTitle>
        <CardDescription>Vivi la storia in prima persona. Scegli un evento e prendi decisioni che ne influenzeranno il corso.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <Label htmlFor="event">Evento Storico da Simulare</Label>
          <Input
            id="event"
            placeholder="Es. La Crisi dei Missili di Cuba, La scoperta dell'America..."
            value={event}
            onChange={(e) => setEvent(e.target.value)}
            disabled={isLoading}
          />
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleStartSimulation} disabled={isLoading || !event.trim()} className="w-full">
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
          Inizia Simulazione
        </Button>
      </CardFooter>
    </Card>
  );
}
