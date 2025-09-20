'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Share2, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAppContext } from '@/context/app-context';
import { MindMapResult } from '@/lib/types';


export default function MindMapPage() {
  const [topic, setTopic] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [mindMapData, setMindMapData] = React.useState<MindMapResult | null>(null);

  const { toast } = useToast();
  const { state, logActivity, checkAiUsage, clearPrefilledPrompt } = useAppContext();
  
  React.useEffect(() => {
    if (state.prefilledPrompt && state.prefilledPrompt.tool === 'mind-map') {
      setTopic(state.prefilledPrompt.prompt);
      clearPrefilledPrompt();
    }
  }, [state.prefilledPrompt, clearPrefilledPrompt]);


  const handleGenerateMap = () => {
    if (!topic.trim()) {
        toast({ title: 'Argomento mancante', description: 'Inserisci un argomento per la mappa mentale.', variant: 'destructive' });
        return;
    }
    checkAiUsage(async () => {
        setIsLoading(true);
        setMindMapData(null);
        try {
            const response = await fetch('/api/generate-mindmap', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic }),
            });

            if (!response.ok) {
                throw new Error('Impossibile generare la mappa mentale.');
            }

            const data: MindMapResult = await response.json();
            
            setMindMapData(data);
            logActivity(`Generata una mappa mentale per: "${topic}"`);

        } catch (error) {
            toast({ title: "Generazione Fallita", description: error instanceof Error ? error.message : "Errore sconosciuto.", variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    });
  }


  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Share2 className="h-6 w-6 text-primary" />
          Mappe Mentali Dinamiche
        </CardTitle>
        <CardDescription>
          Inserisci un argomento centrale e l'AI genererà una mappa mentale interattiva per visualizzare le connessioni.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input 
            placeholder="Argomento centrale (es. 'Il Sistema Solare')"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerateMap()}
            disabled={isLoading}
          />
          <Button onClick={handleGenerateMap} disabled={isLoading || !topic.trim()}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            Genera Mappa
          </Button>
        </div>
        <div className="h-[500px] w-full border rounded-lg bg-muted/20 p-4">
          {isLoading && <div className="flex items-center justify-center h-full text-muted-foreground"><Loader2 className="h-8 w-8 animate-spin" /></div>}
          {!isLoading && !mindMapData && (
            <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>La tua mappa mentale apparirà qui.</p>
            </div>
          )}
          {mindMapData && <p className='whitespace-pre-wrap'>{JSON.stringify(mindMapData, null, 2)}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
