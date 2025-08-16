import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Trophy, 
  AlertTriangle, 
  Sparkles, 
  Brain, 
  Target,
  BookOpen,
  Zap,
  Star,
  Timer,
  Award,
  Lightbulb
} from "lucide-react";

interface WordChallenge {
  id: number;
  scrambledWord: string;
  correctWord: string;
  definition: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  category: 'science' | 'history' | 'literature' | 'technology' | 'nature';
  points: number;
  timeLimit: number;
  hints: string[];
  etymology: string;
  usageExample: string;
}

interface GameStats {
  totalWords: number;
  correctWords: number;
  averageTime: number;
  streakCount: number;
  maxStreak: number;
  categoryScores: Record<string, { correct: number; total: number }>;
  difficultyProgression: string[];
}

interface AIWordBuilderProps {
  onGameEnd: (score: number, xpEarned: number) => void;
  onBack: () => void;
}

export function AIWordBuilder({ onGameEnd, onBack }: AIWordBuilderProps) {
  const [currentWord, setCurrentWord] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [draggedLetters, setDraggedLetters] = useState<string[]>([]);
  const [availableLetters, setAvailableLetters] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showDefinition, setShowDefinition] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [gameStats, setGameStats] = useState<GameStats>({
    totalWords: 0,
    correctWords: 0,
    averageTime: 0,
    streakCount: 0,
    maxStreak: 0,
    categoryScores: {},
    difficultyProgression: []
  });
  const [wordStartTime, setWordStartTime] = useState(0);
  const [currentDifficulty, setCurrentDifficulty] = useState<'beginner' | 'intermediate' | 'advanced' | 'expert'>('beginner');
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showEtymology, setShowEtymology] = useState(false);

  // Advanced word database with AI-like intelligent selection
  const wordChallenges: WordChallenge[] = useMemo(() => [
    // Beginner Level
    {
      id: 1,
      scrambledWord: "EICSNCE",
      correctWord: "SCIENCE",
      definition: "The systematic study of the natural world through observation and experimentation",
      difficulty: 'beginner',
      category: 'science',
      points: 100,
      timeLimit: 45,
      hints: ["It involves experiments", "Newton and Einstein were famous in this field"],
      etymology: "From Latin 'scientia' meaning knowledge",
      usageExample: "She decided to pursue a career in science after her chemistry experiment succeeded."
    },
    {
      id: 2,
      scrambledWord: "HROSYTI",
      correctWord: "HISTORY",
      definition: "The study of past events and human activities",
      difficulty: 'beginner',
      category: 'history',
      points: 100,
      timeLimit: 40,
      hints: ["It's about the past", "Museums often display this"],
      etymology: "From Greek 'historia' meaning inquiry or investigation",
      usageExample: "The history of ancient civilizations fascinated the young student."
    },
    // Intermediate Level
    {
      id: 3,
      scrambledWord: "NOLGTOHECY",
      correctWord: "TECHNOLOGY",
      definition: "The application of scientific knowledge for practical purposes",
      difficulty: 'intermediate',
      category: 'technology',
      points: 200,
      timeLimit: 50,
      hints: ["Computers and smartphones are examples", "It makes life easier"],
      etymology: "From Greek 'techne' (art/skill) + 'logia' (study)",
      usageExample: "Modern technology has revolutionized how we communicate with each other."
    },
    {
      id: 4,
      scrambledWord: "RUETRATELI",
      correctWord: "LITERATURE",
      definition: "Written works of artistic or intellectual value",
      difficulty: 'intermediate',
      category: 'literature',
      points: 200,
      timeLimit: 55,
      hints: ["Shakespeare wrote this", "Novels and poems are examples"],
      etymology: "From Latin 'litteratura' meaning writing formed with letters",
      usageExample: "She studied English literature and fell in love with Victorian novels."
    },
    // Advanced Level
    {
      id: 5,
      scrambledWord: "HOTNOYSSPEHI",
      correctWord: "PHOTOSYNTHESIS",
      definition: "The process by which plants convert sunlight into chemical energy",
      difficulty: 'advanced',
      category: 'science',
      points: 300,
      timeLimit: 65,
      hints: ["Plants do this with sunlight", "It produces oxygen", "Chlorophyll is involved"],
      etymology: "From Greek 'photos' (light) + 'synthesis' (putting together)",
      usageExample: "Photosynthesis is essential for life on Earth as it produces the oxygen we breathe."
    },
    {
      id: 6,
      scrambledWord: "DOYVIERSTBII",
      correctWord: "BIODIVERSITY",
      definition: "The variety of life in an ecosystem or on Earth",
      difficulty: 'advanced',
      category: 'nature',
      points: 300,
      timeLimit: 60,
      hints: ["About variety in nature", "Rainforests have high levels of this", "Conservation protects this"],
      etymology: "From Greek 'bios' (life) + Latin 'diversitas' (variety)",
      usageExample: "The Amazon rainforest is known for its incredible biodiversity."
    },
    // Expert Level
    {
      id: 7,
      scrambledWord: "NNAOTMCETLOINLU",
      correctWord: "QUANTUM MECHANICS",
      definition: "The branch of physics dealing with the behavior of matter and energy at atomic scales",
      difficulty: 'expert',
      category: 'science',
      points: 500,
      timeLimit: 80,
      hints: ["Einstein called it 'spooky'", "About very small particles", "Heisenberg principle"],
      etymology: "From Latin 'quantum' (amount) + Greek 'mechanike' (art of machines)",
      usageExample: "Quantum mechanics revolutionized our understanding of the atomic world."
    },
    {
      id: 8,
      scrambledWord: "MATAEHTSIMCL",
      correctWord: "MATHEMATICS",
      definition: "The abstract science of number, quantity, and space",
      difficulty: 'expert',
      category: 'science',
      points: 500,
      timeLimit: 70,
      hints: ["Numbers and equations", "Pythagoras theorem", "Used in all sciences"],
      etymology: "From Greek 'mathematikos' meaning 'fond of learning'",
      usageExample: "Mathematics is the universal language that describes patterns in nature."
    }
  ], []);

  // AI-powered difficulty adjustment
  const adaptiveDifficultySelection = useCallback(() => {
    const accuracy = gameStats.totalWords > 0 ? gameStats.correctWords / gameStats.totalWords : 0;
    const avgTime = gameStats.averageTime;
    
    // AI logic for difficulty progression
    if (accuracy > 0.85 && streak >= 3 && avgTime < 30) {
      // Player is excelling, increase difficulty
      const difficulties: Array<'beginner' | 'intermediate' | 'advanced' | 'expert'> = 
        ['beginner', 'intermediate', 'advanced', 'expert'];
      const currentIndex = difficulties.indexOf(currentDifficulty);
      if (currentIndex < difficulties.length - 1) {
        setCurrentDifficulty(difficulties[currentIndex + 1]);
      }
    } else if (accuracy < 0.5 || (accuracy < 0.7 && avgTime > 45)) {
      // Player is struggling, decrease difficulty
      const difficulties: Array<'beginner' | 'intermediate' | 'advanced' | 'expert'> = 
        ['beginner', 'intermediate', 'advanced', 'expert'];
      const currentIndex = difficulties.indexOf(currentDifficulty);
      if (currentIndex > 0) {
        setCurrentDifficulty(difficulties[currentIndex - 1]);
      }
    }
  }, [gameStats, streak, currentDifficulty]);

  // Get words based on current difficulty
  const availableWords = useMemo(() => {
    return wordChallenges.filter(word => word.difficulty === currentDifficulty);
  }, [wordChallenges, currentDifficulty]);

  const currentWordData = availableWords[currentWord % availableWords.length];

  // Scramble letters with advanced algorithm
  const scrambleWord = useCallback((word: string) => {
    const letters = word.replace(/\s/g, '').split('');
    
    // Advanced scrambling that ensures it's actually scrambled
    let scrambled;
    let attempts = 0;
    do {
      scrambled = [...letters].sort(() => Math.random() - 0.5);
      attempts++;
    } while (scrambled.join('') === letters.join('') && attempts < 10);
    
    return scrambled;
  }, []);

  // Initialize game
  const startGame = () => {
    setGameStarted(true);
    setCurrentWord(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setGameStats({
      totalWords: 0,
      correctWords: 0,
      averageTime: 0,
      streakCount: 0,
      maxStreak: 0,
      categoryScores: {},
      difficultyProgression: []
    });
    initializeWord();
  };

  const initializeWord = useCallback(() => {
    if (!currentWordData) return;
    
    const scrambled = scrambleWord(currentWordData.correctWord);
    setAvailableLetters(scrambled);
    setDraggedLetters([]);
    setUserInput("");
    setTimeRemaining(currentWordData.timeLimit);
    setWordStartTime(Date.now());
    setShowDefinition(false);
    setIsCorrect(null);
    setShowHint(false);
    setShowEtymology(false);
  }, [currentWordData, scrambleWord]);

  // Timer
  useEffect(() => {
    if (!gameStarted || gameEnded || showDefinition) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          handleSubmit(true); // Time's up
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, gameEnded, showDefinition, currentWord]);

  // Initialize word when it changes
  useEffect(() => {
    if (gameStarted && !gameEnded) {
      initializeWord();
    }
  }, [currentWord, gameStarted, gameEnded, initializeWord]);

  // Advanced drag and drop system
  const handleLetterClick = (letter: string, index: number, fromAvailable: boolean) => {
    if (fromAvailable) {
      // Move from available to dragged
      setAvailableLetters(prev => prev.filter((_, i) => i !== index));
      setDraggedLetters(prev => [...prev, letter]);
      setUserInput(prev => prev + letter);
    } else {
      // Move from dragged back to available
      setDraggedLetters(prev => prev.filter((_, i) => i !== index));
      setAvailableLetters(prev => [...prev, letter]);
      setUserInput(prev => prev.slice(0, index) + prev.slice(index + 1));
    }
  };

  const handleSubmit = (timeUp = false) => {
    const timeTaken = (Date.now() - wordStartTime) / 1000;
    const correct = userInput.replace(/\s/g, '').toUpperCase() === currentWordData.correctWord.replace(/\s/g, '').toUpperCase();
    
    setIsCorrect(correct);
    setShowDefinition(true);

    // Update advanced statistics
    setGameStats(prev => {
      const newCategoryScores = { ...prev.categoryScores };
      const category = currentWordData.category;
      
      if (!newCategoryScores[category]) {
        newCategoryScores[category] = { correct: 0, total: 0 };
      }
      
      newCategoryScores[category].total++;
      if (correct) newCategoryScores[category].correct++;

      const newTotalWords = prev.totalWords + 1;
      const newCorrectWords = prev.correctWords + (correct ? 1 : 0);
      const newAverageTime = (prev.averageTime * prev.totalWords + timeTaken) / newTotalWords;

      return {
        ...prev,
        totalWords: newTotalWords,
        correctWords: newCorrectWords,
        averageTime: newAverageTime,
        categoryScores: newCategoryScores,
        difficultyProgression: [...prev.difficultyProgression, currentWordData.difficulty]
      };
    });

    // Update streak and score with advanced bonuses
    if (correct) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      setMaxStreak(Math.max(maxStreak, newStreak));
      
      // Advanced scoring algorithm
      const timeBonus = Math.max(0, (currentWordData.timeLimit - timeTaken) / currentWordData.timeLimit * 0.5);
      const streakMultiplier = Math.min(3, 1 + (newStreak - 1) * 0.15);
      const hintPenalty = hintsUsed * 0.1;
      const difficultyMultiplier = currentWordData.difficulty === 'expert' ? 2 : 
                                 currentWordData.difficulty === 'advanced' ? 1.5 :
                                 currentWordData.difficulty === 'intermediate' ? 1.2 : 1;
      
      const totalPoints = Math.round(
        currentWordData.points * 
        (1 + timeBonus - hintPenalty) * 
        streakMultiplier * 
        difficultyMultiplier
      );
      
      setScore(prev => prev + totalPoints);
    } else {
      setStreak(0);
    }

    adaptiveDifficultySelection();

    // Auto-advance
    setTimeout(() => {
      if (currentWord + 1 >= 8) { // Complete 8 words
        endGame();
      } else {
        setCurrentWord(prev => prev + 1);
        setHintsUsed(0);
      }
    }, 4000);
  };

  const endGame = () => {
    setGameEnded(true);
    const finalScore = score;
    const difficultyMultiplier = gameStats.difficultyProgression.includes('expert') ? 2.5 :
                                gameStats.difficultyProgression.includes('advanced') ? 2 :
                                gameStats.difficultyProgression.includes('intermediate') ? 1.5 : 1;
    const xpEarned = Math.round(finalScore * difficultyMultiplier);
    onGameEnd(finalScore, xpEarned);
  };

  const useHint = () => {
    if (hintsUsed < currentWordData.hints.length) {
      setShowHint(true);
      setHintsUsed(prev => prev + 1);
    }
  };

  const showWordEtymology = () => {
    setShowEtymology(true);
  };

  // Calculate performance metrics
  const accuracy = gameStats.totalWords > 0 ? (gameStats.correctWords / gameStats.totalWords) * 100 : 0;
  const performanceLevel = accuracy >= 90 ? 'Vocabulary Master' : 
                          accuracy >= 80 ? 'Word Expert' : 
                          accuracy >= 70 ? 'Language Learner' : 
                          accuracy >= 60 ? 'Word Builder' : 'Keep Practicing';

  if (!gameStarted) {
    return (
      <div className="mobile-container bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-800">
        <div className="flex flex-col items-center justify-center h-full text-white p-6">
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold mb-2">AI Word Builder</h1>
            <p className="text-lg opacity-90">Advanced vocabulary challenge with AI adaptation</p>
          </motion.div>

          <motion.div
            className="bg-white bg-opacity-10 rounded-xl p-6 mb-8 w-full max-w-sm backdrop-blur-md"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="font-semibold mb-4 text-center">AI Features</h3>
            <ul className="space-y-2 text-sm">
              <li>• AI-powered difficulty adaptation</li>
              <li>• Advanced drag & drop interface</li>
              <li>• Etymology and word origins</li>
              <li>• Performance analytics</li>
              <li>• Category-specific scoring</li>
              <li>• Intelligent hint system</li>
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
              className="bg-white text-purple-600 hover:bg-gray-100 font-bold px-8 py-3"
              data-testid="button-start-word-builder"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Start Challenge
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  if (gameEnded) {
    const maxPossibleScore = 8 * 500; // Assuming max expert level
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
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              {needsRetry ? <AlertTriangle className="w-10 h-10" /> : <Trophy className="w-10 h-10" />}
            </div>
            <h1 className="text-3xl font-bold mb-2">
              {needsRetry ? 'Keep Building!' : performanceLevel}
            </h1>
            <p className="text-lg opacity-90">
              {needsRetry 
                ? `You scored ${Math.round(scorePercentage)}%. Build your vocabulary more!` 
                : `Outstanding vocabulary mastery!`}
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
                  data-testid="button-retry-word-builder"
                >
                  <Target className="w-4 h-4 mr-2" />
                  Try Again - Expand Vocabulary!
                </Button>
                <div className="p-3 bg-white bg-opacity-10 rounded-lg text-center">
                  <p className="text-sm">
                    Focus on {Object.entries(gameStats.categoryScores)
                      .filter(([, scores]) => scores.correct / scores.total < 0.5)
                      .map(([category]) => category)
                      .join(', ') || 'vocabulary building'} to improve!
                  </p>
                </div>
              </>
            ) : (
              <>
                <Button
                  onClick={startGame}
                  className="w-full bg-white text-green-600 hover:bg-gray-100 font-bold"
                  data-testid="button-play-again-word-builder"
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

  const timeProgress = (timeRemaining / currentWordData.timeLimit) * 100;

  return (
    <div className="mobile-container bg-gradient-to-br from-purple-600 via-violet-600 to-indigo-800">
      <div className="flex flex-col h-full text-white">
        {/* Advanced Header */}
        <div className="p-4 bg-black bg-opacity-20 backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              onClick={onBack}
              className="text-white hover:bg-white hover:bg-opacity-20"
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="border-white text-white">
                {currentWordData.category}
              </Badge>
              <Badge className={`${currentWordData.difficulty === 'expert' ? 'bg-red-500' : 
                                  currentWordData.difficulty === 'advanced' ? 'bg-orange-500' :
                                  currentWordData.difficulty === 'intermediate' ? 'bg-yellow-500' : 'bg-green-500'}`}>
                {currentWordData.difficulty}
              </Badge>
              <div className="flex items-center space-x-1">
                <Trophy className="w-4 h-4 text-yellow-400" />
                <span className="font-bold" data-testid="text-score">{score}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Word {currentWord + 1} of 8</span>
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-orange-400" />
                <span>Streak: {streak}</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Timer className="w-4 h-4" />
              <div className="flex-1 bg-white bg-opacity-20 rounded-full h-2">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${
                    timeRemaining <= 10 ? 'bg-red-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${timeProgress}%` }}
                />
              </div>
              <span className="text-sm font-bold">{timeRemaining}s</span>
            </div>
          </div>
        </div>

        {/* Main Game Area */}
        <div className="flex-1 p-6 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentWord}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Word Building Area */}
              <Card className="bg-white bg-opacity-10 backdrop-blur-md border-white border-opacity-20">
                <CardContent className="p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Build the Word</h2>
                    <Badge className="bg-yellow-500 text-black">
                      {currentWordData.points} pts
                    </Badge>
                  </div>

                  {/* User's word building area */}
                  <div className="min-h-16 p-4 bg-blue-500 bg-opacity-30 rounded-lg border-2 border-dashed border-blue-300 mb-4">
                    <h3 className="text-sm opacity-80 mb-2">Your Word:</h3>
                    <div className="flex flex-wrap gap-2">
                      {draggedLetters.map((letter, index) => (
                        <motion.button
                          key={`dragged-${index}`}
                          onClick={() => handleLetterClick(letter, index, false)}
                          className="w-10 h-10 bg-blue-600 rounded-lg text-white font-bold hover:bg-blue-700 transition-colors"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                        >
                          {letter}
                        </motion.button>
                      ))}
                      {draggedLetters.length === 0 && (
                        <p className="text-white opacity-50 text-center w-full">
                          Click letters below to build your word
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Available letters */}
                  <div>
                    <h3 className="text-sm opacity-80 mb-2">Available Letters:</h3>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {availableLetters.map((letter, index) => (
                        <motion.button
                          key={`available-${index}`}
                          onClick={() => handleLetterClick(letter, index, true)}
                          className="w-10 h-10 bg-white bg-opacity-20 rounded-lg text-white font-bold hover:bg-opacity-30 transition-colors"
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          {letter}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Hints and Etymology */}
              <div className="grid grid-cols-1 gap-4">
                <div className="flex space-x-2">
                  <Button
                    onClick={useHint}
                    disabled={hintsUsed >= currentWordData.hints.length}
                    variant="outline"
                    size="sm"
                    className="border-white text-white flex-1"
                    data-testid="button-hint"
                  >
                    <Lightbulb className="w-4 h-4 mr-2" />
                    Hint ({hintsUsed}/{currentWordData.hints.length})
                  </Button>
                  <Button
                    onClick={showWordEtymology}
                    variant="outline"
                    size="sm"
                    className="border-white text-white flex-1"
                    data-testid="button-etymology"
                  >
                    <Brain className="w-4 h-4 mr-2" />
                    Etymology
                  </Button>
                </div>

                <AnimatePresence>
                  {showHint && hintsUsed > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="p-3 bg-yellow-500 bg-opacity-30 rounded-lg"
                    >
                      <p className="text-sm text-yellow-100">
                        💡 {currentWordData.hints[hintsUsed - 1]}
                      </p>
                    </motion.div>
                  )}

                  {showEtymology && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="p-3 bg-purple-500 bg-opacity-30 rounded-lg"
                    >
                      <p className="text-sm text-purple-100">
                        📚 <strong>Etymology:</strong> {currentWordData.etymology}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Submit Button */}
              <Button
                onClick={() => handleSubmit()}
                disabled={draggedLetters.length === 0}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 font-bold py-3"
                data-testid="button-submit-word"
              >
                <Award className="w-4 h-4 mr-2" />
                Submit Word
              </Button>

              {/* Result Display */}
              <AnimatePresence>
                {showDefinition && (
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
                    <p className="text-sm opacity-90 mb-2">
                      <strong>Definition:</strong> {currentWordData.definition}
                    </p>
                    <p className="text-xs opacity-80">
                      <strong>Example:</strong> {currentWordData.usageExample}
                    </p>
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