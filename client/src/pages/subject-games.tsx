import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/PageTransition";
import { ConfettiCelebration } from "@/components/confetti-celebration";
import { 
  ArrowLeft, 
  Trophy,
  Timer,
  Star,
  Zap,
  Target,
  Gamepad2,
  Brain,
  Sparkles,
  Heart,
  CheckCircle,
  RotateCcw
} from "lucide-react";

interface Game {
  id: string;
  title: string;
  description: string;
  type: 'quiz' | 'puzzle' | 'memory' | 'speed';
  difficulty: 'easy' | 'medium' | 'hard';
  xpReward: number;
  icon: string;
}

interface SubjectGamesProps {
  subjectName: string;
}

interface GameState {
  currentQuestion: number;
  score: number;
  timeLeft: number;
  gameActive: boolean;
  answers: (string | number)[];
  userAnswers: (string | number | null)[];
}

// Game data for different subjects
const getGamesForSubject = (subject: string): Game[] => {
  const mathGames: Game[] = [
    {
      id: "math-speed-calc",
      title: "Lightning Calculator ⚡",
      description: "Solve math problems as fast as you can!",
      type: "speed",
      difficulty: "easy",
      xpReward: 100,
      icon: "🧮"
    },
    {
      id: "math-equation-builder",
      title: "Equation Builder 🏗️",
      description: "Build equations to reach the target number!",
      type: "puzzle",
      difficulty: "medium",
      xpReward: 150,
      icon: "🎯"
    },
    {
      id: "math-pattern-detective",
      title: "Pattern Detective 🔍",
      description: "Find the hidden patterns in number sequences!",
      type: "quiz",
      difficulty: "medium",
      xpReward: 120,
      icon: "🕵️"
    }
  ];

  const scienceGames: Game[] = [
    {
      id: "science-element-match",
      title: "Element Memory Match 🧪",
      description: "Match chemical elements with their symbols!",
      type: "memory",
      difficulty: "easy",
      xpReward: 80,
      icon: "⚗️"
    },
    {
      id: "science-experiment-lab",
      title: "Virtual Lab Experiment 🔬",
      description: "Conduct virtual science experiments safely!",
      type: "quiz",
      difficulty: "medium",
      xpReward: 140,
      icon: "🧬"
    },
    {
      id: "science-space-explorer",
      title: "Space Explorer 🚀",
      description: "Journey through the solar system and learn about planets!",
      type: "quiz",
      difficulty: "easy",
      xpReward: 100,
      icon: "🌌"
    }
  ];

  const englishGames: Game[] = [
    {
      id: "english-word-builder",
      title: "Word Building Champion 📝",
      description: "Create words from letter combinations!",
      type: "puzzle",
      difficulty: "easy",
      xpReward: 90,
      icon: "🔤"
    },
    {
      id: "english-grammar-detective",
      title: "Grammar Detective 🕵️‍♀️",
      description: "Find and fix grammar mistakes in sentences!",
      type: "quiz",
      difficulty: "medium",
      xpReward: 130,
      icon: "📚"
    },
    {
      id: "english-story-adventure",
      title: "Story Adventure 📖",
      description: "Complete the story by choosing the right words!",
      type: "quiz",
      difficulty: "easy",
      xpReward: 110,
      icon: "✨"
    }
  ];

  switch (subject.toLowerCase()) {
    case 'mathematics':
      return mathGames;
    case 'science':
      return scienceGames;
    case 'english':
      return englishGames;
    default:
      return mathGames;
  }
};

// Sample game content generators
const generateSpeedCalculatorQuestions = () => [
  { question: "12 + 8 = ?", answer: 20, options: [18, 20, 22, 24] },
  { question: "25 - 9 = ?", answer: 16, options: [14, 16, 18, 20] },
  { question: "7 × 6 = ?", answer: 42, options: [36, 40, 42, 48] },
  { question: "64 ÷ 8 = ?", answer: 8, options: [6, 7, 8, 9] },
  { question: "15 + 17 = ?", answer: 32, options: [30, 32, 34, 36] }
];

const generateElementMatchQuestions = () => [
  { question: "What is the symbol for Oxygen?", answer: "O", options: ["O", "Ox", "Og", "Om"] },
  { question: "What is the symbol for Gold?", answer: "Au", options: ["Go", "Gd", "Au", "Ag"] },
  { question: "What is the symbol for Carbon?", answer: "C", options: ["C", "Ca", "Cr", "Cl"] },
  { question: "What is the symbol for Hydrogen?", answer: "H", options: ["H", "He", "Hy", "Ho"] },
  { question: "What is the symbol for Iron?", answer: "Fe", options: ["I", "Ir", "Fe", "Fr"] }
];

