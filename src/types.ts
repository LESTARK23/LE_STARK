export type SubjectName = "Mathématiques" | "SVT" | "PCT" | "Histoire-Géo" | "Économie";

export interface ExamPaper {
  id: string;
  title: string;
  subject: SubjectName;
  year: number;
  type: 'Sujet' | 'Corrigé';
  pdfStream: string;
  durationHours: number;
  sections?: string[];
}

export interface PdfDocument {
  id: string;
  subject: SubjectName;
  title: string;
  pdfStream: string; // Base64 raw PDF data-URI or blob
}

export interface Exercise {
  id: string;
  subject: SubjectName;
  question: string;
  options: string[];
  correctAnswerIdx: number;
  explanation: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

export interface UserStats {
  exercisesDone: number;
  exercisesPassed: number;
  successRate: number;
  avatarUrl: string;
  userName: string;
  userGrade: string;
}

export interface UserAccount {
  email: string;
  userName: string;
  userGrade: string;
  avatarUrl: string;
  exercisesDone: number;
  exercisesPassed: number;
  role?: "admin" | "student";
  twoFactorEnabled?: boolean;
  biometricsEnabled?: boolean;
}

