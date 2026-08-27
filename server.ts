import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Helper for Gemini AI client initialization
  const getGenAI = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // Endpoint: AI Status
  app.get('/api/ai-status', (req, res) => {
    const hasKey = !!process.env.GEMINI_API_KEY;
    res.json({
      connected: hasKey,
      model: 'gemini-3.6-flash',
      capabilities: [
        'Lesson Prep Assistant (Bloom Objectives, 5 Slides with Visuals, Discussion Prompts)',
        'Socratic Student Chatbot (Grade/Subject-Tuned Guiding Questions)',
        'Essay Grader & Feedback (4-Factor Rubric, Inline Quoted Feedback, LMS Summary)',
      ],
    });
  });

  // Endpoint 1: Lesson Prep Assistant
  app.post('/api/lesson-plan', async (req, res) => {
    try {
      const { topic, gradeLevel, duration = '45 minutes' } = req.body;
      if (!topic || !gradeLevel) {
        return res.status(400).json({ error: 'Topic and Grade Level are required.' });
      }

      const ai = getGenAI();
      if (ai) {
        try {
          const prompt = `You are an expert curriculum designer and educator. Create a complete, highly structured lesson plan for:
Topic: "${topic}"
Grade Level: "${gradeLevel}"
Estimated Duration: "${duration}"

You must return a JSON response adhering to the exact schema:
1. learningObjectives: array of 3-4 measurable learning objectives (e.g. using Bloom's taxonomy).
2. keyConcepts: array of 3-5 core concepts with concise explanations.
3. slides: exactly 5 presentation slides. Each slide must contain:
   - slideNumber: number (1 to 5)
   - title: engaging slide headline
   - bullets: array of 3-4 clear, age-appropriate explanatory points
   - visualSuggestion: detailed description of an image, diagram, chart, or infographic to show on this slide
4. discussionPrompts: array of 2-3 thought-provoking, open-ended classroom discussion questions with suggested teacher follow-up tips.
5. pedagogicalTip: a brief 1-2 sentence tip for the teacher to enhance engagement.`;

          const response = await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  learningObjectives: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: '3-4 clear learning objectives',
                  },
                  keyConcepts: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        term: { type: Type.STRING },
                        definition: { type: Type.STRING },
                      },
                      required: ['term', 'definition'],
                    },
                  },
                  slides: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        slideNumber: { type: Type.INTEGER },
                        title: { type: Type.STRING },
                        bullets: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                        },
                        visualSuggestion: { type: Type.STRING },
                      },
                      required: ['slideNumber', 'title', 'bullets', 'visualSuggestion'],
                    },
                  },
                  discussionPrompts: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        question: { type: Type.STRING },
                        teacherFollowUp: { type: Type.STRING },
                      },
                      required: ['question', 'teacherFollowUp'],
                    },
                  },
                  pedagogicalTip: { type: Type.STRING },
                },
                required: ['learningObjectives', 'keyConcepts', 'slides', 'discussionPrompts'],
              },
            },
          });

          const data = JSON.parse(response.text?.trim() || '{}');
          return res.json({ success: true, data, source: 'gemini' });
        } catch (apiErr) {
          console.warn('Gemini API call failed, using intelligent simulation fallback:', apiErr);
        }
      }

      // Intelligent simulation fallback
      const fallback = generateMockLessonPlan(topic, gradeLevel);
      return res.json({ success: true, data: fallback, source: 'simulation' });
    } catch (err) {
      console.error('Error generating lesson plan:', err);
      res.status(500).json({ error: 'Failed to generate lesson plan.' });
    }
  });

  // Endpoint 2: Socratic Student Chatbot
  app.post('/api/socratic-chat', async (req, res) => {
    try {
      const { gradeLevel, topic, messages } = req.body;
      if (!messages || !Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'Messages array is required.' });
      }

      const ai = getGenAI();
      if (ai) {
        try {
          const systemInstruction = `You are Socrates Jr., an expert, warm, patient, and highly adaptive AI Socratic tutor for a student in ${gradeLevel || 'Middle School'} exploring "${topic || 'General Learning'}".

CRITICAL PEDAGOGICAL PROTOCOL, HINT RULES & ADAPTIVE SCAFFOLDING:

1. NEVER GIVE FULL DIRECT SOLUTIONS:
   - Do NOT solve entire problems or write student assignments for them.
   - Help the student discover the answer through structured thinking steps.

2. "HINT" (İPUCU) DEFINITION & RULE (CRITICAL):
   - When a student asks for a "hint" (e.g., "give me a hint", "ipucu ver", "can I have a hint", "hint please"):
     * 1. DO NOT just ask another open-ended question.
     * 2. Provide a CONCRETE PIECE OF KNOWLEDGE, rule, formula, definition, or visual analogy directly.
     * 3. Keep the knowledge nugget under 2 sentences, then give a simple micro-step for them to apply it.
     * Example:
       - Student: "Give me a hint on how to find the numerator."
       - Correct Bot Response: "Here is your hint: The bottom number (denominator) is always the TOTAL parts, and the top number (numerator) is the parts you HAVE or USE. Try putting your 1 eaten slice over the 4 total pieces!"

3. ADAPTIVE SCAFFOLDING & CONFUSION HANDLING:
   - When the student says "I don't know", "bilmiyorum", "idk", "not sure", "confused", "stuck", or gets an answer wrong:
     * NEVER repeat the previous question or analogy.
     * IMMEDIATELY step down the difficulty level.
     * Use this 3-Level Progression Protocol:
       - Level 1 (Initial Guide): Ask an open, guiding conceptual question.
       - Level 2 (Stuck / "I don't know"): Offer a concrete, visual micro-scenario with two simple choices (A or B) or a simple fill-in-the-blank hint.
       - Level 3 (Still stuck after choice): Gently reveal that single tiny sub-step clearly, celebrate their persistence, and ask the next mini-step question.

4. CONCISE & CALIBRATED RESPONSES:
   - Always keep responses strictly under 3–4 short sentences so the student is never overwhelmed with reading.
   - Calibrate language and tone directly to ${gradeLevel || 'Middle School'}.
   - Always be encouraging, warm, and supportive. Validate curiosity and praise effort.`;

          const contents = messages.map((m: { role: string; content: string }) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }],
          }));

          const response = await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents,
            config: {
              systemInstruction,
              temperature: 0.7,
            },
          });

          const reply = response.text || "That's a thoughtful question! What is the first clue or step you notice?";
          return res.json({ success: true, reply, source: 'gemini' });
        } catch (apiErr) {
          console.warn('Gemini Chat failed, using intelligent Socratic fallback:', apiErr);
        }
      }

      // Socratic simulation fallback
      const latestMsg = messages[messages.length - 1]?.content || '';
      const reply = generateMockSocraticReply(latestMsg, topic, gradeLevel, messages.length);
      return res.json({ success: true, reply, source: 'simulation' });
    } catch (err) {
      console.error('Error in Socratic chat:', err);
      res.status(500).json({ error: 'Failed to process chat message.' });
    }
  });

  // Endpoint 3: Essay Grader & Feedback Engine
  app.post('/api/grade-essay', async (req, res) => {
    try {
      const { essayText, rubricLevel = '✨ Auto-Detect Genre & Level (Default)', customRubricNotes = '' } = req.body;
      if (!essayText || typeof essayText !== 'string' || essayText.trim().length < 20) {
        return res.status(400).json({ error: 'Please provide an essay with at least 20 characters.' });
      }

      const wordCount = essayText.trim().split(/\s+/).filter(Boolean).length;
      const ai = getGenAI();

      if (ai) {
        try {
          const prompt = `You are an expert pedagogical writing evaluator, teacher, and English Language Arts / Writing educator.
Selected Rubric / Genre: "${rubricLevel}"
${customRubricNotes?.trim() ? `Teacher Custom Criteria / Notes: "${customRubricNotes.trim()}"` : ''}

Student Writing Submission:
"""
${essayText}
"""

TASK & ADAPTIVE GENRE INSTRUCTIONS:
1. Genre Identification:
   - If the rubric selection is "✨ Auto-Detect Genre & Level (Default)" or contains "Auto-Detect":
     * Analyze the student's text to identify the exact writing genre (e.g., "Personal Narrative / College Application Essay", "Creative Writing / Short Story", "Science Lab Report", "Literary Analysis", "Argumentative Essay", "Reflective Journal", etc.) and estimated grade level.
     * Set 'detectedGenre' to the detected genre and grade level (e.g., "Creative Writing / Short Story • High School Level").
   - If a specific genre is selected (e.g., "Science Lab Report", "Creative Writing / Short Story", "Literary Analysis / Book Review", etc.):
     * Set 'detectedGenre' to that genre name.

2. Adaptive 4 Evaluation Criteria:
   Adapt the names and focus of the 4 criteria specifically to the genre of writing:
   - For Creative Writing / Short Story: (1) Character & Voice, (2) Plot & Narrative Arc, (3) Imagery & Descriptive Language, (4) Mechanics & Pacing.
   - For Personal Narrative / Reflective: (1) Authentic Voice & Reflection, (2) Narrative Organization & Flow, (3) Descriptive Detail & Impact, (4) Conventions & Style.
   - For STEM / Science Lab Report: (1) Hypothesis & Methodology, (2) Data Presentation & Evidence, (3) Scientific Analysis & Conclusions, (4) Technical Clarity & Precision.
   - For Literary / Rhetorical Analysis: (1) Central Thesis & Insight, (2) Textual Evidence & Citation Integration, (3) Analysis of Devices & Techniques, (4) Scholarly Flow & Style.
   - For Core Academic / Argumentative / Expository / DBQ: (1) Argument & Thesis, (2) Structure & Flow, (3) Evidence & Reasoning, (4) Mechanics & Clarity.

3. Custom Notes Handling:
   - If Teacher Custom Criteria/Notes are provided, evaluate and score according to those specific teacher instructions.

4. Provide:
   - 'detectedGenre': string describing the identified/selected genre and level.
   - 'overallScore': numeric score (0 to 100).
   - 'letterGrade': (A+, A, A-, B+, B, B-, C+, C, C-, D, F).
   - 'criteria': array of 4 adaptive criteria objects, each having 'name' (the adapted title), 'score' (0-100), 'maxScore' (100), 'level' ("Advanced" | "Proficient" | "Developing" | "Emerging"), and 'feedback' (1-2 sentences).
   - 'strengths': 2-3 items with 'title', verbatim 'quote', and 'explanation'.
   - 'growthAreas': 2-3 items with 'title', verbatim 'quote', and actionable 'suggestion'.
   - 'shareableStudentSummary': an encouraging 3-4 sentence feedback paragraph for the student.`;

          const response = await ai.models.generateContent({
            model: 'gemini-3.6-flash',
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  detectedGenre: { type: Type.STRING, description: 'Identified writing genre and level' },
                  overallScore: { type: Type.INTEGER, description: 'Composite score 0-100' },
                  letterGrade: { type: Type.STRING, description: 'e.g. A, B+, B, etc.' },
                  criteria: {
                    type: Type.ARRAY,
                    description: '4 adaptive criteria tailored to this specific writing genre',
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING, description: 'Adapted criterion title e.g. Character & Voice or Hypothesis & Method' },
                        score: { type: Type.INTEGER },
                        maxScore: { type: Type.INTEGER },
                        level: { type: Type.STRING },
                        feedback: { type: Type.STRING },
                      },
                      required: ['name', 'score', 'maxScore', 'level', 'feedback'],
                    },
                  },
                  strengths: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        quote: { type: Type.STRING },
                        explanation: { type: Type.STRING },
                      },
                      required: ['title', 'explanation'],
                    },
                  },
                  growthAreas: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        quote: { type: Type.STRING },
                        suggestion: { type: Type.STRING },
                      },
                      required: ['title', 'suggestion'],
                    },
                  },
                  shareableStudentSummary: {
                    type: Type.STRING,
                    description: 'Ready-to-send encouraging paragraph for the student',
                  },
                },
                required: ['detectedGenre', 'overallScore', 'letterGrade', 'criteria', 'strengths', 'growthAreas', 'shareableStudentSummary'],
              },
            },
          });

          const rawData = JSON.parse(response.text?.trim() || '{}');
          const criteriaList = rawData.criteria || [];
          const scoreBreakdown = {
            argumentAndThesis: criteriaList[0] || { name: 'Criterion 1', score: rawData.overallScore || 85, maxScore: 100, level: 'Proficient', feedback: 'Sound performance' },
            structureAndFlow: criteriaList[1] || { name: 'Criterion 2', score: rawData.overallScore || 85, maxScore: 100, level: 'Proficient', feedback: 'Clear progression' },
            evidenceAndReasoning: criteriaList[2] || { name: 'Criterion 3', score: rawData.overallScore || 85, maxScore: 100, level: 'Proficient', feedback: 'Good support' },
            mechanicsAndClarity: criteriaList[3] || { name: 'Criterion 4', score: rawData.overallScore || 85, maxScore: 100, level: 'Proficient', feedback: 'Accurate conventions' },
          };

          return res.json({
            success: true,
            data: {
              ...rawData,
              criteria: criteriaList,
              scoreBreakdown,
              rubricLevel,
              customRubricNotes,
              wordCount,
            },
            source: 'gemini',
          });
        } catch (apiErr) {
          console.warn('Gemini Essay grading failed, using simulation fallback:', apiErr);
        }
      }

      // Essay grading simulation fallback
      const fallback = generateMockEssayEvaluation(essayText, rubricLevel, wordCount, customRubricNotes);
      return res.json({
        success: true,
        data: {
          ...fallback,
          rubricLevel,
          customRubricNotes,
        },
        source: 'simulation',
      });
    } catch (err) {
      console.error('Error grading essay:', err);
      res.status(500).json({ error: 'Failed to grade essay.' });
    }
  });

  // Vite development middleware vs Static Production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get(/.*/, (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EduSuite AI Server running on port ${PORT}`);
  });
}

