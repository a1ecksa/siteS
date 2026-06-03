import { lecture1 } from "./lecture1";
import { lecture2 } from "./lecture2";
import { lecture3 } from "./lecture3";
import { lecture4 } from "./lecture4";
import { lecture5 } from "./lecture5";
import { lecture6 } from "./lecture6";

export interface Page {
  id: number;
  title: string;
  subtitle: string;
  content: string;
  codeExample?: string;
}

export interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lecture {
  id: number;
  title: string;
  description: string;
  icon: string;
  pages: Page[];
  questions: Question[];
}

export const lectures: Lecture[] = [
  lecture1,
  lecture2,
  lecture3,
  lecture4,
  lecture5,
  lecture6
];
