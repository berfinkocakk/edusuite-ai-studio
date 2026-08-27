import { LessonPlanData, EssayGradeResult } from '../types';

export function formatLessonPlanMarkdown(data: LessonPlanData): string {
  let md = `# Lesson Plan: ${data.topic || 'EduSuite AI Lesson Plan'}\n`;
  md += `**Grade Level:** ${data.gradeLevel || 'Not specified'}\n`;
  md += `**Generated with:** EduSuite AI\n\n`;
  md += `---\n\n`;

  md += `## 🎯 Learning Objectives\n`;
  data.learningObjectives.forEach((obj, idx) => {
    md += `${idx + 1}. ${obj}\n`;
  });
  md += `\n`;

  md += `## 🔑 Key Concepts & Vocabulary\n`;
  data.keyConcepts.forEach((kc) => {
    md += `- **${kc.term}:** ${kc.definition}\n`;
  });
  md += `\n`;

  if (data.pedagogicalTip) {
    md += `> **💡 Teacher Pedagogical Tip:** ${data.pedagogicalTip}\n\n`;
  }

  md += `## 📊 5-Slide Presentation Deck\n\n`;
  data.slides.forEach((slide) => {
    md += `### Slide ${slide.slideNumber}: ${slide.title}\n`;
    slide.bullets.forEach((b) => {
      md += `- ${b}\n`;
    });
    md += `\n**🎨 Visual / Image Suggestion:** *${slide.visualSuggestion}*\n\n`;
  });

  md += `## 💬 Classroom Discussion Prompts\n\n`;
  data.discussionPrompts.forEach((dp, idx) => {
    md += `### Prompt ${idx + 1}\n`;
    md += `**Question:** "${dp.question}"\n\n`;
    md += `*Teacher Facilitation Tip:* ${dp.teacherFollowUp}\n\n`;
  });

  return md;
}

