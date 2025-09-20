'use client';

import * as React from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useRouter } from 'next/navigation';
import type { AppState, User, CalendarEvent, Note, Todo, Goal, ActivityLog, Quiz, QuizAttempt, EasterEggState, Challenge, Resource, AppSettings, SpaceMessage, Space } from '@/lib/types';
import it from '@/lib/locales/it.json';
import { db } from '@/lib/firebase-config';
import { collection, onSnapshot, doc, setDoc, updateDoc, arrayUnion, addDoc, getDocs, query, deleteDoc, getDoc, orderBy, where, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { PaywallDialog } from '@/components/paywall-dialog';


const AI_USAGE_LIMIT_FREE = 40;

type Action =
  | { type: 'SET_IS_INITIALIZED' }
  | { type: 'SET_STATE'; payload: Partial<AppState> }
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_SPACES', payload: Space[] }
  | { type: 'ADD_SPACE', payload: Space }
  | { type: 'ADD_EVENT'; payload: Omit<CalendarEvent, 'id'> }
  | { type: 'EDIT_EVENT'; payload: CalendarEvent }
  | { type: 'DELETE_EVENT'; payload: string }
  | { type: 'ADD_NOTE'; payload: Omit<Note, 'id' | 'createdAt' | 'updatedAt'> }
  | { type: 'EDIT_NOTE'; payload: Note }
  | { type: 'DELETE_NOTE'; payload: string }
  | { type: 'ADD_TODO'; payload: string }
  | { type: 'TOGGLE_TODO'; payload: string }
  | { type: 'ADD_GOAL'; payload: { text: string; type: 'daily' | 'weekly' } }
  | { type: 'TOGGLE_GOAL'; payload: string }
  | { type: 'LOG_ACTIVITY'; payload: string }
  | { type: 'ADD_QUIZ_ATTEMPT'; payload: Omit<QuizAttempt, 'timestamp'> }
  | { type: 'SET_FOCUS_MODE'; payload: boolean }
  | { type: 'UPDATE_USERNAME'; payload: string }
  | { type: 'UNLOCK_PREMIUM' }
  | { type: 'SHOW_CLUE' }
  | { type: 'SOLVE_CLUE'; payload: { isCorrect: boolean } }
  | { type: 'ADD_RESOURCE'; payload: Omit<Resource, 'id'> }
  | { type: 'UPDATE_RESOURCE'; payload: Resource }
  | { type: 'DELETE_RESOURCE'; payload: string }
  | { type: 'COMPLETE_CHALLENGE'; payload: string }
  | { type: 'UPDATE_CHALLENGE_PROGRESS'; payload: { id: string; progress: number } }
  | { type: 'SET_LEADERBOARD'; payload: User[] }
  | { type: 'SET_QUIZ_TOPIC'; payload: string | null }
  | { type: 'SET_SETTINGS', payload: Partial<AppSettings> }
  | { type: 'ADD_POINTS_FOR_INVITE' }
  | { type: 'ADD_STRIKE_AND_BLOCK_USER_IF_NEEDED' }
  | { type: 'TOGGLE_MUSIC_PLAYER'; payload?: boolean }
  | { type: 'SET_ACTIVE_VIDEO'; payload: string | null }
  | { type: 'INCREMENT_AI_USAGE' }
  | { type: 'SET_PAYWALL_VISIBLE', payload: boolean }
  | { type: 'PREFILL_PROMPT'; payload: { tool: 'mind-map' | 'flashcards' | 'quiz' | 'debate'; prompt: string } | null }
  | { type: 'CLEAR_PREFILLED_PROMPT' }
  | { type: 'SET_ACTIVE_PAGE', payload: string};


const initialChallenges: Challenge[] = [
    { id: 'chal-1', text: 'Completa un quiz su qualsiasi argomento', type: 'quiz', isCompleted: false, points: 50, progress: 0, target: 1},
    { id: 'chal-2', text: 'Studia per 25 minuti', type: 'timer', isCompleted: false, points: 75, progress: 0, target: 25 },
    { id: 'chal-3', text: 'Aggiungi 3 nuove note personali', type: 'notes', isCompleted: false, points: 40, progress: 0, target: 3 },
    { id: 'chal-4', text: 'Completa una sessione con il Tutor AI', type: 'tutor', isCompleted: false, points: 100, progress: 0, target: 1 },
];

const initialState: AppState = {
  isInitialized: false,
  user: null, 
  leaderboard: [],
  spaces: [],
  quizzes: [],
  quizAttempts: [],
  events: [],
  notes: [],
  todos: [],
  goals: [],
  activityLog: [],
  focusMode: false,
  settings: {
    language: 'it',
  },
  easterEgg: {
    isClueVisible: false,
    currentIndex: 0,
    isComplete: false,
    hunt: [
      { threshold: 200, clue: "Quale pagina ha tre carte per le statistiche?", answer: "statistiche" },
      { threshold: 500, clue: "Quale componente ti permette di programmare attività e promemoria futuri?", answer: "calendario" },
      { threshold: 1000, clue: "Dove puoi generare quiz personalizzati su qualsiasi argomento?", answer: "quiz" },
      { threshold: 1500, clue: "Sono una pagina dove puoi annotare i tuoi pensieri e riassunti. Chi sono?", answer: "note" },
    ]
  },
  challenges: initialChallenges,
  resources: [],
  quizTopic: null,
  isMusicPlayerVisible: false,
  activeVideoId: null,
  prefilledPrompt: null,
  isPaywallVisible: false,
  activePage: 'assistant'
};

const translations = { it };

const AppContext = React.createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
  isInitialized: boolean;
  t: (key: keyof typeof it, params?: Record<string, string | number>) => string;
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  editEvent: (event: CalendarEvent) => void;
  deleteEvent: (id: string) => void;
  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => Note;
  editNote: (note: Note) => void;
  deleteNote: (id: string) => void;
  addTodo: (text: string) => void;
  toggleTodo: (id: string) => void;
  addGoal: (text: string, type: 'daily' | 'weekly') => void;
  toggleGoal: (id: string) => void;
  logActivity: (text: string) => void;
  addQuizAttempt: (attempt: Omit<QuizAttempt, 'timestamp' | 'topic'> & { topic: string }) => void;
  setQuizTopic: (topic: string | null) => void;
  solveClue: (isCorrect: boolean) => void;
  updateUsername: (name: string) => void;
  unlockPremium: () => void;
  fetchLeaderboard: () => Promise<void>;
  addResource: (resource: Omit<Resource, 'id'>) => void;
  updateResource: (resource: Resource) => void;
  deleteResource: (id: string) => void;
  completeChallenge: (id: string) => void;
  updateChallengeProgress: (id: string, progress: number) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  addSharedMessage: (spaceId: string, message: Omit<SpaceMessage, 'id'>) => Promise<void>;
  initializeUser: (name: string) => void;
  createClass: (name: string) => Promise<void>;
  joinClass: (className: string) => Promise<{success: boolean; message?: string; space?: Space}>;
  checkAiUsage: (callback: () => void) => void;
  setPaywallVisible: (visible: boolean) => void;
  prefillPrompt: (tool: 'mind-map' | 'flashcards' | 'quiz' | 'debate', prompt: string) => void;
  clearPrefilledPrompt: () => void;
  setActivePage: (page: string) => void;
} | undefined>(undefined);

