'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, PlusCircle, X } from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import { SynthesisResult } from '@/lib/types';

export default function SynthesisPage() {
  const [topics, setTopics] = React.useState<string[]>(['', '']);
  const [isLoading, setIsLoading] = React.useState(false);
  const [synthesisResult, setSynthesisResult] = React.useState<SynthesisResult | null>(null);
  const { toast } = useToast();
  const { logActivity, checkAiUsage } = useAppContext();

  const handleTopicChange = (index: number, value: string) => {
    const newTopics = [...topics];
    newTopics[index] = value;
    setTopics(newTopics);
  };

  const addTopicInput = () => {
    setTopics([...topics, '']);
  };

  const removeTopicInput = (index: number) => {
    if (topics.length <= 2) return;
    const newTopics = topics.filter((_, i) => i !== index);
    setTopics(newTopics);
  };

  const handleSynthesize = () => {
    const validTopics = topics.filter(t => t.trim() !== '');
    if (validTopics.length < 2) {
      toast({
        title: "Argomenti insufficienti",
        description: "Per favore, inserisci almeno due argomenti da sintetizzare.",
        variant: "destructive",
      });
      return;
    }

    checkAiUsage(async () => {
        setIsLoading(true);
        setSynthesisResult(null);
        try {
          const response = await fetch('/api/create-synthesis', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topics: validTopics }),
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Impossibile generare la sintesi.');
          }

          const result = await response.json();
          setSynthesisResult(result);
          logActivity(`Generata una sintesi per gli argomenti: ${validTopics.join(', ')}`);
        } catch (error) {
          toast({
            title: "Sintesi Fallita",
            description: error instanceof Error ? error.message : "Si è verificato un errore sconosciuto.",
            variant: "destructive",
          });
        } finally {
          setIsLoading(false);
        }
    });
  };

  return (
    <div className="grid gap-8">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            Sintetizzatore Concettuale
          </CardTitle>
          <CardDescription>
            Inserisci due o più argomenti, anche se non correlati. L'AI creerà un "ponte concettuale" tra di loro, rivelando connessioni inaspettate.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {topics.map((topic, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                placeholder={`Argomento ${index + 1}...`}
                value={topic}
                onChange={(e) => handleTopicChange(index, e.target.value)}
                disabled={isLoading}
                className="text-base"
              />
              {topics.length > 2 && (
                <Button variant="ghost" size="icon" onClick={() => removeTopicInput(index)} disabled={isLoading}>
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
          <Button variant="outline" onClick={addTopicInput} disabled={isLoading}>
            <PlusCircle className="mr-2 h-4 w-4" /> Aggiungi Argomento
          </Button>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button onClick={handleSynthesize} disabled={isLoading || topics.filter(t => t.trim()).length < 2} size="lg">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sintetizzazione in corso...
              </>
            ) : (
              <>
                Sintetizza <Sparkles className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {synthesisResult && (
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Ponte Concettuale</CardTitle>
            <CardDescription>
              Una sintesi creativa degli argomenti forniti.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground whitespace-pre-wrap text-lg leading-relaxed">
              {synthesisResult.synthesis}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
