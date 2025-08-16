import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  grade: text("grade").notNull(),
  subjects: jsonb("subjects").notNull().default([]),
  avatar: text("avatar"), // URL to avatar image
  avatarCharacter: varchar("avatar_character", { length: 50 }).default("default"), // Cartoon character ID
  xp: integer("xp").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  coins: integer("coins").notNull().default(0),
  badges: jsonb("badges").notNull().default([]),
  darkMode: boolean("dark_mode").notNull().default(false),
  currentTheme: varchar("current_theme", { length: 50 }).default("default-purple"),
  unlockedThemes: jsonb("unlocked_themes").notNull().default(["default-purple"]),
  // New account type fields
  accountType: varchar("account_type", { enum: ["personal", "family", "school"] }).default("personal"),
  userRole: varchar("user_role", { enum: ["student", "teacher", "parent", "admin"] }).default("student"),
  parentAccountId: varchar("parent_account_id"), // For family accounts
  schoolId: varchar("school_id"), // For school accounts
  classCode: varchar("class_code"), // For students to join classes
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const subjects = pgTable("subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  grade: text("grade").notNull(),
  topics: jsonb("topics").notNull().default([]),
});

export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  subjectId: varchar("subject_id").notNull(),
  level: integer("level").notNull().default(1),
  progress: integer("progress").notNull().default(0),
  xp: integer("xp").notNull().default(0),
  completedTopics: jsonb("completed_topics").notNull().default([]),
  completedLessons: jsonb("completed_lessons").notNull().default([]),
  dailyLessonsCompleted: integer("daily_lessons_completed").notNull().default(0),
  lastStreakUpdate: timestamp("last_streak_update"),
  lastStudied: timestamp("last_studied"),
  placementTestCompleted: boolean("placement_test_completed").default(false),
  suggestedLevel: varchar("suggested_level").default("beginner"),
});

export const games = pgTable("games", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  subject: text("subject").notNull(),
  icon: text("icon").notNull(),
  duration: integer("duration").notNull(), // in minutes
  xpReward: integer("xp_reward").notNull(),
  rating: integer("rating").notNull().default(5),
  players: integer("players").notNull().default(0),
  difficulty: text("difficulty").notNull(),
});

export const studySessions = pgTable("study_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  subjectId: varchar("subject_id"),
  duration: integer("duration").notNull(), // in minutes
  xpGained: integer("xp_gained").notNull().default(0),
  coinsEarned: integer("coins_earned").notNull().default(0),
  sessionType: text("session_type").notNull(), // 'study', 'game', 'ai_chat', 'lesson', 'placement_test'
  lessonsCompleted: integer("lessons_completed").notNull().default(0),
  streakMaintained: boolean("streak_maintained").default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Placement test schema
export const placementTests = pgTable("placement_tests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  subjectId: varchar("subject_id").notNull(),
  questions: jsonb("questions").notNull(),
  answers: jsonb("answers").notNull(),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  suggestedLevel: varchar("suggested_level").notNull(),
  completedAt: timestamp("completed_at").notNull().defaultNow(),
});

export const aiConversations = pgTable("ai_conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  messages: jsonb("messages").notNull().default([]),
  subject: text("subject"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Family accounts - link multiple users under one parent account
export const familyAccounts = pgTable("family_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  parentUserId: varchar("parent_user_id").notNull(),
  familyName: varchar("family_name").notNull(),
  maxChildren: integer("max_children").default(5),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// School accounts and classes
export const schools = pgTable("schools", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  adminUserId: varchar("admin_user_id").notNull(),
  schoolCode: varchar("school_code").unique().notNull(),
  address: varchar("address"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const classes = pgTable("classes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teacherId: varchar("teacher_id").notNull(),
  schoolId: varchar("school_id"),
  className: varchar("class_name").notNull(),
  classCode: varchar("class_code").unique().notNull(),
  gradeLevel: varchar("grade_level"),
  subject: varchar("subject"),
  maxStudents: integer("max_students").default(30),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const classEnrollments = pgTable("class_enrollments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  classId: varchar("class_id").notNull(),
  studentId: varchar("student_id").notNull(),
  enrolledAt: timestamp("enrolled_at").notNull().defaultNow(),
  isActive: boolean("is_active").default(true),
});

// Live games for teachers to host
export const liveGames = pgTable("live_games", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teacherId: varchar("teacher_id").notNull(),
  classId: varchar("class_id"),
  gameCode: varchar("game_code").unique().notNull(),
  gameType: varchar("game_type").notNull(), // "quiz", "memory", "platformer", etc.
  title: varchar("title").notNull(),
  subject: varchar("subject"),
  questions: jsonb("questions"), // Array of questions
  settings: jsonb("settings"), // Game settings like time limits, difficulty
  status: varchar("status", { enum: ["waiting", "active", "completed"] }).default("waiting"),
  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const liveGameParticipants = pgTable("live_game_participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  liveGameId: varchar("live_game_id").notNull(),
  studentId: varchar("student_id").notNull(),
  score: integer("score").default(0),
  answers: jsonb("answers"), // Array of student answers
  joinedAt: timestamp("joined_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  userProgress: many(userProgress),
  studySessions: many(studySessions),
  aiConversations: many(aiConversations),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id],
  }),
  subject: one(subjects, {
    fields: [userProgress.subjectId],
    references: [subjects.id],
  }),
}));

export const studySessionsRelations = relations(studySessions, ({ one }) => ({
  user: one(users, {
    fields: [studySessions.userId],
    references: [users.id],
  }),
  subject: one(subjects, {
    fields: [studySessions.subjectId],
    references: [subjects.id],
  }),
}));

export const aiConversationsRelations = relations(aiConversations, ({ one }) => ({
  user: one(users, {
    fields: [aiConversations.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
});

export const insertStudySessionSchema = createInsertSchema(studySessions).omit({
  id: true,
  createdAt: true,
});

export const insertAiConversationSchema = createInsertSchema(aiConversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Subject = typeof subjects.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type Game = typeof games.$inferSelect;
export type StudySession = typeof studySessions.$inferSelect;
export type InsertStudySession = z.infer<typeof insertStudySessionSchema>;
export type PlacementTest = typeof placementTests.$inferSelect;
export type InsertPlacementTest = typeof placementTests.$inferInsert;
export type AiConversation = typeof aiConversations.$inferSelect;
export type InsertAiConversation = z.infer<typeof insertAiConversationSchema>;
export type FamilyAccount = typeof familyAccounts.$inferSelect;
export type School = typeof schools.$inferSelect;
export type Class = typeof classes.$inferSelect;
export type ClassEnrollment = typeof classEnrollments.$inferSelect;
export type LiveGame = typeof liveGames.$inferSelect;
export type LiveGameParticipant = typeof liveGameParticipants.$inferSelect;
