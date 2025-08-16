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

  // Theme customization endpoint
  app.post("/api/user/theme", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    const { themeId } = req.body;
    
    try {
      await storage.updateUserTheme(userId, themeId);
      const user = await storage.getUser(userId);
      res.json({ success: true, theme: { id: themeId }, user });
    } catch (error) {
      console.error("Error updating user theme:", error);
      res.status(500).json({ message: "Failed to update theme" });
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

  // User settings routes
  app.get("/api/user/settings", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    try {
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ 
        aiSuggestions: true, // Default to true since aiSuggestions field doesn't exist in schema
        darkMode: user.darkMode === true
      });
    } catch (error) {
      res.status(500).json({ message: error instanceof Error ? error.message : "Server error" });
    }
  });

  // Luna AI Assistant chat (simpler than the tutor)
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message, context, conversationHistory } = req.body;
      
      // Mock AI responses for Luna (replace with actual OpenAI integration)
      const responses = [
        "That's a great question! Let me help you understand this concept step by step...",
        "I can see you're working hard on this! Here's what I think might help...",
        "Based on what you're studying, I recommend focusing on the fundamentals first...",
        "Let's break this down into smaller, manageable pieces...",
        "I notice you're exploring this topic - that's excellent! Here's my suggestion...",
        "That's a challenging concept! Let me guide you through it with some questions...",
        "Great progress! To take this further, you might want to consider...",
        "I understand this can be confusing. Let's approach it from a different angle...",
      ];

      // Simple context-aware responses
      let response = responses[Math.floor(Math.random() * responses.length)];
      
      if (message.toLowerCase().includes("help")) {
        response = "I'm here to help! What specific topic or concept would you like to explore together?";
      } else if (message.toLowerCase().includes("game")) {
        response = "Games are a fantastic way to learn! I'd recommend starting with Speed Quiz to build quick recall, then try Memory Match to strengthen your retention. Which subject interests you most?";
      } else if (message.toLowerCase().includes("subject")) {
        response = "Choosing the right subject depends on your goals! What grade level are you working on, and what areas do you find most challenging?";
      } else if (message.toLowerCase().includes("motivation") || message.toLowerCase().includes("stuck")) {
        response = "I believe in you! Learning takes time and persistence. Remember, every expert was once a beginner. What small step can you take right now to move forward?";
      } else if (context?.includes("dashboard")) {
        response = "I see you're on your dashboard! Your progress looks great. Would you like me to suggest what to focus on next based on your recent activity?";
      } else if (context?.includes("games")) {
        response = "The games here are designed to make learning fun! Each one targets different skills. Would you like recommendations based on your current subjects?";
      } else if (context?.includes("subjects")) {
        response = "Subject mastery comes from consistent practice! I can help you create a study plan or explain concepts you're finding difficult. What would be most helpful?";
      }

      res.json({ 
        response,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("AI chat error:", error);
      res.status(400).json({ 
        error: "Invalid request",
        message: "Please provide a valid message for Luna to respond to."
      });
    }
  });

  // AI Tutor routes (for the main tutoring interface)
  app.post("/api/ai/tutor", async (req, res) => {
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

  // Update user profile
  app.put("/api/auth/profile", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    try {
      const { name, grade, subjects, darkMode, avatarCharacter } = req.body;
      await storage.updateUser(userId, { name, grade, subjects, darkMode, avatarCharacter });
      res.json({ message: "Profile updated successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Avatar upload endpoint
  app.post("/api/avatars/upload", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    try {
      const { ObjectStorageService } = await import("./objectStorage");
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getAvatarUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate upload URL" });
    }
  });

  // Update user avatar
  app.put("/api/auth/avatar", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    try {
      const { avatarUrl } = req.body;
      
      // Normalize the avatar URL
      const { ObjectStorageService } = await import("./objectStorage");
      const objectStorageService = new ObjectStorageService();
      const normalizedPath = objectStorageService.normalizeAvatarPath(avatarUrl);
      
      await storage.updateUser(userId, { avatar: normalizedPath });
      res.json({ message: "Avatar updated successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update avatar" });
    }
  });

  // Serve avatar files
  app.get("/avatars/:avatarPath(*)", async (req, res) => {
    try {
      const { ObjectStorageService } = await import("./objectStorage");
      const objectStorageService = new ObjectStorageService();
      const avatarFile = await objectStorageService.getAvatarFile(req.path);
      objectStorageService.downloadObject(avatarFile, res);
    } catch (error) {
      console.error("Avatar file error:", error);
      return res.sendStatus(404);
    }
  });

  // Enhanced signup endpoint with account types
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const { 
        username, password, name, grade, accountType, userRole,
        familyName, schoolName, className, classCode 
      } = req.body;

      // Check if username exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      // Generate unique codes for teachers
      const generateCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();

      // Create user with account type
      const userData: any = {
        username,
        password,
        name,
        grade,
        accountType: accountType || 'personal',
        userRole: userRole || 'student',
        subjects: [],
        xp: 0,
        streak: 0,
        coins: 0,
        badges: [],
        darkMode: false,
      };

      let schoolId = null;
      let classId = null;

      // Handle school account creation
      if (accountType === 'school') {
        if (userRole === 'teacher') {
          // Create school if provided
          if (schoolName) {
            const school = await storage.createSchool({
              name: schoolName,
              adminUserId: '', // Will update after user creation
              schoolCode: generateCode(),
            });
            schoolId = school.id;
            userData.schoolId = schoolId;
          }

          // Create class if provided
          if (className && schoolId) {
            const classData = {
              teacherId: '', // Will update after user creation
              schoolId,
              className,
              classCode: generateCode(),
              gradeLevel: grade,
              subject: 'General',
              maxStudents: 30,
              isActive: true,
            };
            const newClass = await storage.createClass(classData);
            classId = newClass.id;
          }
        } else if (userRole === 'student' && classCode) {
          // Find class by code
          const existingClass = await storage.getClassByCode(classCode);
          if (existingClass) {
            userData.schoolId = existingClass.schoolId;
            userData.classCode = classCode;
            classId = existingClass.id;
          }
        }
      }

      // Handle family account creation
      if (accountType === 'family' && userRole === 'parent') {
        userData.userRole = 'parent';
      }

      const user = await storage.createUser(userData);

      // Update school admin if teacher created school
      if (schoolId && userRole === 'teacher') {
        await storage.updateSchool(schoolId, { adminUserId: user.id });
      }

      // Update class teacher if teacher created class
      if (classId && userRole === 'teacher') {
        await storage.updateClass(classId, { teacherId: user.id });
      }

      // Enroll student in class
      if (classId && userRole === 'student') {
        await storage.enrollStudentInClass({
          classId,
          studentId: user.id,
          isActive: true,
        });
      }

      // Create family account if family type
      if (accountType === 'family' && familyName) {
        await storage.createFamilyAccount({
          parentUserId: user.id,
          familyName,
          maxChildren: 5,
        });
      }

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
      res.json({ 
        user: { ...user, password: undefined },
        classCode: userRole === 'teacher' && classId ? (await storage.getClass(classId))?.classCode : undefined
      });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Signup failed" });
    }
  });

  // Live Games API endpoints
  app.post("/api/live-games", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const user = await storage.getUser(userId);
      if (!user || user.userRole !== 'teacher') {
        return res.status(403).json({ message: "Only teachers can create live games" });
      }

      const { gameType, title, subject, questions, settings, classId } = req.body;
      const gameCode = Math.random().toString(36).substring(2, 8).toUpperCase();

      const liveGame = await storage.createLiveGame({
        teacherId: userId,
        classId: classId || null,
        gameCode,
        gameType,
        title,
        subject,
        questions,
        settings,
        status: 'waiting',
      });

      res.json({ liveGame, gameCode });
    } catch (error) {
      res.status(500).json({ message: "Failed to create live game" });
    }
  });

  app.post("/api/live-games/join", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const { gameCode } = req.body;
      const liveGame = await storage.getLiveGameByCode(gameCode);
      
      if (!liveGame) {
        return res.status(404).json({ message: "Game not found" });
      }

      if (liveGame.status === 'completed') {
        return res.status(400).json({ message: "Game has already ended" });
      }

      const participant = await storage.joinLiveGame({
        liveGameId: liveGame.id,
        studentId: userId,
        score: 0,
        answers: [],
      });

      res.json({ liveGame, participant });
    } catch (error) {
      res.status(500).json({ message: "Failed to join game" });
    }
  });

  app.get("/api/live-games/:gameId", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const { gameId } = req.params;
      const liveGame = await storage.getLiveGame(gameId);
      
      if (!liveGame) {
        return res.status(404).json({ message: "Game not found" });
      }

      const participants = await storage.getLiveGameParticipants(gameId);
      res.json({ liveGame, participants });
    } catch (error) {
      res.status(500).json({ message: "Failed to get live game" });
    }
  });

  app.post("/api/live-games/:gameId/start", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const { gameId } = req.params;
      const liveGame = await storage.getLiveGame(gameId);
      
      if (!liveGame || liveGame.teacherId !== userId) {
        return res.status(403).json({ message: "Only the teacher can start the game" });
      }

      const updatedGame = await storage.updateLiveGame(gameId, {
        status: 'active',
        startedAt: new Date(),
      });

      res.json({ liveGame: updatedGame });
    } catch (error) {
      res.status(500).json({ message: "Failed to start game" });
    }
  });

  // Class management endpoints
  app.get("/api/classes/my", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      let classes = [];
      if (user.userRole === 'teacher') {
        classes = await storage.getClassesByTeacher(userId);
      } else if (user.userRole === 'student') {
        classes = await storage.getClassesByStudent(userId);
      }

      res.json({ classes });
    } catch (error) {
      res.status(500).json({ message: "Failed to get classes" });
    }
  });

  app.get("/api/classes/:classId/students", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const { classId } = req.params;
      const students = await storage.getStudentsByClass(classId);
      res.json({ students });
    } catch (error) {
      res.status(500).json({ message: "Failed to get students" });
    }
  });

  // Placement test submission route
  app.post("/api/placement-test/submit", async (req, res) => {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const { subject, questions, answers, score, totalQuestions, suggestedLevel } = req.body;
      
      // Calculate XP reward based on performance
      const baseXP = 50;
      const bonusXP = Math.floor((score / totalQuestions) * 100);
      const xpEarned = baseXP + bonusXP;
      
      // Find the subject ID
      const subjects = await storage.getAllSubjects();
      const subjectData = subjects.find(s => s.name === subject);
      if (!subjectData) {
        return res.status(400).json({ message: "Invalid subject" });
      }

      // Save placement test result
      const placementTest = await storage.createPlacementTest({
        userId,
        subjectId: subjectData.id,
        questions,
        answers,
        score,
        totalQuestions,
        suggestedLevel,
      });

      // Update user progress for this subject
      let userProgress = await storage.getUserProgress(userId, subjectData.id);
      if (!userProgress) {
        // Create new progress record
        userProgress = await storage.createUserProgress({
          userId,
          subjectId: subjectData.id,
          level: 1,
          progress: 0,
          xp: xpEarned,
          completedTopics: [],
          completedLessons: [],
          dailyLessonsCompleted: 0,
          placementTestCompleted: true,
          suggestedLevel,
        });
      } else {
        // Update existing progress
        await storage.updateUserProgress(userProgress.id, {
          placementTestCompleted: true,
          suggestedLevel,
          xp: userProgress.xp + xpEarned,
        });
      }

      res.json({
        score,
        totalQuestions,
        suggestedLevel,
        xpEarned,
        placementTest,
      });
    } catch (error) {
      console.error("Error submitting placement test:", error);
      res.status(500).json({ message: error instanceof Error ? error.message : "Server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
