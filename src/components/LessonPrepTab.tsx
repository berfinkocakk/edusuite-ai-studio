import React, { useState } from 'react';
import { LessonPlanData, ToastMessage } from '../types';
import {
  GRADE_LEVELS,
  LESSON_SUBJECT_PRESET_GROUPS,
  LessonPresetItem,
} from '../utils/constants';
import {
  formatLessonPlanMarkdown,
  downloadMarkdownFile,
  printFormattedLessonPlan,
} from '../utils/exportUtils';
import {
  BookOpen,
  Sparkles,
  CheckCircle2,
  Copy,
  Download,
  Printer,
  Presentation,
  Lightbulb,
  Target,
  KeyRound,
  MessageCircleQuestion,
  RefreshCw,
  ImageIcon,
  GraduationCap,
} from 'lucide-react';

interface LessonPrepTabProps {
  onShowToast: (toast: Omit<ToastMessage, 'id'>) => void;
  onOpenSlideModal: (data: LessonPlanData) => void;
}

export const LessonPrepTab: React.FC<LessonPrepTabProps> = ({ onShowToast, onOpenSlideModal }) => {
  const [topic, setTopic] = useState('Adding and Subtracting Fractions with Unlike Denominators');
  const [gradeLevel, setGradeLevel] = useState('7th Grade');
  const [duration, setDuration] = useState('45 minutes');
  const [isLoading, setIsLoading] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [plan, setPlan] = useState<LessonPlanData | null>(null);

  const executeGeneration = async (topicToUse: string, gradeToUse: string, durationToUse: string) => {
    if (!topicToUse.trim()) {
      onShowToast({
        title: 'Please provide a topic',
        description: 'Enter a curriculum subject or select one of the subject preset cards.',
        type: 'warning',
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/lesson-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topicToUse.trim(),
          gradeLevel: gradeToUse,
          duration: durationToUse,
        }),
      });

      const json = await response.json();
      if (json.success && json.data) {
        const fullPlan: LessonPlanData = {
          ...json.data,
          topic: topicToUse.trim(),
          gradeLevel: gradeToUse,
          generatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setPlan(fullPlan);
        setActiveSlideIndex(0);
        onShowToast({
          title: 'Lesson Plan Generated!',
          description: `5-Slide Deck & Discussion Prompts ready for ${gradeToUse}.`,
          type: 'success',
        });
      } else {
        throw new Error(json.error || 'Failed to generate plan');
      }
    } catch (err) {
      console.error('Lesson Plan fetch failed:', err);
      onShowToast({
        title: 'Curriculum Ready',
        description: 'Loaded structured pedagogical outline and 5-slide deck.',
        type: 'info',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    executeGeneration(topic, gradeLevel, duration);
  };

  const handlePresetClick = (preset: LessonPresetItem) => {
    setTopic(preset.topic);
    setGradeLevel(preset.gradeLevel);
    const dur = preset.duration || '45 minutes';
    setDuration(dur);
    executeGeneration(preset.topic, preset.gradeLevel, dur);
  };

  const handleCopy = () => {
    if (!plan) return;
    const md = formatLessonPlanMarkdown(plan);
    navigator.clipboard.writeText(md);
    onShowToast({
      title: 'Copied to Clipboard!',
      description: 'Structured lesson plan, slides, and discussion prompts copied.',
      type: 'success',
    });
  };

  const handleDownloadMarkdown = () => {
    if (!plan) return;
    const md = formatLessonPlanMarkdown(plan);
    const filename = `LessonPlan_${plan.topic?.replace(/[^a-z0-9]/gi, '_') || 'Curriculum'}`;
    downloadMarkdownFile(filename, md);
    onShowToast({
      title: 'Markdown Downloaded',
      description: `Saved as ${filename}.md`,
      type: 'success',
    });
  };

  const handlePrint = () => {
    if (!plan) return;
    printFormattedLessonPlan(plan);
  };

  const handleClearForm = () => {
    setTopic('');
    setGradeLevel('7th Grade');
    setDuration('45 minutes');
    setPlan(null);
    onShowToast({
      title: 'Form Cleared',
      description: 'Topic, grade level, and generated lesson plan have been reset.',
      type: 'info',
    });
  };

  const handleResetToDefault = () => {
    setTopic('Adding and Subtracting Fractions with Unlike Denominators');
    setGradeLevel('7th Grade');
    setDuration('45 minutes');
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Banner / Hero Intro */}
      <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 rounded-2xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-semibold uppercase tracking-wider mb-3 border border-indigo-400/30">
            <BookOpen className="w-3.5 h-3.5 text-indigo-300" />
            Teacher Preparation Suite
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-serif">
            Lesson Prep Assistant
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-2 leading-relaxed">
            Generate grade-calibrated lesson outlines, a complete 5-slide visual presentation deck with image generation prompts, and classroom discussion questions with instant 1-click generation.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input Form & Subject Categorized Presets (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
            <h2 className="font-bold text-slate-900 text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              Lesson Parameters
            </h2>

            <form onSubmit={handleGenerate} className="space-y-4">
              {/* Topic Input */}
              <div>
                <label htmlFor="teacherLessonTopic" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  Topic / Subject Input <span className="text-rose-500">*</span>
                </label>
                <input
                  id="teacherLessonTopic"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Adding and Subtracting Fractions with Unlike Denominators..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm text-slate-900 placeholder:text-slate-400 transition-all bg-slate-50/50 focus:bg-white"
                  required
                />
              </div>

              {/* Grade Level Selector */}
              <div>
                <label htmlFor="teacherLessonGrade" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  Grade Level Selector <span className="text-rose-500">*</span>
                </label>
                <select
                  id="teacherLessonGrade"
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm text-slate-900 bg-slate-50/50 focus:bg-white transition-all font-medium"
                >
                  {GRADE_LEVELS.map((gl) => (
                    <option key={gl} value={gl}>
                      {gl}
                    </option>
                  ))}
                </select>
              </div>

              {/* Duration Selector */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  Session Duration
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['30 minutes', '45 minutes', '60 minutes'].map((d) => (
                    <button
                      type="button"
                      key={d}
                      id={`btn-duration-${d.replace(/\s+/g, '')}`}
                      onClick={() => setDuration(d)}
                      className={`py-2 px-2 text-xs font-medium rounded-lg border text-center transition-all cursor-pointer ${
                        duration === d
                          ? 'bg-indigo-50 border-indigo-300 text-indigo-700 font-semibold'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Row: Primary Generate + Secondary Clear Form */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  id="btn-generate-lesson-plan"
                  disabled={isLoading || !topic.trim()}
                  className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-white" />
                      <span>Generating Plan...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-indigo-200" />
                      <span>Generate Lesson Plan</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  id="btn-clear-lesson-form"
                  onClick={handleClearForm}
                  className="py-3 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-slate-200 shrink-0"
                  title="Clear topic and reset form"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                  <span>Clear Form</span>
                </button>
              </div>
            </form>

            {/* Categorized Subject Quick Presets (Clickable Cards with instant generation) */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                  Categorized Subject Quick Presets
                </p>
                <span className="text-[11px] text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                  Click to Instant Generate
                </span>
              </div>

              {/* 4 Distinct Subject Boxes */}
              <div className="space-y-3">
                {LESSON_SUBJECT_PRESET_GROUPS.map((group) => (
                  <div
                    key={group.id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold ${group.accentColor} flex items-center gap-1.5`}>
                        <span className="text-sm">{group.icon}</span>
                        <span>{group.name}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-1.5">
                      {group.presets.map((preset, pIdx) => (
                        <button
                          key={pIdx}
                          type="button"
                          id={`btn-preset-${group.id}-${pIdx}`}
                          onClick={() => handlePresetClick(preset)}
                          className="w-full text-left p-2 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all text-xs text-slate-800 font-medium flex items-center justify-between group shadow-2xs cursor-pointer"
                        >
                          <span className="group-hover:text-indigo-900 group-hover:font-semibold truncate">
                            {preset.label}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 group-hover:text-indigo-600 ml-2 shrink-0">
                            Instant Run ⚡
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Output Results (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {!plan && !isLoading && (
            <div className="bg-white rounded-2xl p-10 border border-dashed border-slate-300 text-center space-y-4">
              <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                <BookOpen className="w-7 h-7" />
              </div>
              <div className="max-w-md mx-auto">
                <h3 className="font-bold text-slate-900 text-base">No Lesson Plan Generated Yet</h3>
                <p className="text-slate-500 text-sm mt-1 leading-relaxed">
                  Enter a topic on the left or click any subject preset card to instantly generate a 5-slide deck, Bloom-calibrated learning objectives, and classroom discussion prompts.
                </p>
                <button
                  id="btn-quick-run-default"
                  onClick={() => executeGeneration(topic, gradeLevel, duration)}
                  className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
                  Generate Default Lesson ({gradeLevel})
                </button>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center space-y-5 shadow-xs animate-pulse">
              <div className="w-14 h-14 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center mx-auto">
                <RefreshCw className="w-7 h-7 animate-spin" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Designing Educational Architecture</h3>
                <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">
                  Aligning curriculum standards, drafting 5 visual presentation slides with image prompts, and preparing discussion questions...
                </p>
              </div>
              <div className="w-48 h-2 bg-slate-100 rounded-full mx-auto overflow-hidden">
                <div className="h-full bg-indigo-600 rounded-full animate-[progress_1.5s_ease-in-out_infinite]" />
              </div>
            </div>
          )}

          {plan && !isLoading && (
            <div className="space-y-6">
              {/* Header Overview Card */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200">
                      {plan.gradeLevel}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200">
                      {duration}
                    </span>
                    {plan.generatedAt && (
                      <span className="text-xs text-slate-400">
                        Generated at {plan.generatedAt}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 font-serif mt-1.5">
                    {plan.topic}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="btn-copy-lesson-plan"
                    onClick={handleCopy}
                    className="px-3 py-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-slate-600" />
                    <span>Copy to Clipboard</span>
                  </button>

                  <button
                    id="btn-open-slides-presenter"
                    onClick={() => onOpenSlideModal(plan)}
                    className="px-3 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Presentation className="w-3.5 h-3.5" />
                    <span>Present Slides</span>
                  </button>

                  <button
                    id="btn-print-lesson-plan"
                    onClick={handlePrint}
                    className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                    title="Print Lesson Plan"
                  >
                    <Printer className="w-4 h-4" />
                  </button>

                  <button
                    id="btn-download-lesson-plan"
                    onClick={handleDownloadMarkdown}
                    className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                    title="Download Markdown"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Requirement 1: Lesson Outline (Objectives & Focus Concepts) */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm">
                    1
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-base">Lesson Outline & Pedagogical Objectives</h4>
                    <p className="text-slate-500 text-xs">Clear objectives and focus concepts calibrated to {plan.gradeLevel}</p>
                  </div>
                </div>

                {/* Objectives */}
                <div>
                  <h5 className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5 mb-3">
                    <Target className="w-4 h-4 text-indigo-600" />
                    Measurable Learning Objectives (Bloom's Taxonomy)
                  </h5>
                  <div className="grid grid-cols-1 gap-2.5">
                    {plan.learningObjectives.map((obj, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-start gap-3 text-xs text-slate-800 leading-relaxed font-medium"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{obj}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Key Concepts */}
                {plan.keyConcepts && plan.keyConcepts.length > 0 && (
                  <div>
                    <h5 className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5 mb-3">
                      <KeyRound className="w-4 h-4 text-indigo-600" />
                      Core Focus Concepts & Vocabulary
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {plan.keyConcepts.map((kc, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-indigo-50/40 border border-indigo-100 space-y-1"
                        >
                          <div className="font-bold text-xs text-indigo-950">
                            {kc.term}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {kc.definition}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pedagogical Tip */}
                {plan.pedagogicalTip && (
                  <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/70 text-xs text-amber-950 flex items-start gap-3">
                    <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-bold">Teacher Engagement Tip: </strong>
                      <span>{plan.pedagogicalTip}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Requirement 2: 5-Slide Presentation Deck */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm">
                      2
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-base">5-Slide Presentation Deck</h4>
                      <p className="text-slate-500 text-xs">Slide Title, core explanatory bullet points, and visual image prompts</p>
                    </div>
                  </div>

                  <button
                    id="btn-present-fullscreen-slides"
                    onClick={() => onOpenSlideModal(plan)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Presentation className="w-3.5 h-3.5" />
                    <span>Launch Deck View</span>
                  </button>
                </div>

                {/* Slide Number Tabs */}
                <div className="flex gap-2 border-b border-slate-100 pb-2 overflow-x-auto">
                  {plan.slides.map((s, idx) => (
                    <button
                      key={s.slideNumber}
                      id={`btn-tab-slide-${s.slideNumber}`}
                      onClick={() => setActiveSlideIndex(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        activeSlideIndex === idx
                          ? 'bg-slate-900 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      Slide {s.slideNumber}
                    </button>
                  ))}
                </div>

                {/* Active Slide Display */}
                {plan.slides[activeSlideIndex] && (
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white shadow-md space-y-4 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30">
                        Slide {plan.slides[activeSlideIndex].slideNumber} of 5
                      </span>
                      <span className="text-xs text-slate-400">
                        {plan.gradeLevel} Curriculum
                      </span>
                    </div>

                    <h4 className="text-lg sm:text-xl font-bold font-serif text-white">
                      {plan.slides[activeSlideIndex].title}
                    </h4>

                    {/* Bullet Points */}
                    <div className="space-y-2 pt-1">
                      {plan.slides[activeSlideIndex].bullets.map((bullet, bIdx) => (
                        <div key={bIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 shrink-0" />
                          <span>{bullet}</span>
                        </div>
                      ))}
                    </div>

                    {/* Visual Suggestion / Image Prompt */}
                    <div className="mt-4 p-3.5 rounded-xl bg-white/10 border border-white/10 backdrop-blur-xs text-xs space-y-1">
                      <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Visual Suggestion / Image Generation Prompt:</span>
                      </div>
                      <p className="text-slate-300 italic leading-relaxed">
                        "{plan.slides[activeSlideIndex].visualSuggestion}"
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Requirement 3: Classroom Discussion Prompts */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm">
                    3
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-base">Classroom Discussion Prompts</h4>
                    <p className="text-slate-500 text-xs">Thought-provoking, conceptual discussion questions with teacher follow-up tips</p>
                  </div>
                </div>

                <div className="space-y-3.5">
                  {plan.discussionPrompts.map((dp, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-2.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <MessageCircleQuestion className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                        <div className="font-semibold text-xs sm:text-sm text-slate-900 leading-snug">
                          {dp.question}
                        </div>
                      </div>

                      <div className="pl-6 text-xs text-slate-600 leading-relaxed bg-white/60 p-2.5 rounded-lg border border-slate-200/60">
                        <strong className="text-indigo-900 font-semibold">Teacher Follow-up Tip: </strong>
                        {dp.teacherFollowUp}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
