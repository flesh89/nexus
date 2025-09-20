'use client';

import * as React from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { MessageSquare, Send, Loader2, Bot, CalendarPlus, BrainCircuit, Puzzle, ArrowRight, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAppContext } from '@/context/app-context';
import { format, isValid } from 'date-fns';
import { Message } from '@/lib/types';


const placeholderActions = [
    {
        icon: <CalendarPlus className="h-5 w-5" />,
        text: "Aggiungi un evento",
        action: "Aggiungi un evento al mio calendario",
    },
    {
        icon: <BrainCircuit className="h-5 w-5" />,
        text: "Fammi una domanda",
        action: "Spiegami la prima legge di Newton",
    }
]

export default function ChatAssistant() {
  const { state, addEvent, logActivity, setActivePage, setQuizTopic } = useAppContext();
  const [isOpen, setIsOpen] = React.useState(false);
  const [input, setInput] = React.useState('');
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  
  React.useEffect(() => {
    const timer = setTimeout(() => {
      const scrollable = scrollAreaRef.current?.querySelector('div');
      if (scrollable) {
        scrollable.scrollTo({ top: scrollable.scrollHeight, behavior: 'smooth' });
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [messages]);

  
  const sendMessage = async (messageContent: string) => {
    if (!messageContent.trim() || isLoading) return;

    const userMessage: Message = { 
        id: uuidv4(), 
        role: 'user', 
        content: messageContent,
    };
    const currentMessages = [...messages, userMessage];
    setMessages(currentMessages);
    setIsLoading(true);

    try {
      const response = await fetch('/api/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: currentMessages.slice(-10) }),
      });

      const assistantResponse = await response.json();

      if (!response.ok) {
          throw new Error(assistantResponse.error || 'Impossibile ottenere una risposta dall\'assistente.');
      }
      
      if (assistantResponse.action) {
        if (assistantResponse.action === 'addEvent' && assistantResponse.payload) {
            const { title, date, time, description } = assistantResponse.payload;
            const eventDate = new Date(date);
            
            addEvent({
                title: title,
                date: isValid(eventDate) ? format(eventDate, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
                time: time,
                description: description,
                recurrence: 'none',
                reminders: [10] // Default reminder
            });
            
            const systemMessageContent = `Ho aggiunto l'evento "${title}" al tuo calendario.`;
            const systemMessage: Message = { id: uuidv4(), role: 'system', content: systemMessageContent };
            setMessages(prev => [...prev, systemMessage]);

            logActivity(`L'assistente AI ha aggiunto l'evento: "${title}"`);
            toast({
                title: "Evento Aggiunto!",
                description: `"${title}" è stato aggiunto al tuo calendario.`,
            });
            setActivePage('calendar');

        } else if (assistantResponse.action === 'createQuiz' && assistantResponse.payload) {
            const { topic } = assistantResponse.payload;
            const systemMessage: Message = {
                id: uuidv4(),
                role: 'system',
                content: `Perfetto! Ho preparato tutto per creare un quiz su "${topic}". Clicca il pulsante per iniziare.`,
                action: 'createQuiz',
                payload: { topic }
            };
            setMessages(prev => [...prev, systemMessage]);
        }
      } else if (assistantResponse.response) {
        const assistantMessage: Message = { id: uuidv4(), role: 'assistant', content: assistantResponse.response };
        setMessages(prev => [...prev, assistantMessage]);
      } else {
         const rawResponse = typeof assistantResponse === 'string' ? assistantResponse : JSON.stringify(assistantResponse);
         const assistantMessage: Message = { id: uuidv4(), role: 'assistant', content: rawResponse };
         setMessages(prev => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : 'Impossibile ottenere una risposta dall\'assistente.';
      const systemError: Message = { id: uuidv4(), role: 'system', content: `Si è verificato un errore: ${errorMessage}` };
      setMessages(prev => [...prev, systemError]);
    } finally {
      setIsLoading(false);
    }
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentInput = input;
    setInput('');
    await sendMessage(currentInput);
  };
  
  const handlePlaceholderClick = async (actionText: string) => {
    await sendMessage(actionText);
  }

  const handleQuizAction = (topic: string) => {
    if (setQuizTopic) {
        setQuizTopic(topic);
    }
    setActivePage('quizzes');
    setIsOpen(false);
  }
  
  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg bg-primary hover:bg-primary/90 z-50"
        size="icon"
      >
        <Sparkles className="h-8 w-8 text-primary-foreground" />
        <span className="sr-only">Apri Assistente Chat</span>
      </Button>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="flex flex-col sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>Assistente Nexus</SheetTitle>
            <SheetDescription>
              Chiedimi di aggiungere un evento o fai una domanda!
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-hidden">
            <ScrollArea className="h-full" ref={scrollAreaRef}>
              <div className="p-4 space-y-4">
                {messages.length === 0 && !isLoading && (
                   <div className="text-center text-muted-foreground pt-8">
                       <Sparkles className="h-12 w-12 mx-auto mb-4 text-primary/50" />
                       <h3 className="text-lg font-semibold">Come posso aiutarti?</h3>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-4 text-left">
                           {placeholderActions.map((action, index) => (
                               <button 
                                key={index}
                                onClick={() => handlePlaceholderClick(action.action)}
                                disabled={isLoading}
                                className="p-4 border rounded-lg hover:bg-muted text-sm flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed">
                                    {action.icon}
                                    <span>{action.text}</span>
                               </button>
                           ))}
                       </div>
                   </div>
                )}
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex items-start gap-3 ${
                      message.role === 'user' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    {message.role === 'assistant' && (
                      <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <Bot className="h-5 w-5 text-primary" />
                      </div>
                    )}
                     <div
                      className={`max-w-xs md:max-w-md rounded-lg px-4 py-2 flex flex-col group relative ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : message.role === 'assistant'
                          ? 'bg-muted'
                          : 'bg-transparent text-center text-xs text-muted-foreground italic w-full'
                      }`}
                    >
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        {message.action === 'createQuiz' && message.payload && (
                          <Button 
                            className="mt-2" 
                            onClick={() => handleQuizAction(message.payload.topic)}
                          >
                              Vai al Quiz <ArrowRight className="ml-2" />
                          </Button>
                      )}
                    </div>
                  </div>
                ))}
                 {isLoading && (
                    <div className="flex items-start gap-3">
                         <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                            <Bot className="h-5 w-5 text-primary" />
                        </div>
                        <div className="max-w-xs rounded-lg px-4 py-2 bg-muted">
                           <Loader2 className="h-5 w-5 animate-spin" />
                        </div>
                    </div>
                )}
              </div>
            </ScrollArea>
          </div>
          <SheetFooter>
            <form onSubmit={handleFormSubmit} className="flex w-full items-center space-x-2">
              <Input
                id="message"
                placeholder="Scrivi un messaggio..."
                className="flex-1"
                autoComplete="off"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
              />
              <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                <span className="sr-only">Invia</span>
              </Button>
            </form>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
