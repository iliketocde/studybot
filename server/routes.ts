import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertStudySessionSchema } from "@shared/schema";
import { generateTutorResponse, generateStudyMaterial, generateFlashcards } from "./services/openai";

// Extend session type to include userId
declare module 'express-session' {
  interface SessionData {
    userId?: string;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const existingUser = await storage.getUserByUsername(userData.username);
      
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      const user = await storage.createUser(userData);
      
      // Initialize user progress for default subjects
      const subjects = await storage.getSubjectsByGrade(user.grade);
      for (const subject of subjects) {
        await storage.createUserProgress({
          userId: user.id,
          subjectId: subject.id,
          level: 1,
          progress: 0,
          xp: 0,
          completedTopics: [],
        });
      }
      
      req.session!.userId = user.id;
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error instanceof Error ? error.message : "Server error" : 'Registration failed' });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      const user = await storage.getUserByUsername(username);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      req.session!.userId = user.id;
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error instanceof Error ? error.message : "Server error" : 'Login failed' });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    try {
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error instanceof Error ? error.message : "Server error" : 'Failed to get user' });
    }
  });

  // Subject routes
  app.get("/api/subjects", async (req, res) => {
    try {
      const { grade } = req.query;
      const subjects = grade 
        ? await storage.getSubjectsByGrade(grade as string)
        : await storage.getSubjects();
      res.json({ subjects });
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error.message : "Server error" });
    }
  });

  // User progress routes
  app.get("/api/progress", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    try {
      const progress = await storage.getUserProgress(userId);
      const subjects = await storage.getSubjects();
      
      const progressWithSubjects = progress.map(p => {
        const subject = subjects.find(s => s.id === p.subjectId);
        return { ...p, subject };
      });
      
      res.json({ progress: progressWithSubjects });
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error.message : "Server error" });
    }
  });

  app.patch("/api/progress/:id", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const progress = await storage.updateUserProgress(id, updates);
      if (!progress) {
        return res.status(404).json({ message: "Progress not found" });
      }
      
      res.json({ progress });
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error.message : "Server error" });
    }
  });

  // Game routes
  app.get("/api/games", async (req, res) => {
    try {
      const { subject } = req.query;
      const games = subject 
        ? await storage.getGamesBySubject(subject as string)
        : await storage.getGames();
      res.json({ games });
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error.message : "Server error" });
    }
  });

  // Study session routes
  app.post("/api/study-sessions", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    try {
      const sessionData = insertStudySessionSchema.parse({ ...req.body, userId });
      const session = await storage.createStudySession(sessionData);
      
      // Update user XP and streak
      const user = await storage.getUser(userId);
      if (user) {
        await storage.updateUser(userId, {
          xp: user.xp + (sessionData.xpGained || 0),
          streak: user.streak + 1,
        });
      }
      
      res.json({ session });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Server error" });
    }
  });

  app.get("/api/study-sessions", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    try {
      const { limit } = req.query;
      const sessions = await storage.getUserStudySessions(
        userId, 
        limit ? parseInt(limit as string) : undefined
      );
      res.json({ sessions });
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error.message : "Server error" });
    }
  });

  // AI Tutor routes
  app.post("/api/ai/chat", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    try {
      const { message, subject, conversationId } = req.body;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      let conversation;
      let conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = [];
      
      if (conversationId) {
        conversation = await storage.getAiConversation(conversationId);
        if (conversation) {
          conversationHistory = conversation.messages as any[];
        }
      }
      
      const response = await generateTutorResponse(
        message,
        subject || 'General',
        user.grade,
        conversationHistory
      );
      
      const updatedMessages = [
        ...conversationHistory,
        { role: 'user' as const, content: message },
        { role: 'assistant' as const, content: response.message }
      ];
      
      if (conversation) {
        await storage.updateAiConversation(conversation.id, {
          messages: updatedMessages,
        });
      } else {
        conversation = await storage.createAiConversation({
          userId,
          messages: updatedMessages,
          subject: subject || 'General',
        });
      }
      
      res.json({ 
        response,
        conversationId: conversation.id 
      });
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error.message : "Server error" });
    }
  });

  app.post("/api/ai/study-material", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    try {
      const { topic, subject } = req.body;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const material = await generateStudyMaterial(topic, subject, user.grade);
      res.json({ material });
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error.message : "Server error" });
    }
  });

  app.post("/api/ai/flashcards", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    try {
      const { topic, subject, count } = req.body;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const flashcards = await generateFlashcards(topic, subject, user.grade, count);
      res.json({ flashcards });
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error.message : "Server error" });
    }
  });

  // User preferences routes
  app.patch("/api/user/preferences", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    try {
      const updates = req.body;
      const user = await storage.updateUser(userId, updates);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error.message : "Server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
