import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar, NavTab } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { AskTeacher } from './components/AskTeacher';
import { SolveProblem } from './components/SolveProblem';
import { LearnConcepts } from './components/LearnConcepts';
import { PracticeMode } from './components/PracticeMode';
import { QuizGenerator } from './components/QuizGenerator';
import { LearningPath } from './components/LearningPath';
import { ProgressDashboard } from './components/ProgressDashboard';
import { AuthModal } from './components/AuthModal';
import { ProfileModal } from './components/ProfileModal';

function MainApp() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Cross-component transition states
  const [solveInitialQuery, setSolveInitialQuery] = useState<string>('');
  const [practiceInitialTopic, setPracticeInitialTopic] = useState<string>('');

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
  };

  const handleQuickSolve = (question: string) => {
    setSolveInitialQuery(question);
    setActiveTab('solve');
  };

  const handleSelectTopicForPractice = (topic: string) => {
    setPracticeInitialTopic(topic);
    setActiveTab('practice');
  };

  const handleAskTeacher = (topic: string) => {
    setActiveTab('teacher');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenProfile={() => setProfileModalOpen(true)}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        {activeTab === 'home' && (
          <Dashboard
            onNavigate={setActiveTab}
            onSelectQuickSolve={handleQuickSolve}
          />
        )}

        {activeTab === 'teacher' && (
          <AskTeacher />
        )}

        {activeTab === 'solve' && (
          <SolveProblem
            initialQuestion={solveInitialQuery}
            onNavigateToPractice={handleSelectTopicForPractice}
          />
        )}

        {activeTab === 'learn' && (
          <LearnConcepts
            onNavigate={setActiveTab}
            onSelectTopicForPractice={handleSelectTopicForPractice}
            onAskTeacherAboutTopic={handleAskTeacher}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeMode
            initialTopic={practiceInitialTopic}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizGenerator />
        )}

        {activeTab === 'path' && (
          <LearningPath
            onNavigate={setActiveTab}
            onAskTeacher={handleAskTeacher}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressDashboard />
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/60 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-indigo-600 dark:text-indigo-400">MathGuru AI</span>
            <span>•</span>
            <span>Your 24/7 Socratic Mathematics Tutor</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Powered by OpenRouter & Gemini AI</span>
            <span>•</span>
            <span>LaTeX Math Rendering</span>
          </div>
        </div>
      </footer>

      {/* Auth & Profile Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        onOpenAuth={() => setAuthModalOpen(true)}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
      />

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