const generateWordBuilderQuestions = () => [
  { question: "Complete: HE _ _ O", answer: "LL", options: ["LL", "RR", "PP", "TT"] },
  { question: "Complete: _ _ EAM", answer: "DR", options: ["DR", "CR", "BR", "TR"] },
  { question: "Complete: S _ _ OOL", answer: "CH", options: ["CH", "TH", "PH", "SH"] },
  { question: "Complete: _ _ END", answer: "FR", options: ["FR", "TR", "BR", "GR"] },
  { question: "Complete: _ _ ACE", answer: "SP", options: ["SP", "PL", "TR", "BR"] }
];

export default function SubjectGames({ subjectName }: SubjectGamesProps) {
  const [, navigate] = useLocation();
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [gameState, setGameState] = useState<GameState>({
    currentQuestion: 0,
    score: 0,
    timeLeft: 60,
    gameActive: false,
    answers: [],
    userAnswers: []
  });
  const [showConfetti, setShowConfetti] = useState(false);
  const [gameQuestions, setGameQuestions] = useState<any[]>([]);

  const games = getGamesForSubject(subjectName);

  // Timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (gameState.gameActive && gameState.timeLeft > 0) {
      timer = setTimeout(() => {
        setGameState(prev => ({ ...prev, timeLeft: prev.timeLeft - 1 }));
      }, 1000);
    } else if (gameState.timeLeft === 0 && gameState.gameActive) {
      endGame();
    }
    return () => clearTimeout(timer);
  }, [gameState.timeLeft, gameState.gameActive]);

  const startGame = (game: Game) => {
    setSelectedGame(game);
    let questions: any[] = [];
    
    switch (game.id) {
      case "math-speed-calc":
        questions = generateSpeedCalculatorQuestions();
        break;
      case "science-element-match":
        questions = generateElementMatchQuestions();
        break;
      case "english-word-builder":
        questions = generateWordBuilderQuestions();
        break;
      default:
        questions = generateSpeedCalculatorQuestions();
    }
    
    setGameQuestions(questions);
    setGameState({
      currentQuestion: 0,
      score: 0,
      timeLeft: game.type === 'speed' ? 60 : 120,
      gameActive: true,
      answers: questions.map(q => q.answer),
      userAnswers: new Array(questions.length).fill(null)
    });
  };

  const submitAnswer = (answer: string | number) => {
    const isCorrect = answer === gameState.answers[gameState.currentQuestion];
    
    setGameState(prev => {
      const newUserAnswers = [...prev.userAnswers];
      newUserAnswers[prev.currentQuestion] = answer;
      
      return {
        ...prev,
        score: isCorrect ? prev.score + 10 : prev.score,
        userAnswers: newUserAnswers
      };
    });

    if (isCorrect) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 1500);
    }

    // Move to next question after a short delay
    setTimeout(() => {
      if (gameState.currentQuestion < gameQuestions.length - 1) {
        setGameState(prev => ({ ...prev, currentQuestion: prev.currentQuestion + 1 }));
      } else {
        endGame();
      }
    }, 1000);
  };

  const endGame = () => {
    setGameState(prev => ({ ...prev, gameActive: false }));
    if (gameState.score >= gameQuestions.length * 7) { // 70% or higher
      setShowConfetti(true);
    }
  };

  const resetGame = () => {
    setSelectedGame(null);
    setGameState({
      currentQuestion: 0,
      score: 0,
      timeLeft: 60,
      gameActive: false,
      answers: [],
      userAnswers: []
    });
    setShowConfetti(false);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'hard': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'speed': return <Timer className="w-4 h-4" />;
      case 'puzzle': return <Brain className="w-4 h-4" />;
      case 'memory': return <Target className="w-4 h-4" />;
      case 'quiz': return <Gamepad2 className="w-4 h-4" />;
      default: return <Star className="w-4 h-4" />;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Game Playing View
  if (selectedGame && gameState.gameActive && gameQuestions.length > 0) {
    const currentQ = gameQuestions[gameState.currentQuestion];
    
    return (
      <div className="mobile-container">
        <div className="status-bar">
          <span>9:41</span>
          <span>{selectedGame.title}</span>
          <span>🔋 📶</span>
        </div>

        <ConfettiCelebration show={showConfetti} onComplete={() => setShowConfetti(false)} />

        <PageTransition>
          <div className="p-6 space-y-6">
            {/* Game Header */}
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={resetGame}
                data-testid="button-back-to-games"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  Score: {gameState.score}
                </div>
              </div>
              <div className="text-right">
                <div className={`text-lg font-bold ${gameState.timeLeft <= 10 ? 'text-red-500' : 'text-blue-600'}`}>
                  <Timer className="w-4 h-4 inline mr-1" />
                  {formatTime(gameState.timeLeft)}
                </div>
              </div>
            </div>

            {/* Progress */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Question {gameState.currentQuestion + 1} of {gameQuestions.length}</span>
                <span>{Math.round(((gameState.currentQuestion + 1) / gameQuestions.length) * 100)}%</span>
              </div>
              <Progress value={((gameState.currentQuestion + 1) / gameQuestions.length) * 100} />
            </div>

            {/* Question */}
            <Card>
              <CardContent className="p-6 text-center">
                <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">
                  {currentQ.question}
                </h2>
                
                <div className="grid grid-cols-2 gap-3">
                  {currentQ.options.map((option: string | number, index: number) => (
                    <Button
                      key={index}
                      onClick={() => submitAnswer(option)}
                      className="h-16 text-lg font-semibold bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transform hover:scale-105 transition-all"
                      data-testid={`option-${index}`}
                    >
                      {option}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </PageTransition>
      </div>
    );
  }

  // Game Results View
  if (selectedGame && !gameState.gameActive && gameState.userAnswers.some(a => a !== null)) {
    const finalScore = gameState.score;
    const maxScore = gameQuestions.length * 10;
    const percentage = Math.round((finalScore / maxScore) * 100);
    const passed = percentage >= 70;

    return (
      <div className="mobile-container">
        <div className="status-bar">
          <span>9:41</span>
          <span>Game Results</span>
          <span>🔋 📶</span>
        </div>

        <ConfettiCelebration show={showConfetti} onComplete={() => setShowConfetti(false)} />

        <PageTransition>
          <div className="p-6 space-y-6">
            <Card className="text-center">
              <CardContent className="p-8">
                <div className="text-6xl mb-4">
                  {passed ? "🏆" : "💪"}
                </div>
                <h2 className="text-2xl font-bold mb-2">
                  {passed ? "Amazing Work!" : "Great Effort!"}
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {passed ? "You're a champion!" : "Keep practicing to improve!"}
                </p>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{finalScore}</div>
                    <div className="text-sm text-gray-600">Final Score</div>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{percentage}%</div>
                    <div className="text-sm text-gray-600">Accuracy</div>
                  </div>
                </div>

                {passed && (
                  <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg mb-6">
                    <div className="flex items-center justify-center">
                      <Star className="w-5 h-5 text-yellow-500 mr-2" />
                      <span className="font-semibold">+{selectedGame.xpReward} XP Earned!</span>
                    </div>
                  </div>
                )}

                <div className="flex space-x-3">
                  <Button
                    onClick={() => startGame(selectedGame)}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                    data-testid="button-play-again"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Play Again
                  </Button>
                  <Button
                    onClick={resetGame}
                    variant="outline"
                    className="flex-1"
                    data-testid="button-back-to-games"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Games
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </PageTransition>
      </div>
    );
  }

  // Games List View
  return (
    <div className="mobile-container">
      <div className="status-bar">
        <span>9:41</span>
        <span>{subjectName} Games</span>
        <span>🔋 📶</span>
      </div>

      <PageTransition>
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="flex items-center justify-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/subjects')}
                data-testid="button-back-to-subjects"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                  {subjectName} Games
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Play and learn with interactive challenges!
                </p>
              </div>
            </div>
          </div>

          {/* Games List */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Available Games</h2>
            
            <StaggerContainer className="space-y-3">
              {games.map((game, index) => (
                <StaggerItem key={game.id} index={index}>
                  <Card 
                    className="cursor-pointer transition-all hover:shadow-md hover:border-purple-300"
                    onClick={() => startGame(game)}
                    data-testid={`game-${game.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-4">
                        <div className="text-3xl">{game.icon}</div>
                        
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-semibold text-gray-800 dark:text-white">
                              {game.title}
                            </h3>
                            <div className="flex items-center space-x-2">
                              <Badge 
                                variant="secondary" 
                                className={`text-xs ${getDifficultyColor(game.difficulty)} text-white`}
                              >
                                {game.difficulty}
                              </Badge>
                            </div>
                          </div>
                          
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            {game.description}
                          </p>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                              <div className="flex items-center">
                                {getTypeIcon(game.type)}
                                <span className="ml-1 capitalize">{game.type}</span>
                              </div>
                              <div className="flex items-center">
                                <Star className="w-3 h-3 mr-1" />
                                {game.xpReward} XP
                              </div>
                            </div>
                            
                            <Button size="sm" variant="outline">
                              <Gamepad2 className="w-3 h-3 mr-1" />
                              Play
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </div>
      </PageTransition>
    </div>
  );
}