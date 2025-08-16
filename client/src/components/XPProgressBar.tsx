import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Zap, Star, Trophy } from "lucide-react";
import { motion } from "framer-motion";
import { getLevelInfo, getLevelTitle, getProgressMessage, type LevelInfo } from "@/utils/xpSystem";

interface XPProgressBarProps {
  currentXP: number;
  className?: string;
  showTitle?: boolean;
  showProgress?: boolean;
  size?: "sm" | "md" | "lg";
}

export function XPProgressBar({ 
  currentXP, 
  className = "", 
  showTitle = true, 
  showProgress = true,
  size = "md" 
}: XPProgressBarProps) {
  const levelInfo: LevelInfo = getLevelInfo(currentXP);
  const levelTitle = getLevelTitle(levelInfo.currentLevel);
  const progressMessage = getProgressMessage(levelInfo);

  const sizeClasses = {
    sm: "h-2",
    md: "h-3", 
    lg: "h-4"
  };

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6"
  };

  const textSizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg"
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Level Info Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0">
            <Star className={`${iconSizes[size]} mr-1`} />
            Level {levelInfo.currentLevel}
          </Badge>
          {showTitle && (
            <span className={`font-medium text-gray-600 dark:text-gray-300 ${textSizes[size]}`}>
              {levelTitle}
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-1 text-gray-500 dark:text-gray-400">
          <Zap className={iconSizes[size]} />
          <span className={`font-bold ${textSizes[size]}`}>
            {levelInfo.currentXP.toLocaleString()} XP
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="origin-left"
        >
          <Progress 
            value={levelInfo.progressPercentage} 
            className={`${sizeClasses[size]} bg-gray-200 dark:bg-gray-700`}
          />
        </motion.div>
        
        {/* XP Details */}
        <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400">
          <span>
            {levelInfo.totalXPForCurrentLevel.toLocaleString()} / {levelInfo.xpForNextLevel.toLocaleString()} XP
          </span>
          <span className="flex items-center space-x-1">
            <Trophy className="w-3 h-3" />
            <span>{levelInfo.xpNeededForNext.toLocaleString()} to next level</span>
          </span>
        </div>
      </div>

      {/* Progress Message */}
      {showProgress && (
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-sm text-gray-600 dark:text-gray-300 text-center bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-2"
        >
          {progressMessage}
        </motion.p>
      )}
    </div>
  );
}