import React, { useState } from 'react';
import { TabType, ToastMessage, LessonPlanData } from './types';
import { Navbar } from './components/Navbar';
import { LessonPrepTab } from './components/LessonPrepTab';
import { SocraticChatTab } from './components/SocraticChatTab';
import { EssayGraderTab } from './components/EssayGraderTab';
import { ToastContainer } from './components/ToastContainer';
import { SlideModal } from './components/SlideModal';
import { SuiteOverviewModal } from './components/SuiteOverviewModal';
import { GraduationCap, Heart } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('lesson-prep');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [activeSlideDeck, setActiveSlideDeck] = useState<LessonPlanData | null>(null);
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);

  const showToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newToast = { ...toast, id };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenOverview={() => setIsOverviewOpen(true)}
      />

      {/* Main Workspace Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className={activeTab === 'lesson-prep' ? 'block' : 'hidden'}>
          <LessonPrepTab
            onShowToast={showToast}
            onOpenSlideModal={(plan) => setActiveSlideDeck(plan)}
          />
        </div>

        <div className={activeTab === 'socratic-chat' ? 'block' : 'hidden'}>
          <SocraticChatTab onShowToast={showToast} />
        </div>

        <div className={activeTab === 'essay-grader' ? 'block' : 'hidden'}>
          <EssayGraderTab onShowToast={showToast} />
        </div>
      </main>

      {/* Global Slide Presentation Modal */}
      <SlideModal
        plan={activeSlideDeck}
        onClose={() => setActiveSlideDeck(null)}
      />

      {/* Overview & Quick Guide Modal */}
      <SuiteOverviewModal
        isOpen={isOverviewOpen}
        onClose={() => setIsOverviewOpen(false)}
        onSelectTab={(tab) => setActiveTab(tab)}
      />

      {/* Toast Notification Stack */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Clean Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-indigo-600" />
            <span className="font-semibold text-slate-700">EduSuite AI</span>
            <span>— Empowering educators & learners worldwide</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span>Lesson Prep Assistant</span>
            <span>•</span>
            <span>Socratic Student Chat</span>
            <span>•</span>
            <span>Essay Grader</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