export function downloadMarkdownFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.md') ? filename : `${filename}.md`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function printFormattedLessonPlan(data: LessonPlanData) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to print or save the PDF report.');
    return;
  }

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Lesson Plan - ${data.topic || 'EduSuite AI'}</title>
      <style>
        body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; line-height: 1.6; color: #1e293b; padding: 40px; max-width: 800px; margin: 0 auto; }
        h1 { color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 4px; }
        .meta { color: #64748b; font-size: 14px; margin-bottom: 24px; }
        .badge { display: inline-block; background: #e0e7ff; color: #3730a3; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 600; }
        h2 { color: #1e3a8a; margin-top: 24px; font-size: 18px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
        .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 16px; }
        .tip { background: #fefce8; border-left: 4px solid #eab308; padding: 12px 16px; margin: 16px 0; border-radius: 4px; }
        .slide-box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 14px; margin-bottom: 12px; page-break-inside: avoid; }
        .slide-title { font-weight: 700; color: #0f172a; margin-bottom: 8px; }
        .visual-prompt { background: #f1f5f9; padding: 8px 12px; border-radius: 4px; font-size: 13px; color: #475569; margin-top: 8px; font-style: italic; }
        @media print {
          body { padding: 20px; }
          button { display: none; }
        }
      </style>
    </head>
    <body>
      <h1>${data.topic || 'Curriculum Lesson Plan'}</h1>
      <div class="meta">
        <span class="badge">${data.gradeLevel || 'All Grades'}</span> • Generated via EduSuite AI Lesson Prep Assistant
      </div>

      <div class="tip">
        <strong>💡 Pedagogical Strategy:</strong> ${data.pedagogicalTip || 'Engage students with structured active questioning.'}
      </div>

      <h2>🎯 1. Learning Objectives</h2>
      <ul>
        ${data.learningObjectives.map((obj) => `<li>${obj}</li>`).join('')}
      </ul>

      <h2>🔑 2. Key Concepts & Vocabulary</h2>
      <div class="card">
        ${data.keyConcepts
          .map(
            (kc) =>
              `<div style="margin-bottom: 8px;"><strong>${kc.term}:</strong> ${kc.definition}</div>`
          )
          .join('')}
      </div>

      <h2>📊 3. 5-Slide Presentation Deck</h2>
      ${data.slides
        .map(
          (slide) => `
        <div class="slide-box">
          <div class="slide-title">Slide ${slide.slideNumber}: ${slide.title}</div>
          <ul>
            ${slide.bullets.map((b) => `<li>${b}</li>`).join('')}
          </ul>
          <div class="visual-prompt"><strong>🎨 Visual Suggestion:</strong> ${slide.visualSuggestion}</div>
        </div>
      `
        )
        .join('')}

      <h2>💬 4. Classroom Discussion Prompts</h2>
      ${data.discussionPrompts
        .map(
          (dp, idx) => `
        <div class="card">
          <strong>Question ${idx + 1}:</strong> "${dp.question}"<br/>
          <span style="color: #64748b; font-size: 13px;"><em>Facilitation Tip:</em> ${dp.teacherFollowUp}</span>
        </div>
      `
        )
        .join('')}

      <script>
        window.onload = function() { window.print(); }
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
}

export function printFormattedEssayReport(result: EssayGradeResult) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to print or save the essay report.');
    return;
  }

  const criteriaItems = result.criteria && result.criteria.length > 0
    ? result.criteria
    : [
        { name: 'Argument & Thesis', ...result.scoreBreakdown.argumentAndThesis },
        { name: 'Structure & Flow', ...result.scoreBreakdown.structureAndFlow },
        { name: 'Evidence & Reasoning', ...result.scoreBreakdown.evidenceAndReasoning },
        { name: 'Mechanics & Clarity', ...result.scoreBreakdown.mechanicsAndClarity },
      ];

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Essay Evaluation Report - EduSuite AI</title>
      <style>
        body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; line-height: 1.6; color: #1e293b; padding: 40px; max-width: 800px; margin: 0 auto; }
        h1 { color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 4px; }
        .score-banner { display: flex; align-items: center; justify-content: space-between; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 20px 0; }
        .score-large { font-size: 36px; font-weight: 800; color: #2563eb; }
        .badge { background: #dcfce7; color: #166534; padding: 6px 14px; border-radius: 9999px; font-weight: 700; font-size: 16px; }
        .genre-badge { background: #eff6ff; color: #1d4ed8; padding: 4px 10px; border-radius: 6px; font-weight: 600; font-size: 13px; display: inline-block; margin-top: 4px; }
        .card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; margin-bottom: 12px; }
        .strength { border-left: 4px solid #10b981; }
        .growth { border-left: 4px solid #f59e0b; }
        .quote { background: #f1f5f9; padding: 8px 12px; border-radius: 4px; font-style: italic; color: #334155; margin: 6px 0; font-size: 14px; }
        @media print {
          body { padding: 20px; }
        }
      </style>
    </head>
    <body>
      <h1>EduSuite AI • Essay Evaluation & Rubric Feedback</h1>
      <p style="color: #64748b; font-size: 14px; margin-bottom: 4px;">
        <strong>Rubric Genre:</strong> ${result.detectedGenre || result.rubricLevel || 'Adaptive Writing Rubric'} • 
        <strong>Word Count:</strong> ${result.wordCount} words
      </p>
      ${result.customRubricNotes ? `<p style="font-size: 13px; color: #475569; background: #f8fafc; padding: 8px; border-radius: 6px; border-left: 3px solid #6366f1;"><strong>Teacher Custom Criteria:</strong> ${result.customRubricNotes}</p>` : ''}

      <div class="score-banner">
        <div>
          <div style="font-size: 13px; text-transform: uppercase; color: #64748b; font-weight: 600;">Overall Score</div>
          <div class="score-large">${result.overallScore}<span style="font-size: 20px; color: #94a3b8;">/100</span></div>
          ${result.detectedGenre ? `<div class="genre-badge">${result.detectedGenre}</div>` : ''}
        </div>
        <div>
          <span class="badge">Grade: ${result.letterGrade}</span>
        </div>
      </div>

      <h2>Detailed Rubric Scores</h2>
      ${criteriaItems
        .map(
          (c) => `
        <div class="card">
          <strong>${c.name}:</strong> ${c.score}/100 (${c.level})<br/>
          <span style="font-size: 13px; color: #64748b;">${c.feedback}</span>
        </div>
      `
        )
        .join('')}

      <h2>Notable Strengths</h2>
      ${result.strengths
        .map(
          (s) => `
        <div class="card strength">
          <strong>${s.title}</strong>
          ${s.quote ? `<div class="quote">${s.quote}</div>` : ''}
          <p style="margin: 4px 0 0 0; font-size: 14px;">${s.explanation || ''}</p>
        </div>
      `
        )
        .join('')}

      <h2>Areas for Growth</h2>
      ${result.growthAreas
        .map(
          (g) => `
        <div class="card growth">
          <strong>${g.title}</strong>
          ${g.quote ? `<div class="quote">${g.quote}</div>` : ''}
          <p style="margin: 4px 0 0 0; font-size: 14px;">${g.suggestion || ''}</p>
        </div>
      `
        )
        .join('')}

      <h2>Constructive Student Summary</h2>
      <div class="card" style="background: #f8fafc; border: 1px solid #cbd5e1;">
        <p style="margin: 0; font-size: 14px; font-style: italic;">"${result.shareableStudentSummary}"</p>
      </div>

      <script>
        window.onload = function() { window.print(); }
      </script>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}