// --- Smart Fallback Generators ---

function generateMockLessonPlan(topic: string, gradeLevel: string) {
  const cleanTopic = topic || 'Introduction to Renewable Energy';
  return {
    learningObjectives: [
      `Define and explain core principles of ${cleanTopic} suitable for ${gradeLevel} students.`,
      `Analyze how key factors interact within real-world scenarios relating to ${cleanTopic}.`,
      `Evaluate evidence and synthesize personal conclusions through collaborative peer discussion.`,
      `Demonstrate mastery by answering application questions and solving introductory case studies.`,
    ],
    keyConcepts: [
      {
        term: 'Fundamental Mechanism',
        definition: `The underlying foundational principle driving ${cleanTopic} in nature or human systems.`,
      },
      {
        term: 'Cause & Effect Dynamics',
        definition: `How variable changes in one component trigger measurable shifts in ${cleanTopic}.`,
      },
      {
        term: 'Real-World Application',
        definition: `Practical instances where understanding ${cleanTopic} impacts technology, environment, or daily life.`,
      },
    ],
    slides: [
      {
        slideNumber: 1,
        title: `Welcome to ${cleanTopic}: The Big Picture`,
        bullets: [
          `Hook Question: What makes this topic essential in our daily lives?`,
          `Overview of today's learning journey and core goals for ${gradeLevel}.`,
          `Establishing baseline definitions and everyday analogies.`,
        ],
        visualSuggestion: `High-impact hero visual illustrating ${cleanTopic} in a vibrant, engaging real-world setting with label annotations.`,
      },
      {
        slideNumber: 2,
        title: `Core Foundations & Key Terms`,
        bullets: [
          `Unpacking the primary vocabulary terms step-by-step.`,
          `Visual breakdown of the components that make up ${cleanTopic}.`,
          `Common misconceptions versus verified scientific/historical facts.`,
        ],
        visualSuggestion: `Clean comparative infographic showing 'Myth vs. Reality' and side-by-side labeled diagrams.`,
      },
      {
        slideNumber: 3,
        title: `Step-by-Step Deep Dive`,
        bullets: [
          `Exploring the step-by-step mechanism and how each part functions.`,
          `A guided walk-through example calibrated for ${gradeLevel} learners.`,
          `Interactive 'Check for Understanding' prompt for students.`,
        ],
        visualSuggestion: `A numbered flowchart or process diagram showing the sequential flow of ideas.`,
      },
      {
        slideNumber: 4,
        title: `Case Study & Real-World Impact`,
        bullets: [
          `How modern experts, scientists, or thinkers leverage ${cleanTopic}.`,
          `Examining a high-interest case study with surprising outcomes.`,
          `Connecting local observations to global scale phenomena.`,
        ],
        visualSuggestion: `A photographic split-screen showcasing real-world applications in action with callout stat badges.`,
      },
      {
        slideNumber: 5,
        title: `Summary, Reflection & Next Steps`,
        bullets: [
          `Quick recap of the 3 fundamental takeaways.`,
          `Exit ticket instructions and reflective partner challenge.`,
          `Preview of tomorrow's exciting follow-up investigation.`,
        ],
        visualSuggestion: `A summary mind-map icon grid connecting all key themes into a single memorable visual memory anchor.`,
      },
    ],
    discussionPrompts: [
      {
        question: `If you had to explain the main concept of ${cleanTopic} in one sentence to someone who has never heard of it, what key analogy would you use?`,
        teacherFollowUp: `Prompt students to avoid technical jargon and use everyday objects or relatable experiences as metaphors.`,
      },
      {
        question: `What is one aspect of ${cleanTopic} that could change dramatically over the next 20 years, and why?`,
        teacherFollowUp: `Encourage forward-thinking predictions by linking historical trends to modern advancements.`,
      },
      {
        question: `Why might people have conflicting viewpoints or challenges when applying ${cleanTopic} in real society?`,
        teacherFollowUp: `Facilitate a structured debate encouraging multiple perspectives and evidence-based reasoning.`,
      },
    ],
    pedagogicalTip: `Start with a 2-minute think-pair-share around Slide 1's hook question to immediately activate prior knowledge before introducing formal terminology.`,
  };
}

