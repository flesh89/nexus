'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Smile, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAppContext } from '@/context/app-context';

export default function LearningJournalPage() {
  const [entry, setEntry] = React.useState('');
  const [analysis, setAnalysis] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();
  const { checkAiUsage } = useAppContext();

  const handleAnalyze = () => {
    if (!entry.trim()) return;
    checkAiUsage(async () => {
        setIsLoading(true);
        setAnalysis(null);
        try {
          const response = await fetch('/api/analyze-emotion', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: entry }),
          });
          if (!response.ok) throw new Error("Impossibile analizzare l'emozione.");
          const result = await response.json();
          setAnalysis(result.analysis);
        } catch (error) {
          toast({
            title: "Analisi Fallita",
            description: error instanceof Error ? error.message : "Errore sconosciuto.",
            variant: 'destructive',
          });
        } finally {
          setIsLoading(false);
        }
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smile className="h-6 w-6 text-primary" />
            Diario di Apprendimento ed Emozioni
          </CardTitle>
          <CardDescription>
            Scrivi come ti senti riguardo al tuo percorso di studio. L'AI analizzerà il tuo stato d'animo per aiutarti a capire i tuoi schemi emotivi.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea 
            placeholder="Oggi ho studiato la relatività e mi sono sentito sopraffatto, ma anche affascinato..."
            rows={8}
            value={entry}
            onChange={(e) => setEntry(e.target.value)}
          />
        </CardContent>
        <CardFooter>
          <Button onClick={handleAnalyze} disabled={isLoading || !entry.trim()} className="w-full">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Analizza il mio stato d'animo
          </Button>
        </CardFooter>
      </Card>

      {analysis && (
        <Alert>
          <AlertTitle>Analisi Emotiva</AlertTitle>
          <AlertDescription>{analysis}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
