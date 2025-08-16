import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, Zap, Target, BookOpen, Flame } from "lucide-react";

interface Reward {
  id: string;
  type: 'streak' | 'xp' | 'level' | 'achievement' | 'completion';
  emoji: string;
  title: string;
  description: string;
  value: number;
  unlocked: boolean;
}

interface ProgressRewardsProps {
  userXP: number;
  userLevel: number;
  streak: number;
  completedActivities: number;
  onRewardClaim?: (reward: Reward) => void;
}

const REWARD_SYSTEM: Reward[] = [
  // Streak Rewards
  { id: 'streak_3', type: 'streak', emoji: '🔥', title: 'First Spark', description: '3 day learning streak', value: 3, unlocked: false },
  { id: 'streak_7', type: 'streak', emoji: '🔥🔥', title: 'Week Warrior', description: '7 day learning streak', value: 7, unlocked: false },
  { id: 'streak_14', type: 'streak', emoji: '🔥🔥🔥', title: 'Two Week Champion', description: '14 day learning streak', value: 14, unlocked: false },
  { id: 'streak_30', type: 'streak', emoji: '🎯', title: 'Monthly Master', description: '30 day learning streak', value: 30, unlocked: false },

  // XP Milestones
  { id: 'xp_100', type: 'xp', emoji: '⭐', title: 'Rising Star', description: 'Earn 100 XP', value: 100, unlocked: false },
  { id: 'xp_500', type: 'xp', emoji: '🌟', title: 'Bright Learner', description: 'Earn 500 XP', value: 500, unlocked: false },
  { id: 'xp_1000', type: 'xp', emoji: '💫', title: 'XP Collector', description: 'Earn 1000 XP', value: 1000, unlocked: false },
  { id: 'xp_2500', type: 'xp', emoji: '✨', title: 'Knowledge Seeker', description: 'Earn 2500 XP', value: 2500, unlocked: false },

  // Level Rewards
  { id: 'level_5', type: 'level', emoji: '🏆', title: 'Bronze Learner', description: 'Reach Level 5', value: 5, unlocked: false },
  { id: 'level_10', type: 'level', emoji: '🥈', title: 'Silver Scholar', description: 'Reach Level 10', value: 10, unlocked: false },
  { id: 'level_15', type: 'level', emoji: '🥇', title: 'Gold Graduate', description: 'Reach Level 15', value: 15, unlocked: false },
  { id: 'level_20', type: 'level', emoji: '💎', title: 'Diamond Mind', description: 'Reach Level 20', value: 20, unlocked: false },

  // Achievement Rewards
  { id: 'complete_10', type: 'completion', emoji: '📚', title: 'Study Buddy', description: 'Complete 10 activities', value: 10, unlocked: false },
  { id: 'complete_25', type: 'completion', emoji: '🎓', title: 'Dedicated Student', description: 'Complete 25 activities', value: 25, unlocked: false },
  { id: 'complete_50', type: 'completion', emoji: '🧠', title: 'Learning Machine', description: 'Complete 50 activities', value: 50, unlocked: false },
  { id: 'complete_100', type: 'completion', emoji: '🏅', title: 'Study Champion', description: 'Complete 100 activities', value: 100, unlocked: false },
];

