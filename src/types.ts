import { Lecture, Page, Question } from "./data";

export interface StudentProgress {
  completedPages: { [lectureId: number]: number[] }; // lectureId -> array of pageIds
  testScores: { [lectureId: number]: { score: number; maxScore: number; date: string }[] };
  simulatorSubmissions: {
    [ticketId: string]: {
      grade: number;
      verdict: string;
      positivePoints: string[];
      criticalErrors: string[];
      recommendations: string[];
      optimizedCodeSnippet: string;
      solutionText: string;
      date: string;
    }
  };
  unlockedLectures: number[];
  selectedName: string;
  selectedEmail: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  criteria: string;
  isUnlocked: boolean;
}

export interface ExamTicket {
  id: string;
  title: string;
  category: "Управляемые Формы" | "Оперативный Учет" | "Расчеты/Зарплата" | "Отчеты СКД";
  difficulty: "Легкий" | "Средний" | "Сложный";
  description: string;
  taskText: string;
  startingCode: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}
