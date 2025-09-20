'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles, Loader2, Wand, CalendarPlus, BrainCircuit, BookOpen, Clock, Lightbulb, HelpCircle, GitBranch, Share2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAppContext } from '@/context/app-context';
import { format } from 'date-fns';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { AnalysisAction, AnalysisResult, PlanResult, DeconstructorResult, AnalogyResult, QuestionPredictionResult } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';


const actionIcons = {
    create_event: <CalendarPlus className="mr-2 h-4 w-4" />,
    create_quiz: <BrainCircuit className="mr-2 h-4 w-4" />,
    create_note: <BookOpen className="mr-2 h-4 w-4" />,
}

export default function AssistantPage() {
  const [inputText, setInputText] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [analysisResult, setAnalysisResult] = React.useState<AnalysisResult | null>(null);
  const { toast } = useToast();
  const { addEvent, setQuizTopic, setActivePage, addNote, logActivity, checkAiUsage } = useAppContext();
  
  // State for new features
  const [planTopic, setPlanTopic] = React.useState('');
  const [planTimeframe, setPlanTimeframe] = React.useState('1 settimana');
  const [isGeneratingPlan, setIsGeneratingPlan] = React.useState(false);
  const [studyPlan, setStudyPlan] = React.useState<PlanResult | null>(null);

  const [deconstructorInput, setDeconstructorInput] = React.useState('');
  const [deconstructorResult, setDeconstructorResult] = React.useState<DeconstructorResult | null>(null);
  const [isDeconstructing, setIsDeconstructing] = React.useState(false);

  const [analogyInput, setAnalogyInput] = React.useState('');
  const [analogyResult, setAnalogyResult] = React.useState<AnalogyResult | null>(null);
  const [isGeneratingAnalogy, setIsGeneratingAnalogy] = React.useState(false);

  const [predictorInput, setPredictorInput] = React.useState('');
  const [predictorResult, setPredictorResult] = React.useState<QuestionPredictionResult | null>(null);
  const [isPredicting, setIsPredicting] = React.useState(false);


  const handleAnalyze = () => {
    if (!inputText.trim()) {
        toast({ title: "Nessun testo inserito", description: "Per favore, incolla del testo da analizzare.", variant: "destructive" });
        return;
    }
    checkAiUsage(async () => {
        setIsLoading(true);
        setAnalysisResult(null);
        try {
            const response = await fetch('/api/analyze-text', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: inputText }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Impossibile analizzare il testo.');
            }
            const result = await response.json();
            setAnalysisResult(result);
        } catch (error) {
            console.error("Analysis failed:", error);
            toast({
                title: "Analisi Fallita",
                description: error instanceof Error ? error.message : "Si è verificato un errore sconosciuto.",
                variant: "destructive"
            });
        } finally {
            setIsLoading(false);
        }
    });
  };

  const handleActionClick = (action: AnalysisAction) => {
    switch (action.type) {
        case 'create_event':
            addEvent({
                title: action.payload.title,
                date: action.payload.date || format(new Date(), 'yyyy-MM-dd'),
                time: action.payload.time,
                description: `Creato dall'assistente basato su: "${analysisResult?.summary}"`,
                recurrence: 'none',
                reminders: [10],
            });
            toast({ title: "Evento Creato!", description: `"${action.payload.title}" è stato aggiunto al tuo calendario.`});
            setActivePage('calendar');
            break;
        case 'create_quiz':
            if (setQuizTopic) setQuizTopic(action.payload.topic);
            setActivePage('quizzes');
            toast({ title: "Pronto per il Quiz!", description: `Ho preparato un quiz su "${action.payload.topic}".`});
            break;
        case 'create_note':
            addNote({
                title: action.payload.title,
                content: action.payload.content,
            });
            toast({ title: "Nota Creata!", description: `Il riassunto è stato salvato nelle tue note.`});
            setActivePage('notes');
            break;
        default:
            console.warn("Azione non riconosciuta:", action.type);
    }
  }

  // Handlers for new features
  const handleGeneratePlan = () => {
     if (!planTopic.trim()) {
        toast({ title: "Nessun argomento inserito", description: "Per favore, inserisci un argomento per il piano di studio.", variant: "destructive" });
        return;
    }
    checkAiUsage(async () => {
        setIsGeneratingPlan(true);
        setStudyPlan(null);
        try {
            const response = await fetch('/api/generate-plan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic: planTopic, timeframe: planTimeframe }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Impossibile generare il piano di studio.');
            }

            const result = await response.json();
            setStudyPlan(result);
            logActivity(`Generato un piano di studio per: "${planTopic}"`);
        } catch (error) {
            toast({ title: "Generazione Piano Fallita", description: error instanceof Error ? error.message : "Si è verificato un errore sconosciuto.", variant: "destructive" });
        } finally {
            setIsGeneratingPlan(false);
        }
    });
  }

  const handleDeconstruct = () => {
    if (!deconstructorInput.trim()) return;
    checkAiUsage(async () => {
        setIsDeconstructing(true);
        setDeconstructorResult(null);
        try {
          const response = await fetch('/api/deconstruct-problem', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ problem: deconstructorInput }),
          });
          if (!response.ok) throw new Error('Impossibile decostruire il problema.');
          const result = await response.json();
          setDeconstructorResult(result);
          logActivity(`Usato il Decostruttore di Problemi.`);
        } catch (error) {
          toast({ title: "Decostruzione Fallita", description: error instanceof Error ? error.message : "Errore.", variant: "destructive" });
        } finally {
          setIsDeconstructing(false);
        }
    });
  };

  const handleGenerateAnalogy = () => {
    if (!analogyInput.trim()) return;
    checkAiUsage(async () => {
        setIsGeneratingAnalogy(true);
        setAnalogyResult(null);
        try {
          const response = await fetch('/api/generate-analogy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ concept: analogyInput }),
          });
          if (!response.ok) throw new Error('Impossibile generare l\'analogia.');
          const result = await response.json();
          setAnalogyResult(result);
          logActivity(`Generata un'analogia per: "${analogyInput}"`);
        } catch (error) {
          toast({ title: "Generazione Analogia Fallita", description: error instanceof Error ? error.message : "Errore.", variant: "destructive" });
        } finally {
          setIsGeneratingAnalogy(false);
        }
    });
  };
  
  const handlePredictQuestions = () => {
    if (!predictorInput.trim()) return;
    checkAiUsage(async () => {
        setIsPredicting(true);
        setPredictorResult(null);
        try {
          const response = await fetch('/api/predict-questions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: predictorInput }),
          });
          if (!response.ok) throw new Error('Impossibile prevedere le domande.');
          const result = await response.json();
          setPredictorResult(result);
          logActivity(`Usato il Previsore di Domande.`);
        } catch (error) {
          toast({ title: "Previsione Fallita", description: error instanceof Error ? error.message : "Errore.", variant: "destructive" });
        } finally {
          setIsPredicting(false);
        }
    });
  };


  return (
    <div className="space-y-8">
       <Card className="w-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Wand className="h-6 w-6 text-primary" />
                    Assistente di Testo
                </CardTitle>
                <CardDescription>
                    Incolla il testo di un compito, un'email o i tuoi appunti. L'AI lo analizzerà per aiutarti a creare eventi, quiz e riassunti.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Textarea 
                    placeholder="Incolla qui il testo da analizzare..."
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    rows={8}
                    disabled={isLoading}
                    className="text-base"
                />
            </CardContent>
            <CardFooter className="flex justify-end">
                <Button onClick={handleAnalyze} disabled={isLoading || !inputText.trim()} size="lg">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="ml-2 h-4 w-4" />}
                    Analizza Testo
                </Button>
            </CardFooter>
            {analysisResult && (
                <CardContent className="border-t pt-6 space-y-6">
                    <div>
                        <h3 className="font-semibold mb-2">Riassunto</h3>
                        <p className="text-muted-foreground whitespace-pre-wrap">{analysisResult.summary || "Nessun riassunto generato."}</p>
                    </div>
                    {analysisResult.suggested_actions && analysisResult.suggested_actions.length > 0 && (
                        <div>
                            <h3 className="font-semibold mb-2">Azioni Suggerite</h3>
                            <div className="flex flex-col gap-2">
                                {analysisResult.suggested_actions.map((action, index) => (
                                    <Button key={index} variant="outline" className="justify-start" onClick={() => handleActionClick(action)}>
                                        {actionIcons[action.type]} {action.label}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    )}
                </CardContent>
            )}
        </Card>
        
        <div className="grid gap-8 md:grid-cols-2">
            <Card className="w-full">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Lightbulb className="h-6 w-6 text-primary" /> Generatore di Piani di Studio</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="plan-topic">Argomento</Label>
                        <Input id="plan-topic" placeholder="Es. Seconda Guerra Mondiale" value={planTopic} onChange={(e) => setPlanTopic(e.target.value)} disabled={isGeneratingPlan} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="plan-timeframe">Arco Temporale</Label>
                        <Input id="plan-timeframe" placeholder="Es. 1 settimana, 3 giorni..." value={planTimeframe} onChange={(e) => setPlanTimeframe(e.target.value)} disabled={isGeneratingPlan} />
                    </div>
                </CardContent>
                <CardFooter className="flex justify-end">
                    <Button onClick={handleGeneratePlan} disabled={isGeneratingPlan || !planTopic.trim()}>
                        {isGeneratingPlan ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Clock className="ml-2 h-4 w-4" />} Crea Piano
                    </Button>
                </CardFooter>
                {studyPlan && (
                    <CardContent className="border-t pt-4">
                        <h3 className="font-semibold mb-2">Piano per "{planTopic}"</h3>
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                            {studyPlan.plan.map((item, index) => (
                                <div key={index} className="p-2 border rounded-md text-sm">
                                    <h4 className="font-semibold">{item.day}</h4>
                                    <p className="text-muted-foreground">{item.task}</p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                )}
            </Card>

            <Card className="w-full">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><GitBranch className="h-6 w-6 text-primary" /> Decostruttore di Problemi</CardTitle>
                </CardHeader>
                <CardContent>
                    <Textarea placeholder="Scrivi un problema complesso (matematica, fisica, logica)..." value={deconstructorInput} onChange={(e) => setDeconstructorInput(e.target.value)} rows={4} disabled={isDeconstructing} />
                </CardContent>
                <CardFooter className="flex justify-end">
                    <Button onClick={handleDeconstruct} disabled={isDeconstructing || !deconstructorInput.trim()}>
                        {isDeconstructing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="ml-2 h-4 w-4" />} Decostruisci
                    </Button>
                </CardFooter>
                {deconstructorResult && (
                    <CardContent className="border-t pt-4">
                       <Accordion type="single" collapsible className="w-full">
                            {deconstructorResult.steps.map(step => (
                                <AccordionItem value={`item-${step.step}`} key={step.step}>
                                    <AccordionTrigger>Passo {step.step}: {step.question}</AccordionTrigger>
                                    <AccordionContent><p className="text-muted-foreground">{step.hint}</p></AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                )}
            </Card>

            <Card className="w-full">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Share2 className="h-6 w-6 text-primary" /> Generatore di Analogia</CardTitle>
                </CardHeader>
                <CardContent>
                    <Input placeholder="Concetto da spiegare (es. 'La fotosintesi')..." value={analogyInput} onChange={(e) => setAnalogyInput(e.target.value)} disabled={isGeneratingAnalogy} />
                </CardContent>
                <CardFooter className="flex justify-end">
                    <Button onClick={handleGenerateAnalogy} disabled={isGeneratingAnalogy || !analogyInput.trim()}>
                        {isGeneratingAnalogy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="ml-2 h-4 w-4" />} Genera Analogia
                    </Button>
                </CardFooter>
                {analogyResult && (
                    <CardContent className="border-t pt-4">
                        <Alert>
                            <AlertTitle>Analogia per "{analogyInput}"</AlertTitle>
                            <AlertDescription>{analogyResult.analogy}</AlertDescription>
                        </Alert>
                    </CardContent>
                )}
            </Card>

            <Card className="w-full">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><HelpCircle className="h-6 w-6 text-primary" /> Previsore di Domande</CardTitle>
                </CardHeader>
                <CardContent>
                    <Textarea placeholder="Incolla qui le tue note o il materiale d'esame..." value={predictorInput} onChange={(e) => setPredictorInput(e.target.value)} rows={4} disabled={isPredicting} />
                </CardContent>
                <CardFooter className="flex justify-end">
                    <Button onClick={handlePredictQuestions} disabled={isPredicting || !predictorInput.trim()}>
                        {isPredicting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="ml-2 h-4 w-4" />} Prevedi Domande
                    </Button>
                </CardFooter>
                 {predictorResult && (
                    <CardContent className="border-t pt-4">
                         <ul className="list-disc list-inside space-y-2">
                            {predictorResult.questions.map((q, index) => (
                                <li key={index}><strong>[{q.type}]</strong> {q.question}</li>
                            ))}
                        </ul>
                    </CardContent>
                )}
            </Card>
        </div>
    </div>
  );
}
