// Shared types matching backend Candid definitions

export type Subject = "math" | "physics" | "chemistry" | "biology";
export type GradeLevel =
  | "elementary"
  | "middleSchool"
  | "highSchool"
  | "college"
  | "graduate";

export interface SolverStep {
  stepNumber: number;
  description: string;
  explanation: string;
}

export interface Problem {
  id: number;
  ownerId: string;
  problemText: string;
  subject: Subject;
  solutionText: string;
  steps: SolverStep[];
  createdAt: number;
}

export interface Diagram {
  id: number;
  ownerId: string;
  description: string;
  subject: Subject;
  gradeLevel: GradeLevel;
  imageUrl: string;
  createdAt: number;
}

export interface Flashcard {
  term: string;
  definition: string;
}

export interface StudyMaterial {
  id: number;
  ownerId: string;
  sourceText: string;
  studyGuideText: string;
  flashcards: Flashcard[];
  subject: Subject;
  createdAt: number;
}

export const SUBJECT_LABELS: Record<Subject, string> = {
  math: "Math",
  physics: "Physics",
  chemistry: "Chemistry",
  biology: "Biology",
};

export const GRADE_LABELS: Record<GradeLevel, string> = {
  elementary: "Elementary",
  middleSchool: "Middle School",
  highSchool: "High School",
  college: "College",
  graduate: "Graduate",
};

export const SUBJECT_COLORS: Record<Subject, string> = {
  math: "bg-primary/15 text-primary border-primary/30",
  physics: "bg-accent/15 text-accent border-accent/30",
  chemistry: "bg-chart-3/15 text-chart-3 border-chart-3/30",
  biology: "bg-chart-2/15 text-chart-2 border-chart-2/30",
};
