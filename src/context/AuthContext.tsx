import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as fbSignOut, 
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile as fbUpdateProfile
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  addDoc,
  serverTimestamp 
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { UserProfile, SolvedQuestion, QuizResult, Conversation, TopicProgress, AchievementBadge } from '../types';
import { INITIAL_ACHIEVEMENTS } from '../data/mathCurriculum';
import confetti from 'canvas-confetti';

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isGuest: boolean;
  solvedQuestions: SolvedQuestion[];
  quizResults: QuizResult[];
  conversations: Conversation[];
  achievements: AchievementBadge[];
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, pass: string, grade?: string, level?: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  loginAsGuest: () => void;
  logout: () => Promise<void>;
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>;
  awardXP: (amount: number, reason?: string) => Promise<void>;
  saveSolvedQuestion: (q: Omit<SolvedQuestion, 'id' | 'userId' | 'createdAt'>) => Promise<void>;
  saveQuizResult: (quiz: Omit<QuizResult, 'id' | 'userId' | 'completedAt'>) => Promise<void>;
  saveConversation: (conv: Conversation) => Promise<void>;
  deleteConversation: (convId: string) => Promise<void>;
  triggerCelebration: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const GUEST_STORAGE_KEY = 'mathguru_guest_profile';
const GUEST_QUESTIONS_KEY = 'mathguru_guest_questions';
const GUEST_QUIZ_KEY = 'mathguru_guest_quizzes';
const GUEST_CONV_KEY = 'mathguru_guest_conversations';

