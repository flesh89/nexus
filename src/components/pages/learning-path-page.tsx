'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, Workflow, ArrowRight } from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import type { LearningPath } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const suggestedGoals = [
    "Imparare le basi di Python",
    "Capire la teoria della relatività di Einstein",
    "Prepararmi per l'esame di Diritto Privato",
    "Studiare la storia dell'Impero Romano",
    "Comprendere il funzionamento dei buchi neri",
];

export default function LearningPathPage() {
    const [goal, setGoal] = React.useState('');
    const [isLoading, setIsLoading] = React.useState(false);
    const [learningPath, setLearningPath] = React.useState<LearningPath | null>(null);
    const { toast } = useToast();
    const { logActivity, checkAiUsage, prefillPrompt, setActivePage } = useAppContext();

    const handleGeneratePath = () => {
        if (!goal.trim()) {
            toast({ title: "Obiettivo mancante", description: "Inserisci un obiettivo di apprendimento.", variant: "destructive" });
            return;
        }
        checkAiUsage(async () => {
            setIsLoading(true);
            setLearningPath(null);
            try {
                const response = await fetch('/api/generate-learning-path', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ goal }),
                });

                if (!response.ok) {
                    throw new Error('Impossibile generare il percorso di apprendimento.');
                }
                const data = await response.json();
                setLearningPath(data);
                logActivity(`Generato un percorso di apprendimento per: "${goal}"`);

            } catch (error) {
                toast({ title: "Generazione Fallita", description: error instanceof Error ? error.message : "Errore sconosciuto.", variant: "destructive" });
            } finally {
                setIsLoading(false);
            }
        });
    };
    
    const handleToolClick = (tool: 'mind-map' | 'flashcards' | 'quiz' | 'debate', prompt: string) => {
        prefillPrompt(tool, prompt);
        setActivePage(tool);
    };

    return (
        <div className="space-y-8">
            <Card className="w-full max-w-3xl mx-auto">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-2xl"><Workflow /> Percorsi di Apprendimento</CardTitle>
                    <CardDescription>Inserisci un obiettivo a lungo termine. L'AI creerà una roadmap di studio personalizzata usando gli strumenti dell'app.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex gap-2">
                        <Input
                            placeholder="Il mio obiettivo è..."
                            value={goal}
                            onChange={(e) => setGoal(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleGeneratePath()}
                            disabled={isLoading}
                        />
                        <Button onClick={handleGeneratePath} disabled={isLoading || !goal.trim()}>
                            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                            Crea Percorso
                        </Button>
                    </div>
                     <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Non sai da dove iniziare? Prova uno di questi:</p>
                        <div className="flex flex-wrap gap-2">
                            {suggestedGoals.map((sg, i) => (
                                <Button key={i} variant="outline" size="sm" onClick={() => setGoal(sg)}>{sg}</Button>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {learningPath && (
                <Card className="w-full max-w-3xl mx-auto">
                    <CardHeader>
                        <CardTitle>Il tuo percorso per: "{learningPath.goal}"</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Accordion type="single" collapsible defaultValue="item-0" className="w-full">
                            {learningPath.modules.map((module, index) => (
                                <AccordionItem value={`item-${index}`} key={index}>
                                    <AccordionTrigger className="text-lg">{index + 1}. {module.title}</AccordionTrigger>
                                    <AccordionContent className="space-y-4">
                                        <p className="text-muted-foreground">{module.description}</p>
                                        <div className="space-y-2">
                                            {module.suggestedTools?.map((tool, toolIndex) => (
                                                <Button key={toolIndex} variant="secondary" className="w-full justify-between" onClick={() => handleToolClick(tool.tool, tool.prompt)}>
                                                    <span>Usa "{tool.prompt}" con lo strumento <strong>{tool.tool}</strong></span>
                                                    <ArrowRight className="h-4 w-4" />
                                                </Button>
                                            ))}
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
