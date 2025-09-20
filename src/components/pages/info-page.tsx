'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Star, Send, Loader2, Check, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '../ui/textarea';
import { cn } from '@/lib/utils';

const features = [
  {
    title: "🏠 Stanze di Studio Private (Spaces)",
    content: "Crea 'Classi' private per collaborare. Ogni classe ha una chat, note e compiti condivisi. La chat è moderata: messaggi inappropriati comportano 'strike' che possono portare al blocco."
  },
  {
    title: "🤖 Assistente AI Intelligente",
    content: "L'Assistente analizza il testo che incolli per suggerire azioni contestuali come creare eventi, note o quiz. Nella chat mobile, puoi chiedere all'AI di eseguire queste azioni direttamente."
  },
  {
    title: "📅 Generatore di Piani di Studio",
    content: "Inserisci un argomento e un arco di tempo, e l'AI creerà un piano di studio strutturato per aiutarti a prepararti in modo efficiente."
  },
  {
    title: "🧠 Quiz e Giochi Interattivi",
    content: "Genera quiz su qualsiasi argomento, con timer opzionale. Gioca a Memory per abbinare termini e definizioni, o mettiti alla prova con il quiz a raffica di 'Avanti un Altro'."
  },
  {
    title: "👨‍🏫 Tutor AI Interattivo",
    content: "Avvia sessioni di ripasso individuali. Il Tutor AI ti porrà domande aperte, valuterà le tue risposte con un punteggio e adatterà il ripasso di conseguenza."
  },
  {
    title: "🚀 Gamification e Produttività",
    content: "Guadagna punti, completa sfide e scala la classifica. Usa lo 'Study Timer' per sessioni di studio mirate e la 'Modalità Zen' per eliminare le distrazioni."
  },
  {
      title: "💡 Strumenti di Analisi e Creatività",
      content: "Esplora una suite di strumenti avanzati: 'Sintetizzatore' per collegare idee, 'Mappe Mentali' per visualizzare concetti, 'Simulatore di Decisioni' per analizzare scelte, 'Simulatore Storico' per vivere la storia e 'Il Saggio' per ottenere prospettive profonde."
  },
  {
      title: "🌙 Sogno Lucido (Ripasso Notturno)",
      content: "Registra la tua voce mentre ripassi un concetto. L'app programmerà una notifica che, una volta aperta, riprodurrà la tua registrazione audio, sfruttando i momenti di sonno leggero per rinforzare la memoria."
  }
];

const techStack = [
    { name: "Frontend", value: "Next.js (App Router), React, TypeScript" },
    { name: "Stile", value: "Tailwind CSS, ShadCN UI" },
    { name: "Intelligenza Artificiale", value: "OpenRouter (utilizzando il modello mistralai/mixtral-8x7b-instruct)" },
    { name: "Backend & Database", value: "Firebase (Firestore) per la gestione in tempo reale" },
    { name: "Hosting", value: "Firebase App Hosting" },
]

function FeedbackCard() {
    const { toast } = useToast();
    const [rating, setRating] = React.useState(0);
    const [hoverRating, setHoverRating] = React.useState(0);
    const [comment, setComment] = React.useState('');
    const [isLoading, setIsLoading] = React.useState(false);
    const [isSent, setIsSent] = React.useState(false);

    const handleSubmit = async () => {
        if (rating === 0 && !comment.trim()) {
            toast({ title: "Feedback vuoto", description: "Per favore, lascia almeno una valutazione o un commento.", variant: 'destructive' });
            return;
        }

        setIsLoading(true);
        try {
             const response = await fetch('/api/send-feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ratings: { "Valutazione Generale": rating }, comment }),
            });
            if (!response.ok) throw new Error("Impossibile inviare il feedback.");
            setIsSent(true);

        } catch (error) {
            toast({ title: "Errore", description: error instanceof Error ? error.message : "Impossibile inviare il feedback.", variant: 'destructive'});
        } finally {
            setIsLoading(false);
        }
    }
    
    if (isSent) {
        return (
             <div className="text-center p-8 border rounded-lg bg-background flex flex-col items-center">
                <Check className="h-16 w-16 text-green-500 mb-4" />
                <h3 className="text-2xl font-bold">Grazie per il tuo feedback!</h3>
                <p className="text-muted-foreground mt-2">La tua opinione è preziosa.</p>
             </div>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Lascia un Feedback</CardTitle>
                <CardDescription>Aiutaci a migliorare! Come valuteresti la tua esperienza generale con l'app?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex justify-center gap-2" onMouseLeave={() => setHoverRating(0)}>
                    {[1, 2, 3, 4, 5].map((star) => (
                        <Star 
                            key={star}
                            className={cn("h-10 w-10 cursor-pointer transition-colors", (hoverRating || rating) >= star ? 'text-yellow-500 fill-yellow-400' : 'text-muted-foreground')}
                            onMouseEnter={() => setHoverRating(star)}
                            onClick={() => setRating(star)}
                        />
                    ))}
                </div>
                 <Textarea 
                    placeholder="Hai qualche suggerimento o hai trovato un bug? (Opzionale)"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                 />
            </CardContent>
            <CardFooter>
                <Button className="w-full" onClick={handleSubmit} disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Invia Feedback
                </Button>
            </CardFooter>
        </Card>
    )
}


