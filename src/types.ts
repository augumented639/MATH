export type GradeLevel = 
  | 'Elementary (Grades 1-5)'
  | 'Middle School (Grades 6-8)'
  | 'High School (Grades 9-12)'
  | 'College / Undergraduate'
  | 'Lifelong Learner';

export type MathLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Expert';

export type MathCategory = 
  | 'Basic Mathematics'
  | 'Algebra'
  | 'Geometry'
  | 'Trigonometry'
  | 'Calculus'
  | 'Statistics & Probability';

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  photoURL?: string;
  grade: GradeLevel;
  level: MathLevel;
  learningGoals: string;
  xp: number;
  streak: number;
  totalSolved: number;
  accuracy: number;
  lastActiveDate: string;
  createdAt: string;
  isGuest?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
  latex?: string;
  hints?: string[];
  suggestedFollowUps?: string[];
  steps?: MathStep[];
}

export interface MathStep {
  stepNumber: number;
  title: string;
  explanation: string;
  expression?: string;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  topic: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface SolvedQuestion {
  id: string;
  userId: string;
  question: string;
  topic: string;
  difficulty: Difficulty;
  understandProblem?: string;
  steps: MathStep[];
  finalAnswer: string;
  whyThisWorks?: string;
  similarProblem?: {
    question: string;
    answer: string;
  };
  isCorrect?: boolean;
  score?: number;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic?: string;
  difficulty?: Difficulty;
}

export interface QuizResult {
  id: string;
  userId: string;
  quizTitle?: string;
  topic: string;
  difficulty?: Difficulty;
  score: number;
  totalQuestions: number;
  correctCount?: number;
  questions: QuizQuestion[];
  answers?: {
    questionId: string;
    question: string;
    selectedOption: number;
    correctOption: number;
    isCorrect: boolean;
    explanation: string;
  }[];
  weakTopics: string[];
  strengths?: string[];
  recommendedLessons?: string[];
  completedAt: string;
}

export interface TopicProgress {
  topic: string;
  category: MathCategory;
  accuracy: number;
  questionsSolved: number;
  masteryPercentage: number;
  lastPracticed: string;
}

export interface LearningPathNode {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  completed: boolean;
  milestones: string[];
}

export interface LearningPathMilestone {
  week: number;
  title: string;
  topic: string;
  category: MathCategory;
  description: string;
  keyConcepts: string[];
  status: 'completed' | 'in-progress' | 'locked';
  progressPercentage: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
  category: 'streak' | 'solved' | 'quiz' | 'mastery';
}
