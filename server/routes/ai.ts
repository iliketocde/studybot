import { Router } from "express";
import { z } from "zod";

const router = Router();

// Mock AI chat endpoint (replace with actual OpenAI integration)
const chatSchema = z.object({
  message: z.string(),
  context: z.string().optional(),
  conversationHistory: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    content: z.string()
  })).optional()
});

router.post("/chat", async (req, res) => {
  try {
    const { message, context, conversationHistory } = chatSchema.parse(req.body);
    
    // Mock AI responses (replace with actual OpenAI API call)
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

export { router as aiRouter };