function appReducer(state: AppState, action: Action): AppState {
  let newState: AppState;
  switch (action.type) {
    case 'SET_IS_INITIALIZED':
        return { ...state, isInitialized: true };
    case 'SET_STATE':
        newState = { ...state, ...action.payload };
        break;
    case 'SET_USER':
        newState = { ...state, user: action.payload };
        break;
    case 'SET_SPACES':
        return { ...state, spaces: action.payload };
    case 'ADD_SPACE':
        if (state.spaces.some(space => space.id === action.payload.id)) {
            return state;
        }
        return { ...state, spaces: [...state.spaces, action.payload] };
    case 'ADD_EVENT': {
      const newEvent: CalendarEvent = { ...action.payload, id: uuidv4() };
      newState = { ...state, events: [...state.events, newEvent] };
      break;
    }
    case 'EDIT_EVENT':
      newState = { ...state, events: state.events.map(e => e.id === action.payload.id ? action.payload : e) };
      break;
    case 'DELETE_EVENT':
      newState = { ...state, events: state.events.filter(e => e.id !== action.payload) };
      break;
    case 'ADD_NOTE': {
        const now = new Date().toISOString();
        const newNote: Note = {
            ...action.payload,
            id: uuidv4(),
            createdAt: now,
            updatedAt: now,
        };
        const noteChallenge = state.challenges.find(c => c.type === 'notes' && !c.isCompleted);
        let updatedChallenges = state.challenges;
        if(noteChallenge) {
             const newProgress = state.notes.length + 1;
             updatedChallenges = state.challenges.map(c => c.id === noteChallenge.id ? {...c, progress: newProgress} : c);
             if(newProgress >= noteChallenge.target) {
                 return appReducer({...state, notes: [...state.notes, newNote], challenges: updatedChallenges}, {type: 'COMPLETE_CHALLENGE', payload: noteChallenge.id})
             }
        }
        newState = { ...state, notes: [...state.notes, newNote], challenges: updatedChallenges };
        break;
    }
    case 'EDIT_NOTE': {
        const updatedNote = { ...action.payload, updatedAt: new Date().toISOString() };
        newState = { ...state, notes: state.notes.map(n => n.id === action.payload.id ? updatedNote : n) };
        break;
    }
    case 'DELETE_NOTE':
        newState = { ...state, notes: state.notes.filter(n => n.id !== action.payload) };
        break;
    case 'ADD_TODO':
        newState = { ...state, todos: [...state.todos, { id: uuidv4(), text: action.payload, completed: false }]};
        break;
    case 'TOGGLE_TODO': {
        if (!state.user) return state;
        let points = state.user.points;
        const newTodos = state.todos.map(t => {
            if (t.id === action.payload) {
                if (!t.completed) {
                    points += 20;
                }
                return { ...t, completed: !t.completed };
            }
            return t;
        });
        newState = { ...state, todos: newTodos, user: { ...state.user, points } };
        break;
    }
    case 'ADD_GOAL':
        newState = { ...state, goals: [...state.goals, { id: uuidv4(), text: action.payload.text, type: action.payload.type, completed: false }]};
        break;
    case 'TOGGLE_GOAL': {
        if (!state.user) return state;
        let points = state.user.points;
        const newGoals = state.goals.map(g => {
            if (g.id === action.payload) {
                if (!g.completed) {
                    points += 20;
                }
                return { ...g, completed: !g.completed };
            }
            return g;
        });
        newState = { ...state, goals: newGoals, user: { ...state.user, points } };
        break;
    }
    case 'LOG_ACTIVITY': {
        const newLog = { id: uuidv4(), text: action.payload, timestamp: new Date().toISOString() };
        
        const tutorChallenge = state.challenges.find(c => c.type === 'tutor' && !c.isCompleted);
        if (tutorChallenge && action.payload.includes("Terminata sessione di Tutor AI")) {
            const newProgress = tutorChallenge.progress + 1;
            const updatedChallenges = state.challenges.map(c => c.id === tutorChallenge.id ? {...c, progress: newProgress} : c);
             if(newProgress >= tutorChallenge.target) {
                 return appReducer({...state, activityLog: [ ...state.activityLog, newLog ], challenges: updatedChallenges}, {type: 'COMPLETE_CHALLENGE', payload: tutorChallenge.id})
             }
             newState = { ...state, challenges: updatedChallenges };
        }

        newState = { ...state, activityLog: [ ...state.activityLog, newLog ] };
        break;
    }
    case 'ADD_QUIZ_ATTEMPT': {
        if (!state.user) return state;
        let points = state.user.points;
        const { score, totalQuestions } = action.payload;

        if (score === totalQuestions) {
            points += 40;
        }

        const newAttempt = { ...action.payload, timestamp: new Date().toISOString() };
        const quizChallenge = state.challenges.find(c => c.type === 'quiz' && !c.isCompleted);
        let updatedChallenges = state.challenges;
        if(quizChallenge) {
             const newProgress = state.quizAttempts.length + 1;
             updatedChallenges = state.challenges.map(c => c.id === quizChallenge.id ? {...c, progress: newProgress} : c);
             if(newProgress >= quizChallenge.target) {
                 return appReducer({...state, quizAttempts: [...state.quizAttempts, newAttempt], user: { ...state.user, points }, challenges: updatedChallenges}, {type: 'COMPLETE_CHALLENGE', payload: quizChallenge.id})
             }
        }
        newState = { ...state, quizAttempts: [...state.quizAttempts, newAttempt], user: { ...state.user, points }, challenges: updatedChallenges };
        break;
    }
    case 'SET_QUIZ_TOPIC':
        newState = { ...state, quizTopic: action.payload };
        break;
    case 'SET_FOCUS_MODE':
      newState = { ...state, focusMode: action.payload };
      break;
    case 'UPDATE_USERNAME':
        if (!state.user) return state;
        const updatedUser = { ...state.user, name: action.payload };
        localStorage.setItem('chatUser', JSON.stringify(updatedUser));
        newState = { ...state, user: updatedUser };
        break;
    case 'UNLOCK_PREMIUM': {
        if (!state.user) return state;
        const premiumUser = { ...state.user, plan: 'premium' as const };
        localStorage.setItem('chatUser', JSON.stringify(premiumUser));
        return { ...state, user: premiumUser };
    }
    case 'SHOW_CLUE':
        return { ...state, easterEgg: { ...state.easterEgg, isClueVisible: true } };
    case 'SOLVE_CLUE': {
        if (!state.user) return state;
        const { easterEgg } = state;
        if (action.payload.isCorrect) {
            const newPoints = state.user.points + 150;
            const nextIndex = easterEgg.currentIndex + 1;
            const isComplete = nextIndex >= easterEgg.hunt.length;
            return {
                ...state,
                user: { ...state.user, points: newPoints },
                easterEgg: {
                    ...easterEgg,
                    isClueVisible: false,
                    currentIndex: isComplete ? easterEgg.currentIndex : nextIndex,
                    isComplete: isComplete,
                }
            };
        }
        return { ...state, easterEgg: { ...state.easterEgg, isClueVisible: false } };
    }
    case 'ADD_RESOURCE': {
        const newResources = [...state.resources, { ...action.payload, id: uuidv4() }];
        newState = { ...state, resources: newResources };
        break;
    }
    case 'UPDATE_RESOURCE':
        newState = { ...state, resources: state.resources.map(r => r.id === action.payload.id ? action.payload : r) };
        break;
    case 'DELETE_RESOURCE':
        newState = { ...state, resources: state.resources.filter(r => r.id !== action.payload) };
        break;
    case 'COMPLETE_CHALLENGE': {
        if (!state.user) return state;
        const challenge = state.challenges.find(c => c.id === action.payload);
        if (!challenge || challenge.isCompleted) return state;

        const newPoints = state.user.points + challenge.points;
        const newChallenges = state.challenges.map(c => c.id === action.payload ? { ...c, isCompleted: true, progress: c.target } : c);
        
        newState = { ...state, user: { ...state.user, points: newPoints }, challenges: newChallenges };
        break;
    }
     case 'UPDATE_CHALLENGE_PROGRESS': {
      const { id, progress } = action.payload;
      const challenge = state.challenges.find(c => c.id === id);
      if (!challenge || challenge.isCompleted) return state;

      const newProgress = Math.min(progress, challenge.target);
      const updatedChallenges = state.challenges.map(c =>
        c.id === id ? { ...c, progress: newProgress } : c
      );

      if (newProgress >= challenge.target) {
        return appReducer({ ...state, challenges: updatedChallenges }, { type: 'COMPLETE_CHALLENGE', payload: id });
      }

      newState = { ...state, challenges: updatedChallenges };
      break;
    }
    case 'SET_LEADERBOARD':
        newState = { ...state, leaderboard: action.payload };
        break;
    case 'SET_SETTINGS':
        newState = { ...state, settings: { ...state.settings, ...action.payload } };
        break;
    case 'ADD_POINTS_FOR_INVITE': {
        if (!state.user) return state;
        const newPoints = state.user.points + 70;
        newState = { ...state, user: { ...state.user, points: newPoints } };
        break;
    }
    case 'ADD_STRIKE_AND_BLOCK_USER_IF_NEEDED': {
        if (!state.user) return state;
        const newStrikes = state.user.strikes + 1;
        const isBlocked = newStrikes >= 3;
        const updatedUser = { ...state.user, strikes: newStrikes, isBlocked };
        localStorage.setItem('chatUser', JSON.stringify(updatedUser));
        return { ...state, user: updatedUser };
    }
     case 'TOGGLE_MUSIC_PLAYER':
      return {
        ...state,
        isMusicPlayerVisible: action.payload !== undefined ? action.payload : !state.isMusicPlayerVisible,
      };
    case 'SET_ACTIVE_VIDEO':
      return { ...state, activeVideoId: action.payload };
    case 'INCREMENT_AI_USAGE': {
        if (!state.user) return state;
        const updatedUserForIncrement = {
            ...state.user,
            aiUsage: {
                ...state.user.aiUsage,
                count: (state.user.aiUsage?.count || 0) + 1,
                lastReset: state.user.aiUsage?.lastReset || format(new Date(), 'yyyy-MM-dd')
            },
        };
        localStorage.setItem('chatUser', JSON.stringify(updatedUserForIncrement));
        return {
            ...state,
            user: updatedUserForIncrement,
        };
    }
    case 'SET_PAYWALL_VISIBLE':
        return { ...state, isPaywallVisible: action.payload };
    case 'PREFILL_PROMPT':
        return { ...state, prefilledPrompt: action.payload };
    case 'CLEAR_PREFILLED_PROMPT':
        return { ...state, prefilledPrompt: null };
    case 'SET_ACTIVE_PAGE':
        newState = { ...state, activePage: action.payload };
        break;
    default:
      newState = state;
  }
  
  if (action.type !== 'SHOW_CLUE' && state.user) {
    const { user, easterEgg } = newState;
    if (
        user &&
        !easterEgg.isComplete &&
        !easterEgg.isClueVisible &&
        user.points >= easterEgg.hunt[newState.easterEgg.currentIndex].threshold
    ) {
        return { ...newState, easterEgg: { ...newState.easterEgg, isClueVisible: true } };
    }
  }

  return newState;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = React.useReducer(appReducer, initialState);
  const { toast } = useToast();

  React.useEffect(() => {
    const storedUser = localStorage.getItem('chatUser');
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        dispatch({ type: 'SET_USER', payload: user });

        const spacesRef = collection(db, 'spaces');
        const q = query(spacesRef, where('members', 'array-contains', user.id));
        const unsubscribe = onSnapshot(q, (snapshot) => {
          const spaces = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Space));
          dispatch({ type: 'SET_SPACES', payload: spaces });
        }, (error) => {
          console.error("Error fetching spaces:", error);
        });

      } catch (e) {
          console.error("Failed to parse user from localStorage", e);
          localStorage.removeItem('chatUser');
      }
    }
    dispatch({type: 'SET_IS_INITIALIZED'});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initializeUser = (name: string) => {
    const urlParams = new URLSearchParams(window.location.hash.split('?')[1] || '');
    const promoCode = urlParams.get('promo');
    const plan = promoCode === 'amicizia_eterna' ? 'premium' : 'free';

    const newUser: User = {
        id: uuidv4(),
        name,
        points: 100,
        strikes: 0,
        isBlocked: false,
        plan,
        aiUsage: {
            count: 0,
            lastReset: format(new Date(), 'yyyy-MM-dd'),
        }
    };
    if (plan === 'premium') {
        toast({
            title: "Regalo Attivato!",
            description: "Il piano Premium è stato sbloccato permanentemente per te. Benvenuto!",
        });
    }
    localStorage.setItem('chatUser', JSON.stringify(newUser));
    dispatch({type: 'SET_USER', payload: newUser});
    dispatch({ type: 'SET_ACTIVE_PAGE', payload: 'class' });
  }

  const t = (key: keyof typeof it, params?: Record<string, string | number>) => {
    let translation = translations.it[key] || key;
    if (params) {
        Object.keys(params).forEach(pKey => {
            translation = translation.replace(`{{${pKey}}}`, String(params[pKey]));
        });
    }
    return translation;
  };
  
  const updateUsername = (name: string) => {
      if(state.user){
        const userDocRef = doc(db, "users", state.user.id);
        updateDoc(userDocRef, { name: name }).catch(e => console.error("Failed to update username in DB", e));
      }
      dispatch({ type: 'UPDATE_USERNAME', payload: name });
  };
  
  const unlockPremium = () => {
    dispatch({ type: 'UNLOCK_PREMIUM' });
  }

  const fetchLeaderboard = async () => {
    const usersColRef = collection(db, "users");
    const q = query(usersColRef, orderBy("points", "desc"), where("points", ">", 0));
    try {
        const querySnapshot = await getDocs(q);
        const leaderboard = querySnapshot.docs.map(doc => doc.data() as User);
        dispatch({ type: 'SET_LEADERBOARD', payload: leaderboard });
    } catch (error) {
        console.error("Error fetching leaderboard:", error);
    }
  };
  
  const addSharedMessage = async (spaceId: string, message: Omit<SpaceMessage, 'id'>) => {
    try {
      const response = await fetch('/api/moderate-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: message.text }),
      });
      if (!response.ok) {
        console.error('Moderation API call failed');
      }
      const { isInappropriate } = await response.json();
      
      if(isInappropriate) {
           dispatch({ type: 'ADD_STRIKE_AND_BLOCK_USER_IF_NEEDED' });
           toast({ title: 'Messaggio inappropriato', description: 'Il tuo messaggio viola le linee guida. Hai ricevuto uno strike.', variant: 'destructive'});
           return;
      }
      
      const messagesColRef = collection(db, 'spaces', spaceId, 'messages');
      await addDoc(messagesColRef, message);

    } catch (error) {
      console.error('Error during message moderation or sending:', error);
    }
  };

    const createClass = async (name: string) => {
        if (!state.user) return;
        const spacesRef = collection(db, 'spaces');
        const newSpace: Omit<Space, 'id'> = {
            name,
            members: [state.user.id],
            createdAt: new Date().toISOString(),
        };
        await addDoc(spacesRef, newSpace);
    };

    const joinClass = async (className: string): Promise<{success: boolean; message?: string, space?: Space}> => {
        if (!state.user) return { success: false, message: 'Utente non trovato.' };

        const response = await fetch('/api/join-space', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ className, userId: state.user.id }),
        });

        const result = await response.json();
        
        if (result.success && result.space) {
            dispatch({ type: 'ADD_SPACE', payload: result.space });
        }

        return result;
    };
    
    const setPaywallVisible = (visible: boolean) => {
      dispatch({ type: 'SET_PAYWALL_VISIBLE', payload: visible });
    };

    const checkAiUsage = (callback: () => void) => {
        if (!state.user) return;

        if (state.user.plan === 'premium') {
            callback();
            return;
        }

        const today = format(new Date(), 'yyyy-MM-dd');
        let currentUsage = state.user.aiUsage || { count: 0, lastReset: today };

        if (currentUsage.lastReset !== today) {
            currentUsage = { count: 0, lastReset: today };
            const updatedUser = { ...state.user, aiUsage: currentUsage };
            dispatch({ type: 'SET_USER', payload: updatedUser });
            localStorage.setItem('chatUser', JSON.stringify(updatedUser));
        }

        if (currentUsage.count >= AI_USAGE_LIMIT_FREE) {
             setPaywallVisible(true);
        } else {
            dispatch({ type: 'INCREMENT_AI_USAGE' });
            callback();
        }
    };
    
  const prefillPrompt = (tool: 'mind-map' | 'flashcards' | 'quiz' | 'debate', prompt: string) => dispatch({ type: 'PREFILL_PROMPT', payload: { tool, prompt } });
  const clearPrefilledPrompt = () => dispatch({ type: 'CLEAR_PREFILLED_PROMPT' });
  const addEvent = (event: Omit<CalendarEvent, 'id'>) => dispatch({ type: 'ADD_EVENT', payload: event });
  const editEvent = (event: CalendarEvent) => dispatch({ type: 'EDIT_EVENT', payload: event });
  const deleteEvent = (id: string) => dispatch({ type: 'DELETE_EVENT', payload: id });
  
  const addNote = (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    dispatch({ type: 'ADD_NOTE', payload: note });
    const now = new Date().toISOString();
    return { ...note, id: 'temp-id', createdAt: now, updatedAt: now };
  };
  const editNote = (note: Note) => dispatch({ type: 'EDIT_NOTE', payload: note });
  const deleteNote = (id: string) => dispatch({ type: 'DELETE_NOTE', payload: id });
  
  const addTodo = (text: string) => dispatch({ type: 'ADD_TODO', payload: text });
  const toggleTodo = (id: string) => dispatch({ type: 'TOGGLE_TODO', payload: id });
  const addGoal = (text: string, type: 'daily' | 'weekly') => dispatch({ type: 'ADD_GOAL', payload: { text, type } });
  const toggleGoal = (id: string) => dispatch({ type: 'TOGGLE_GOAL', payload: id });
  const logActivity = (text: string) => dispatch({ type: 'LOG_ACTIVITY', payload: text });
  const addQuizAttempt = (attempt: Omit<QuizAttempt, 'timestamp'>) => dispatch({ type: 'ADD_QUIZ_ATTEMPT', payload: attempt});
  const setQuizTopic = (topic: string | null) => dispatch({ type: 'SET_QUIZ_TOPIC', payload: topic});
  const solveClue = (isCorrect: boolean) => dispatch({ type: 'SOLVE_CLUE', payload: { isCorrect } });

  const addResource = (resource: Omit<Resource, 'id'>) => dispatch({ type: 'ADD_RESOURCE', payload: resource });
  const updateResource = (resource: Resource) => dispatch({ type: 'UPDATE_RESOURCE', payload: resource });
  const deleteResource = (id: string) => dispatch({ type: 'DELETE_RESOURCE', payload: id });
  const completeChallenge = (id: string) => dispatch({ type: 'COMPLETE_CHALLENGE', payload: id });
  const updateChallengeProgress = (id: string, progress: number) => dispatch({ type: 'UPDATE_CHALLENGE_PROGRESS', payload: { id, progress } });
  const updateSettings = (settings: Partial<AppSettings>) => dispatch({ type: 'SET_SETTINGS', payload: settings });
  const setActivePage = (page: string) => dispatch({ type: 'SET_ACTIVE_PAGE', payload: page });

  return (
    <AppContext.Provider value={{ 
        state, dispatch, isInitialized: state.isInitialized, t, addEvent, editEvent, deleteEvent, addNote, editNote, deleteNote, addTodo, toggleTodo, 
        addGoal, toggleGoal, logActivity, addQuizAttempt, setQuizTopic, solveClue, updateUsername, unlockPremium, fetchLeaderboard, addResource, 
        updateResource, deleteResource, completeChallenge, updateChallengeProgress, updateSettings, 
        addSharedMessage, initializeUser, createClass, joinClass, checkAiUsage, setPaywallVisible, prefillPrompt, clearPrefilledPrompt,
        setActivePage
    }}>
      {children}
      <PaywallDialog />
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = React.useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
