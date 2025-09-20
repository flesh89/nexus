'use client';

import * as React from 'react';
import {
  Home,
  Puzzle,
  BookOpen,
  Settings,
  Loader2,
  Trophy,
  Sparkles,
  BarChart3,
  Gamepad2,
  BrainCircuit,
  Users,
  Info,
  Calendar,
  Blocks,
  Moon,
  MessageSquareQuote,
  Lightbulb,
  KeyRound,
  Share2,
  Filter,
  Smile,
  Scaling,
  GitCommitHorizontal,
  Layers,
  GitBranch,
  Workflow,
  Search,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarTrigger, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter } from '@/components/ui/sidebar';
import { useAppContext } from '@/context/app-context';
import { StudyTimer } from '@/components/study-timer';
import { MusicPlayerWidget, MusicPlayerToggle } from '@/components/music-player';
import { NotificationsManager } from '@/components/notifications-manager';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import ChatAssistant from '@/components/chat-assistant';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ClientOnly } from '@/components/client-only';

export type Page = 
  'assistant' | 'quizzes' | 'notes' | 'settings' | 'challenges' | 'tutor' | 'stats' | 'games' | 'class' | 'info' | 
  'calendar' | 'music' | 'synthesis' | 'lucid-dream' | 'debate' | 'treasure-hunt' | 'sage' | 'mind-map' | 'priority-lens' |
  'learning-journal' | 'logic-solver' | 'decision-maker' | 'flashcards' | 'historical-simulator' | 'learning-path';

const navItems = [
    { id: 'class', href: '/class', icon: Users, label: 'Classe' },
    { id: 'assistant', href: '/assistant', icon: Sparkles, label: 'Assistente' },
    { id: 'priority-lens', href: '/priority-lens', icon: Filter, label: 'Lente Priorità' },
    { id: 'learning-path', href: '/learning-path', icon: Workflow, label: 'Percorsi' },
    { id: 'mind-map', href: '/mind-map', icon: Share2, label: 'Mappe Mentali' },
    { id: 'flashcards', href: '/flashcards', icon: Layers, label: 'Flashcards' },
    { id: 'historical-simulator', href: '/historical-simulator', icon: GitBranch, label: 'Simulatore Storico' },
    { id: 'sage', href: '/sage', icon: Lightbulb, label: 'Il Saggio' },
    { id: 'synthesis', href: '/synthesis', icon: Blocks, label: 'Sintetizzatore' },
    { id: 'debate', href: '/debate', icon: MessageSquareQuote, label: 'Dibattito' },
    { id: 'logic-solver', href: '/logic-solver', icon: Scaling, label: 'Risolutore Logico' },
    { id: 'decision-maker', href: '/decision-maker', icon: GitCommitHorizontal, label: 'Simulatore Decisioni' },
    { id: 'learning-journal', href: '/learning-journal', icon: Smile, label: 'Diario Emozioni' },
    { id: 'lucid-dream', href: '/lucid-dream', icon: Moon, label: 'Sogno Lucido' },
    { id: 'calendar', href: '/calendar', icon: Calendar, label: 'Calendario' },
    { id: 'quizzes', href: '/quizzes', icon: Puzzle, label: 'Quiz' },
    { id: 'games', href: '/games', icon: Gamepad2, label: 'Giochi' },
    { id: 'treasure-hunt', href: '/treasure-hunt', icon: KeyRound, label: 'Caccia al Tesoro' },
    { id: 'tutor', href: '/tutor', icon: BrainCircuit, label: 'Tutor AI' },
    { id: 'challenges', href: '/challenges', icon: Trophy, label: 'Sfide' },
    { id: 'notes', href: '/notes', icon: BookOpen, label: 'Note' },
    { id: 'stats', href: '/stats', icon: BarChart3, label: 'Statistiche' },
];

