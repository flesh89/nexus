'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Check, ArrowRight } from 'lucide-react';
import { useAppContext } from '@/context/app-context';

export default function ChallengesPage() {
    const { state, completeChallenge, setActivePage } = useAppContext();
    const { challenges } = state;

    const handleChallengeAction = (challengeId: string, type: string) => {
        if (type === 'quiz') {
            setActivePage('quizzes');
        } else if (type === 'notes') {
            setActivePage('notes');
        } else if (type === 'tutor') {
            setActivePage('tutor');
        }
        // The timer challenge completion is handled within the StudyTimer component,
        // so no direct action is needed here besides maybe navigating if we build a dedicated timer page.
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Sfide</CardTitle>
                    <CardDescription>Completa queste sfide per guadagnare punti bonus e far salire di livello il tuo apprendimento!</CardDescription>
                </CardHeader>
            </Card>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {challenges.map(challenge => (
                    <Card key={challenge.id} className={`flex flex-col ${challenge.isCompleted ? 'bg-muted/50' : ''}`}>
                        <CardHeader>
                            <CardTitle className="text-lg">{challenge.text}</CardTitle>
                            <CardDescription>+ {challenge.points} Punti</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-1 space-y-4">
                            <div className="flex items-center gap-2">
                                <Progress value={challenge.isCompleted ? 100 : (challenge.progress / challenge.target) * 100} />
                                <span className="text-sm font-medium">{challenge.progress}/{challenge.target}</span>
                            </div>
                        </CardContent>
                        <div className="p-6 pt-0">
                           {challenge.isCompleted ? (
                             <Button disabled className="w-full">
                                <Check className="mr-2 h-4 w-4" />
                                Completata
                            </Button>
                           ) : (
                             <Button onClick={() => handleChallengeAction(challenge.id, challenge.type)} className="w-full">
                                Vai alla sfida <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                           )}
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
