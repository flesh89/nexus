'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Scaling, Loader2, PlusCircle, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAppContext } from '@/context/app-context';

export default function LogicSolverPage() {
  const [ideas, setIdeas] = React.useState<string[]>(['', '']);
  const [analysis, setAnalysis] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();
  const { checkAiUsage } = useAppContext();

  const handleIdeaChange = (index: number, value: string) => {
    const newIdeas = [...ideas];
    newIdeas[index] = value;
    setIdeas(newIdeas);
  };
  
  const addIdeaInput = () => setIdeas([...ideas, '']);
  const removeIdeaInput = (index: number) => {
    if(ideas.length > 2) setIdeas(ideas.filter((_, i) => i !== index));
  }

  const handleAnalyze = () => {
    const validIdeas = ideas.filter(idea => idea.trim());
    if (validIdeas.length < 2) {
      toast({ title: 'Input insufficiente', description: 'Inserisci almeno due idee o argomenti contrastanti.', variant: 'destructive'});
      return;
    };
    checkAiUsage(async () => {
        setIsLoading(true);
        setAnalysis(null);
        try {
          const response = await fetch('/api/solve-logic-conflict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ideas: validIdeas }),
          });
          if (!response.ok) throw new Error("Impossibile analizzare il conflitto logico.");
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
            <Scaling className="h-6 w-6 text-primary" />
            Risolutore di Conflitti Logici
          </CardTitle>
          <CardDescription>
            Inserisci due o più idee contrastanti. L'AI ti aiuterà a individuare le incoerenze, i punti deboli e i possibili punti d'incontro.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {ideas.map((idea, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input 
                placeholder={`Idea, tesi o argomento ${index + 1}...`}
                value={idea}
                onChange={(e) => handleIdeaChange(index, e.target.value)}
              />
               {ideas.length > 2 && (
                <Button variant="ghost" size="icon" onClick={() => removeIdeaInput(index)}>
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
          <Button variant="outline" onClick={addIdeaInput}><PlusCircle className="mr-2 h-4 w-4"/> Aggiungi Idea</Button>
        </CardContent>
        <CardFooter>
          <Button onClick={handleAnalyze} disabled={isLoading || ideas.filter(i => i.trim()).length < 2} className="w-full">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Trova il Conflitto
          </Button>
        </CardFooter>
      </Card>

      {analysis && (
        <Alert>
          <AlertTitle>Analisi del Conflitto</AlertTitle>
          <AlertDescription className="whitespace-pre-wrap">{analysis}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