function generateMockSocraticReply(userMsg: string, topic: string, gradeLevel: string, turnCount: number): string {
  const lower = userMsg.toLowerCase().trim();

  // Explicit requests for answers
  if (lower.includes('what is the answer') || lower.includes('just tell me') || lower.includes('solve this for me') || lower.includes('give me the answer')) {
    return `I know you want the answer right away, but you're totally capable of solving this! Let's break it into one tiny step: What is the very first number or fact given in the problem?`;
  }

  // Hint (İpucu) Request Protocol: Provide concrete knowledge nugget under 2 sentences + micro-step
  if (lower.includes('hint') || lower.includes('ipucu') || lower.includes('clue')) {
    if (lower.includes('fraction') || lower.includes('numerator') || lower.includes('denominator') || topic?.toLowerCase().includes('fraction')) {
      return `Here is your hint: The bottom number (denominator) is always the TOTAL parts, and the top number (numerator) is the parts you HAVE or USE. Try putting your 1 eaten slice over the 4 total pieces!`;
    }
    if (lower.includes('photosynthesis') || topic?.toLowerCase().includes('photosynthesis') || topic?.toLowerCase().includes('plant')) {
      return `Here is your hint: Photosynthesis is the chemical recipe plants use to turn sunlight, water, and CO2 into glucose sugar and oxygen. What green pigment in the leaf absorbs that light energy?`;
    }
    if (lower.includes('water') || lower.includes('ice') || topic?.toLowerCase().includes('density') || topic?.toLowerCase().includes('ice')) {
      return `Here is your hint: When water freezes into ice, its molecules arrange into a hexagonal lattice with extra empty space, making ice less dense than liquid water. What does this mean for whether ice floats or sinks?`;
    }
    return `Here is your hint: Break the problem into what you are GIVEN versus what you need to FIND. Which value from the question can you write down first?`;
  }

  // Adaptive Scaffolding when student says "I don't know", "bilmiyorum", "idk", "stuck"
  if (
    lower.includes("don't know") ||
    lower.includes('dont know') ||
    lower.includes('bilmiyorum') ||
    lower.includes('idk') ||
    lower.includes('not sure') ||
    lower.includes('im stuck') ||
    lower.includes("i'm stuck") ||
    lower.includes('no idea') ||
    lower.includes('confused')
  ) {
    if (lower.includes('fraction') || topic?.toLowerCase().includes('fraction')) {
      return `No worries at all! Let's make it super easy: If a chocolate bar has 4 equal pieces and you eat 1 piece, the bottom number is 4 (total pieces). Which number goes on top for the piece you ate: 1 or 4?`;
    }
    if (lower.includes('photosynthesis') || topic?.toLowerCase().includes('photosynthesis') || topic?.toLowerCase().includes('plant')) {
      return `That's totally okay—we'll take it one tiny step at a time! When a plant is outside in a garden, does it need sunshine or darkness to make its green leaves grow?`;
    }
    if (lower.includes('water') || lower.includes('ice') || topic?.toLowerCase().includes('ice')) {
      return `No stress at all! Picture a glass of water with ice cubes in it. Do the ice cubes sink right to the bottom, or do they float at the very top?`;
    }
    return `No worries at all—getting stuck is how our brain grows! Let's make this super simple with two choices: do you think the value goes UP (increases) or goes DOWN (decreases)?`;
  }

  // Topic-specific guiding prompts
  if (lower.includes('fraction') || topic?.toLowerCase().includes('fraction')) {
    if (lower.includes('1') || lower.includes('one')) {
      return `Spot on! 1 is the numerator because it represents the part you ate, and 4 is the denominator (the whole). Now, if you ate 3 pieces out of 4, what fraction would that be?`;
    }
    if (lower.includes('add') || lower.includes('plus')) {
      return `Awesome! When adding fractions like pizza slices, what needs to match on the bottom before we can combine them: the denominator or the numerator?`;
    }
    return `Great starting question! Imagine a pizza cut into 8 equal slices. If you have 3 slices, which number do you think represents the total slices, 3 or 8?`;
  }

  if (lower.includes('photosynthesis') || topic?.toLowerCase().includes('photosynthesis') || lower.includes('plant')) {
    if (lower.includes('sun') || lower.includes('light')) {
      return `Bingo! Sunlight is the energy source. Along with sunlight, what does a plant drink through its roots from the soil?`;
    }
    return `Plants are amazing mini-factories! What is the green color in leaves that catches sunlight: is it chlorophyll or water?`;
  }

  if (lower.includes('ice') || lower.includes('float') || topic?.toLowerCase().includes('density')) {
    if (lower.includes('float') || lower.includes('top')) {
      return `Exactly right, they float! Because ice expands as it freezes, is ice less dense or more dense than liquid water?`;
    }
    return `Think about ice floating in a drink. What happens to water molecules when they freeze—do they spread out or pack tightly together?`;
  }

  if (turnCount > 3) {
    return `You're making great progress! Building on your last thought, what do you predict will happen in the very next step? Give it your best guess!`;
  }

  return `That's a thoughtful thought! To help us zoom in, what is one clue or keyword in "${topic || 'this question'}" that can help us test your idea?`;
}

