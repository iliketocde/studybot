import { type User, type InsertUser, type Subject, type UserProgress, type InsertUserProgress, type Game, type StudySession, type InsertStudySession, type AiConversation, type InsertAiConversation, users, subjects, userProgress, games, studySessions, aiConversations } from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";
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



export class DatabaseStorage implements IStorage {
  constructor() {
    this.initializeData();
  }

  private async initializeData() {
    // Check if subjects already exist
    const existingSubjects = await db.select().from(subjects);
    if (existingSubjects.length === 0) {
      // Initialize subjects for K-12
      const subjectsData = [
        { name: "Mathematics", icon: "fa-calculator", color: "blue", grade: "8", topics: ["Algebra", "Geometry", "Statistics"] },
        { name: "Science", icon: "fa-flask", color: "green", grade: "8", topics: ["Biology", "Chemistry", "Physics"] },
        { name: "English", icon: "fa-book", color: "purple", grade: "8", topics: ["Reading", "Writing", "Grammar"] },
        { name: "History", icon: "fa-landmark", color: "orange", grade: "8", topics: ["World History", "American History", "Geography"] },
      ];

      await db.insert(subjects).values(subjectsData);
    }

    // Check if games already exist
    const existingGames = await db.select().from(games);
    if (existingGames.length === 0) {
      // Initialize games
      const gamesData = [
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

      await db.insert(games).values(gamesData);
    }
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  // Subject methods
  async getSubjects(): Promise<Subject[]> {
    return await db.select().from(subjects);
  }

  async getSubjectsByGrade(grade: string): Promise<Subject[]> {
    return await db.select().from(subjects).where(eq(subjects.grade, grade));
  }

  async getSubject(id: string): Promise<Subject | undefined> {
    const [subject] = await db.select().from(subjects).where(eq(subjects.id, id));
    return subject || undefined;
  }

  // User Progress methods
  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return await db.select().from(userProgress).where(eq(userProgress.userId, userId));
  }

  async getUserProgressBySubject(userId: string, subjectId: string): Promise<UserProgress | undefined> {
    const [progress] = await db
      .select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.subjectId, subjectId)));
    return progress || undefined;
  }

  async createUserProgress(insertProgress: InsertUserProgress): Promise<UserProgress> {
    const [progress] = await db
      .insert(userProgress)
      .values(insertProgress)
      .returning();
    return progress;
  }

  async updateUserProgress(id: string, updates: Partial<UserProgress>): Promise<UserProgress | undefined> {
    const [progress] = await db
      .update(userProgress)
      .set(updates)
      .where(eq(userProgress.id, id))
      .returning();
    return progress || undefined;
  }

  // Game methods
  async getGames(): Promise<Game[]> {
    return await db.select().from(games);
  }

  async getGamesBySubject(subject: string): Promise<Game[]> {
    return await db.select().from(games).where(eq(games.subject, subject));
  }

  async getGame(id: string): Promise<Game | undefined> {
    const [game] = await db.select().from(games).where(eq(games.id, id));
    return game || undefined;
  }

  // Study Session methods
  async createStudySession(insertSession: InsertStudySession): Promise<StudySession> {
    const [session] = await db
      .insert(studySessions)
      .values(insertSession)
      .returning();
    return session;
  }

  async getUserStudySessions(userId: string, limit?: number): Promise<StudySession[]> {
    const query = db
      .select()
      .from(studySessions)
      .where(eq(studySessions.userId, userId))
      .orderBy(studySessions.createdAt);

    if (limit) {
      return await query.limit(limit);
    }

    return await query;
  }

  // AI Conversation methods
  async createAiConversation(insertConversation: InsertAiConversation): Promise<AiConversation> {
    const [conversation] = await db
      .insert(aiConversations)
      .values(insertConversation)
      .returning();
    return conversation;
  }

  async getAiConversation(id: string): Promise<AiConversation | undefined> {
    const [conversation] = await db.select().from(aiConversations).where(eq(aiConversations.id, id));
    return conversation || undefined;
  }

  async updateAiConversation(id: string, updates: Partial<AiConversation>): Promise<AiConversation | undefined> {
    const [conversation] = await db
      .update(aiConversations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(aiConversations.id, id))
      .returning();
    return conversation || undefined;
  }

  async getUserAiConversations(userId: string): Promise<AiConversation[]> {
    return await db
      .select()
      .from(aiConversations)
      .where(eq(aiConversations.userId, userId))
      .orderBy(aiConversations.updatedAt);
  }
}

export const storage = new DatabaseStorage();
