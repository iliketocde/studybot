import { useState } from "react";
import { SpeedQuiz } from "./games/SpeedQuiz";
import { MemoryMatch } from "./games/MemoryMatch";
import { TowerDefense } from "./games/TowerDefense";
import { GuessThePicture } from "./games/GuessThePicture";
import { StreakSaver } from "./games/StreakSaver";
import { AdvancedMathChallenge } from "./games/AdvancedMathChallenge";
import { PhysicsSimulator } from "./games/PhysicsSimulator";
import { AIWordBuilder } from "./games/AIWordBuilder";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface GameRouterProps {
  gameId: string | null;
  onBack: () => void;
  currentStreak?: number;
}

export function GameRouter({ gameId, onBack, currentStreak = 5 }: GameRouterProps) {
  const { toast } = useToast();

  const handleGameEnd = async (score: number, xpEarned: number, streakSaved?: boolean) => {
    try {
      // Create a study session to record the game completion and award XP
      await apiRequest('POST', '/api/study-sessions', {
        duration: 5, // Default game duration in minutes
        xpGained: xpEarned,
        coinsEarned: Math.floor(xpEarned / 10), // Convert some XP to coins
        sessionType: 'game',
        lessonsCompleted: 0,
        streakMaintained: streakSaved !== false
      });

      // Invalidate user auth cache to refresh XP display
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      queryClient.invalidateQueries({ queryKey: ["/api/study-sessions"] });

      // Show success toast with XP celebration
      toast({
        title: "Game Complete! 🎉",
        description: `You earned ${score} points and ${xpEarned} XP! Keep learning to level up!`,
      });

      // Special message for streak saver
      if (streakSaved !== undefined) {
        setTimeout(() => {
          toast({
            title: streakSaved ? "Streak Saved! 🔥" : "Streak Lost 💔",
            description: streakSaved 
              ? "Your learning streak continues! Amazing work!" 
              : "Start a new streak tomorrow!",
            variant: streakSaved ? "default" : "destructive",
          });
        }, 1000);
      }

      // Navigate back after delay
      setTimeout(() => {
        onBack();
      }, 2500);

    } catch (error) {
      console.error('Failed to save game result:', error);
      toast({
        title: "Game Complete!",
        description: `You earned ${score} points and ${xpEarned} XP!`,
      });
    }
  };

  // Render appropriate game component
  switch (gameId) {
    case 'speed-quiz':
      return (
        <SpeedQuiz 
          onGameEnd={handleGameEnd}
          onBack={onBack}
        />
      );
    
    case 'memory-match':
      return (
        <MemoryMatch 
          onGameEnd={handleGameEnd}
          onBack={onBack}
        />
      );
    
    case 'tower-defense':
      return (
        <TowerDefense 
          onGameEnd={handleGameEnd}
          onBack={onBack}
        />
      );
    
    case 'guess-picture':
      return (
        <GuessThePicture 
          onGameEnd={handleGameEnd}
          onBack={onBack}
        />
      );
    
    case 'streak-saver':
      return (
        <StreakSaver 
          onGameEnd={(score, xp, saved) => handleGameEnd(score, xp, saved)}
          onBack={onBack}
          currentStreak={currentStreak}
        />
      );
    
    case 'advanced-math-challenge':
      return (
        <AdvancedMathChallenge 
          onGameEnd={handleGameEnd}
          onBack={onBack}
        />
      );
    
    case 'physics-simulator':
      return (
        <PhysicsSimulator 
          onGameEnd={handleGameEnd}
          onBack={onBack}
        />
      );
    
    case 'ai-word-builder':
      return (
        <AIWordBuilder 
          onGameEnd={handleGameEnd}
          onBack={onBack}
        />
      );
    
    default:
      return null;
  }
}