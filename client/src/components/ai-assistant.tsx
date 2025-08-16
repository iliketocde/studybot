import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Bot, X, Send, Lightbulb, MessageCircle, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface AIAssistantProps {
  currentPage?: string;
  context?: string;
  suggestions?: boolean;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export function AIAssistant({ currentPage = "general", context = "", suggestions = true }: AIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  // Don't show floating AI assistant on the AI tutor page
  if (currentPage === "ai-tutor") {
    return null;
  }
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const { toast } = useToast();

  // Get user settings for AI suggestions
  const { data: settingsData } = useQuery({
    queryKey: ["/api/user/settings"],
    retry: false,
  });

  const aiSuggestionsEnabled = settingsData && typeof settingsData === 'object' && 'aiSuggestions' in settingsData ? settingsData.aiSuggestions !== false : true;

  // AI chat mutation
  const chatMutation = useMutation({
    mutationFn: async ({ message, context }: { message: string; context: string }) => {
      const response = await apiRequest("POST", "/api/ai/chat", {
        message,
        context: `Page: ${currentPage}. Context: ${context}`,
        conversationHistory: messages.slice(-5) // Last 5 messages for context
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
        title: "AI Assistant Error",
        description: "Luna is having trouble right now. Please try again.",
        variant: "destructive",
      });
      setIsTyping(false);
    }
  });

  // Initialize with welcome message
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMessage: Message = {
        id: "welcome",
        role: "assistant",
        content: `Hi! I'm Luna, your AI learning assistant! 🌙\n\nI'm here to help you with your studies. I can:\n• Answer questions about any subject\n• Help you understand difficult concepts\n• Give study tips and strategies\n• Provide encouragement when you're stuck\n\nWhat would you like to learn about today?`,
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    }
  }, []);

  // Auto-suggestions based on page context
  useEffect(() => {
    if (!aiSuggestionsEnabled || !suggestions) return;

    const suggestionsTimer = setTimeout(() => {
      if (currentPage === "games" && !isOpen) {
        showSuggestion("I notice you're looking at games! Want some tips on which game might help with your current subjects?");
      } else if (currentPage === "subjects" && !isOpen) {
        showSuggestion("Need help choosing what to study next? I can suggest subjects based on your progress!");
      } else if (currentPage === "dashboard" && !isOpen) {
        showSuggestion("Ready to learn something new today? I can recommend your next study session!");
      }
    }, 30000); // Show suggestion after 30 seconds

    return () => clearTimeout(suggestionsTimer);
  }, [currentPage, aiSuggestionsEnabled, suggestions, isOpen]);

  const showSuggestion = (suggestion: string) => {
    toast({
      title: "💡 Luna suggests",
      description: suggestion,
      action: (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsOpen(true)}
          data-testid="luna-suggestion-button"
        >
          Chat with Luna
        </Button>
      ),
    });
  };

  const handleSendMessage = () => {
    if (!inputValue.trim() || chatMutation.isPending) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);
    
    const messageToSend = inputValue;
    setInputValue("");
    
    chatMutation.mutate({
      message: messageToSend,
      context: context
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickSuggestions = [
    "Help me choose a study topic",
    "Explain this concept simply",
    "Give me motivation to study",
    "What should I focus on next?"
  ];

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 right-4 w-14 h-14 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-lg z-40"
        data-testid="luna-chat-button"
      >
        <Bot className="w-6 h-6 text-white" />
      </Button>
    );
  }

  return (
    <div className="fixed bottom-20 right-4 w-80 h-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 rounded-t-xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-white">Luna</h3>
            <p className="text-xs text-white opacity-80">AI Learning Assistant</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsOpen(false)}
          className="text-white hover:bg-white hover:bg-opacity-20"
          data-testid="luna-close-button"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] p-3 rounded-lg ${
                message.role === "user"
                  ? "bg-purple-500 text-white"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              }`}
              data-testid={`message-${message.role}`}
            >
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              <p className="text-xs opacity-70 mt-1">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Suggestions */}
      {messages.length <= 1 && (
        <div className="p-2">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Quick suggestions:</p>
          <div className="grid grid-cols-2 gap-1">
            {quickSuggestions.map((suggestion, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                className="text-xs h-7"
                onClick={() => {
                  setInputValue(suggestion);
                  handleSendMessage();
                }}
                data-testid={`suggestion-${index}`}
              >
                {suggestion}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex space-x-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask Luna anything..."
            className="flex-1"
            disabled={chatMutation.isPending}
            data-testid="luna-input"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || chatMutation.isPending}
            size="sm"
            data-testid="luna-send-button"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}