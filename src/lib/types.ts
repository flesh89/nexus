'use client';

import {z} from 'zod';

export type User = {
  id: string;
  name: string;
  points: number;
  strikes: number;
  isBlocked: boolean;
  plan: 'free' | 'premium';
  aiUsage?: {
    count: number;
    lastReset: string; // YYYY-MM-DD
  };
};

export const QuizQuestionSchema = z.object({
    question: z.string(),
    options: z.array(z.string()),
    correctAnswer: z.string(),
    type: z.enum(['multiple-choice', 'true-false']),
});

export const QuizSchema = z.object({
  id: z.string().optional(),
  topic: z.string(),
  questions: z.array(QuizQuestionSchema),
});


export type Quiz = z.infer<typeof QuizSchema>;
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;


export type QuizAttempt = {
  quizId: string;
  score: number;
  totalQuestions: number;
  timestamp: string;
  topic: string;
};

export type CalendarEvent = {
  id:string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  recurrence: 'none' | 'daily' | 'weekly' | 'monthly';
  description?: string;
  reminders: number[]; // minutes before event
};

export type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type Todo = {
  id: string;
  text: string;
  completed: boolean;
};

export type Goal = {
  id: string;
  text: string;
  completed: boolean;
  type: 'daily' | 'weekly';
};

export type ActivityLog = {
  id: string;
  text: string;
  timestamp: string;
};

export type EasterEgg = {
  threshold: number;
  clue: string;
  answer: string;
};

export type EasterEggState = {
  isClueVisible: boolean;
  currentIndex: number;
  isComplete: boolean;
  hunt: EasterEgg[];
};

export type Challenge = {
  id: string;
  text: string;
  type: 'quiz' | 'timer' | 'notes' | 'tutor';
  isCompleted: boolean;
  points: number;
  progress: number;
  target: number;
}

export type Resource = {
    id: string;
    title: string;
    url: string;
    description?: string;
    tags: string[];
}

export type Message = {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    action?: 'createQuiz' | 'addEvent';
    payload?: any;
}

export type AssistantResponse = {
  action?: 'addEvent' | 'createQuiz';
  payload?: any;
  response?: string;
};


export const TutorSessionMessageSchema = z.object({
  role: z.enum(['user', 'tutor']),
  text: z.string(),
  feedback: z.string().optional(),
  accuracy: z.number().optional(),
});
export type TutorSessionMessage = z.infer<typeof TutorSessionMessageSchema>;


export type SpaceMessage = {
    id: string;
    text: string;
    timestamp: string;
    senderId: string;
    senderName: string;
}

export type AppSettings = {
    language: 'it';
}

export type AnalysisAction = {
    type: 'create_event' | 'create_quiz' | 'create_note';
    label: string;
    payload: any;
}

export type AnalysisResult = {
    summary: string;
    suggested_actions: AnalysisAction[];
}

export const GenerateStudyPlanInput = z.object({
  topic: z.string(),
  timeframe: z.string(),
});
export type GenerateStudyPlanInput = z.infer<typeof GenerateStudyPlanInput>;


export type PlanResult = {
    plan: {
        day: string;
        task: string;
    }[];
}

export type MemoryPair = {
    term: string;
    definition: string;
}

export type MemoryGameData = {
    topic: string;
    pairs: MemoryPair[];
}

export type SuggestedTopics = {
    topics: string[];
}

export type TutorStartResponse = {
    question: string;
}

export type TutorContinueInput = {
    topic: string;
    history: TutorSessionMessage[];
}

export type TutorContinueResponse = {
    feedback: string;
    accuracy: number;
    question: string;
}

export type SynthesisResult = {
    synthesis: string;
};

export type Space = {
  id: string;
  name: string;
  members: string[];
  createdAt: string;
}

export type DebateMessage = {
  role: 'user' | 'ai';
  text: string;
}

export type DebateContinueResponse = {
  response: string;
}

export type DeconstructorResult = {
  steps: {
    step: number;
    question: string;
    hint: string;
  }[];
}

export type AnalogyResult = {
  analogy: string;
}

export type QuestionPredictionResult = {
  questions: {
    type: string;
    question: string;
  }[];
};

export type TreasureHuntEnigma = {
  riddle: string;
  answer: string;
};

export type TreasureHunt = {
  topic: string;
  enigmas: TreasureHuntEnigma[];
};

export type SageAnalysis = {
  analysis: string;
};

export type HistoricalEventStep = {
  situation: string;
  options: {
    text: string;
    consequence: string;
  }[];
}

export type VideoGenerationResult = {
    videoUrl: string;
}

export type LearningPath = {
  goal: string;
  modules: {
    title: string;
    description: string;
    suggestedTools: {
      tool: 'mind-map' | 'flashcards' | 'quiz' | 'debate';
      prompt: string;
    }[];
  }[];
}

export type AppState = {
  user: User | null;
  leaderboard: User[];
  spaces: Space[];
  quizzes: Quiz[];
  quizAttempts: QuizAttempt[];
  events: CalendarEvent[];
  notes: Note[];
  todos: Todo[];
  goals: Goal[];
  activityLog: ActivityLog[];
  focusMode: boolean;
  settings: AppSettings;
  easterEgg: EasterEggState;
  challenges: Challenge[];
  resources: Resource[];
  quizTopic: string | null;
  isMusicPlayerVisible: boolean;
  activeVideoId: string | null;
  prefilledPrompt: { tool: 'mind-map' | 'flashcards' | 'quiz' | 'debate', prompt: string } | null;
  isPaywallVisible: boolean;
};
