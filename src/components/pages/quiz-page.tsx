'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useAppContext } from '@/context/app-context';
import type { Quiz, QuizQuestion } from '@/lib/types';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Timer, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';


const QUESTION_TIME_LIMIT = 30; // 30 seconds per question

export default function QuizPage() {
  const { logActivity, addQuizAttempt, t, state, clearPrefilledPrompt, checkAiUsage } = useAppContext();
  const { toast } = useToast();
  
  const [generatedQuiz, setGeneratedQuiz] = React.useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0);
  const [selectedAnswer, setSelectedAnswer] = React.useState<string | null>(null);
  const [score, setScore] = React.useState(0);
  const [isFinished, setIsFinished] = React.useState(false);
  const [isTimerEnabled, setIsTimerEnabled] = React.useState(false);
  const [timeLeft, setTimeLeft] = React.useState(QUESTION_TIME_LIMIT);
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);

  const [topic, setTopic] = React.useState('');
  const [isGenerating, setIsGenerating] = React.useState(false);
  
  const [relatedTopics, setRelatedTopics] = React.useState<string[]>([]);
  const [isFetchingRelated, setIsFetchingRelated] = React.useState(false);

  const currentQuestion = generatedQuiz?.questions[currentQuestionIndex];

  React.useEffect(() => {
    if (state.prefilledPrompt && state.prefilledPrompt.tool === 'quiz') {
      setTopic(state.prefilledPrompt.prompt);
      handleGenerateQuizWithTopic(state.prefilledPrompt.prompt);
      clearPrefilledPrompt();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.prefilledPrompt, clearPrefilledPrompt]);


  const handleGenerateQuizWithTopic = React.useCallback((generationTopic: string) => {
    if (!generationTopic.trim()) {
      toast({
        title: t('toast_missing_topic_title'),
        description: t('toast_missing_topic_desc'),
        variant: "destructive"
      });
      return;
    }
    checkAiUsage(async () => {
        setIsGenerating(true);
        setGeneratedQuiz(null);
        setRelatedTopics([]);
        restartQuizState();
        try {
            const response = await fetch('/api/generate-quiz', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic: generationTopic }),
            });

          if (!response.ok) {
            throw new Error(t('toast_quiz_gen_error_desc'));
          }
          const quizData = await response.json();

          if (!quizData || !quizData.questions || quizData.questions.length === 0) {
            throw new Error(t('toast_invalid_quiz_response_desc'));
          }
          setGeneratedQuiz({
            id: `ai-${Date.now()}`,
            topic: quizData.topic || generationTopic,
            questions: quizData.questions
          });
          logActivity(`${t('log_generated_quiz')}: "${generationTopic}"`);

        } catch (error) {
          console.error(error);
          toast({
            title: t('toast_quiz_gen_error_title'),
            description: `${t('toast_quiz_gen_error_desc')} ${error instanceof Error ? error.message : ''}`,
            variant: "destructive"
          });
        } finally {
          setIsGenerating(false);
        }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [logActivity, t, toast, checkAiUsage]);


  React.useEffect(() => {
    if (generatedQuiz && !isFinished && isTimerEnabled) {
      setTimeLeft(QUESTION_TIME_LIMIT);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleNextQuestion();
            return QUESTION_TIME_LIMIT;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestionIndex, isFinished, generatedQuiz, isTimerEnabled]);
  
  const fetchRelatedTopics = (baseTopic: string) => {
      checkAiUsage(async () => {
        setIsFetchingRelated(true);
        try {
             const response = await fetch('/api/suggest-topics', {
                 method: 'POST',
                 headers: { 'Content-Type': 'application/json' },
                 body: JSON.stringify({ topic: baseTopic }),
             });
             if (!response.ok) throw new Error('Failed to fetch related topics.');
             const data = await response.json();
              setRelatedTopics(data.topics || []);
        } catch (error) {
            console.error("Error fetching related topics", error);
        } finally {
            setIsFetchingRelated(false);
        }
    });
  }

  const handleNextQuestion = () => {
    if (!generatedQuiz || !currentQuestion) return;

    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    const newScore = isCorrect ? score + 1 : score;
    setScore(newScore);
    
    setSelectedAnswer(null);

    if (currentQuestionIndex < generatedQuiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setIsFinished(true);
      logActivity(`${t('log_completed_quiz')} "${generatedQuiz.topic}" ${t('log_with_score')} ${newScore}/${generatedQuiz.questions.length}`);
      addQuizAttempt({
        quizId: generatedQuiz.id,
        score: newScore,
        totalQuestions: generatedQuiz.questions.length,
        topic: generatedQuiz.topic,
      });
      fetchRelatedTopics(generatedQuiz.topic);
    }
  };

  const restartQuizState = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setIsFinished(false);
  };

  const resetAll = () => {
      setGeneratedQuiz(null);
      setTopic('');
      setRelatedTopics([]);
      restartQuizState();
  }

  if (isFinished && generatedQuiz) {
    return (
      <div className="flex flex-col gap-6 items-center">
        <Card className="w-full max-w-2xl mx-auto">
            <CardHeader>
            <CardTitle>{t('quiz_finished_title')}</CardTitle>
            <CardDescription>{t('quiz_results_for')} {generatedQuiz.topic}</CardDescription>
            </CardHeader>
            <CardContent>
            <Alert>
                <AlertTitle>{t('quiz_your_score')}</AlertTitle>
                <AlertDescription className="text-3xl font-bold text-center p-4">
                {score} / {generatedQuiz.questions.length}
                </AlertDescription>
            </Alert>
            </CardContent>
            <CardFooter>
            <Button onClick={resetAll} className="w-full">{t('quiz_create_new')}</Button>
            </CardFooter>
        </Card>
        
        {isFetchingRelated && <Loader2 className="animate-spin" />}
        {relatedTopics.length > 0 && (
            <Card className="w-full max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Wand2 className="h-6 w-6" /> Argomenti Correlati
                    </CardTitle>
                    <CardDescription>Esplora questi argomenti per approfondire la tua conoscenza.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-2">
                    {relatedTopics.map((relatedTopic, index) => (
                        <Button 
                            key={index} 
                            variant="outline" 
                            className="justify-start"
                            onClick={() => {
                                setTopic(relatedTopic);
                                handleGenerateQuizWithTopic(relatedTopic);
                            }}
                        >
                            {relatedTopic}
                        </Button>
                    ))}
                </CardContent>
            </Card>
        )}
      </div>
    );
  }

  if (generatedQuiz && currentQuestion) {
    const progress = ((currentQuestionIndex + 1) / generatedQuiz.questions.length) * 100;
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-center mb-2">{generatedQuiz.topic}</CardTitle>
          <Progress value={progress} />
           {isTimerEnabled && (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mt-2">
              <Timer className="h-4 w-4" />
              <span>{timeLeft}s</span>
            </div>
          )}
        </CardHeader>
        <CardContent>
          <p className="font-semibold text-lg mb-4">{currentQuestion.question}</p>
          <RadioGroup value={selectedAnswer ?? ''} onValueChange={setSelectedAnswer}>
            {currentQuestion.options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem value={option} id={`option-${index}`} />
                <Label htmlFor={`option-${index}`}>{option}</Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
        <CardFooter className="justify-between gap-2">
           <Button onClick={resetAll} variant="ghost">{t('quiz_cancel')}</Button>
          <Button onClick={handleNextQuestion} disabled={!selectedAnswer}>
            {currentQuestionIndex === generatedQuiz.questions.length - 1 ? t('button_finish') : t('button_next')}
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
            <CardTitle>{t('quiz_generator_title')}</CardTitle>
            <CardDescription>{t('quiz_generator_desc')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="topic">{t('quiz_topic_label')}</Label>
                <Textarea 
                    id="topic"
                    placeholder={t('quiz_topic_placeholder')}
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    rows={5}
                    disabled={isGenerating}
                />
            </div>
            <div className="flex items-center space-x-2">
                <Switch
                    id="timer-mode"
                    checked={isTimerEnabled}
                    onCheckedChange={setIsTimerEnabled}
                    disabled={isGenerating}
                />
                <Label htmlFor="timer-mode">{t('quiz_enable_timer')} ({QUESTION_TIME_LIMIT}s {t('quiz_per_question')})</Label>
            </div>
        </CardContent>
        <CardFooter>
            <Button onClick={() => handleGenerateQuizWithTopic(topic)} disabled={isGenerating} className="w-full">
                {isGenerating ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t('quiz_generating_button')}
                    </>
                ) : (
                     <>
                        {t('quiz_generate_button')}
                        <Sparkles className="ml-2 h-4 w-4" />
                     </>
                )}
            </Button>
        </CardFooter>
    </Card>
  );
}
