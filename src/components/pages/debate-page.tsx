'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, MessageSquareQuote, Send, ArrowLeft, Bot, User } from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import { DebateMessage } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function DebatePage() {
  const { toast } = useToast();
  const { state, logActivity, checkAiUsage, clearPrefilledPrompt } = useAppContext();
  const [topic, setTopic] = React.useState('');
  const [userThesis, setUserThesis] = React.useState('');
  const [conversation, setConversation] = React.useState<DebateMessage[]>([]);
  const [userInput, setUserInput] = React.useState('');
  const [isSessionActive, setIsSessionActive] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  
  React.useEffect(() => {
    if (state.prefilledPrompt && state.prefilledPrompt.tool === 'debate') {
      setTopic(state.prefilledPrompt.prompt);
      clearPrefilledPrompt();
    }
  }, [state.prefilledPrompt, clearPrefilledPrompt]);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      const scrollable = scrollAreaRef.current?.querySelector('div');
      if (scrollable) {
        scrollable.scrollTo({ top: scrollable.scrollHeight, behavior: 'smooth' });
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [conversation]);

  const handleStartDebate = () => {
    if (!topic.trim() || !userThesis.trim()) {
      toast({ title: 'Dati mancanti', description: 'Inserisci sia un argomento che la tua tesi per iniziare.', variant: 'destructive' });
      return;
    }
    
    checkAiUsage(async () => {
        setIsLoading(true);
        setConversation([]);
        
        const initialUserMessage: DebateMessage = { role: 'user', text: userThesis };
        
        try {
            const response = await fetch('/api/debate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic, history: [initialUserMessage] }),
            });
            if (!response.ok) throw new Error('Impossibile avviare il dibattito.');
            
            const data = await response.json();
            const aiResponse: DebateMessage = { role: 'ai', text: data.response };

            setConversation([initialUserMessage, aiResponse]);
            setIsSessionActive(true);
            logActivity(`Iniziato un dibattito sull'argomento: "${topic}"`);
            
        } catch (error) {
          toast({ title: 'Errore', description: 'Impossibile avviare il dibattito.', variant: 'destructive' });
        } finally {
          setIsLoading(false);
        }
    });
  };

  const handleSendArgument = () => {
    if (!userInput.trim()) return;

    checkAiUsage(async () => {
        const newHistory: DebateMessage[] = [...conversation, { role: 'user', text: userInput }];
        setConversation(newHistory);
        setUserInput('');
        setIsLoading(true);

        try {
            const response = await fetch('/api/debate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic, history: newHistory }),
            });
            if (!response.ok) throw new Error('Impossibile ottenere una risposta dall\'AI.');
          
            const data = await response.json();
            const aiResponse: DebateMessage = { role: 'ai', text: data.response };
            setConversation(prev => [...prev, aiResponse]);

        } catch (error) {
           toast({ title: 'Errore', description: 'Impossibile ottenere una risposta dall\'AI.', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    });
  };
  
  const handleEndDebate = () => {
    setIsSessionActive(false);
    setTopic('');
    setUserThesis('');
    setConversation([]);
    logActivity(`Terminato un dibattito.`);
  };


  if (!isSessionActive) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><MessageSquareQuote className="h-6 w-6" /> Simulatore di Dibattito</CardTitle>
          <CardDescription>Affina le tue capacità di argomentazione. Scegli un argomento, esponi la tua tesi e confrontati con un avversario logico (l'AI).</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="topic">Argomento del Dibattito</Label>
            <Input
              id="topic"
              placeholder="Es. Energia nucleare: pro e contro, L'arte moderna è vera arte?..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="thesis">La tua Tesi Iniziale</Label>
            <Textarea
              id="thesis"
              placeholder="Es. Sostengo che l'energia nucleare sia una fonte energetica essenziale per il futuro..."
              value={userThesis}
              onChange={(e) => setUserThesis(e.target.value)}
              rows={4}
              disabled={isLoading}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleStartDebate} disabled={isLoading || !topic.trim() || !userThesis.trim()} className="w-full">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            Inizia Dibattito
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full h-[calc(100vh-10rem)] flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Dibattito: {topic}</CardTitle>
                <CardDescription>Rispondi all'avversario per difendere la tua tesi.</CardDescription>
            </div>
            <Button variant="outline" onClick={handleEndDebate}><ArrowLeft className="mr-2 h-4 w-4" /> Termina</Button>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden">
            <ScrollArea className="h-full" ref={scrollAreaRef}>
                 <div className="space-y-4 pr-4">
                    {conversation.map((msg, index) => (
                        <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.role === 'ai' && <Bot className="h-8 w-8 text-primary flex-shrink-0" />}
                            <div className={`rounded-lg p-3 max-w-xl ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                <p className="whitespace-pre-wrap">{msg.text}</p>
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
                    placeholder="Scrivi la tua argomentazione o confutazione..."
                    value={userInput}
                    onChange={e => setUserInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendArgument();
                        }
                    }}
                    rows={2}
                    disabled={isLoading}
                />
                <Button onClick={handleSendArgument} disabled={isLoading || !userInput.trim()} size="icon" className="h-full">
                    <Send className="h-5 w-5" />
                </Button>
            </div>
        </CardFooter>
    </Card>
  );
}
