import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Trophy, 
  AlertTriangle, 
  Zap, 
  Target, 
  Brain, 
  Clock,
  Star,
  TrendingUp,
  Award,
  Flame
} from "lucide-react";
import { getAvatarEmoji } from "@/components/AvatarSelector";
import { getThemeForGrade, getEncouragementMessage, getGameStyleForGrade } from "@/utils/gradeThemes";
import type { User } from "@shared/schema";

interface MathProblem {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  category: 'arithmetic' | 'algebra' | 'geometry' | 'calculus' | 'statistics';
  points: number;
  timeLimit: number;
}

interface GameStats {
  totalProblems: number;
  correctAnswers: number;
  streakCount: number;
  maxStreak: number;
  averageTime: number;
  categoryScores: Record<string, { correct: number; total: number }>;
  difficultyProgression: string[];
}

interface AdvancedMathChallengeProps {
  onGameEnd: (score: number, xpEarned: number) => void;
  onBack: () => void;
}

export function AdvancedMathChallenge({ onGameEnd, onBack }: AdvancedMathChallengeProps) {
  const [currentProblem, setCurrentProblem] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [gameStats, setGameStats] = useState<GameStats>({
    totalProblems: 0,
    correctAnswers: 0,
    streakCount: 0,
    maxStreak: 0,
    averageTime: 0,
    categoryScores: {},
    difficultyProgression: []
  });
  const [problemStartTime, setProblemStartTime] = useState(0);
  const [currentDifficulty, setCurrentDifficulty] = useState<'beginner' | 'intermediate' | 'advanced' | 'expert'>('beginner');
  const [powerUps, setPowerUps] = useState({
    skipUsed: false,
    hintUsed: false,
    timeBoostUsed: false
  });
  const [showHint, setShowHint] = useState(false);
  
  // Get user data for avatar and grade-based theming
  const { data: userData } = useQuery({
    queryKey: ["/api/auth/me"],
    retry: false,
  });
  
  const user = userData?.user as User;
  const userGrade = user ? parseInt(user.grade) || 6 : 6;
  const gameStyle = getGameStyleForGrade(userGrade);
  const theme = getThemeForGrade(userGrade);

  // Advanced problem generation with adaptive difficulty
  const generateProblems = useCallback(() => {
    const problems: MathProblem[] = [
      // Beginner Level
      {
        id: 1,
        question: "What is 15 × 8?",
        options: ["120", "125", "115", "130"],
        correctAnswer: 0,
        explanation: "15 × 8 = (10 + 5) × 8 = 80 + 40 = 120",
        difficulty: 'beginner',
        category: 'arithmetic',
        points: 10,
        timeLimit: 15
      },
      {
        id: 2,
        question: "If a rectangle has length 12 cm and width 8 cm, what is its area?",
        options: ["96 cm²", "40 cm²", "20 cm²", "88 cm²"],
        correctAnswer: 0,
        explanation: "Area = length × width = 12 × 8 = 96 cm²",
        difficulty: 'beginner',
        category: 'geometry',
        points: 10,
        timeLimit: 20
      },
      // Intermediate Level
      {
        id: 3,
        question: "Solve for x: 3x + 7 = 22",
        options: ["x = 5", "x = 7", "x = 15", "x = 3"],
        correctAnswer: 0,
        explanation: "3x + 7 = 22 → 3x = 15 → x = 5",
        difficulty: 'intermediate',
        category: 'algebra',
        points: 20,
        timeLimit: 25
      },
      {
        id: 4,
        question: "What is the slope of the line passing through points (2, 3) and (6, 11)?",
        options: ["2", "3", "4", "1"],
        correctAnswer: 0,
        explanation: "Slope = (y₂ - y₁)/(x₂ - x₁) = (11 - 3)/(6 - 2) = 8/4 = 2",
        difficulty: 'intermediate',
        category: 'algebra',
        points: 20,
        timeLimit: 30
      },
      // Advanced Level
      {
        id: 5,
        question: "Find the derivative of f(x) = 3x² + 2x - 5",
        options: ["6x + 2", "3x + 2", "6x - 5", "3x² + 2"],
        correctAnswer: 0,
        explanation: "f'(x) = d/dx(3x²) + d/dx(2x) - d/dx(5) = 6x + 2 - 0 = 6x + 2",
        difficulty: 'advanced',
        category: 'calculus',
        points: 30,
        timeLimit: 35
      },
      {
        id: 6,
        question: "In a normal distribution with μ = 100 and σ = 15, what percentage of data falls within one standard deviation?",
        options: ["68%", "95%", "99.7%", "50%"],
        correctAnswer: 0,
        explanation: "In a normal distribution, approximately 68% of data falls within one standard deviation (μ ± σ)",
        difficulty: 'advanced',
        category: 'statistics',
        points: 30,
        timeLimit: 40
      },
      // Expert Level
      {
        id: 7,
        question: "Evaluate the integral: ∫(2x + 1)e^(x² + x) dx",
        options: ["e^(x² + x) + C", "(x² + x)e^(x² + x) + C", "2e^(x² + x) + C", "(2x + 1)²e^(x² + x) + C"],
        correctAnswer: 0,
        explanation: "Using substitution u = x² + x, du = (2x + 1)dx, the integral becomes ∫e^u du = e^u + C = e^(x² + x) + C",
        difficulty: 'expert',
        category: 'calculus',
        points: 50,
        timeLimit: 60
      },
      {
        id: 8,
        question: "What is the determinant of the matrix [[3, 1, 2], [0, 4, 1], [2, 1, 3]]?",
        options: ["25", "30", "35", "20"],
        correctAnswer: 0,
        explanation: "Using cofactor expansion: 3(4×3 - 1×1) - 1(0×3 - 1×2) + 2(0×1 - 4×2) = 3(11) - 1(-2) + 2(-8) = 33 + 2 - 16 = 25",
        difficulty: 'expert',
        category: 'algebra',
        points: 50,
        timeLimit: 45
      }
    ];

    // Adaptive difficulty progression
    const currentLevel = gameStats.difficultyProgression.length;
    if (currentLevel < 2) return problems.filter(p => p.difficulty === 'beginner');
    if (currentLevel < 4) return problems.filter(p => p.difficulty === 'intermediate');
    if (currentLevel < 6) return problems.filter(p => p.difficulty === 'advanced');
    return problems.filter(p => p.difficulty === 'expert');
  }, [gameStats.difficultyProgression]);

  const problems = useMemo(generateProblems, [generateProblems]);

  // Dynamic difficulty adjustment based on performance
  const adjustDifficulty = useCallback((correct: boolean) => {
    const accuracy = gameStats.correctAnswers / Math.max(gameStats.totalProblems, 1);
    
    if (correct && accuracy > 0.8 && streak >= 3) {
      // Increase difficulty if performing well
      const difficulties: Array<'beginner' | 'intermediate' | 'advanced' | 'expert'> = 
        ['beginner', 'intermediate', 'advanced', 'expert'];
      const currentIndex = difficulties.indexOf(currentDifficulty);
      if (currentIndex < difficulties.length - 1) {
        setCurrentDifficulty(difficulties[currentIndex + 1]);
      }
    } else if (!correct && accuracy < 0.5) {
      // Decrease difficulty if struggling
      const difficulties: Array<'beginner' | 'intermediate' | 'advanced' | 'expert'> = 
        ['beginner', 'intermediate', 'advanced', 'expert'];
      const currentIndex = difficulties.indexOf(currentDifficulty);
      if (currentIndex > 0) {
        setCurrentDifficulty(difficulties[currentIndex - 1]);
      }
    }
  }, [gameStats, streak, currentDifficulty]);

  // Advanced timer with smooth countdown
  useEffect(() => {
    if (!gameStarted || gameEnded || showExplanation) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          handleAnswer(null); // Time's up
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, gameEnded, showExplanation, currentProblem]);

  const startGame = () => {
    setGameStarted(true);
    setCurrentProblem(0);
    setScore(0);
    setTimeRemaining(problems[0]?.timeLimit || 30);
    setProblemStartTime(Date.now());
    setGameStats({
      totalProblems: 0,
      correctAnswers: 0,
      streakCount: 0,
      maxStreak: 0,
      averageTime: 0,
      categoryScores: {},
      difficultyProgression: []
    });
    setStreak(0);
    setMaxStreak(0);
    setPowerUps({ skipUsed: false, hintUsed: false, timeBoostUsed: false });
  };

  const handleAnswer = (answerIndex: number | null) => {
    const currentProb = problems[currentProblem];
    const timeTaken = (Date.now() - problemStartTime) / 1000;
    const correct = answerIndex === currentProb.correctAnswer;
    
    setSelectedAnswer(answerIndex);
    setIsCorrect(correct);
    setShowExplanation(true);

    // Update advanced statistics
    setGameStats(prev => {
      const newCategoryScores = { ...prev.categoryScores };
      const category = currentProb.category;
      
      if (!newCategoryScores[category]) {
        newCategoryScores[category] = { correct: 0, total: 0 };
      }
      
      newCategoryScores[category].total++;
      if (correct) newCategoryScores[category].correct++;

      const newTotalProblems = prev.totalProblems + 1;
      const newCorrectAnswers = prev.correctAnswers + (correct ? 1 : 0);
      const newAverageTime = (prev.averageTime * prev.totalProblems + timeTaken) / newTotalProblems;

      return {
        ...prev,
        totalProblems: newTotalProblems,
        correctAnswers: newCorrectAnswers,
        averageTime: newAverageTime,
        categoryScores: newCategoryScores,
        difficultyProgression: [...prev.difficultyProgression, currentProb.difficulty]
      };
    });

    // Update streak and score with bonuses
    if (correct) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      setMaxStreak(Math.max(maxStreak, newStreak));
      
      // Advanced scoring with time bonus and streak multiplier
      const timeBonus = Math.max(0, (currentProb.timeLimit - timeTaken) / currentProb.timeLimit * 0.5);
      const streakMultiplier = Math.min(2, 1 + (newStreak - 1) * 0.1);
      const totalPoints = Math.round(currentProb.points * (1 + timeBonus) * streakMultiplier);
      
      setScore(prev => prev + totalPoints);
    } else {
      setStreak(0);
    }

    adjustDifficulty(correct);

    // Auto-advance after showing explanation
    setTimeout(() => {
      setShowExplanation(false);
      setSelectedAnswer(null);
      setIsCorrect(null);
      setShowHint(false);

      if (currentProblem + 1 >= problems.length) {
        endGame();
      } else {
        setCurrentProblem(prev => prev + 1);
        setTimeRemaining(problems[currentProblem + 1]?.timeLimit || 30);
        setProblemStartTime(Date.now());
      }
    }, 3000);
  };

  const endGame = () => {
    setGameEnded(true);
    const finalScore = score;
    const xpMultiplier = currentDifficulty === 'expert' ? 2.5 : 
                        currentDifficulty === 'advanced' ? 2.0 :
                        currentDifficulty === 'intermediate' ? 1.5 : 1.0;
    const xpEarned = Math.round(finalScore * xpMultiplier);
    onGameEnd(finalScore, xpEarned);
  };

  // Power-ups system
  const useHint = () => {
    if (!powerUps.hintUsed) {
      setShowHint(true);
      setPowerUps(prev => ({ ...prev, hintUsed: true }));
    }
  };

  const useTimeBoost = () => {
    if (!powerUps.timeBoostUsed) {
      setTimeRemaining(prev => prev + 15);
      setPowerUps(prev => ({ ...prev, timeBoostUsed: true }));
    }
  };

  const skipProblem = () => {
    if (!powerUps.skipUsed) {
      setPowerUps(prev => ({ ...prev, skipUsed: true }));
      handleAnswer(null);
    }
  };

  // Calculate performance metrics
  const accuracy = gameStats.totalProblems > 0 ? (gameStats.correctAnswers / gameStats.totalProblems) * 100 : 0;
  const performanceLevel = accuracy >= 90 ? 'Excellent' : 
                          accuracy >= 80 ? 'Great' : 
                          accuracy >= 70 ? 'Good' : 
                          accuracy >= 60 ? 'Fair' : 'Needs Practice';

  if (!gameStarted) {
    return (
      <div className={`mobile-container bg-gradient-to-br ${gameStyle.primaryGradient}`}>
        <div className="flex flex-col items-center justify-center h-full text-white p-6">
          <Button
            variant="ghost"
            onClick={onBack}
            className={`absolute top-4 left-4 text-white hover:bg-white hover:bg-opacity-20 ${gameStyle.buttonClassName}`}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Avatar Display */}
            {user && (
              <motion.div
                initial={{ scale: 0, y: -50 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="text-6xl mb-4"
              >
                {getAvatarEmoji(user.avatarCharacter || "default")}
              </motion.div>
            )}
            
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Brain className="w-10 h-10" />
            </div>
            <h1 className={`text-3xl font-bold mb-2 ${gameStyle.textClassName}`}>
              {theme.gameElements.gameTitles.advancedMathChallenge}
            </h1>
            <p className="text-lg opacity-90">
              {theme.gameElements.encouragementTone === 'very-encouraging' 
                ? "Let's solve some amazing math problems together! 🧮✨" 
                : "Adaptive AI-powered math problems"
              }
            </p>
          </motion.div>

          <motion.div
            className="bg-white bg-opacity-10 rounded-xl p-6 mb-8 w-full max-w-sm backdrop-blur-md"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="font-semibold mb-4 text-center">Advanced Features</h3>
            <ul className="space-y-2 text-sm">
              <li>• AI-adaptive difficulty adjustment</li>
              <li>• Real-time performance analytics</li>
              <li>• Power-ups and special abilities</li>
              <li>• Streak bonuses and time multipliers</li>
              <li>• Advanced problem explanations</li>
              <li>• Category-specific progress tracking</li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Button
              onClick={startGame}
              size="lg"
              className={`bg-white text-blue-600 hover:bg-gray-100 font-bold px-8 py-3 ${gameStyle.buttonClassName}`}
              data-testid="button-start-advanced-math"
            >
              <Zap className="w-5 h-5 mr-2" />
              {theme.gameElements.encouragementTone === 'very-encouraging' ? "Let's Start! 🚀" : "Start Challenge"}
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  if (gameEnded) {
    const maxPossibleScore = problems.reduce((sum, p) => sum + p.points, 0);
    const scorePercentage = (score / maxPossibleScore) * 100;
    const needsRetry = scorePercentage < 50;

    return (
      <div className={`mobile-container ${needsRetry ? 'bg-gradient-to-br from-orange-600 to-red-700' : 'bg-gradient-to-br from-green-500 via-emerald-600 to-teal-700'}`}>
        <div className="flex flex-col items-center justify-center h-full text-white p-6">
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            {/* Avatar Display */}
            {user && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="text-6xl mb-4"
              >
                {getAvatarEmoji(user.avatarCharacter || "default")}
              </motion.div>
            )}
            
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              {needsRetry ? <AlertTriangle className="w-10 h-10" /> : <Trophy className="w-10 h-10" />}
            </div>
            <h1 className="text-3xl font-bold mb-2">
              {needsRetry 
                ? getEncouragementMessage(userGrade, 'retry')
                : getEncouragementMessage(userGrade, 'success')
              }
            </h1>
            <p className="text-lg opacity-90">
              {needsRetry 
                ? `You scored ${Math.round(scorePercentage)}%. You need 50% or higher to pass!` 
                : `Outstanding mathematical prowess!`}
            </p>
          </motion.div>

          <motion.div
            className="bg-white bg-opacity-10 rounded-xl p-6 mb-8 w-full max-w-sm text-center backdrop-blur-md"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <div className="text-2xl font-bold text-yellow-300">{score}</div>
                <div className="text-xs opacity-80">Final Score</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-300">{Math.round(accuracy)}%</div>
                <div className="text-xs opacity-80">Accuracy</div>
              </div>
              <div>
                <div className="text-xl font-bold text-orange-300">{maxStreak}</div>
                <div className="text-xs opacity-80">Max Streak</div>
              </div>
              <div>
                <div className="text-xl font-bold text-blue-300">{gameStats.averageTime.toFixed(1)}s</div>
                <div className="text-xs opacity-80">Avg Time</div>
              </div>
            </div>

            {/* Category Performance */}
            <div className="space-y-2">
              <h4 className="font-semibold text-sm">Category Performance</h4>
              {Object.entries(gameStats.categoryScores).map(([category, scores]) => (
                <div key={category} className="flex justify-between text-xs">
                  <span className="capitalize">{category}</span>
                  <span>{scores.correct}/{scores.total}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <div className="space-y-3 w-full max-w-sm">
            {needsRetry ? (
              <>
                <Button
                  onClick={startGame}
                  className="w-full bg-orange-500 text-white hover:bg-orange-600 font-bold"
                  data-testid="button-retry-advanced-math"
                >
                  <Target className="w-4 h-4 mr-2" />
                  Try Again - Improve Your Skills!
                </Button>
                <div className="p-3 bg-white bg-opacity-10 rounded-lg text-center">
                  <p className="text-sm">
                    Focus on {Object.entries(gameStats.categoryScores)
                      .filter(([, scores]) => scores.correct / scores.total < 0.5)
                      .map(([category]) => category)
                      .join(', ') || 'basic concepts'} to improve!
                  </p>
                </div>
              </>
            ) : (
              <>
                <Button
                  onClick={startGame}
                  className="w-full bg-white text-green-600 hover:bg-gray-100 font-bold"
                  data-testid="button-play-again-advanced-math"
                >
                  <Star className="w-4 h-4 mr-2" />
                  Challenge Again
                </Button>
                <Button
                  onClick={onBack}
                  variant="outline"
                  className="w-full border-white text-white hover:bg-white hover:text-green-600"
                  data-testid="button-back-to-games"
                >
                  Back to Games
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const currentProb = problems[currentProblem];
  const progress = ((currentProblem + 1) / problems.length) * 100;
  const timeProgress = (timeRemaining / currentProb.timeLimit) * 100;

  return (
    <div className={`mobile-container bg-gradient-to-br ${gameStyle.primaryGradient}`}>
      <div className="flex flex-col h-full text-white">
        {/* Advanced Header with Real-time Stats */}
        <div className="p-4 bg-black bg-opacity-20 backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              onClick={onBack}
              className={`text-white hover:bg-white hover:bg-opacity-20 ${gameStyle.buttonClassName}`}
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            
            {/* Avatar companion */}
            {user && (
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
                className="text-2xl"
              >
                {getAvatarEmoji(user.avatarCharacter || "default")}
              </motion.div>
            )}
            
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="border-white text-white">
                <TrendingUp className="w-3 h-3 mr-1" />
                {currentDifficulty}
              </Badge>
              <div className="flex items-center space-x-1">
                <Flame className="w-4 h-4 text-orange-400" />
                <span className="font-bold" data-testid="text-streak">{streak}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Trophy className="w-4 h-4 text-yellow-400" />
                <span className="font-bold" data-testid="text-score">{score}</span>
              </div>
            </div>
          </div>

          {/* Progress and Timer */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Problem {currentProblem + 1} of {problems.length}</span>
              <span>{Math.round(accuracy)}% accuracy</span>
            </div>
            <Progress value={progress} className="h-2" />
            
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span className="text-sm">{timeRemaining}s</span>
              </div>
              <Progress value={timeProgress} className="h-1 flex-1 mx-2" />
              <Badge className={`${timeRemaining <= 5 ? 'bg-red-500' : 'bg-green-500'}`}>
                {currentProb.category}
              </Badge>
            </div>
          </div>
        </div>

        {/* Main Game Area */}
        <div className="flex-1 p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentProblem}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="bg-white bg-opacity-10 backdrop-blur-md border-white border-opacity-20 mb-6">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h2 className="text-xl font-bold text-white">
                      {currentProb.question}
                    </h2>
                    <Badge className="bg-yellow-500 text-black">
                      {currentProb.points} pts
                    </Badge>
                  </div>

                  {showHint && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mb-4 p-3 bg-blue-500 bg-opacity-30 rounded-lg"
                    >
                      <p className="text-sm text-blue-100">
                        💡 Hint: {currentProb.explanation.split('.')[0]}...
                      </p>
                    </motion.div>
                  )}

                  <div className="grid grid-cols-1 gap-3">
                    {currentProb.options.map((option, index) => (
                      <motion.button
                        key={index}
                        onClick={() => !showExplanation && handleAnswer(index)}
                        disabled={showExplanation}
                        className={`p-4 rounded-lg text-left transition-all duration-200 ${
                          showExplanation
                            ? index === currentProb.correctAnswer
                              ? 'bg-green-500 bg-opacity-50 border-2 border-green-400'
                              : selectedAnswer === index
                              ? 'bg-red-500 bg-opacity-50 border-2 border-red-400'
                              : 'bg-white bg-opacity-10'
                            : selectedAnswer === index
                            ? 'bg-blue-500 bg-opacity-50 border-2 border-blue-400'
                            : 'bg-white bg-opacity-10 hover:bg-opacity-20'
                        }`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        data-testid={`button-answer-${index}`}
                      >
                        <span className="font-medium text-white">{option}</span>
                      </motion.button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Power-ups */}
              <div className="flex justify-center space-x-3 mb-4">
                <Button
                  onClick={useHint}
                  disabled={powerUps.hintUsed || showExplanation}
                  variant="outline"
                  size="sm"
                  className="border-white text-white"
                  data-testid="button-hint"
                >
                  💡 Hint
                </Button>
                <Button
                  onClick={useTimeBoost}
                  disabled={powerUps.timeBoostUsed || showExplanation}
                  variant="outline"
                  size="sm"
                  className="border-white text-white"
                  data-testid="button-time-boost"
                >
                  ⏰ +15s
                </Button>
                <Button
                  onClick={skipProblem}
                  disabled={powerUps.skipUsed || showExplanation}
                  variant="outline"
                  size="sm"
                  className="border-white text-white"
                  data-testid="button-skip"
                >
                  ⏭️ Skip
                </Button>
              </div>

              {/* Explanation */}
              <AnimatePresence>
                {showExplanation && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`p-4 rounded-lg ${
                      isCorrect ? 'bg-green-500 bg-opacity-30' : 'bg-red-500 bg-opacity-30'
                    }`}
                  >
                    <div className="flex items-center mb-2">
                      {isCorrect ? (
                        <Award className="w-5 h-5 text-green-300 mr-2" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-red-300 mr-2" />
                      )}
                      <span className="font-bold">
                        {isCorrect ? 'Correct!' : 'Incorrect'}
                      </span>
                    </div>
                    <p className="text-sm opacity-90">{currentProb.explanation}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}