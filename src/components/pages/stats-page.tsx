'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useAppContext } from '@/context/app-context';
import { Award, CheckCircle, BarChart2, Users, UserPlus } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';


export default function StatsPage() {
  const { state, t, dispatch } = useAppContext();
  const { toast } = useToast();
  const { user, quizAttempts, todos, goals, leaderboard } = state;

  // --- Process data for stats ---
  const totalPoints = user?.points || 0;
  
  const avgQuizScore = quizAttempts.length > 0
    ? (quizAttempts.reduce((acc, attempt) => acc + (attempt.score / attempt.totalQuestions) * 100, 0) / quizAttempts.length).toFixed(0)
    : 0;

  const completedTodos = todos.filter(t => t.completed).length;
  const completedGoals = goals.filter(g => g.completed).length;

  const weeklyQuizData = quizAttempts
    .slice(-10) // Get last 10 attempts for simplicity
    .map(attempt => ({
        name: attempt.topic.substring(0, 15) + '...',
        punteggio: (attempt.score / attempt.totalQuestions) * 100,
    }));
    
  const fullLeaderboard = React.useMemo(() => {
    if (!user) {
        // If there's no user, just sort the initial leaderboard.
        return [...leaderboard].sort((a, b) => b.points - a.points);
    }
    // If the user is already in the leaderboard, don't add them again.
    if (leaderboard.some(u => u.id === user.id)) {
        return [...leaderboard].sort((a,b) => b.points - a.points);
    }
    // Add user and sort.
    return [...leaderboard, user].sort((a,b) => b.points - a.points);
  }, [user, leaderboard]);

  const userRank = user ? fullLeaderboard.findIndex(u => u.id === user.id) + 1 : 0;

  const handleInvite = async () => {
    const shareData = {
      title: 'Nexus',
      text: 'Unisciti a me su Nexus, un assistente di studio intelligente!',
      url: 'https-rb-gy-smartschoolbot/#/assistant?promo=amicizia_eterna',
    };

    let shared = false;
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        shared = true;
      } catch (error) {
        console.log('Share action was cancelled or failed:', error);
        // Do not award points if the user cancels
        shared = false; 
      }
    } else {
        // Fallback for browsers that don't support navigator.share
        try {
            await navigator.clipboard.writeText(shareData.url);
            shared = true; // Award points for copying
             toast({
                title: "Link Copiato!",
                description: "Il link è stato copiato negli appunti, condividilo con un amico."
            });
        } catch (err) {
            console.error('Failed to copy link:', err);
             toast({
                title: "Errore",
                description: "Impossibile copiare il link. Puoi copiarlo manualmente dalla barra degli indirizzi.",
                variant: 'destructive'
            });
        }
    }

    if(shared) {
        dispatch({ type: 'ADD_POINTS_FOR_INVITE' });
        toast({
            title: "Punti Guadagnati!",
            description: "Hai guadagnato 70 punti per aver condiviso l'app."
        });
    }
  };


  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">{t('stats_total_points')}</CardTitle>
          <Award className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalPoints}</div>
          <p className="text-xs text-muted-foreground">{t('stats_points_subtitle')}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">{t('stats_avg_quiz_score')}</CardTitle>
          <BarChart2 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{avgQuizScore}%</div>
          <p className="text-xs text-muted-foreground">{t('stats_avg_score_subtitle', { count: quizAttempts.length })}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">{t('stats_tasks_and_goals')}</CardTitle>
          <CheckCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{completedTodos + completedGoals}</div>
          <p className="text-xs text-muted-foreground">{t('stats_tasks_subtitle', { todos: completedTodos, goals: completedGoals })}</p>
        </CardContent>
      </Card>

      <Card className="md:col-span-3">
        <CardHeader>
            <CardTitle>Invita un Amico e Guadagna Punti</CardTitle>
            <CardDescription>Ottieni 70 punti per ogni amico che inviti a usare Nexus!</CardDescription>
        </CardHeader>
        <CardContent>
            <Button onClick={handleInvite} className="w-full">
                <UserPlus className="mr-2 h-4 w-4" />
                Invita un Amico
            </Button>
        </CardContent>
      </Card>


      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>{t('stats_quiz_performance')}</CardTitle>
          <CardDescription>{t('stats_quiz_performance_subtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyQuizData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                    contentStyle={{ 
                        backgroundColor: "hsl(var(--background))",
                        border: "1px solid hsl(var(--border))"
                    }}
                />
                <Legend />
                <Bar dataKey="punteggio" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      
      <Card className="lg:col-span-1 md:col-span-2">
          <CardHeader>
            <CardTitle>{t('stats_leaderboard')}</CardTitle>
            <CardDescription>{t('stats_leaderboard_subtitle')}</CardDescription>
          </CardHeader>
          <CardContent>
             <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[50px]">Rank</TableHead>
                        <TableHead>{t('stats_leaderboard_user')}</TableHead>
                        <TableHead className="text-right">Punti</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {fullLeaderboard.slice(0, 7).map((u, index) => (
                         <TableRow key={u.id} className={u.id === user?.id ? 'bg-muted/80' : ''}>
                            <TableCell className="font-medium">{index + 1}</TableCell>
                            <TableCell>{u.name}</TableCell>
                            <TableCell className="text-right">{u.points}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
             </Table>
             {userRank > 0 && user && <p className="text-center text-sm text-muted-foreground mt-4">{t('stats_your_rank', {rank: userRank, points: user.points })}</p>}
          </CardContent>
      </Card>

    </div>
  );
}
