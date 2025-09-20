'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { GitCommitHorizontal, Loader2, PlusCircle, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAppContext } from '@/context/app-context';

export default function DecisionMakerPage() {
  const [scenario, setScenario] = React.useState('');
  const [choices, setChoices] = React.useState<string[]>(['', '']);
  const [analysis, setAnalysis] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();
  const { checkAiUsage } = useAppContext();

  const handleChoiceChange = (index: number, value: string) => {
    const newChoices = [...choices];
    newChoices[index] = value;
    setChoices(newChoices);
  };
  
  const addChoiceInput = () => setChoices([...choices, '']);
  const removeChoiceInput = (index: number) => {
    if(choices.length > 2) setChoices(choices.filter((_, i) => i !== index));
  }

  const handleAnalyze = () => {
    const validChoices = choices.filter(c => c.trim());
    if (!scenario.trim() || validChoices.length < 2) {
      toast({ title: 'Input insufficiente', description: 'Inserisci uno scenario e almeno due possibili scelte.', variant: 'destructive'});
      return;
    };
    checkAiUsage(async () => {
        setIsLoading(true);
        setAnalysis(null);
        try {
          const response = await fetch('/api/analyze-decision', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ scenario, choices: validChoices }),
          });
          if (!response.ok) throw new Error("Impossibile analizzare la decisione.");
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
            <GitCommitHorizontal className="h-6 w-6 text-primary" />
            Simulatore di Decisioni
          </CardTitle>
          <CardDescription>
            Descrivi uno scenario e le possibili scelte. L'AI analizzerà le conseguenze logiche, i pro, i contro e le possibili alternative per aiutarti a decidere.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <Textarea 
            placeholder="Scenario: Devo scegliere se dedicare il weekend a studiare per l'esame di fisica o a finire il progetto di storia..."
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
            rows={4}
           />
           <div className="space-y-2">
              {choices.map((choice, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input 
                    placeholder={`Scelta ${index + 1}...`}
                    value={choice}
                    onChange={(e) => handleChoiceChange(index, e.target.value)}
                  />
                   {choices.length > 2 && (
                    <Button variant="ghost" size="icon" onClick={() => removeChoiceInput(index)}>
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button variant="outline" onClick={addChoiceInput}><PlusCircle className="mr-2 h-4 w-4"/> Aggiungi Scelta</Button>
           </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleAnalyze} disabled={isLoading || !scenario.trim() || choices.filter(c => c.trim()).length < 2} className="w-full">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Analizza Decisione
          </Button>
        </CardFooter>
      </Card>

      {analysis && (
        <Alert>
          <AlertTitle>Analisi dello Scenario</AlertTitle>
          <AlertDescription className="whitespace-pre-wrap">{analysis}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
