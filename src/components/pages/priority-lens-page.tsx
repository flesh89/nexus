'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Filter, Sparkles } from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import type { Note } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function PriorityLensPage() {
  const { state, logActivity, checkAiUsage } = useAppContext();
  const { notes } = state;
  const [isLoading, setIsLoading] = React.useState(false);
  const [analysisResult, setAnalysisResult] = React.useState<{ analysis: string; recommendations: { noteId: string; reason: string }[] } | null>(null);
  const { toast } = useToast();

  const handleAnalyze = () => {
    if (notes.length < 3) {
      toast({
        title: "Poche note",
        description: "Aggiungi almeno 3 note per un'analisi significativa delle priorità.",
        variant: "destructive"
      });
      return;
    }
    checkAiUsage(async () => {
        setIsLoading(true);
        setAnalysisResult(null);
        try {
          const response = await fetch('/api/analyze-priorities', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ notes }),
          });
          if (!response.ok) throw new Error("Impossibile analizzare le priorità.");
          const result = await response.json();
          setAnalysisResult(result);
          logActivity("Usata la Lente di Priorità per analizzare le note.");
        } catch (error) {
          toast({
            title: "Analisi Fallita",
            description: error instanceof Error ? error.message : "Errore sconosciuto.",
            variant: "destructive"
          });
        } finally {
          setIsLoading(false);
        }
    });
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Filter className="h-6 w-6" /> Lente di Priorità</CardTitle>
          <CardDescription>
            L'AI analizzerà tutte le tue note personali per identificare i 3 compiti o argomenti più urgenti su cui dovresti concentrarti ora, basandosi su scadenze, parole chiave e contesto.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Hai attualmente {notes.length} note. Clicca il pulsante per avviare l'analisi.</p>
        </CardContent>
        <CardFooter>
          <Button onClick={handleAnalyze} disabled={isLoading || notes.length < 3} className="w-full">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            Analizza le mie priorità
          </Button>
        </CardFooter>
      </Card>
      
      {analysisResult && (
        <Card>
          <CardHeader>
            <CardTitle>Risultati dell'Analisi</CardTitle>
            <CardDescription>{analysisResult.analysis}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {analysisResult.recommendations.map((rec) => {
              const note = notes.find(n => n.id === rec.noteId);
              return note ? (
                <Alert key={rec.noteId}>
                    <AlertTitle>{note.title}</AlertTitle>
                    <AlertDescription>
                        <strong>Motivazione:</strong> {rec.reason}
                    </AlertDescription>
                </Alert>
              ) : null;
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
