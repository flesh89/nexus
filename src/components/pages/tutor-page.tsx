'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, BrainCircuit, Send, ArrowLeft, Bot, User } from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import { TutorSessionMessage } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function TutorPage() {
  const { toast } = useToast();
  const { logActivity, checkAiUsage } = useAppContext();
  const [topic, setTopic] = React.useState('');
  const [sessionHistory, setSessionHistory] = React.useState<TutorSessionMessage[]>([]);
  const [userAnswer, setUserAnswer] = React.useState('');
  const [isSessionActive, setIsSessionActive] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  
  React.useEffect(() => {
    const timer = setTimeout(() => {
      const scrollable = scrollAreaRef.current?.querySelector('div');
      if (scrollable) {
        scrollable.scrollTo({ top: scrollable.scrollHeight, behavior: 'smooth' });
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [sessionHistory]);

  const handleStartSession = () => {
    if (!topic.trim()) {
      toast({ title: 'Argomento mancante', description: 'Inserisci un argomento per iniziare il ripasso.', variant: 'destructive' });
      return;
    }
    checkAiUsage(async () => {
        setIsLoading(true);
        setSessionHistory([]);
        try {
            const response = await fetch('/api/tutor/start-session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic }),
            });
            if (!response.ok) throw new Error('Impossibile avviare la sessione di tutor.');
          const data = await response.json();
          setSessionHistory([{ role: 'tutor', text: data.question }]);
          setIsSessionActive(true);
          logActivity(`Iniziata sessione di Tutor AI su: "${topic}"`);
        } catch (error) {
          toast({ title: 'Errore', description: 'Impossibile avviare la sessione di tutor.', variant: 'destructive' });
        } finally {
          setIsLoading(false);
        }
    });
  };

  const handleSendAnswer = () => {
    if (!userAnswer.trim()) return;

    checkAiUsage(async () => {
        const newHistory: TutorSessionMessage[] = [...sessionHistory, { role: 'user', text: userAnswer }];
        setSessionHistory(newHistory);
        setUserAnswer('');
        setIsLoading(true);

        try {
            const response = await fetch('/api/tutor/continue-session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic, history: newHistory }),
            });
            if (!response.ok) throw new Error('Impossibile ottenere una risposta dal tutor.');
          
            const data = await response.json();
            const tutorResponse: TutorSessionMessage = {
              role: 'tutor',
              text: data.question,
              feedback: data.feedback,
              accuracy: data.accuracy
            };
            setSessionHistory(prev => [...prev, tutorResponse]);

        } catch (error) {
           toast({ title: 'Errore', description: 'Impossibile ottenere una risposta dal tutor.', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    });
  };
  
  const handleEndSession = () => {
    setIsSessionActive(false);
    setTopic('');
    setSessionHistory([]);
    logActivity(`Terminata sessione di Tutor AI.`);
  };


  if (!isSessionActive) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><BrainCircuit className="h-6 w-6" /> Tutor AI Interattivo</CardTitle>
          <CardDescription>Avvia una sessione di ripasso dinamica. L'AI ti farà delle domande, analizzerà le tue risposte e adatterà il ripasso in base alle tue lacune.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="topic">Quale argomento vuoi ripassare?</Label>
            <Input
              id="topic"
              placeholder="Es. La Rivoluzione Francese, La mitosi, Le leggi di Newton..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleStartSession()}
              disabled={isLoading}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleStartSession} disabled={isLoading || !topic.trim()} className="w-full">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            Inizia Ripasso
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full h-[calc(100vh-10rem)] flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Tutor AI: {topic}</CardTitle>
                <CardDescription>Rispondi alle domande per completare il ripasso.</CardDescription>
            </div>
            <Button variant="outline" onClick={handleEndSession}><ArrowLeft className="mr-2 h-4 w-4" /> Termina</Button>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden">
            <ScrollArea className="h-full" ref={scrollAreaRef}>
                 <div className="space-y-4 pr-4">
                    {sessionHistory.map((msg, index) => (
                        <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.role === 'tutor' && <Bot className="h-8 w-8 text-primary flex-shrink-0" />}
                            <div className={`rounded-lg p-3 max-w-xl ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                <p className="whitespace-pre-wrap">{msg.text}</p>
                                {msg.feedback && (
                                    <div className="mt-3 border-t border-muted-foreground/20 pt-2">
                                        <p className="text-xs italic">{msg.feedback}</p>
                                        <Badge variant="secondary" className="mt-2">Accuratezza: {msg.accuracy}/10</Badge>
                                    </div>
                                )}
                            </div>
                            {msg.role === 'user' && <User className="h-8 w-8 flex-shrink-0" />}
                        </div>
                    ))}
                    {isLoading && (
                         <div className="flex items-start gap-3 justify-start">
                            <Bot className="h-8 w-8 text-primary flex-shrink-0" />
                            <div className="rounded-lg p-3 bg-muted">
                                <Loader2 className="h-6 w-6 animate-spin" />
                            </div>
                        </div>
                    )}
                 </div>
            </ScrollArea>
        </CardContent>
        <CardFooter className="border-t pt-4">
            <div className="flex w-full items-start gap-2">
                <Textarea 
                    placeholder="Scrivi la tua risposta..."
                    value={userAnswer}
                    onChange={e => setUserAnswer(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendAnswer();
                        }
                    }}
                    rows={2}
                    disabled={isLoading}
                />
                <Button onClick={handleSendAnswer} disabled={isLoading || !userAnswer.trim()} size="icon" className="h-full">
                    <Send className="h-5 w-5" />
                </Button>
            </div>
        </CardFooter>
    </Card>
  );
}