const DEFAULT_PROFILE: UserProfile = {
  userId: 'guest-student',
  name: 'Alex Student',
  email: 'student@mathguru.ai',
  photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  grade: 'High School (Grades 9-12)',
  level: 'Intermediate',
  learningGoals: 'Master Algebra, Quadratic Equations, and prepare for AP Calculus',
  xp: 350,
  streak: 4,
  totalSolved: 12,
  accuracy: 88,
  lastActiveDate: new Date().toISOString(),
  createdAt: new Date().toISOString(),
  isGuest: true
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isGuest, setIsGuest] = useState<boolean>(false);
  const [solvedQuestions, setSolvedQuestions] = useState<SolvedQuestion[]>([]);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [achievements, setAchievements] = useState<AchievementBadge[]>(INITIAL_ACHIEVEMENTS.map(a => ({
    ...a,
    unlocked: a.id === 'first_problem' || a.id === 'streak_3'
  })) as AchievementBadge[]);

  // Trigger celebratory confetti
  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.65 }
      });
    } catch {
      // ignore if blocked in iframe
    }
  };

  // Load or create initial user profile in Firestore
  const syncUserProfile = async (user: User) => {
    const userDocRef = doc(db, 'users', user.uid);
    try {
      const docSnap = await getDoc(userDocRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as UserProfile;
        // Check streak update
        const today = new Date().toDateString();
        const lastActive = data.lastActiveDate ? new Date(data.lastActiveDate).toDateString() : '';
        let newStreak = data.streak || 1;
        if (lastActive !== today) {
          const yesterday = new Date(Date.now() - 86400000).toDateString();
          if (lastActive === yesterday) {
            newStreak += 1;
          } else if (lastActive) {
            newStreak = 1;
          }
          await updateDoc(userDocRef, {
            streak: newStreak,
            lastActiveDate: new Date().toISOString()
          });
          data.streak = newStreak;
        }
        setUserProfile({ ...data, isGuest: false });
      } else {
        const newProfile: UserProfile = {
          userId: user.uid,
          name: user.displayName || user.email?.split('@')[0] || 'Student',
          email: user.email || '',
          photoURL: user.photoURL || undefined,
          grade: 'High School (Grades 9-12)',
          level: 'Intermediate',
          learningGoals: 'Master step-by-step problem solving & algebra',
          xp: 100,
          streak: 1,
          totalSolved: 0,
          accuracy: 100,
          lastActiveDate: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          isGuest: false
        };
        await setDoc(userDocRef, newProfile);
        setUserProfile(newProfile);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
    }
  };

  // Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        setIsGuest(false);
        await syncUserProfile(user);
      } else {
        // Fallback to guest mode or stored guest profile so user has instantaneous access
        const storedGuest = localStorage.getItem(GUEST_STORAGE_KEY);
        if (storedGuest) {
          try {
            setUserProfile(JSON.parse(storedGuest));
          } catch {
            setUserProfile(DEFAULT_PROFILE);
          }
        } else {
          setUserProfile(DEFAULT_PROFILE);
        }
        setCurrentUser(null);
        setIsGuest(true);

        // Load local guest questions & quizzes
        const storedQ = localStorage.getItem(GUEST_QUESTIONS_KEY);
        if (storedQ) {
          try { setSolvedQuestions(JSON.parse(storedQ)); } catch { setSolvedQuestions([]); }
        }
        const storedQuiz = localStorage.getItem(GUEST_QUIZ_KEY);
        if (storedQuiz) {
          try { setQuizResults(JSON.parse(storedQuiz)); } catch { setQuizResults([]); }
        }
        const storedConv = localStorage.getItem(GUEST_CONV_KEY);
        if (storedConv) {
          try { setConversations(JSON.parse(storedConv)); } catch { setConversations([]); }
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Sync real-time Firestore collections when user is authenticated
  useEffect(() => {
    if (!currentUser || isGuest) return;

    const uid = currentUser.uid;

    // Questions listener
    const qCol = collection(db, 'users', uid, 'questions');
    const unsubQ = onSnapshot(
      query(qCol, orderBy('createdAt', 'desc')),
      (snapshot) => {
        const list: SolvedQuestion[] = [];
        snapshot.forEach((d) => list.push({ id: d.id, ...d.data() } as SolvedQuestion));
        setSolvedQuestions(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/questions`);
      }
    );

    // Quizzes listener
    const quizCol = collection(db, 'users', uid, 'quizResults');
    const unsubQuiz = onSnapshot(
      query(quizCol, orderBy('completedAt', 'desc')),
      (snapshot) => {
        const list: QuizResult[] = [];
        snapshot.forEach((d) => list.push({ id: d.id, ...d.data() } as QuizResult));
        setQuizResults(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/quizResults`);
      }
    );

    // Conversations listener
    const convCol = collection(db, 'users', uid, 'conversations');
    const unsubConv = onSnapshot(
      query(convCol, orderBy('updatedAt', 'desc')),
      (snapshot) => {
        const list: Conversation[] = [];
        snapshot.forEach((d) => list.push({ id: d.id, ...d.data() } as Conversation));
        setConversations(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/conversations`);
      }
    );

    return () => {
      unsubQ();
      unsubQuiz();
      unsubConv();
    };
  }, [currentUser, isGuest]);

  // Auth actions
  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        await syncUserProfile(result.user);
      }
    } catch (err: any) {
      console.error('Google login error', err);
      throw err;
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, pass);
      if (result.user) {
        await syncUserProfile(result.user);
      }
    } catch (err) {
      console.error('Email login error', err);
      throw err;
    }
  };

  const registerWithEmail = async (name: string, email: string, pass: string, grade?: string, level?: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, pass);
      if (result.user) {
        await fbUpdateProfile(result.user, { displayName: name });
        const newProfile: UserProfile = {
          userId: result.user.uid,
          name,
          email,
          grade: (grade as any) || 'High School (Grades 9-12)',
          level: (level as any) || 'Intermediate',
          learningGoals: 'Master mathematics step-by-step',
          xp: 100,
          streak: 1,
          totalSolved: 0,
          accuracy: 100,
          lastActiveDate: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          isGuest: false
        };
        const userDocRef = doc(db, 'users', result.user.uid);
        await setDoc(userDocRef, newProfile);
        setUserProfile(newProfile);
      }
    } catch (err) {
      console.error('Registration error', err);
      throw err;
    }
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const loginAsGuest = () => {
    setIsGuest(true);
    setCurrentUser(null);
    setUserProfile(DEFAULT_PROFILE);
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(DEFAULT_PROFILE));
  };

  const logout = async () => {
    if (currentUser) {
      await fbSignOut(auth);
    }
    loginAsGuest();
  };

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    if (currentUser && !isGuest) {
      const userDocRef = doc(db, 'users', currentUser.uid);
      try {
        await updateDoc(userDocRef, data);
        setUserProfile(prev => prev ? { ...prev, ...data } : null);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${currentUser.uid}`);
      }
    } else {
      setUserProfile(prev => {
        const updated = prev ? { ...prev, ...data } : DEFAULT_PROFILE;
        localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });
    }
  };

  const awardXP = async (amount: number, _reason?: string) => {
    triggerCelebration();
    const newXP = (userProfile?.xp || 0) + amount;
    await updateUserProfile({ xp: newXP });
  };

  const saveSolvedQuestion = async (q: Omit<SolvedQuestion, 'id' | 'userId' | 'createdAt'>) => {
    const createdAt = new Date().toISOString();
    const newSolvedCount = (userProfile?.totalSolved || 0) + 1;
    const isCorrect = q.isCorrect !== false;
    const currentAcc = userProfile?.accuracy || 100;
    const newAcc = Math.min(100, Math.max(20, Math.round((currentAcc * (newSolvedCount - 1) + (isCorrect ? 100 : 0)) / newSolvedCount)));

    if (currentUser && !isGuest) {
      const colRef = collection(db, 'users', currentUser.uid, 'questions');
      try {
        await addDoc(colRef, {
          ...q,
          userId: currentUser.uid,
          createdAt,
          isCorrect
        });
        await updateUserProfile({
          totalSolved: newSolvedCount,
          accuracy: newAcc,
          xp: (userProfile?.xp || 0) + (isCorrect ? 30 : 10)
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${currentUser.uid}/questions`);
      }
    } else {
      const newQuestion: SolvedQuestion = {
        id: 'q_' + Date.now(),
        userId: 'guest',
        ...q,
        createdAt,
        isCorrect
      };
      setSolvedQuestions(prev => {
        const next = [newQuestion, ...prev];
        localStorage.setItem(GUEST_QUESTIONS_KEY, JSON.stringify(next));
        return next;
      });
      await updateUserProfile({
        totalSolved: newSolvedCount,
        accuracy: newAcc,
        xp: (userProfile?.xp || 0) + (isCorrect ? 30 : 10)
      });
    }
  };

  const saveQuizResult = async (quiz: Omit<QuizResult, 'id' | 'userId' | 'completedAt'>) => {
    const completedAt = new Date().toISOString();
    const earnedXP = Math.round((quiz.score / quiz.totalQuestions) * 100);

    if (currentUser && !isGuest) {
      const colRef = collection(db, 'users', currentUser.uid, 'quizResults');
      try {
        await addDoc(colRef, {
          ...quiz,
          userId: currentUser.uid,
          completedAt
        });
        await awardXP(earnedXP, `Completed ${quiz.quizTitle}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${currentUser.uid}/quizResults`);
      }
    } else {
      const newQuiz: QuizResult = {
        id: 'quiz_' + Date.now(),
        userId: 'guest',
        ...quiz,
        completedAt
      };
      setQuizResults(prev => {
        const next = [newQuiz, ...prev];
        localStorage.setItem(GUEST_QUIZ_KEY, JSON.stringify(next));
        return next;
      });
      await awardXP(earnedXP, `Completed ${quiz.quizTitle}`);
    }
  };

  const saveConversation = async (conv: Conversation) => {
    if (currentUser && !isGuest) {
      const docRef = doc(db, 'users', currentUser.uid, 'conversations', conv.id);
      try {
        await setDoc(docRef, {
          ...conv,
          userId: currentUser.uid,
          updatedAt: new Date().toISOString()
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}/conversations/${conv.id}`);
      }
    } else {
      setConversations(prev => {
        const existingIdx = prev.findIndex(c => c.id === conv.id);
        let next: Conversation[];
        if (existingIdx >= 0) {
          next = [...prev];
          next[existingIdx] = conv;
        } else {
          next = [conv, ...prev];
        }
        localStorage.setItem(GUEST_CONV_KEY, JSON.stringify(next));
        return next;
      });
    }
  };

  const deleteConversation = async (convId: string) => {
    if (currentUser && !isGuest) {
      const docRef = doc(db, 'users', currentUser.uid, 'conversations', convId);
      try {
        // Soft delete / remove doc
        await setDoc(docRef, { deleted: true }, { merge: true });
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${currentUser.uid}/conversations/${convId}`);
      }
    } else {
      setConversations(prev => {
        const next = prev.filter(c => c.id !== convId);
        localStorage.setItem(GUEST_CONV_KEY, JSON.stringify(next));
        return next;
      });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        isGuest,
        solvedQuestions,
        quizResults,
        conversations,
        achievements,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        resetPassword,
        loginAsGuest,
        logout,
        updateUserProfile,
        awardXP,
        saveSolvedQuestion,
        saveQuizResult,
        saveConversation,
        deleteConversation,
        triggerCelebration
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
