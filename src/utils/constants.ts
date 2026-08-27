export interface LessonPresetItem {
  label: string;
  topic: string;
  gradeLevel: string;
  duration?: string;
}

export interface SubjectPresetGroup {
  id: string;
  name: string;
  icon: string;
  accentColor: string;
  borderColor: string;
  bgColor: string;
  badgeColor: string;
  presets: LessonPresetItem[];
}

export const LESSON_SUBJECT_PRESET_GROUPS: SubjectPresetGroup[] = [
  {
    id: 'math',
    name: 'Mathematics',
    icon: '📐',
    accentColor: 'text-blue-700',
    borderColor: 'border-blue-200 hover:border-blue-400',
    bgColor: 'bg-blue-50/50 hover:bg-blue-50',
    badgeColor: 'bg-blue-100 text-blue-800',
    presets: [
      {
        label: '👉 5th Gr: Fractions & Number Line Models',
        topic: 'Fractions and Number Line Models',
        gradeLevel: '5th Grade',
        duration: '40 minutes',
      },
      {
        label: '👉 6th Gr: Ratios & Proportions',
        topic: 'Understanding Ratios and Proportional Reasoning',
        gradeLevel: '6th Grade',
        duration: '45 minutes',
      },
      {
        label: '👉 7th Gr: Fractions with Unlike Denominators',
        topic: 'Adding and Subtracting Fractions with Unlike Denominators',
        gradeLevel: '7th Grade',
        duration: '45 minutes',
      },
      {
        label: '👉 8th Gr: Pythagorean Theorem & Proofs',
        topic: 'Pythagorean Theorem & Geometric Proofs',
        gradeLevel: '8th Grade',
        duration: '45 minutes',
      },
      {
        label: '👉 10th Gr: Quadratic Equations & Parabolas',
        topic: 'Graphing Quadratic Equations & Parabola Vertex Analysis',
        gradeLevel: '10th Grade',
        duration: '50 minutes',
      },
    ],
  },
  {
    id: 'science',
    name: 'Science',
    icon: '🔬',
    accentColor: 'text-emerald-700',
    borderColor: 'border-emerald-200 hover:border-emerald-400',
    bgColor: 'bg-emerald-50/50 hover:bg-emerald-50',
    badgeColor: 'bg-emerald-100 text-emerald-800',
    presets: [
      {
        label: '👉 5th Gr: States of Matter & Heat',
        topic: 'States of Matter and Thermal Energy Transfer',
        gradeLevel: '5th Grade',
        duration: '40 minutes',
      },
      {
        label: '👉 6th Gr: Photosynthesis & Energy Flow',
        topic: 'Photosynthesis and Cellular Energy Flow',
        gradeLevel: '6th Grade',
        duration: '40 minutes',
      },
      {
        label: '👉 7th Gr: Cell Structure & Organelles',
        topic: 'Cell Structure & Organelles in Plant and Animal Cells',
        gradeLevel: '7th Grade',
        duration: '45 minutes',
      },
      {
        label: '👉 8th Gr: Periodic Table & Reactions',
        topic: 'Periodic Table Trends and Chemical Reactions',
        gradeLevel: '8th Grade',
        duration: '45 minutes',
      },
      {
        label: '👉 11th Gr: DNA Replication & Genetics',
        topic: 'DNA Replication, Transcription, and Molecular Genetics',
        gradeLevel: '11th Grade',
        duration: '50 minutes',
      },
    ],
  },
  {
    id: 'language',
    name: 'Language Arts',
    icon: '📚',
    accentColor: 'text-purple-700',
    borderColor: 'border-purple-200 hover:border-purple-400',
    bgColor: 'bg-purple-50/50 hover:bg-purple-50',
    badgeColor: 'bg-purple-100 text-purple-800',
    presets: [
      {
        label: '👉 5th Gr: Narrative Elements & Plot Structure',
        topic: 'Narrative Arc, Character Development, and Plot Structure',
        gradeLevel: '5th Grade',
        duration: '40 minutes',
      },
      {
        label: '👉 6th Gr: Main Idea & Supporting Details',
        topic: 'Identifying Main Idea & Supporting Details in Informational Texts',
        gradeLevel: '6th Grade',
        duration: '40 minutes',
      },
      {
        label: '👉 7th Gr: Metaphors, Similes & Figurative Language',
        topic: 'Figurative Language: Metaphors, Similes, and Idioms in Context',
        gradeLevel: '7th Grade',
        duration: '45 minutes',
      },
      {
        label: '👉 8th Gr: Argumentative Claims & Text Evidence',
        topic: 'Developing Argumentative Claims with Textual Evidence',
        gradeLevel: '8th Grade',
        duration: '45 minutes',
      },
      {
        label: '👉 10th Gr: Rhetorical Analysis in Famous Speeches',
        topic: 'Rhetorical Analysis: Ethos, Pathos, and Logos in Historical Speeches',
        gradeLevel: '10th Grade',
        duration: '50 minutes',
      },
    ],
  },
  {
    id: 'social',
    name: 'Social Studies',
    icon: '🌍',
    accentColor: 'text-amber-700',
    borderColor: 'border-amber-200 hover:border-amber-400',
    bgColor: 'bg-amber-50/50 hover:bg-amber-50',
    badgeColor: 'bg-amber-100 text-amber-800',
    presets: [
      {
        label: '👉 5th Gr: Climate & Human Settlements',
        topic: 'How Climate and Geography Impact Human Settlement Patterns',
        gradeLevel: '5th Grade',
        duration: '40 minutes',
      },
      {
        label: '👉 6th Gr: Ancient Mesopotamian Civilizations',
        topic: 'Ancient Mesopotamian Civilizations and River Valley Systems',
        gradeLevel: '6th Grade',
        duration: '45 minutes',
      },
      {
        label: '👉 7th Gr: The Silk Road & Trade Networks',
        topic: 'The Silk Road & Cultural Exchange in Ancient Trade Networks',
        gradeLevel: '7th Grade',
        duration: '45 minutes',
      },
      {
        label: '👉 8th Gr: Industrial Revolution & Urbanization',
        topic: 'The Industrial Revolution, Technological Innovation, and Urbanization',
        gradeLevel: '8th Grade',
        duration: '45 minutes',
      },
      {
        label: '👉 11th Gr: World War II Causes & Alliances',
        topic: 'World War II: Global Causes, Key Alliances, and Geopolitical Impact',
        gradeLevel: '11th Grade',
        duration: '50 minutes',
      },
    ],
  },
];

