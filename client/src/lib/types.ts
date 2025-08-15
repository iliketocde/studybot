export interface User {
  id: string;
  username: string;
  name: string;
  grade: string;
  subjects: string[];
  xp: number;
  streak: number;
  coins: number;
  badges: string[];
  darkMode: boolean;
  createdAt: Date;
}

export interface Subject {
  id: string;
  name: string;
  icon: string;
  color: 'blue' | 'green' | 'purple' | 'orange';
  grade: string;
  topics: string[];
}

export interface UserProgress {
  id: string;
  userId: string;
  subjectId: string;
  level: number;
  progress: number;
  xp: number;
  completedTopics: string[];
  lastStudied: Date | null;
  subject?: Subject;
}

export interface Game {
  id: string;
  name: string;
  description: string;
  subject: string;
  icon: string;
  duration: number;
  xpReward: number;
  rating: number;
  players: number;
  difficulty: string;
}

export interface StudySession {
  id: string;
  userId: string;
  subjectId?: string;
  duration: number;
  xpGained: number;
  sessionType: 'study' | 'game' | 'ai_chat';
  createdAt: Date;
}

export interface AiConversation {
  id: string;
  userId: string;
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  subject?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  type: string;
  target: number;
  progress: number;
  completed: boolean;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  unlockedAt?: Date;
}

export interface WeeklyStats {
  studyTime: number; // in minutes
  gamesCompleted: number;
  xpGained: number;
  topicsCompleted: number;
  dailyData: number[]; // 7 days of study time
}
