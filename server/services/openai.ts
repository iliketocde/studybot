import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface AiTutorResponse {
  message: string;
  suggestions?: string[];
  followUpQuestions?: string[];
  type: 'explanation' | 'hint' | 'question' | 'encouragement';
}

export interface StudyMaterial {
  summary: string;
  keyPoints: string[];
  practiceQuestions: string[];
}

export async function generateTutorResponse(
  userMessage: string,
  subject: string,
  grade: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<AiTutorResponse> {
  try {
    const systemPrompt = `You are an AI tutor for a ${grade} student learning ${subject}. Use the Socratic method - guide learning through questions rather than giving direct answers. Be encouraging, patient, and age-appropriate. Respond with JSON in this format: { "message": string, "suggestions": string[], "followUpQuestions": string[], "type": "explanation" | "hint" | "question" | "encouragement" }`;

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...conversationHistory.slice(-10), // Keep last 10 messages for context
      { role: 'user' as const, content: userMessage }
    ];

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages,
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      message: result.message || "I'm here to help you learn! What would you like to explore?",
      suggestions: result.suggestions || [],
      followUpQuestions: result.followUpQuestions || [],
      type: result.type || 'question'
    };
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error("I'm having trouble connecting right now. Please try again in a moment.");
  }
}

export async function generateStudyMaterial(
  topic: string,
  subject: string,
  grade: string
): Promise<StudyMaterial> {
  try {
    const prompt = `Create study material for a ${grade} student learning about "${topic}" in ${subject}. Include a clear summary, key points to remember, and practice questions. Respond with JSON in this format: { "summary": string, "keyPoints": string[], "practiceQuestions": string[] }`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.5,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      summary: result.summary || `Study material for ${topic}`,
      keyPoints: result.keyPoints || [],
      practiceQuestions: result.practiceQuestions || []
    };
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error("Failed to generate study material. Please try again.");
  }
}

export async function generateFlashcards(
  topic: string,
  subject: string,
  grade: string,
  count: number = 5
): Promise<Array<{ question: string; answer: string }>> {
  try {
    const prompt = `Create ${count} flashcards for a ${grade} student studying "${topic}" in ${subject}. Each flashcard should have a question and answer. Respond with JSON in this format: { "flashcards": [{ "question": string, "answer": string }] }`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.6,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return result.flashcards || [];
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error("Failed to generate flashcards. Please try again.");
  }
}
