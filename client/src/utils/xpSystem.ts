/**
 * XP and Leveling System
 * Handles level calculations, XP requirements, and progress tracking
 */

export interface LevelInfo {
  currentLevel: number;
  currentXP: number;
  xpForNextLevel: number;
  xpNeededForNext: number;
  progressPercentage: number;
  totalXPForCurrentLevel: number;
}

export interface XPReward {
  type: 'game' | 'lesson' | 'quiz' | 'streak' | 'achievement';
  baseAmount: number;
  multiplier?: number;
}

// XP requirements for each level (exponential growth)
export function calculateXPRequiredForLevel(level: number): number {
  if (level <= 1) return 0;
  // Formula: 100 * (level - 1) * 1.2^(level - 1)
  return Math.floor(100 * (level - 1) * Math.pow(1.2, level - 1));
}

// Calculate total XP needed to reach a specific level
export function calculateTotalXPForLevel(level: number): number {
  let totalXP = 0;
  for (let i = 2; i <= level; i++) {
    totalXP += calculateXPRequiredForLevel(i);
  }
  return totalXP;
}

// Get current level and progress information
export function getLevelInfo(currentXP: number): LevelInfo {
  let level = 1;
  let totalXPUsed = 0;
  
  // Find current level
  while (true) {
    const xpForNextLevel = calculateXPRequiredForLevel(level + 1);
    if (totalXPUsed + xpForNextLevel > currentXP) {
      break;
    }
    totalXPUsed += xpForNextLevel;
    level++;
  }
  
  const xpForNextLevel = calculateXPRequiredForLevel(level + 1);
  const currentLevelXP = currentXP - totalXPUsed;
  const xpNeededForNext = xpForNextLevel - currentLevelXP;
  const progressPercentage = Math.floor((currentLevelXP / xpForNextLevel) * 100);
  
  return {
    currentLevel: level,
    currentXP: currentXP,
    xpForNextLevel: xpForNextLevel,
    xpNeededForNext: xpNeededForNext,
    progressPercentage: progressPercentage,
    totalXPForCurrentLevel: currentLevelXP
  };
}

// Calculate XP reward based on activity type and performance
export function calculateXPReward(reward: XPReward): number {
  const { type, baseAmount, multiplier = 1 } = reward;
  
  let finalAmount = baseAmount * multiplier;
  
  // Type-specific bonuses
  switch (type) {
    case 'game':
      // Games can give bonus XP for perfect scores
      break;
    case 'lesson':
      // Lessons give steady XP for completion
      break;
    case 'quiz':
      // Quizzes give more XP for accuracy
      break;
    case 'streak':
      // Streak bonuses increase over time
      finalAmount = Math.floor(finalAmount * (1 + (multiplier || 1) * 0.1));
      break;
    case 'achievement':
      // Achievements give large one-time bonuses
      finalAmount *= 2;
      break;
  }
  
  return Math.floor(finalAmount);
}

// Get level title/rank based on level number
export function getLevelTitle(level: number): string {
  if (level < 5) return "Beginner Explorer";
  if (level < 10) return "Curious Learner";
  if (level < 15) return "Knowledge Seeker";
  if (level < 20) return "Study Champion";
  if (level < 25) return "Learning Master";
  if (level < 30) return "Scholar";
  if (level < 35) return "Academic Hero";
  if (level < 40) return "Knowledge Sage";
  if (level < 50) return "Learning Legend";
  return "Grand Master";
}

// Get encouragement messages based on progress
export function getProgressMessage(levelInfo: LevelInfo): string {
  const { progressPercentage, xpNeededForNext } = levelInfo;
  
  if (progressPercentage >= 90) {
    return `Almost there! Just ${xpNeededForNext} XP to level up!`;
  } else if (progressPercentage >= 75) {
    return `Great progress! ${xpNeededForNext} XP until next level.`;
  } else if (progressPercentage >= 50) {
    return `Halfway to your next level! Keep going!`;
  } else if (progressPercentage >= 25) {
    return `Making steady progress! ${xpNeededForNext} XP to go.`;
  } else {
    return `Just getting started on level ${levelInfo.currentLevel + 1}!`;
  }
}

// Calculate daily/weekly XP goals
export function getDailyXPGoal(currentLevel: number): number {
  // Higher levels have higher daily goals
  return Math.max(50, currentLevel * 10);
}

export function getWeeklyXPGoal(currentLevel: number): number {
  return getDailyXPGoal(currentLevel) * 7;
}