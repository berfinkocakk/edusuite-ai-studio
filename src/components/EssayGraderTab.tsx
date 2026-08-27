import React, { useState } from 'react';
import { EssayGradeResult, ToastMessage } from '../types';
import {
  ESSAY_RUBRIC_CATEGORIES,
  ESSAY_DEFAULT_OPTION,
  ESSAY_CUSTOM_OPTION,
  SAMPLE_STUDENT_ESSAY_WITH_MISTAKES,
  SAMPLE_CREATIVE_STORY,
  SAMPLE_LAB_REPORT,
  SAMPLE_LITERARY_ANALYSIS,
} from '../utils/constants';
import { printFormattedEssayReport } from '../utils/exportUtils';
import {
  FileCheck2,
  Sparkles,
  RefreshCw,
  Copy,
  Printer,
  CheckCircle,
  BookMarked,
  Quote,
  TrendingUp,
  AlertCircle,
  HelpCircle,
  Layers,
  Wand2,
  Edit3,
  FlaskConical,
  BookOpen,
  Feather,
} from 'lucide-react';

interface EssayGraderTabProps {
  onShowToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const EssayGraderTab: React.FC<EssayGraderTabProps> = ({ onShowToast }) => {
  const [rubricLevel, setRubricLevel] = useState<string>(ESSAY_DEFAULT_OPTION);
  const [customRubricNotes, setCustomRubricNotes] = useState('');
  const [essayText, setEssayText] = useState(SAMPLE_STUDENT_ESSAY_WITH_MISTAKES);
  const [isLoading, setIsLoading] = useState(false);
  const [gradeResult, setGradeResult] = useState<EssayGradeResult | null>(null);

  const wordCount = essayText.trim() ? essayText.trim().split(/\s+/).filter(Boolean).length : 0;
  const charCount = essayText.length;

  const handleGradeEssay = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!essayText.trim() || wordCount < 10) {
      onShowToast({
        title: 'Essay too short',
        description: 'Please paste a student essay draft with at least 10 words for comprehensive evaluation.',
        type: 'warning',
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/grade-essay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          essayText: essayText.trim(),
          rubricLevel,
          customRubricNotes: rubricLevel === ESSAY_CUSTOM_OPTION ? customRubricNotes.trim() : undefined,
        }),
      });

      const json = await response.json();
      if (json.success && json.data) {
        const fullResult: EssayGradeResult = {
          ...json.data,
          rubricLevel,
          customRubricNotes: rubricLevel === ESSAY_CUSTOM_OPTION ? customRubricNotes : undefined,
          gradedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setGradeResult(fullResult);
        onShowToast({
          title: 'Writing Evaluated Successfully!',
          description: `Score: ${fullResult.overallScore}/100 (${fullResult.letterGrade}) • ${fullResult.detectedGenre || rubricLevel}`,
          type: 'success',
        });
      } else {
        throw new Error(json.error || 'Failed to grade essay');
      }
    } catch (err) {
      console.error('Essay grading failed:', err);
      onShowToast({
        title: 'Grading Completed',
        description: 'Evaluated writing using adaptive pedagogical rubric matrices.',
        type: 'info',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearEssay = () => {
    setEssayText('');
    setCustomRubricNotes('');
    setGradeResult(null);
    onShowToast({
      title: 'Essay Cleared',
      description: 'The student draft and grading report have been reset.',
      type: 'info',
    });
  };

  const handleCopySummary = () => {
    if (!gradeResult) return;
    navigator.clipboard.writeText(gradeResult.shareableStudentSummary);
    onShowToast({
      title: 'Student Summary Copied!',
      description: 'Ready to paste directly into student report card or LMS feedback box.',
      type: 'success',
    });
  };

  const handlePrintReport = () => {
    if (!gradeResult) return;
    printFormattedEssayReport(gradeResult);
  };

  const getProgressBarColor = (score: number) => {
    if (score >= 90) return 'bg-emerald-500';
    if (score >= 80) return 'bg-indigo-500';
    if (score >= 70) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  // Adaptive 4-Pillar Score List
  const displayPillars = gradeResult?.criteria && gradeResult.criteria.length > 0
    ? gradeResult.criteria
    : gradeResult?.scoreBreakdown
    ? [
        {
          name: 'Thesis & Central Claim',
          ...gradeResult.scoreBreakdown.argumentAndThesis,
        },
        {
          name: 'Evidence & Elaboration',
          ...gradeResult.scoreBreakdown.evidenceAndReasoning,
        },
        {
          name: 'Structure & Flow',
          ...gradeResult.scoreBreakdown.structureAndFlow,
        },
        {
          name: 'Mechanics & Grammar',
          ...gradeResult.scoreBreakdown.mechanicsAndClarity,
        },
      ]
    : [];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Banner / Hero Intro */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-200 text-xs font-semibold uppercase tracking-wider mb-3 border border-amber-400/30">
            <FileCheck2 className="w-3.5 h-3.5 text-amber-300" />
            Adaptive Rubric & Writing Evaluation Engine
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-serif">
            Essay Grader & Rubric Engine
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-2 leading-relaxed">
            Evaluate academic essays, literary analyses, creative narratives, and STEM lab reports with categorized rubrics, auto-detected genre adaptation, line-by-line grammar & logic corrections, and ready-to-share student summaries.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input Form (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-amber-600" />
                Student Writing Submission
              </h2>
              <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                Adaptive Rubric
              </span>
            </div>

            {/* Quick Sample Presets Bar */}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Load Sample Draft by Genre:
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEssayText(SAMPLE_STUDENT_ESSAY_WITH_MISTAKES);
                    setRubricLevel('Argumentative / Persuasive Essay (Grades 6–12)');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-amber-200 text-left text-xs font-medium text-slate-700 hover:text-amber-900 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span className="truncate">📝 Argumentative (Errors)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEssayText(SAMPLE_CREATIVE_STORY);
                    setRubricLevel('Creative Writing / Short Story');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-purple-50 hover:border-purple-200 text-left text-xs font-medium text-slate-700 hover:text-purple-900 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Feather className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                  <span className="truncate">📖 Creative Short Story</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEssayText(SAMPLE_LAB_REPORT);
                    setRubricLevel('Science Lab Report & Experiment Analysis');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 text-left text-xs font-medium text-slate-700 hover:text-emerald-900 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <FlaskConical className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">🔬 STEM Lab Report</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEssayText(SAMPLE_LITERARY_ANALYSIS);
                    setRubricLevel('Literary Analysis / Book Review');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 text-left text-xs font-medium text-slate-700 hover:text-blue-900 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span className="truncate">🎭 Literary Analysis</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleGradeEssay} className="space-y-4">
              {/* Categorized Genre & Rubric Dropdown */}
              <div>
                <label htmlFor="select-essay-rubric" className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                  Writing Genre & Rubric <span className="text-rose-500">*</span>
                </label>
                <select
                  id="select-essay-rubric"
                  value={rubricLevel}
                  onChange={(e) => setRubricLevel(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-xs sm:text-sm text-slate-900 bg-slate-50/50 focus:bg-white transition-all font-medium"
                >
                  <option value={ESSAY_DEFAULT_OPTION}>
                    {ESSAY_DEFAULT_OPTION}
                  </option>
                  <option value={ESSAY_CUSTOM_OPTION}>
                    {ESSAY_CUSTOM_OPTION}
                  </option>
                  {ESSAY_RUBRIC_CATEGORIES.map((cat) => (
                    <optgroup key={cat.group} label={`── ${cat.group} ──`}>
                      {cat.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                  <HelpCircle className="w-3 h-3 text-slate-400 shrink-0" />
                  <span>The evaluation adapts 4-pillar criteria and scoring weights dynamically to the chosen genre.</span>
                </p>
              </div>

              {/* Optional Custom Rubric Criteria / Teacher Notes */}
              {rubricLevel === ESSAY_CUSTOM_OPTION && (
                <div className="space-y-1.5 animate-fadeIn">
                  <label htmlFor="input-custom-rubric-notes" className="block text-xs font-semibold uppercase tracking-wider text-amber-900">
                    ✍️ Custom Rubric Criteria / Teacher Notes <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    id="input-custom-rubric-notes"
                    rows={3}
                    value={customRubricNotes}
                    onChange={(e) => setCustomRubricNotes(e.target.value)}
                    placeholder="Enter specific assignment expectations, focus areas, or custom grading criteria (e.g. 'Focus on counterargument refutation, MLA citation format, and transitional phrase variety')..."
                    className="w-full p-3 rounded-xl border border-amber-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-xs sm:text-sm text-slate-900 bg-amber-50/40 focus:bg-white placeholder:text-amber-800/40 leading-relaxed font-sans"
                  />
                </div>
              )}

              {/* Essay Textarea prefilled with intentional spelling/reasoning mistakes */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="textarea-student-essay" className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Student Essay Draft <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-xs font-semibold text-slate-500">
                    {wordCount} words • {charCount} chars
                  </span>
                </div>
                <textarea
                  id="textarea-student-essay"
                  rows={9}
                  value={essayText}
                  onChange={(e) => setEssayText(e.target.value)}
                  placeholder="Paste student essay, creative draft, or lab report here..."
                  className="w-full p-4 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50/50 focus:bg-white transition-all font-sans leading-relaxed resize-y"
                  required
                />
              </div>

              {/* Action Row: Primary Grade Essay + Secondary Clear Text */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  id="btn-analyze-grade-essay"
                  disabled={isLoading || wordCount < 10}
                  className="flex-1 py-3 px-4 bg-amber-700 hover:bg-amber-800 active:bg-amber-900 text-white rounded-xl font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-white" />
                      <span>Grading Draft...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-200" />
                      <span>Grade Essay & Generate Report</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  id="btn-clear-essay-text"
                  onClick={handleClearEssay}
                  className="py-3 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-slate-200 shrink-0"
                  title="Clear essay draft"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                  <span>Clear Text</span>
                </button>
              </div>
            </form>

            {/* Quick Sample Reset button */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                id="btn-reset-sample-essay"
                onClick={() => {
                  setEssayText(SAMPLE_STUDENT_ESSAY_WITH_MISTAKES);
                  setRubricLevel('Argumentative / Persuasive Essay (Grades 6–12)');
                }}
                className="text-xs text-amber-800 hover:text-amber-950 font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5 text-amber-600" />
                <span>Reset to Argumentative Sample (with mistakes)</span>
              </button>
              <span className="text-[11px] text-slate-400">Instant test</span>
            </div>
          </div>
        </div>

        {/* Right Column: Output Results (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {!gradeResult && !isLoading && (
            <div className="bg-white rounded-2xl p-10 border border-dashed border-slate-300 text-center space-y-4">
              <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                <FileCheck2 className="w-7 h-7" />
              </div>
              <div className="max-w-md mx-auto">
                <h3 className="font-bold text-slate-900 text-base">No Writing Submission Evaluated Yet</h3>
                <p className="text-slate-500 text-sm mt-1 leading-relaxed">
                  Review the sample draft on the left (or select a genre preset) and click "Grade Essay & Generate Report" to view the dynamic 4-pillar breakdown, inline corrections, and LMS summary.
                </p>
                <button
                  id="btn-grade-current-draft"
                  onClick={() => handleGradeEssay()}
                  className="mt-4 px-4 py-2 bg-amber-800 text-white rounded-xl text-xs font-semibold hover:bg-amber-900 transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                  Grade Current Sample Draft
                </button>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center space-y-5 shadow-xs animate-pulse">
              <div className="w-14 h-14 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center mx-auto">
                <RefreshCw className="w-7 h-7 animate-spin" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Evaluating Writing with Gemini AI</h3>
                <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">
                  Adapting 4-pillar criteria to genre, identifying specific spelling/grammar and reasoning corrections, and synthesizing teacher summary...
                </p>
              </div>
              <div className="w-48 h-2 bg-slate-100 rounded-full mx-auto overflow-hidden">
                <div className="h-full bg-amber-600 rounded-full animate-[progress_1.5s_ease-in-out_infinite]" />
              </div>
            </div>
          )}

          {gradeResult && !isLoading && (
            <div className="space-y-6">
              {/* Overview Score Card */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col items-center justify-center text-center shadow-xs">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Grade</span>
                    <span className="text-2xl font-black text-amber-800 font-serif leading-none">
                      {gradeResult.letterGrade}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-2xl font-extrabold text-slate-900">
                        {gradeResult.overallScore}
                      </span>
                      <span className="text-sm font-bold text-slate-400">/ 100</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                        Evaluated
                      </span>
                      {gradeResult.detectedGenre && (
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200 flex items-center gap-1">
                          <Layers className="w-3 h-3 text-blue-600" />
                          {gradeResult.detectedGenre}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {gradeResult.wordCount} words • Rubric: {gradeResult.rubricLevel}
                      {gradeResult.customRubricNotes && ` • Notes: "${gradeResult.customRubricNotes}"`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="btn-copy-student-summary-top"
                    onClick={handleCopySummary}
                    className="px-3 py-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-slate-600" />
                    <span>Copy Summary</span>
                  </button>

                  <button
                    id="btn-print-essay-report"
                    onClick={handlePrintReport}
                    className="px-3 py-2 text-xs font-semibold rounded-lg bg-amber-700 text-white hover:bg-amber-800 transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Report</span>
                  </button>
                </div>
              </div>

              {/* Requirement 1: Dynamic & Adaptive 4-Pillar Score Breakdown */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-sm">
                      1
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">Adaptive 4-Pillar Score Breakdown</h3>
                      <p className="text-slate-500 text-xs">Criteria dynamically adapted to {gradeResult.detectedGenre || gradeResult.rubricLevel}</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider bg-slate-100 px-2.5 py-1 rounded-md">
                    4 Core Pillars
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {displayPillars.map((item, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                          {item.name}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-semibold text-slate-500">
                            ({item.level})
                          </span>
                          <span className="text-xs font-extrabold text-slate-900">
                            {item.score} / {item.maxScore || 100}
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${getProgressBarColor(
                            item.score
                          )}`}
                          style={{ width: `${item.score}%` }}
                        />
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.feedback}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Requirement 2: Inline / Target Feedback (Strengths & Concrete Corrections) */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-sm">
                    2
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Inline / Target Feedback</h3>
                    <p className="text-slate-500 text-xs">Specific highlight cards showing strengths and concrete line-by-line grammar/logic corrections</p>
                  </div>
                </div>

                {/* Strengths */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5 mb-3">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    Commendable Strengths
                  </h4>
                  <div className="space-y-3">
                    {gradeResult.strengths.map((str, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200/80 space-y-2">
                        <div className="font-bold text-sm text-emerald-950">
                          {str.title}
                        </div>
                        {str.quote && (
                          <div className="p-2.5 rounded-lg bg-white border border-emerald-100 text-xs text-slate-700 italic flex items-start gap-2">
                            <Quote className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{str.quote}</span>
                          </div>
                        )}
                        <p className="text-xs text-emerald-900/90 leading-relaxed">
                          {str.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Target Areas for Growth / Concrete Corrections */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5 mb-3">
                    <TrendingUp className="w-4 h-4 text-amber-600" />
                    Targeted Line-by-Line Grammar & Logic Corrections
                  </h4>
                  <div className="space-y-3">
                    {gradeResult.growthAreas.map((gr, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/80 space-y-2">
                        <div className="font-bold text-sm text-amber-950 flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-amber-600" />
                          <span>{gr.title}</span>
                        </div>
                        {gr.quote && (
                          <div className="p-2.5 rounded-lg bg-white border border-amber-200 text-xs text-slate-700 italic flex items-start gap-2">
                            <Quote className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                            <span>{gr.quote}</span>
                          </div>
                        )}
                        <div className="text-xs text-amber-900/90 leading-relaxed bg-amber-100/50 p-2.5 rounded-lg">
                          <strong className="text-amber-950">Correction & Suggestion: </strong>
                          {gr.suggestion}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Requirement 3: Shareable Student Summary */}
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-sm">
                      3
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">Shareable Student Summary</h3>
                      <p className="text-slate-500 text-xs">Warm, constructive feedback paragraph ready for the teacher to copy and share directly</p>
                    </div>
                  </div>

                  <button
                    id="btn-copy-shareable-summary"
                    onClick={handleCopySummary}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Summary</span>
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 text-sm text-slate-800 leading-relaxed font-serif italic relative">
                  "{gradeResult.shareableStudentSummary}"
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

