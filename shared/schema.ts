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
  xp: integer("xp").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  coins: integer("coins").notNull().default(0),
  badges: jsonb("badges").notNull().default([]),
  darkMode: boolean("dark_mode").notNull().default(false),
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
  lastStudied: timestamp("last_studied"),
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
  sessionType: text("session_type").notNull(), // 'study', 'game', 'ai_chat'
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const aiConversations = pgTable("ai_conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  messages: jsonb("messages").notNull().default([]),
  subject: text("subject"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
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
export type AiConversation = typeof aiConversations.$inferSelect;
export type InsertAiConversation = z.infer<typeof insertAiConversationSchema>;
