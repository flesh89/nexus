'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Sparkles, Check, X, Trophy } from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import { useToast } from '@/hooks/use-toast';
import type { Quiz, QuizQuestion } from '@/lib/types';
import { Progress } from '@/components/ui/progress';

const INITIAL_PRIZE = 1200;
const MINIMUM_PRIZE = 50;
const TOTAL_QUESTIONS = 30;

export default function AvantiUnAltroPage() {
  const { logActivity, dispatch } = useAppContext();
  const { toast } = useToast();
  const [quiz, setQuiz] = React.useState<Quiz | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0);
  const [prizeMoney, setPrizeMoney] = React.useState(INITIAL_PRIZE);
  const [isFinished, setIsFinished] = React.useState(false);
  const [wrongAnswers, setWrongAnswers] = React.useState(0);
  const [showResult, setShowResult] = React.useState(false);
  const [wasCorrect, setWasCorrect] = React.useState(false);

  const handleStartGame = async () => {
    setIsLoading(true);
    setQuiz(null);
    setShowResult(false);
    setIsFinished(false);
    setCurrentQuestionIndex(0);
    setPrizeMoney(INITIAL_PRIZE);
    setWrongAnswers(0);
    try {
      const response = await fetch('/api/generate-avanti-un-altro', {
        method: 'POST',
      });
      if (!response.ok) throw new Error('Impossibile generare il gioco.');
      const data = await response.json();
      setQuiz(data);
      logActivity('Iniziato gioco "Avanti un Altro"');
    } catch (error) {
      toast({ title: 'Errore', description: 'Impossibile creare il gioco.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswer = (answer: string) => {
    if (!quiz || showResult) return;

    const correct = quiz.questions[currentQuestionIndex].correctAnswer === answer;
    setWasCorrect(correct);

    if (!correct) {
      setWrongAnswers(prev => prev + 1);
      setPrizeMoney(prev => Math.max(MINIMUM_PRIZE, Math.floor(prev / 2)));
    }
    setShowResult(true);

    setTimeout(() => {
        if (currentQuestionIndex < TOTAL_QUESTIONS - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setShowResult(false);
        } else {
            setIsFinished(true);
            logActivity(`Terminato "Avanti un Altro" con un montepremi di ${prizeMoney} punti.`);
            dispatch({ type: 'ADD_POINTS_FOR_INVITE' }); // Generic action to add points
        }
    }, 2000);
  };
  
  const resetGame = () => {
    setQuiz(null);
  }

  if (isLoading) {
    return (
      <Card className="w-full max-w-2xl mx-auto text-center">
        <CardContent className="p-10">
          <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground mt-4">Sto preparando le domande, un attimo...</p>
        </CardContent>
      </Card>
    );
  }

  if (isFinished) {
      return (
         <Card className="w-full max-w-2xl mx-auto text-center">
            <CardHeader>
                <CardTitle>Partita Terminata!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                 <Trophy className="h-24 w-24 mx-auto text-yellow-500" />
                 <p className="text-xl">Hai vinto</p>
                 <p className="text-6xl font-bold text-primary">{prizeMoney} punti!</p>
                 <p className="text-muted-foreground">Hai dato {wrongAnswers} risposte sbagliate su {TOTAL_QUESTIONS}.</p>
            </CardContent>
            <CardFooter>
                 <Button onClick={resetGame} className="w-full">Gioca Ancora</Button>
            </CardFooter>
         </Card>
      )
  }

  if (quiz) {
    const question = quiz.questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / TOTAL_QUESTIONS) * 100;
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle>Avanti un Altro!</CardTitle>
          <CardDescription>Montepremi attuale: <span className="font-bold text-primary">{prizeMoney} punti</span></CardDescription>
          <Progress value={progress} className="mt-2" />
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-lg font-semibold text-center min-h-[6rem] flex items-center justify-center">
            {question.question}
          </p>
          <div className="grid grid-cols-2 gap-4">
            {question.options.map((option, index) => (
              <Button
                key={index}
                onClick={() => handleAnswer(option)}
                disabled={showResult}
                variant={showResult && option === question.correctAnswer ? 'default' : 'outline'}
                className={`h-auto py-4 whitespace-normal text-base relative ${
                    showResult && option === question.correctAnswer ? 'bg-green-500 hover:bg-green-500 border-green-500 text-white' : ''
                } ${
                    showResult && !wasCorrect && option !== question.correctAnswer ? 'bg-red-500 hover:bg-red-500 border-red-500 text-white' : ''
                }`}
              >
                {option}
                {showResult && option === question.correctAnswer && <Check className="absolute right-2 top-2 h-5 w-5" />}
                {showResult && !wasCorrect && option !== question.correctAnswer && <X className="absolute right-2 top-2 h-5 w-5" />}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Avanti un Altro!</CardTitle>
        <CardDescription>
          Rispondi a 30 domande di cultura generale. Ogni errore dimezza il montepremi. Parti da 1200 punti. Sei pronto?
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button onClick={handleStartGame} className="w-full" size="lg">
          <Sparkles className="mr-2 h-5 w-5" />
          Inizia la Partita
        </Button>
      </CardFooter>
    </Card>
  );
}
