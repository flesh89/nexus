'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, Brain, Check, Shuffle, FastForward } from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import { cn } from '@/lib/utils';
import type { MemoryGameData, MemoryPair } from '@/lib/types';
import AvantiUnAltroPage from './avanti-un-altro-page';


type CardState = {
  id: number;
  content: string;
  type: 'term' | 'definition';
  pairId: number;
  isFlipped: boolean;
  isMatched: boolean;
};

// Fisher-Yates Shuffle Algorithm
const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

function MemoryGame() {
  const [topic, setTopic] = React.useState('');
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [gameData, setGameData] = React.useState<MemoryGameData | null>(null);
  const [cards, setCards] = React.useState<CardState[]>([]);
  const [flippedCards, setFlippedCards] = React.useState<number[]>([]);
  const [moves, setMoves] = React.useState(0);
  const [isGameFinished, setIsGameFinished] = React.useState(false);
  const { toast } = useToast();
  const { logActivity, t, checkAiUsage } = useAppContext();

  const handleGenerateGame = () => {
    if (!topic.trim()) {
      toast({ title: 'Argomento mancante', description: 'Per favore, inserisci un argomento per generare il gioco.', variant: 'destructive' });
      return;
    }
    checkAiUsage(async () => {
        setIsGenerating(true);
        setGameData(null);
        setCards([]);
        setMoves(0);
        setIsGameFinished(false);

        try {
          const response = await fetch('/api/generate-memory-game', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ topic }),
          });
          if (!response.ok) throw new Error('Impossibile generare il gioco di memoria.');

          const data = await response.json();
          setGameData(data);
          initializeGame(data.pairs);
          logActivity(`Generato un gioco di Memory sull'argomento: "${data.topic}"`);
        } catch (error) {
          toast({
            title: 'Generazione Gioco Fallita',
            description: error instanceof Error ? error.message : 'Si è verificato un errore sconosciuto.',
            variant: 'destructive',
          });
        } finally {
          setIsGenerating(false);
        }
    });
  };

  const initializeGame = (pairs: MemoryPair[]) => {
    const gameCards: Omit<CardState, 'id'>[] = [];
    pairs.forEach((pair, index) => {
      gameCards.push({ content: pair.term, type: 'term', pairId: index, isFlipped: false, isMatched: false });
      gameCards.push({ content: pair.definition, type: 'definition', pairId: index, isFlipped: false, isMatched: false });
    });
    const shuffled = shuffleArray(gameCards).map((card, id) => ({ ...card, id }));
    setCards(shuffled);
  };
  
  const handleCardClick = (cardId: number) => {
    const clickedCard = cards.find(c => c.id === cardId);
    if (!clickedCard || clickedCard.isFlipped || flippedCards.length >= 2) return;

    const newCards = cards.map(c => c.id === cardId ? { ...c, isFlipped: true } : c);
    setCards(newCards);
    setFlippedCards(prev => [...prev, cardId]);
  };
  
  React.useEffect(() => {
    if (flippedCards.length === 2) {
      const [firstId, secondId] = flippedCards;
      const firstCard = cards.find(c => c.id === firstId);
      const secondCard = cards.find(c => c.id === secondId);
      
      setMoves(moves => moves + 1);

      if (firstCard && secondCard && firstCard.pairId === secondCard.pairId) {
        const newCards = cards.map(c => 
            (c.id === firstId || c.id === secondId) ? { ...c, isMatched: true } : c);
        setCards(newCards);
        setFlippedCards([]);
        
        if (newCards.every(c => c.isMatched)) {
            setIsGameFinished(true);
            logActivity(`Completato il gioco di Memory su "${gameData?.topic}" in ${moves + 1} mosse.`);
        }

      } else {
        setTimeout(() => {
            const newCards = cards.map(c => 
                (c.id === firstId || c.id === secondId) ? { ...c, isFlipped: false } : c);
            setCards(newCards);
            setFlippedCards([]);
        }, 1000);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flippedCards, gameData?.topic]);


  const resetGame = () => {
    setGameData(null);
    setCards([]);
    setTopic('');
    setMoves(0);
    setIsGameFinished(false);
  }

  if (gameData && cards.length > 0) {
    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Memory: {gameData.topic}</CardTitle>
                <CardDescription>Abbina i termini alle loro definizioni. Mosse: {moves}</CardDescription>
            </CardHeader>
            <CardContent>
                {isGameFinished ? (
                     <div className="text-center py-10">
                        <Check className="h-16 w-16 mx-auto text-green-500" />
                        <h3 className="text-2xl font-bold mt-4">Congratulazioni!</h3>
                        <p className="text-muted-foreground">Hai completato il gioco in {moves} mosse.</p>
                        <Button onClick={resetGame} className="mt-6">Gioca Ancora</Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-4 gap-4">
                        {cards.map(card => (
                            <div 
                                key={card.id}
                                onClick={() => handleCardClick(card.id)}
                                className={cn(
                                    "aspect-square rounded-lg flex items-center justify-center p-2 text-center cursor-pointer transition-transform duration-300",
                                    "transform-style-3d",
                                    card.isFlipped ? "bg-secondary" : "bg-primary text-primary-foreground",
                                    card.isMatched && "opacity-50 cursor-default",
                                    !card.isFlipped && !card.isMatched && "hover:scale-105"
                                )}
                                style={{ transform: card.isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
                            >
                                <div className="text-xs sm:text-sm" style={{ transform: card.isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
                                    {card.isFlipped ? card.content : '?'}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
             <CardFooter>
                 <Button onClick={resetGame} variant="outline">Nuova Partita</Button>
            </CardFooter>
        </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Generatore di Giochi</CardTitle>
        <CardDescription>Impara divertendoti. Inserisci un argomento per creare un gioco di Memory.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="topic">Argomento</Label>
          <Input
            id="topic"
            placeholder="Es. Le capitali d'Europa, La tavola periodica..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            disabled={isGenerating}
          />
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleGenerateGame} disabled={isGenerating} className="w-full">
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generazione in corso...
            </>
          ) : (
            <>
              Crea Gioco di Memory <Brain className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function GamesPage() {
    const [activeGame, setActiveGame] = React.useState<'menu' | 'memory' | 'avanti'>('menu');

    if (activeGame === 'memory') {
        return <MemoryGame />;
    }
    
    if (activeGame === 'avanti') {
        return <AvantiUnAltroPage />;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Centro Giochi</CardTitle>
                <CardDescription>Scegli un gioco per iniziare a imparare divertendoti.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
                 <button onClick={() => setActiveGame('memory')} className="p-6 border rounded-lg hover:bg-muted text-left flex items-start gap-4">
                     <Brain className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
                    <div>
                        <h3 className="text-lg font-semibold">Memory</h3>
                        <p className="text-sm text-muted-foreground">Abbina termini e definizioni. Un classico per memorizzare.</p>
                    </div>
                </button>
                 <button onClick={() => setActiveGame('avanti')} className="p-6 border rounded-lg hover:bg-muted text-left flex items-start gap-4">
                     <FastForward className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
                    <div>
                        <h3 className="text-lg font-semibold">Avanti un Altro</h3>
                        <p className="text-sm text-muted-foreground">Rispondi a 30 domande veloci e cerca di mantenere il montepremi più alto possibile!</p>
                    </div>
                </button>
            </CardContent>
        </Card>
    );
}