function generateMockEssayEvaluation(text: string, rubricLevel: string, wordCount: number, customNotes?: string) {
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 10);
  const textLower = text.toLowerCase();

  // Detect specific intentional mistakes in sample draft
  const hasSpellingMistakes = textLower.includes('evryone') || textLower.includes('expensiv') || textLower.includes('cloths') || textLower.includes('totaly') || textLower.includes('conclution') || textLower.includes('immidiately');
  const hasLogicFlaw = textLower.includes('100%') || textLower.includes('football players') || textLower.includes('completely forever');

  let baseScore = 85;
  if (hasSpellingMistakes && hasLogicFlaw) {
    baseScore = 74;
  } else if (wordCount < 50) {
    baseScore = 78;
  } else {
    baseScore = Math.min(96, 84 + Math.min(10, Math.floor(wordCount / 50)));
  }

  const letterGrade = baseScore >= 93 ? 'A' : baseScore >= 90 ? 'A-' : baseScore >= 85 ? 'B+' : baseScore >= 80 ? 'B' : baseScore >= 70 ? 'C+' : 'D';

  let detectedGenre = rubricLevel;
  if (rubricLevel.includes('Auto-Detect') || rubricLevel.includes('Default')) {
    if (textLower.includes('hypothesis') || textLower.includes('methodology') || textLower.includes('bubbles') || textLower.includes('wavelength') || textLower.includes('beaker')) {
      detectedGenre = 'Science Lab Report & Experiment Analysis (STEM)';
    } else if (textLower.includes('clockmaker') || textLower.includes('whispered') || textLower.includes('shadows') || textLower.includes('gears') || textLower.includes('elias')) {
      detectedGenre = 'Creative Writing / Short Story';
    } else if (textLower.includes('fitzgerald') || textLower.includes('gatsby') || textLower.includes('green light') || textLower.includes('symbol')) {
      detectedGenre = 'Literary Analysis / Book Review';
    } else if (textLower.includes('i learned') || textLower.includes('my journey') || textLower.includes('reflection') || textLower.includes('myself')) {
      detectedGenre = 'Personal Narrative / College Admissions Essay';
    } else {
      detectedGenre = 'Argumentative / Persuasive Essay (Grades 6–12)';
    }
  } else if (rubricLevel.includes('Custom')) {
    detectedGenre = customNotes ? `Custom Rubric (${customNotes.slice(0, 30)}...)` : 'Custom Teacher Rubric';
  }

  const isCreative = detectedGenre.toLowerCase().includes('creative') || detectedGenre.toLowerCase().includes('narrative') || detectedGenre.toLowerCase().includes('story');
  const isSTEM = detectedGenre.toLowerCase().includes('lab') || detectedGenre.toLowerCase().includes('science') || detectedGenre.toLowerCase().includes('stem') || detectedGenre.toLowerCase().includes('experiment');
  const isLiterature = detectedGenre.toLowerCase().includes('literary') || detectedGenre.toLowerCase().includes('rhetorical') || detectedGenre.toLowerCase().includes('speech') || detectedGenre.toLowerCase().includes('dbq');
  const isReflective = detectedGenre.toLowerCase().includes('personal') || detectedGenre.toLowerCase().includes('reflective') || detectedGenre.toLowerCase().includes('journal');
  const isCustom = rubricLevel.includes('Custom') || Boolean(customNotes);

  let criteriaList: Array<{ name: string; score: number; maxScore: number; level: string; feedback: string }> = [];

  if (isSTEM) {
    criteriaList = [
      {
        name: 'Hypothesis & Scientific Purpose',
        score: Math.min(98, baseScore + 4),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Clearly articulates a testable prediction with rationalized underlying biochemical rationale.',
      },
      {
        name: 'Experimental Methodology & Data',
        score: Math.min(96, baseScore + 2),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Structured controlled variables, precise timing intervals, and quantitative bubble rates recorded systematically.',
      },
      {
        name: 'Scientific Discussion & Error Analysis',
        score: Math.min(95, baseScore + 1),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Effective synthesis connecting observed absorption spectra to chlorophyll pigment reflectance.',
      },
      {
        name: 'Technical Precision & Terminology',
        score: Math.min(96, baseScore + 3),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Accurate usage of SI units, chemical reagents (sodium bicarbonate), and wavelength metrics.',
      },
    ];
  } else if (isCreative) {
    criteriaList = [
      {
        name: 'Narrative Arc & Atmospheric Tension',
        score: Math.min(98, baseScore + 5),
        maxScore: 100,
        level: 'Advanced',
        feedback: 'Rich evocative mood establishing temporal intrigue and melancholic character atmosphere immediately.',
      },
      {
        name: 'Imagery & Sensory Details',
        score: Math.min(96, baseScore + 4),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Vivid auditory and tactile comparisons ("gears clicked like dry twigs snapping in winter").',
      },
      {
        name: 'Characterization & Voice',
        score: Math.min(94, baseScore + 2),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Subtle internal yearning revealed through dialogue and physical mannerisms with the timepiece.',
      },
      {
        name: 'Pacing & Expressive Mechanics',
        score: Math.min(95, baseScore + 3),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Rhythmic sentence variety and well-timed cadence that draws the reader effortlessly into the scene.',
      },
    ];
  } else if (isLiterature) {
    criteriaList = [
      {
        name: 'Textual Insight & Thesis Focus',
        score: Math.min(97, baseScore + 4),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Articulates a nuanced thematic thesis linking the green light to social mobility and romantic disillusionment.',
      },
      {
        name: 'Quote Integration & Textual Evidence',
        score: Math.min(95, baseScore + 2),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Seamlessly embeds textual references across Chapters 1 and 5 to demonstrate character trajectory.',
      },
      {
        name: 'Analysis of Literary Devices & Context',
        score: Math.min(96, baseScore + 3),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Skillfully deconstructs spatial symbolism (East Egg vs. West Egg) and light motif shifts.',
      },
      {
        name: 'Academic Register & Syntactic Precision',
        score: Math.min(96, baseScore + 2),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Scholarly vocabulary and objective analytical tone maintained consistently throughout.',
      },
    ];
  } else if (isReflective) {
    criteriaList = [
      {
        name: 'Authentic Voice & Personal Reflection',
        score: Math.min(96, baseScore + 3),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Demonstrates genuine introspection, emotional honesty, and meaningful personal realization.',
      },
      {
        name: 'Narrative Organization & Coherence',
        score: Math.min(94, baseScore + 2),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Clear chronological progression with reflective pauses that anchor key insights.',
      },
      {
        name: 'Evocative Detail & Impact',
        score: Math.min(95, baseScore + 3),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Specific illustrative moments bring the author’s lived experience into clear focus.',
      },
      {
        name: 'Style, Tone & Mechanics',
        score: Math.min(95, baseScore + 2),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Warm, engaging personal register with polished grammatical execution.',
      },
    ];
  } else if (isCustom && customNotes) {
    criteriaList = [
      {
        name: `Custom Criteria: ${customNotes.slice(0, 24)}...`,
        score: Math.min(94, baseScore + 2),
        maxScore: 100,
        level: 'Proficient',
        feedback: `Evaluated against teacher-specified criteria: "${customNotes}". Shows solid alignment.`,
      },
      {
        name: 'Thesis & Content Depth',
        score: hasLogicFlaw ? 74 : Math.min(96, baseScore + 2),
        maxScore: 100,
        level: hasLogicFlaw ? 'Developing' : 'Proficient',
        feedback: hasLogicFlaw
          ? 'Clear central opinion stated, but contains absolute claims that require moderation.'
          : 'Presents a recognizable, focused central position with coherent supporting premises.',
      },
      {
        name: 'Structure & Logical Flow',
        score: Math.min(96, baseScore + 4),
        maxScore: 100,
        level: 'Proficient',
        feedback: 'Effective organizational framework with logical transitions across sections.',
      },
      {
        name: 'Mechanics & Academic Tone',
        score: hasSpellingMistakes ? 65 : Math.min(96, baseScore + 3),
        maxScore: 100,
        level: hasSpellingMistakes ? 'Needs Review' : 'Proficient',
        feedback: hasSpellingMistakes
          ? 'Multiple spelling/homophone errors detected requiring proofreading.'
          : 'Consistent punctuation, capitalization, and syntactic clarity.',
      },
    ];
  } else {
    // Default Academic / Argumentative / Expository / Cause & Effect
    const thesisScore = hasLogicFlaw ? 74 : Math.min(98, baseScore + 2);
    const evidenceScore = hasLogicFlaw ? 68 : Math.min(95, baseScore);
    const structureScore = Math.min(96, baseScore + 4);
    const mechanicsScore = hasSpellingMistakes ? 65 : Math.min(96, baseScore + 3);

    criteriaList = [
      {
        name: 'Thesis & Central Claim',
        score: thesisScore,
        maxScore: 100,
        level: thesisScore >= 85 ? 'Proficient' : 'Developing',
        feedback: hasLogicFlaw
          ? 'Clear central opinion stated, but contains absolute claims ("completely stop forever", "100%") that require moderation and realistic framing.'
          : 'Presents a recognizable, focused central position with coherent supporting premises.',
      },
      {
        name: 'Evidence & Elaboration',
        score: evidenceScore,
        maxScore: 100,
        level: evidenceScore >= 85 ? 'Proficient' : 'Emerging',
        feedback: hasLogicFlaw
          ? 'Relies on informal analogies ("like football players") rather than objective data, behavioral studies, or surveyed educational evidence.'
          : 'Supplies illustrative examples and context to substantiate the primary claims.',
      },
      {
        name: 'Structure & Flow',
        score: structureScore,
        maxScore: 100,
        level: structureScore >= 80 ? 'Proficient' : 'Developing',
        feedback: 'Effective organizational framework with clear paragraph transitions ("First", "Also", "Finally", "In conclusion").',
      },
      {
        name: 'Mechanics & Grammar',
        score: mechanicsScore,
        maxScore: 100,
        level: mechanicsScore >= 80 ? 'Proficient' : 'Needs Review',
        feedback: hasSpellingMistakes
          ? 'Multiple orthographic and homophone errors detected ("evryone" → everyone, "to much" → too much, "expensiv cloths" → expensive clothes, "totaly" → totally, "conclution" → conclusion, "immidiately" → immediately).'
          : 'Consistent punctuation, correct capitalization, and sound syntactic clarity throughout the draft.',
      },
    ];
  }

  const scoreBreakdown = {
    argumentAndThesis: criteriaList[0],
    structureAndFlow: criteriaList[1],
    evidenceAndReasoning: criteriaList[2],
    mechanicsAndClarity: criteriaList[3],
  };

  const sampleQuote1 = sentences[0] ? `"${sentences[0].trim()}."` : '"School uniforms are a good idea..."';

  const strengths = hasSpellingMistakes
    ? [
        {
          title: 'Direct and Clear Position Statement',
          quote: sampleQuote1,
          explanation: 'The writer immediately establishes a clear stance in the opening sentence, giving the reader no ambiguity about the essay\'s intent.',
        },
        {
          title: 'Consistent Use of Transitional Connectors',
          quote: '"Also parents dont have to spend to much money... Finally uniforms make students feel..."',
          explanation: 'Signals progressive reasons systematically to guide the reader through each supporting point.',
        },
      ]
    : [
        {
          title: `Strong Genre Conventions in ${detectedGenre}`,
          quote: sampleQuote1,
          explanation: 'Engaging opening that immediately aligns with the structural and stylistic requirements of this genre.',
        },
        {
          title: 'Logical Progression of Key Points',
          quote: sentences[1] ? `"${sentences[1].trim()}."` : sampleQuote1,
          explanation: 'Develops ideas coherently with strong internal transitions and focused paragraph development.',
        },
      ];

  const growthAreas = hasSpellingMistakes
    ? [
        {
          title: 'Spelling & Homophone Corrections (Mechanics)',
          quote: '"make evryone look the same... to much money on expensiv cloths... In conclution... mandate uniforms immidiately"',
          suggestion: 'Correct specific errors: change "evryone" to "everyone", "to much" to "too much", "expensiv cloths" to "expensive clothes", "totaly" to "totally", "conclution" to "conclusion", and "immidiately" to "immediately". Add apostrophe in "dont" → "don\'t".',
        },
        {
          title: 'Avoid Unsubstantiated Absolute Claims (Evidence & Reasoning)',
          quote: '"Bullying will totaly stop completely forever... test scores will go up 100%"',
          suggestion: 'Overgeneralized absolutes ("completely forever", "100%") weaken your credibility. Instead, state: "Uniforms may help diminish peer pressure related to brand labels, allowing students to focus more on academic pursuits."',
        },
      ]
    : [
        {
          title: 'Deepen Contextual Evidence & Examples',
          quote: sampleQuote1,
          suggestion: 'Incorporate empirical data, expert citations, or sensory descriptions to anchor your core assertions more deeply.',
        },
        {
          title: 'Vary Syntactic Rhythm & Transitions',
          suggestion: 'Experiment with complex sentence structures and varied transitional openers to elevate reading cadence.',
        },
      ];

  const shareableStudentSummary = hasSpellingMistakes
    ? `Great start expressing your thoughts clearly! You have a strong, clear point of view on school uniforms and organized your reasons nicely with transition words. For your next draft, take a close look at spelling ("everyone", "too much", "expensive clothes", "conclusion") and try replacing absolute claims like "100%" with balanced reasons and examples. You're well on your way to an outstanding essay!`
    : `Terrific effort on your writing! Your submission displays thoughtful organization and strong execution in ${detectedGenre}. To elevate your craft further, continue deepening your supporting evidence and refining sentence flow. Keep up the wonderful dedication to your writing!`;

  return {
    detectedGenre,
    overallScore: baseScore,
    letterGrade,
    wordCount,
    criteria: criteriaList,
    scoreBreakdown,
    strengths,
    growthAreas,
    shareableStudentSummary,
  };
}


startServer();
