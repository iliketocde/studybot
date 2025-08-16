import { 
  type User, type InsertUser, 
  type Subject, 
  type UserProgress, type InsertUserProgress, 
  type Game, 
  type StudySession, type InsertStudySession, 
  type AiConversation, type InsertAiConversation,
  type PlacementTest, type InsertPlacementTest,
  type FamilyAccount,
  type School,
  type Class,
  type ClassEnrollment,
  type LiveGame,
  type LiveGameParticipant,
  users, subjects, userProgress, games, studySessions, aiConversations, placementTests,
  familyAccounts, schools, classes, classEnrollments, liveGames, liveGameParticipants
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  updateUserTheme(userId: string, themeId: string): Promise<User | undefined>;
  updateProgress(userId: string, subjectName: string, updates: any): Promise<any>;
  
  // Subject methods
  getSubjects(): Promise<Subject[]>;
  getAllSubjects(): Promise<Subject[]>;
  getSubjectsByGrade(grade: string): Promise<Subject[]>;
  getSubject(id: string): Promise<Subject | undefined>;
  
  // User Progress methods
  getUserProgress(userId: string): Promise<UserProgress[]>;
  getUserProgress(userId: string, subjectId: string): Promise<UserProgress | undefined>;
  getUserProgressBySubject(userId: string, subjectId: string): Promise<UserProgress | undefined>;
  createUserProgress(progress: InsertUserProgress): Promise<UserProgress>;
  updateUserProgress(id: string, updates: Partial<UserProgress>): Promise<UserProgress | undefined>;
  
  // Placement Test methods
  createPlacementTest(test: InsertPlacementTest): Promise<PlacementTest>;
  getPlacementTest(userId: string, subjectId: string): Promise<PlacementTest | undefined>;
  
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
  
  // Family Account methods
  createFamilyAccount(familyAccount: Partial<FamilyAccount>): Promise<FamilyAccount>;
  getFamilyAccount(parentUserId: string): Promise<FamilyAccount | undefined>;
  
  // School methods
  createSchool(school: Partial<School>): Promise<School>;
  getSchool(id: string): Promise<School | undefined>;
  updateSchool(id: string, updates: Partial<School>): Promise<School | undefined>;
  
  // Class methods
  createClass(classData: Partial<Class>): Promise<Class>;
  getClass(id: string): Promise<Class | undefined>;
  getClassByCode(classCode: string): Promise<Class | undefined>;
  updateClass(id: string, updates: Partial<Class>): Promise<Class | undefined>;
  getClassesByTeacher(teacherId: string): Promise<Class[]>;
  getClassesByStudent(studentId: string): Promise<Class[]>;
  enrollStudentInClass(enrollment: Partial<ClassEnrollment>): Promise<ClassEnrollment>;
  getStudentsByClass(classId: string): Promise<User[]>;
  
  // Live Game methods
  createLiveGame(liveGame: Partial<LiveGame>): Promise<LiveGame>;
  getLiveGame(id: string): Promise<LiveGame | undefined>;
  getLiveGameByCode(gameCode: string): Promise<LiveGame | undefined>;
  updateLiveGame(id: string, updates: Partial<LiveGame>): Promise<LiveGame | undefined>;
  joinLiveGame(participant: Partial<LiveGameParticipant>): Promise<LiveGameParticipant>;
  getLiveGameParticipants(liveGameId: string): Promise<LiveGameParticipant[]>;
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

  async updateUserTheme(userId: string, themeId: string): Promise<User | undefined> {
    // Get current user to preserve unlocked themes
    const currentUser = await this.getUser(userId);
    if (!currentUser) return undefined;
    
    const currentUnlocked = Array.isArray(currentUser.unlockedThemes) ? currentUser.unlockedThemes : ["default-purple"];
    const newUnlocked = currentUnlocked.includes(themeId) ? currentUnlocked : [...currentUnlocked, themeId];
    
    const [user] = await db
      .update(users)
      .set({ 
        currentTheme: themeId,
        unlockedThemes: newUnlocked
      })
      .where(eq(users.id, userId))
      .returning();
    return user || undefined;
  }

  // Subject methods
  async getSubjects(): Promise<Subject[]> {
    return await db.select().from(subjects);
  }

  async getAllSubjects(): Promise<Subject[]> {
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
  async getUserProgress(userId: string): Promise<UserProgress[]>;
  async getUserProgress(userId: string, subjectId: string): Promise<UserProgress | undefined>;
  async getUserProgress(userId: string, subjectId?: string): Promise<UserProgress[] | UserProgress | undefined> {
    if (subjectId) {
      const [progress] = await db.select().from(userProgress).where(
        and(eq(userProgress.userId, userId), eq(userProgress.subjectId, subjectId))
      );
      return progress;
    }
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

  async updateProgress(userId: string, subjectName: string, updates: any): Promise<any> {
    // Find the subject by name
    const [subject] = await db.select().from(subjects).where(eq(subjects.name, subjectName));
    if (!subject) {
      throw new Error(`Subject '${subjectName}' not found`);
    }

    // Find or create user progress for this subject
    let [progress] = await db
      .select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.subjectId, subject.id)));

    if (!progress) {
      // Create new progress record
      [progress] = await db
        .insert(userProgress)
        .values({
          userId,
          subjectId: subject.id,
          level: 1,
          progress: 0,
          xp: 0,
          ...updates
        })
        .returning();
    } else {
      // Update existing progress
      [progress] = await db
        .update(userProgress)
        .set(updates)
        .where(eq(userProgress.id, progress.id))
        .returning();
    }

    return progress;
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

  // Family Account methods
  async createFamilyAccount(familyAccount: Partial<FamilyAccount>): Promise<FamilyAccount> {
    const [result] = await db.insert(familyAccounts).values({
      id: randomUUID(),
      ...familyAccount,
    } as any).returning();
    return result;
  }

  async getFamilyAccount(parentUserId: string): Promise<FamilyAccount | undefined> {
    const [result] = await db.select()
      .from(familyAccounts)
      .where(eq(familyAccounts.parentUserId, parentUserId));
    return result;
  }

  // School methods
  async createSchool(school: Partial<School>): Promise<School> {
    const [result] = await db.insert(schools).values({
      id: randomUUID(),
      ...school,
    } as any).returning();
    return result;
  }

  async getSchool(id: string): Promise<School | undefined> {
    const [result] = await db.select()
      .from(schools)
      .where(eq(schools.id, id));
    return result;
  }

  async updateSchool(id: string, updates: Partial<School>): Promise<School | undefined> {
    const [result] = await db.update(schools)
      .set(updates)
      .where(eq(schools.id, id))
      .returning();
    return result;
  }

  // Class methods
  async createClass(classData: Partial<Class>): Promise<Class> {
    const [result] = await db.insert(classes).values({
      id: randomUUID(),
      ...classData,
    } as any).returning();
    return result;
  }

  async getClass(id: string): Promise<Class | undefined> {
    const [result] = await db.select()
      .from(classes)
      .where(eq(classes.id, id));
    return result;
  }

  async getClassByCode(classCode: string): Promise<Class | undefined> {
    const [result] = await db.select()
      .from(classes)
      .where(eq(classes.classCode, classCode));
    return result;
  }

  async updateClass(id: string, updates: Partial<Class>): Promise<Class | undefined> {
    const [result] = await db.update(classes)
      .set(updates)
      .where(eq(classes.id, id))
      .returning();
    return result;
  }

  async getClassesByTeacher(teacherId: string): Promise<Class[]> {
    return await db.select()
      .from(classes)
      .where(eq(classes.teacherId, teacherId));
  }

  async getClassesByStudent(studentId: string): Promise<Class[]> {
    return await db.select()
      .from(classes)
      .innerJoin(classEnrollments, eq(classes.id, classEnrollments.classId))
      .where(eq(classEnrollments.studentId, studentId))
      .then(results => results.map(r => r.classes));
  }

  async enrollStudentInClass(enrollment: Partial<ClassEnrollment>): Promise<ClassEnrollment> {
    const [result] = await db.insert(classEnrollments).values({
      id: randomUUID(),
      ...enrollment,
    } as any).returning();
    return result;
  }

  async getStudentsByClass(classId: string): Promise<User[]> {
    return await db.select()
      .from(users)
      .innerJoin(classEnrollments, eq(users.id, classEnrollments.studentId))
      .where(eq(classEnrollments.classId, classId))
      .then(results => results.map(r => r.users));
  }

  // Live Game methods
  async createLiveGame(liveGame: Partial<LiveGame>): Promise<LiveGame> {
    const [result] = await db.insert(liveGames).values({
      id: randomUUID(),
      ...liveGame,
    } as any).returning();
    return result;
  }

  async getLiveGame(id: string): Promise<LiveGame | undefined> {
    const [result] = await db.select()
      .from(liveGames)
      .where(eq(liveGames.id, id));
    return result;
  }

  async getLiveGameByCode(gameCode: string): Promise<LiveGame | undefined> {
    const [result] = await db.select()
      .from(liveGames)
      .where(eq(liveGames.gameCode, gameCode));
    return result;
  }

  async updateLiveGame(id: string, updates: Partial<LiveGame>): Promise<LiveGame | undefined> {
    const [result] = await db.update(liveGames)
      .set(updates)
      .where(eq(liveGames.id, id))
      .returning();
    return result;
  }

  async joinLiveGame(participant: Partial<LiveGameParticipant>): Promise<LiveGameParticipant> {
    const [result] = await db.insert(liveGameParticipants).values({
      id: randomUUID(),
      ...participant,
    } as any).returning();
    return result;
  }

  async getLiveGameParticipants(liveGameId: string): Promise<LiveGameParticipant[]> {
    return await db.select()
      .from(liveGameParticipants)
      .where(eq(liveGameParticipants.liveGameId, liveGameId));
  }

  // Placement Test methods
  async createPlacementTest(test: InsertPlacementTest): Promise<PlacementTest> {
    const [result] = await db.insert(placementTests).values(test).returning();
    return result;
  }

  async getPlacementTest(userId: string, subjectId: string): Promise<PlacementTest | undefined> {
    const [test] = await db.select().from(placementTests).where(
      and(eq(placementTests.userId, userId), eq(placementTests.subjectId, subjectId))
    );
    return test;
  }
}

export const storage = new DatabaseStorage();