function MainLayout({ children }: { children: React.ReactNode }) {
  const { state, solveClue, t, setActivePage, isInitialized } = useAppContext();
  const { user, easterEgg, activePage } = state;
  const { toast } = useToast();
  const router = useRouter();

  const [clueAnswer, setClueAnswer] = React.useState('');
  const [searchTerm, setSearchTerm] = React.useState('');
  
  React.useEffect(() => {
    // La logica di reindirizzamento è ora in /app/page.tsx per evitare errori di idratazione.
    // Questo useEffect si assicura solo che la pagina attiva nel contesto
    // sia sincronizzata con il path del router.
    if (user && activePage && window.location.pathname !== `/${activePage}`) {
        router.replace(`/${activePage}`);
    }
  }, [user, activePage, router]);


  if (!isInitialized || !user) {
      return (
         <div className="flex items-center justify-center min-h-screen">
            <div className="flex flex-col items-center gap-4 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-muted-foreground">Inizializzazione in corso...</p>
            </div>
        </div>
      )
  }

  const handleNavigation = (page: Page) => {
    setActivePage(page);
  };

  const currentClueData = !easterEgg.isComplete ? easterEgg.hunt[easterEgg.currentIndex] : null;

  const filteredNavItems = navItems.filter(item => 
    item.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPageTitle = () => {
    const allItems = [...navItems, { id: 'settings', href: '/settings', label: t('sidebar_settings') }, { id: 'info', href: '/info', label: 'Informazioni' }];
    const item = allItems.find(item => item.id === activePage);
    return item ? item.label : 'SmartSchool';
  }
  
  const handleSolveClue = () => {
      if (!currentClueData) return;
      const isCorrect = clueAnswer.toLowerCase().trim() === currentClueData.answer;
      solveClue(isCorrect);
      if (isCorrect) {
          toast({
              title: "Congratulazioni!",
              description: "Hai risolto l'enigma e guadagnato 150 punti bonus!"
          });
      } else {
          toast({
              title: "Non proprio!",
              description: "Questa non è la risposta giusta. Riprova più tardi!",
              variant: "destructive"
          });
      }
      setClueAnswer('');
  }

  return (
    <SidebarProvider>
      <NotificationsManager />
       <AlertDialog open={easterEgg.isClueVisible && !easterEgg.isComplete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>È apparso un indizio Easter Egg!</AlertDialogTitle>
            <AlertDialogDescription>
              Hai guadagnato abbastanza punti per sbloccare un enigma. Risolvilo per ottenere un bonus!
              <br /><br />
              <strong className="text-foreground">{currentClueData?.clue}</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input 
            placeholder="La tua risposta..."
            value={clueAnswer}
            onChange={(e) => setClueAnswer(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSolveClue()}
          />
          <AlertDialogFooter>
            <Button onClick={handleSolveClue}>Invia Risposta</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Sidebar
        side="left"
        variant="floating"
        collapsible="icon"
        className="border-r border-sidebar-border/50"
      >
        <SidebarHeader>
          <div className="flex items-center gap-3 p-2">
            <Avatar className="w-10 h-10">
              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <span className="font-semibold text-lg">{user.name}</span>
          </div>
        </SidebarHeader>
        <SidebarContent className="p-2">
          <div className="relative mb-2">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cerca funzione..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
          <SidebarMenu>
            {filteredNavItems.map((item) => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  onClick={() => handleNavigation(item.id as Page)}
                  isActive={activePage === item.id}
                  tooltip={item.label}
                >
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
             <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => handleNavigation('info')}
                isActive={activePage === 'info'}
                tooltip={'Informazioni'}
              >
                <Info />
                <span>Informazioni</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => handleNavigation('settings')}
                isActive={activePage === 'settings'}
                tooltip={t('sidebar_settings')}
              >
                <Settings />
                <span>{t('sidebar_settings')}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <header className="flex h-14 items-center justify-between lg:px-6 mb-4">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="md:hidden" />
                <h1 className="text-2xl font-semibold capitalize">{getPageTitle()}</h1>
              </div>
              <div className="flex items-center gap-4">
                {!state.focusMode && (
                    <>
                      <div className="flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-yellow-500" />
                        <span className="font-semibold">{state.user?.points}</span>
                      </div>
                      <MusicPlayerToggle />
                      <StudyTimer />
                    </>
                  )}
              </div>
            </header>
            <main>
              <ClientOnly>
                {children}
              </ClientOnly>
            </main>
        </div>
      </div>
        <ChatAssistant />
        <MusicPlayerWidget />
    </SidebarProvider>
  );
}

export default MainLayout;
