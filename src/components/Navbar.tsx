import React from 'react';
import { TabType } from '../types';
import { BookOpen, MessageSquareText, FileCheck2, Sparkles } from 'lucide-react';

interface NavbarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onOpenOverview: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onOpenOverview }) => {
  const tabs = [
    {
      id: 'lesson-prep' as TabType,
      label: 'Lesson Prep Assistant',
      badge: 'For Teachers',
      icon: BookOpen,
      color: 'indigo',
    },
    {
      id: 'socratic-chat' as TabType,
      label: 'Socratic Student Chatbot',
      badge: 'For Students',
      icon: MessageSquareText,
      color: 'emerald',
    },
    {
      id: 'essay-grader' as TabType,
      label: 'Essay Grader & Feedback',
      badge: 'For Teachers',
      icon: FileCheck2,
      color: 'amber',
    },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-900 flex items-center justify-center text-white shadow-sm ring-1 ring-indigo-500/20">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xl tracking-tight text-slate-900 font-sans">
                  EduSuite <span className="text-indigo-600 font-semibold">AI</span>
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-xs font-medium bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100">
                  EdTech Specialist
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden md:block">
                AI-Powered Curriculum, Socratic Tutoring & Writing Evaluation
              </p>
            </div>
          </div>

          {/* Right Header Actions & AI Indicator */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Gemini 2.5 Flash Connected</span>
            </div>

            {/* Quick Guide Trigger */}
            <button
              id="btn-app-overview"
              onClick={onOpenOverview}
              className="text-xs font-medium text-slate-600 hover:text-indigo-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-indigo-200 hover:bg-indigo-50/50 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Suite Overview</span>
            </button>
          </div>
        </div>

        {/* 3 Main Navigation Tabs */}
        <div className="flex space-x-1 sm:space-x-2 border-t border-slate-100 pt-2 pb-2 overflow-x-auto scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3.5 sm:px-4 py-2.5 rounded-xl font-medium text-sm transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm ring-1 ring-slate-900'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive
                      ? tab.color === 'indigo'
                        ? 'text-indigo-300'
                        : tab.color === 'emerald'
                        ? 'text-emerald-300'
                        : 'text-amber-300'
                      : 'text-slate-400'
                  }`}
                />
                <span className="font-semibold">{tab.label}</span>
                <span
                  className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-slate-800 text-slate-300 border border-slate-700'
                      : 'bg-slate-100 text-slate-500 border border-slate-200'
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
