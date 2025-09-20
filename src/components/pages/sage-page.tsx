'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Lightbulb, Wand2 } from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import type { SageAnalysis } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function SagePage() {
  const [topic, setTopic] = React.useState('');
  const [analysis, setAnalysis] = React.useState<SageAnalysis | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();
  const { logActivity, checkAiUsage } = useAppContext();

  const handleGetWisdom = () => {
    if (!topic.trim()) {
      toast({ title: 'Argomento mancante', description: 'Inserisci un argomento per ricevere l\'analisi del Saggio.', variant: 'destructive' });
      return;
    }

    checkAiUsage(async () => {
        setIsLoading(true);
        setAnalysis(null);

        try {
          const response = await fetch('/api/get-sage-analysis', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topic }),
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Impossibile ottenere l\'analisi.');
          }

          const result = await response.json();
          setAnalysis(result);
          logActivity(`Ricevuta saggezza dal Saggio sull'argomento: "${topic}"`);
        } catch (error) {
          toast({
            title: 'Analisi Fallita',
            description: error instanceof Error ? error.message : 'Si è verificato un errore sconosciuto.',
            variant: 'destructive',
          });
        } finally {
          setIsLoading(false);
        }
    });
  };

  return (
    <div className="space-y-6">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Lightbulb className="h-8 w-8" />
            Il Saggio
          </CardTitle>
          <CardDescription>
            Non cercare risposte, cerca la comprensione. Inserisci un argomento e "Il Saggio" ti offrirà una prospettiva più profonda, connettendolo a principi universali, etica e implicazioni a lungo termine.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="sage-topic">Su quale argomento desideri una riflessione?</Label>
            <Textarea
              id="sage-topic"
              placeholder="Es. L'Intelligenza Artificiale, Il concetto di Giustizia, Il paradosso di Fermi..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              rows={3}
              disabled={isLoading}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleGetWisdom} disabled={isLoading || !topic.trim()} className="w-full" size="lg">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
            Invoca Saggezza
          </Button>
        </CardFooter>
      </Card>

      {isLoading && (
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground mt-2">Il Saggio sta meditando...</p>
        </div>
      )}

      {analysis && (
        <Card className="max-w-3xl mx-auto">
            <CardHeader>
                <CardTitle>Riflessione su: {topic}</CardTitle>
            </CardHeader>
            <CardContent>
                <Alert>
                    <AlertDescription className="text-lg leading-relaxed whitespace-pre-wrap">
                        {analysis.analysis}
                    </AlertDescription>
                </Alert>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
