import { type User, type InsertUser, type Subject, type UserProgress, type InsertUserProgress, type Game, type StudySession, type InsertStudySession, type AiConversation, type InsertAiConversation } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Subject methods
  getSubjects(): Promise<Subject[]>;
  getSubjectsByGrade(grade: string): Promise<Subject[]>;
  getSubject(id: string): Promise<Subject | undefined>;
  
  // User Progress methods
  getUserProgress(userId: string): Promise<UserProgress[]>;
  getUserProgressBySubject(userId: string, subjectId: string): Promise<UserProgress | undefined>;
  createUserProgress(progress: InsertUserProgress): Promise<UserProgress>;
  updateUserProgress(id: string, updates: Partial<UserProgress>): Promise<UserProgress | undefined>;
  
  // Game methods
  getGames(): Promise<Game[]>;
  getGamesBySubject(subject: string): Promise<Game[]>;
  getGame(id: string): Promise<Game | undefined>;
  
  // Study Session methods
  createStudySession(session: InsertStudySession): Promise<StudySession>;
  getUserStudySessions(userId: string, limit?: number): Promise<StudySession[]>;
  
  // AI Conversation methods
  createAiConversation(conversation: InsertAiConversation): Promise<AiConversation>;
  getAiConversation(id: string): Promise<AiConversation | undefined>;
  updateAiConversation(id: string, updates: Partial<AiConversation>): Promise<AiConversation | undefined>;
  getUserAiConversations(userId: string): Promise<AiConversation[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private subjects: Map<string, Subject>;
  private userProgress: Map<string, UserProgress>;
  private games: Map<string, Game>;
  private studySessions: Map<string, StudySession>;
  private aiConversations: Map<string, AiConversation>;

  constructor() {
    this.users = new Map();
    this.subjects = new Map();
    this.userProgress = new Map();
    this.games = new Map();
    this.studySessions = new Map();
    this.aiConversations = new Map();
    this.initializeData();
  }

  private initializeData() {
    // Initialize subjects for K-12
    const subjects: Omit<Subject, 'id'>[] = [
      { name: "Mathematics", icon: "fa-calculator", color: "blue", grade: "8", topics: ["Algebra", "Geometry", "Statistics"] },
      { name: "Science", icon: "fa-flask", color: "green", grade: "8", topics: ["Biology", "Chemistry", "Physics"] },
      { name: "English", icon: "fa-book", color: "purple", grade: "8", topics: ["Reading", "Writing", "Grammar"] },
      { name: "History", icon: "fa-landmark", color: "orange", grade: "8", topics: ["World History", "American History", "Geography"] },
    ];

    subjects.forEach(subject => {
      const id = randomUUID();
      this.subjects.set(id, { ...subject, id });
    });

    // Initialize games
    const games: Omit<Game, 'id'>[] = [
      {
        name: "Memory Match",
        description: "Match mathematical concepts with their definitions",
        subject: "Mathematics",
        icon: "fa-brain",
        duration: 5,
        xpReward: 150,
        rating: 5,
        players: 1200,
        difficulty: "Easy"
      },
      {
        name: "Word Puzzle",
        description: "Solve vocabulary puzzles and word games",
        subject: "English",
        icon: "fa-puzzle-piece",
        duration: 8,
        xpReward: 200,
        rating: 5,
        players: 890,
        difficulty: "Medium"
      },
      {
        name: "Quiz Battle",
        description: "Compete in real-time quizzes with other students",
        subject: "Science",
        icon: "fa-bolt",
        duration: 10,
        xpReward: 300,
        rating: 5,
        players: 2150,
        difficulty: "Hard"
      }
    ];

    games.forEach(game => {
      const id = randomUUID();
      this.games.set(id, { ...game, id });
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Subject methods
  async getSubjects(): Promise<Subject[]> {
    return Array.from(this.subjects.values());
  }

  async getSubjectsByGrade(grade: string): Promise<Subject[]> {
    return Array.from(this.subjects.values()).filter(subject => subject.grade === grade);
  }

  async getSubject(id: string): Promise<Subject | undefined> {
    return this.subjects.get(id);
  }

  // User Progress methods
  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return Array.from(this.userProgress.values()).filter(progress => progress.userId === userId);
  }

  async getUserProgressBySubject(userId: string, subjectId: string): Promise<UserProgress | undefined> {
    return Array.from(this.userProgress.values()).find(
      progress => progress.userId === userId && progress.subjectId === subjectId
    );
  }

  async createUserProgress(insertProgress: InsertUserProgress): Promise<UserProgress> {
    const id = randomUUID();
    const progress: UserProgress = {
      ...insertProgress,
      id,
    };
    this.userProgress.set(id, progress);
    return progress;
  }

  async updateUserProgress(id: string, updates: Partial<UserProgress>): Promise<UserProgress | undefined> {
    const progress = this.userProgress.get(id);
    if (!progress) return undefined;
    
    const updatedProgress = { ...progress, ...updates };
    this.userProgress.set(id, updatedProgress);
    return updatedProgress;
  }

  // Game methods
  async getGames(): Promise<Game[]> {
    return Array.from(this.games.values());
  }

  async getGamesBySubject(subject: string): Promise<Game[]> {
    return Array.from(this.games.values()).filter(game => game.subject === subject);
  }

  async getGame(id: string): Promise<Game | undefined> {
    return this.games.get(id);
  }

  // Study Session methods
  async createStudySession(insertSession: InsertStudySession): Promise<StudySession> {
    const id = randomUUID();
    const session: StudySession = {
      ...insertSession,
      id,
      createdAt: new Date(),
    };
    this.studySessions.set(id, session);
    return session;
  }

  async getUserStudySessions(userId: string, limit?: number): Promise<StudySession[]> {
    const sessions = Array.from(this.studySessions.values())
      .filter(session => session.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    return limit ? sessions.slice(0, limit) : sessions;
  }

  // AI Conversation methods
  async createAiConversation(insertConversation: InsertAiConversation): Promise<AiConversation> {
    const id = randomUUID();
    const now = new Date();
    const conversation: AiConversation = {
      ...insertConversation,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.aiConversations.set(id, conversation);
    return conversation;
  }

  async getAiConversation(id: string): Promise<AiConversation | undefined> {
    return this.aiConversations.get(id);
  }

  async updateAiConversation(id: string, updates: Partial<AiConversation>): Promise<AiConversation | undefined> {
    const conversation = this.aiConversations.get(id);
    if (!conversation) return undefined;
    
    const updatedConversation = { ...conversation, ...updates, updatedAt: new Date() };
    this.aiConversations.set(id, updatedConversation);
    return updatedConversation;
  }

  async getUserAiConversations(userId: string): Promise<AiConversation[]> {
    return Array.from(this.aiConversations.values())
      .filter(conversation => conversation.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }
}

export const storage = new MemStorage();