export default function InfoPage() {

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
        <Card className="text-center">
            <CardHeader>
                <CardTitle className="text-3xl">Nexus</CardTitle>
                <CardDescription className="text-lg">Un'idea realizzata con passione.</CardDescription>
            </CardHeader>
             <CardContent>
                <p className="text-2xl font-bold text-primary">Creato da Arun Maso</p>
            </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-primary/20 to-transparent">
            <CardHeader>
                <CardTitle className="text-3xl text-primary">Un Messaggio Per Te</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-lg text-foreground/90">
                <p>
                    Ciao,
                    se stai leggendo queste parole, fermati un attimo e ascolta. Non sono istruzioni né formule, ma qualcosa di più profondo: un pezzo di vita, una parte di me che vuole raggiungerti.
                </p>
                <p>
                    A volte ti sentirai perso, insicuro, come se il mondo ti stesse chiedendo troppo. Lo so. È normale avere paura, dubbi, sentirsi piccoli. Ma proprio in quei momenti, dentro di te, c’è una forza che aspetta solo di essere risvegliata. È silenziosa, invisibile, ma reale: la forza che ti fa rialzare quando cadi, che ti fa provare ancora, che ti fa andare avanti anche quando tutto sembra impossibile.
                </p>
                <p>
                    Non lasciare che gli errori ti definiscano. Ogni caduta è un insegnamento, ogni sconfitta un mattone per costruire te stesso più forte. Non gareggiare con gli altri: confrontati con te stesso, con ciò che puoi diventare. Ogni piccolo passo conta, ogni scelta coraggiosa ti avvicina a chi vuoi essere.
                </p>
                <p>
                    Respira. Guarda davanti a te. Anche quando non lo vedi, il futuro è nelle tue mani. Non è qualcosa che subisci: è qualcosa che costruisci, un giorno alla volta, con impegno, coraggio e curiosità.
                </p>
                <p>
                    Non sei solo. Qualcuno crede in te, anche se non lo sai. E il mondo ha bisogno di quello che solo tu puoi dare.
                    Usa ogni occasione, ogni strumento, ogni errore, per crescere.
                    E ricorda: ciò che fai oggi, anche se sembra piccolo, può cambiare la tua vita e quella degli altri.
                </p>
                <p>
                    Porta con te questa certezza: la tua passione, il tuo impegno e la tua volontà sono più potenti di ogni paura.
                    Credi in te stesso. Vai avanti. E lascia che il mondo scopra quanto puoi essere grande.
                </p>
                <p>
                    Con fiducia e cuore, un saluto.
                </p>
            </CardContent>
        </Card>
        
        <FeedbackCard />

        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><BrainCircuit /> Manuale d'Uso e Funzionalità</CardTitle>
            </CardHeader>
            <CardContent>
                <Accordion type="single" collapsible className="w-full">
                    {features.map((feature, index) => (
                        <AccordionItem value={`item-${index}`} key={index}>
                            <AccordionTrigger className="text-lg">{feature.title}</AccordionTrigger>
                            <AccordionContent className="text-base text-muted-foreground">
                                {feature.content}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </CardContent>
        </Card>
        
         <Card>
            <CardHeader>
                <CardTitle>Stack Tecnologico</CardTitle>
            </CardHeader>
            <CardContent>
               <ul className="space-y-2">
                   {techStack.map((tech, index) => (
                       <li key={index} className="flex flex-col sm:flex-row">
                           <strong className="w-full sm:w-1/4">{tech.name}:</strong>
                           <span className="text-muted-foreground sm:w-3/4">{tech.value}</span>
                       </li>
                   ))}
               </ul>
            </CardContent>
        </Card>
    </div>
  );
}
