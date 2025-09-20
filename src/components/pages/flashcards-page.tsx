'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Layers, Loader2, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useAppContext } from '@/context/app-context';

type Flashcard = {
    id: number;
    question: string;
    answer: string;
}

export default function FlashcardsPage() {
  const [notes, setNotes] = React.useState('');
  const [flashcards, setFlashcards] = React.useState<Flashcard[]>([]);
  const [currentCard, setCurrentCard] = React.useState(0);
  const [isFlipped, setIsFlipped] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();
  const { state, checkAiUsage, clearPrefilledPrompt } = useAppContext();

  React.useEffect(() => {
    if (state.prefilledPrompt && state.prefilledPrompt.tool === 'flashcards') {
      setNotes(state.prefilledPrompt.prompt);
      clearPrefilledPrompt();
    }
  }, [state.prefilledPrompt, clearPrefilledPrompt]);


  const handleGenerate = () => {
    if (!notes.trim()) return;
    checkAiUsage(async () => {
        setIsLoading(true);
        setFlashcards([]);
        try {
          const response = await fetch('/api/generate-flashcards', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ notes }),
          });
          if (!response.ok) throw new Error("Impossibile generare le flashcard.");
          const result = await response.json();
          setFlashcards(result.flashcards.map((card: any, index: number) => ({...card, id: index})));
          setCurrentCard(0);
          setIsFlipped(false);
        } catch (error) {
          toast({
            title: "Generazione Fallita",
            description: error instanceof Error ? error.message : "Errore sconosciuto.",
            variant: 'destructive',
          });
        } finally {
          setIsLoading(false);
        }
    });
  };

  const handleNext = () => {
      setIsFlipped(false);
      setTimeout(() => {
        setCurrentCard((prev) => (prev + 1) % flashcards.length);
      }, 150);
  };

  const handlePrev = () => {
      setIsFlipped(false);
      setTimeout(() => {
        setCurrentCard((prev) => (prev - 1 + flashcards.length) % flashcards.length);
      }, 150);
  };

  if (flashcards.length > 0) {
      const card = flashcards[currentCard];
      return (
           <Card className="w-full max-w-2xl mx-auto">
               <CardHeader>
                   <CardTitle>Flashcards</CardTitle>
                   <CardDescription>Clicca sulla card per girarla. Usa i pulsanti per navigare.</CardDescription>
               </CardHeader>
               <CardContent className="flex flex-col items-center gap-4">
                  <div 
                    className="w-full h-64 rounded-lg flex items-center justify-center p-6 text-center cursor-pointer transition-transform duration-500 bg-secondary"
                    onClick={() => setIsFlipped(!isFlipped)}
                    style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)', transformStyle: 'preserve-3d' }}
                  >
                     <div className="backface-hidden" style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
                       <h3 className="text-xl font-semibold">{isFlipped ? card.answer : card.question}</h3>
                     </div>
                  </div>
                  <p className="text-sm text-muted-foreground">Card {currentCard + 1} di {flashcards.length}</p>
               </CardContent>
               <CardFooter className="justify-between">
                   <Button onClick={handlePrev}>Precedente</Button>
                   <Button onClick={() => setFlashcards([])}>Nuova Sessione</Button>
                   <Button onClick={handleNext}>Successivo</Button>
               </CardFooter>
           </Card>
      )
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Layers className="h-6 w-6 text-primary" />
          Flashcards Progressive
        </CardTitle>
        <CardDescription>
          Incolla i tuoi appunti e l'AI creerà delle flashcard interattive. Il sistema imparerà dalle tue risposte per ottimizzare le future sessioni di studio.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Textarea 
          placeholder="Incolla qui i tuoi appunti o un testo da cui generare le flashcard..."
          rows={10}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </CardContent>
      <CardFooter>
        <Button onClick={handleGenerate} disabled={isLoading || !notes.trim()} className="w-full">
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Genera Flashcards
        </Button>
      </CardFooter>
    </Card>
  );
}