export const GRADE_LEVELS = [
  '5th Grade',
  '6th Grade',
  '7th Grade',
  '8th Grade',
  '9th Grade',
  '10th Grade',
  '11th Grade',
  '12th Grade',
];

export const SOCRATIC_GRADE_LEVELS = [
  '5th Grade',
  '6th Grade',
  '7th Grade',
  '8th Grade',
  '9th Grade',
  '10th Grade',
  '11th Grade',
  '12th Grade',
];

export const SOCRATIC_QUICK_CHIPS = [
  '💡 Give me a hint on this problem',
  '❓ Why do we use this rule?',
  '🤔 I don\'t know where to start',
  '📝 Can you check my reasoning?',
];

export const ESSAY_RUBRIC_CATEGORIES = [
  {
    group: 'Core Academic Essays',
    options: [
      'Argumentative / Persuasive Essay (Grades 6–12)',
      'Expository / Informative Essay',
      'Compare & Contrast Essay',
      'Cause & Effect Essay',
      'Problem-Solution Essay',
    ],
  },
  {
    group: 'Literature & Humanities',
    options: [
      'Literary Analysis / Book Review',
      'Rhetorical & Speech Analysis',
      'DBQ / Historical Synthesis Essay',
    ],
  },
  {
    group: 'Creative & Reflective',
    options: [
      'Personal Narrative / College Admissions Essay',
      'Creative Writing / Short Story',
      'Reflective Journal & Self-Assessment',
    ],
  },
  {
    group: 'STEM & Technical',
    options: [
      'Science Lab Report & Experiment Analysis',
      'Research Summary & Article Review',
    ],
  },
];

export const ESSAY_DEFAULT_OPTION = '✨ Auto-Detect Genre & Grade Level (Default)';
export const ESSAY_CUSTOM_OPTION = '✍️ Custom Rubric / Teacher Notes';

export const ALL_ESSAY_RUBRICS = [
  ESSAY_DEFAULT_OPTION,
  ESSAY_CUSTOM_OPTION,
  ...ESSAY_RUBRIC_CATEGORIES.flatMap((c) => c.options),
];

export const SAMPLE_STUDENT_ESSAY_WITH_MISTAKES = `School uniforms are a good idea because they make evryone look the same and cool. Also parents dont have to spend to much money on expensiv cloths. Bullying will totaly stop completely forever because nobody can make fun of your shirt. Finally uniforms make students feel like a real team like football players so test scores will go up 100%. In conclution, every school should mandate uniforms immidiately.`;

export const SAMPLE_CREATIVE_STORY = `The old clockmaker held the silver pocket watch up to the lantern light. Its gears clicked with a sound like dry twigs snapping in winter. Outside, rain beat against the cobblestones of Miller Street, each drop echoing the hollow rhythm in his chest. "If I turn the spring backward," Elias whispered to the shadows, "will yesterday return?" The brass hands trembled, pointing not toward midnight, but to a time long forgotten.`;

export const SAMPLE_LAB_REPORT = `Title: The Effect of Light Wavelength on Aquatic Plant Photosynthesis
Hypothesis: We predicted that Elodea sprigs placed under blue light (450nm) would produce more oxygen bubbles than those under green light (520nm) because chlorophyll absorbs blue wavelengths more efficiently.
Method: 3 identical beakers with 0.5% sodium bicarbonate solution were illuminated for 15 minutes each. Bubble counts were measured at 3-minute intervals.
Results: Blue light averaged 24 bubbles/min, Red light averaged 19 bubbles/min, and Green light averaged 4 bubbles/min.
Conclusion: The data strongly supports our hypothesis. Chlorophyll a and b reflect green light, resulting in minimal photosynthetic activity.`;

export const SAMPLE_LITERARY_ANALYSIS = `In F. Scott Fitzgerald's The Great Gatsby, the green light at the end of Daisy Buchanan's dock serves as a multifaceted symbol of unattainable longing and the corrupted American Dream. When Gatsby stretches his arms toward the dark water in Chapter 1, the physical distance mirrors the insurmountable class barrier separating old money East Egg from new money West Egg. Fitzgerald uses the light's gradual diminishment in Chapter 5 to underscore that romantic idealization inevitably crumbles when confronted with human reality.`;