export function ProgressRewards({ userXP, userLevel, streak, completedActivities, onRewardClaim }: ProgressRewardsProps) {
  const [rewards, setRewards] = useState<Reward[]>(REWARD_SYSTEM);
  const [newlyUnlocked, setNewlyUnlocked] = useState<Reward[]>([]);

  useEffect(() => {
    const updatedRewards = rewards.map(reward => {
      const wasUnlocked = reward.unlocked;
      let shouldUnlock = false;

      switch (reward.type) {
        case 'streak':
          shouldUnlock = streak >= reward.value;
          break;
        case 'xp':
          shouldUnlock = userXP >= reward.value;
          break;
        case 'level':
          shouldUnlock = userLevel >= reward.value;
          break;
        case 'completion':
          shouldUnlock = completedActivities >= reward.value;
          break;
      }

      if (shouldUnlock && !wasUnlocked) {
        const unlockedReward = { ...reward, unlocked: true };
        setNewlyUnlocked(prev => [...prev, unlockedReward]);
        onRewardClaim?.(unlockedReward);
        return unlockedReward;
      }

      return { ...reward, unlocked: shouldUnlock };
    });

    setRewards(updatedRewards);
  }, [userXP, userLevel, streak, completedActivities]);

  // Clear newly unlocked after showing animation
  useEffect(() => {
    if (newlyUnlocked.length > 0) {
      const timer = setTimeout(() => {
        setNewlyUnlocked([]);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [newlyUnlocked]);

  const getRewardIcon = (type: string) => {
    switch (type) {
      case 'streak': return <Flame className="w-4 h-4" />;
      case 'xp': return <Star className="w-4 h-4" />;
      case 'level': return <Trophy className="w-4 h-4" />;
      case 'completion': return <BookOpen className="w-4 h-4" />;
      default: return <Target className="w-4 h-4" />;
    }
  };

  const getProgressToNext = (type: string) => {
    const typeRewards = rewards.filter(r => r.type === type && !r.unlocked);
    if (typeRewards.length === 0) return null;

    const nextReward = typeRewards.sort((a, b) => a.value - b.value)[0];
    let currentValue = 0;

    switch (type) {
      case 'streak':
        currentValue = streak;
        break;
      case 'xp':
        currentValue = userXP;
        break;
      case 'level':
        currentValue = userLevel;
        break;
      case 'completion':
        currentValue = completedActivities;
        break;
    }

    const progress = (currentValue / nextReward.value) * 100;
    return { nextReward, progress: Math.min(progress, 100), currentValue };
  };

  const categories = [
    { type: 'streak', title: 'Daily Streak', icon: <Flame className="w-5 h-5" />, color: 'from-orange-500 to-red-500' },
    { type: 'xp', title: 'Experience Points', icon: <Star className="w-5 h-5" />, color: 'from-yellow-500 to-orange-500' },
    { type: 'level', title: 'Level Progress', icon: <Trophy className="w-5 h-5" />, color: 'from-purple-500 to-pink-500' },
    { type: 'completion', title: 'Activities Completed', icon: <BookOpen className="w-5 h-5" />, color: 'from-green-500 to-blue-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Newly Unlocked Rewards Animation */}
      {newlyUnlocked.map((reward, index) => (
        <motion.div
          key={reward.id}
          initial={{ scale: 0, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0, opacity: 0, y: -50 }}
          transition={{ delay: index * 0.2, duration: 0.5, type: "spring" }}
          className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50"
        >
          <Card className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-2xl border-4 border-yellow-300">
            <CardContent className="p-6 text-center">
              <motion.div
                animate={{ rotate: [0, -10, 10, -10, 0] }}
                transition={{ duration: 0.5, repeat: 2 }}
                className="text-6xl mb-3"
              >
                {reward.emoji}
              </motion.div>
              <h3 className="text-2xl font-bold mb-2">Reward Unlocked!</h3>
              <h4 className="text-lg font-semibold mb-1">{reward.title}</h4>
              <p className="text-sm opacity-90">{reward.description}</p>
            </CardContent>
          </Card>
        </motion.div>
      ))}

      {/* Progress Cards */}
      <div className="grid gap-4">
        {categories.map((category) => {
          const progressData = getProgressToNext(category.type);
          const categoryRewards = rewards.filter(r => r.type === category.type);
          const unlockedCount = categoryRewards.filter(r => r.unlocked).length;

          return (
            <motion.div
              key={category.type}
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className={`p-2 rounded-lg bg-gradient-to-r ${category.color} text-white`}>
                        {category.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800 dark:text-white">{category.title}</h3>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {unlockedCount} of {categoryRewards.length} rewards unlocked
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary">
                      {unlockedCount}/{categoryRewards.length}
                    </Badge>
                  </div>

                  {progressData && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Next: {progressData.nextReward.title}</span>
                        <span className="font-semibold">
                          {progressData.currentValue} / {progressData.nextReward.value}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <motion.div
                          className={`h-2 rounded-full bg-gradient-to-r ${category.color}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${progressData.progress}%` }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                        />
                      </div>
                      <div className="flex items-center space-x-1 text-xs text-gray-600 dark:text-gray-400">
                        <span>{progressData.nextReward.emoji}</span>
                        <span>{progressData.nextReward.description}</span>
                      </div>
                    </div>
                  )}

                  {!progressData && unlockedCount === categoryRewards.length && (
                    <div className="text-center text-green-600 dark:text-green-400 text-sm font-medium">
                      🎉 All rewards unlocked!
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* All Rewards Grid */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white">All Rewards</h3>
        <div className="grid grid-cols-2 gap-3">
          {rewards.map((reward) => (
            <motion.div
              key={reward.id}
              whileHover={{ scale: reward.unlocked ? 1.05 : 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <Card className={`${reward.unlocked ? 'bg-green-50 dark:bg-green-900/20 border-green-200' : 'bg-gray-50 dark:bg-gray-800/50'}`}>
                <CardContent className="p-3 text-center">
                  <div className={`text-2xl mb-2 ${reward.unlocked ? '' : 'grayscale opacity-50'}`}>
                    {reward.emoji}
                  </div>
                  <h4 className={`text-sm font-medium mb-1 ${reward.unlocked ? 'text-green-800 dark:text-green-200' : 'text-gray-600 dark:text-gray-400'}`}>
                    {reward.title}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mb-2">
                    {reward.description}
                  </p>
                  {reward.unlocked && (
                    <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                      <Zap className="w-3 h-3 mr-1" />
                      Unlocked
                    </Badge>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}