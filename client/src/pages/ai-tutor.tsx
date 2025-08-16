import { useState } from "react";
import { BottomNavigation } from "@/components/bottom-navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Send, Sparkles, BookOpen, Brain, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { LunaMascot, LunaHelper } from "@/components/luna-mascot";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function AITutor() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const { toast } = useToast();

  // Get user data for personalized suggestions
  const { data: userData } = useQuery({
    queryKey: ["/api/auth/me"],
    retry: false,
  });

  // AI chat mutation
  const chatMutation = useMutation({
    mutationFn: async ({ message }: { message: string }) => {
      const response = await apiRequest("POST", "/api/ai/chat", {
        message,
        context: "AI Tutor - Full conversation mode",
        conversationHistory: messages.slice(-5)
      });
      return response.json();
    },
    onSuccess: (data) => {
      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: "assistant", 
        content: data.response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);
    },
    onError: (error) => {
      toast({
        title: "Luna is having trouble",
        description: "Please try again in a moment.",
        variant: "destructive",
      });
      setIsTyping(false);
    }
  });

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    chatMutation.mutate({ message: inputValue });
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
    handleSendMessage();
  };

  const suggestions = [
    "Help me understand algebra",
    "Explain photosynthesis",
    "Give me study tips",
    "Create a quiz for me"
  ];

  return (
    <div className="mobile-container h-screen flex flex-col">
      {/* Status Bar */}
      <div className="status-bar">
        <span>9:41</span>
        <span>StudyQuest</span>
        <span>🔋 📶</span>
      </div>

      {/* Full Screen Chat Interface */}
      <div className="flex-1 flex flex-col bg-gradient-to-br from-purple-600 via-purple-700 to-purple-800 pt-12">
        
        {/* Header */}
        <div className="px-6 py-4 text-white">
          <div className="text-center">
            <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-3">
              <Sparkles className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold mb-1">Luna</h1>
            <p className="text-purple-100 text-sm">Your AI Learning Assistant</p>
          </div>
        </div>

        {/* Chat Messages Area */}
        <div className="flex-1 bg-white dark:bg-gray-900 rounded-t-3xl p-6 overflow-hidden flex flex-col">
          
          {/* Welcome State or Messages */}
          {messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              {/* Luna Mascot */}
              <div className="mb-6">
                <LunaMascot 
                  mood="happy" 
                  size="large" 
                  position="inline"
                  interactive={true}
                  context="welcome"
                />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">
                Hi! I'm Luna, your AI tutor
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-8 max-w-sm">
                I'm here to help you learn and understand any subject. What would you like to explore today?
              </p>
              
              {/* Quick Suggestions */}
              <div className="grid grid-cols-2 gap-3 w-full max-w-sm mb-6">
                {suggestions.map((suggestion, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    className="text-xs p-3 h-auto border-purple-200 hover:bg-purple-50 dark:border-purple-700 dark:hover:bg-purple-900"
                    onClick={() => handleSuggestionClick(suggestion)}
                    data-testid={`suggestion-${index}`}
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[280px] p-3 rounded-2xl ${
                      message.role === "user"
                        ? "bg-gradient-to-r from-purple-500 to-purple-600 text-white"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-white"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-2xl">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-75"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Input Area */}
          <div className="flex items-center space-x-3 bg-gray-50 dark:bg-gray-800 rounded-full p-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask me anything..."
              className="flex-1 border-0 bg-transparent focus-visible:ring-0 placeholder:text-gray-500"
              onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
              data-testid="input-message"
            />
            <Button
              size="sm"
              className="rounded-full w-10 h-10 p-0 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isTyping}
              data-testid="button-send"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}