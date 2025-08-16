import { BottomNavigation } from "@/components/bottom-navigation";
import { AIAssistant } from "@/components/ai-assistant";
import { ChatInterface } from "@/components/chat-interface";
import { Bot } from "lucide-react";

export default function AITutor() {
  return (
    <div className="mobile-container">
      {/* Status Bar */}
      <div className="status-bar">
        <span>9:41</span>
        <span>StudyQuest</span>
        <span>🔋 📶</span>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-primary-500 to-indigo-600 content-safe-wide text-white page-header">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">AI Assistant</h1>
            <p className="text-sm opacity-90">Your personal learning companion</p>
          </div>
          <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            <Bot className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Chat Interface */}
      <div className="page-content">
        <ChatInterface
          subject="General"
          onSuggestionClick={(suggestion) => {
            console.log("Suggestion clicked:", suggestion);
          }}
        />
      </div>

      <BottomNavigation />
      <AIAssistant currentPage="ai-tutor" context="User in AI tutor section for extended learning conversations" suggestions={false} />
    </div>
  );
}
