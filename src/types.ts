export interface ExamSchedule {
  id?: string;
  subject: string;
  date: string;
  time: string;
  room?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  board?: 'ICSE' | 'CBSE';
  class?: '6' | '7' | '8' | '9' | '10' | '11' | '12';
  studyHours?: number;
  wakeTime?: string;
  sleepTime?: string;
  busyDays?: string[];
  busyTimes?: { start: string; end: string }[];
  examFrequency?: 'daily' | 'weekly';
  onboarded?: boolean;
  parentUid?: string;
  testTriggered?: boolean;
  points?: number;
  level?: number;
  experience?: number;
  examSchedules?: ExamSchedule[];
}

export interface PointTransaction {
  id?: string;
  uid: string;
  amount: number;
  reason: string;
  timestamp: number;
}

export interface Task {
  time: string;
  subject: string;
  task: string;
  completed: boolean;
}

export interface Schedule {
  id?: string;
  uid: string;
  date: string;
  tasks: Task[];
}

export interface Question {
  question: string;
  options: string[];
  answer: string;
  userAnswer?: string;
}

export interface Exam {
  id?: string;
  uid: string;
  subject: string;
  chapter: string;
  score: number;
  date: string;
  questions: Question[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}
