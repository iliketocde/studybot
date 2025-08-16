import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Camera, Eye, Trophy, Lightbulb, AlertTriangle } from "lucide-react";
import { getAvatarEmoji } from "@/components/AvatarSelector";
import { getThemeForGrade, getEncouragementMessage, getGameStyleForGrade } from "@/utils/gradeThemes";
import type { User } from "@shared/schema";

interface Picture {
  id: number;
  emoji: string;
  name: string;
  hints: string[];
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

interface GuessThePictureProps {
  onGameEnd: (score: number, xpEarned: number) => void;
  onBack: () => void;
}

export function GuessThePicture({ onGameEnd, onBack }: GuessThePictureProps) {
  const [currentPicture, setCurrentPicture] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [userGuess, setUserGuess] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  
  // Get user data for avatar and grade-based theming
  const { data: userData } = useQuery({
    queryKey: ["/api/auth/me"],
    retry: false,
  });
  
  const user = userData?.user as User;
  const userGrade = user ? parseInt(user.grade) || 3 : 3;
  const gameStyle = getGameStyleForGrade(userGrade);
  const theme = getThemeForGrade(userGrade);

  // Educational pictures to guess
  const pictures: Picture[] = [
    {
      id: 1,
      emoji: "🌞",
      name: "Sun",
      hints: ["Nuclear fusion powers this celestial body", "It's classified as a G-type main-sequence star", "Its core temperature reaches 15 million degrees Celsius"],
      category: "Astrophysics",
      difficulty: "easy"
    },
    {
      id: 2,
      emoji: "🌍",
      name: "Earth",
      hints: ["Located in the habitable zone with liquid water", "Tilted at 23.5 degrees creating seasonal variations", "Protected by a magnetosphere deflecting solar wind"],
      category: "Planetary Science", 
      difficulty: "easy"
    },
    {
      id: 3,
      emoji: "🦴",
      name: "Bone",
      hints: ["Composed of collagen protein matrix and hydroxyapatite crystals", "Undergoes continuous remodeling by osteoblasts and osteoclasts", "Contains red bone marrow producing hematopoietic stem cells"],
      category: "Human Physiology",
      difficulty: "medium"
    },
    {
      id: 4,
      emoji: "🧬",
      name: "DNA",
      hints: ["Antiparallel strands with complementary base pairing", "Contains 3.2 billion base pairs in human genome", "Undergoes semiconservative replication during cell division"],
      category: "Molecular Biology",
      difficulty: "hard"
    },
    {
      id: 5,
      emoji: "⚛️",
      name: "Atom",
      hints: ["Electron probability clouds described by quantum mechanics", "Nuclear binding energy follows Einstein's mass-energy equivalence", "Electron configuration determines chemical bonding properties"],
      category: "Quantum Chemistry",
      difficulty: "medium"
    },
    {
      id: 6,
      emoji: "🔭",
      name: "Telescope",
      hints: ["Used to see far away", "Astronomers use this", "Can see stars and planets"],
      category: "Science",
      difficulty: "easy"
    },
    {
      id: 7,
      emoji: "🧮",
      name: "Abacus",
      hints: ["Ancient calculator", "Uses beads to count", "Still used for math"],
      category: "Math",
      difficulty: "medium"
    },
    {
      id: 8,
      emoji: "📐",
      name: "Triangle",
      hints: ["Has three sides", "Shape with three angles", "Used in geometry"],
      category: "Math",
      difficulty: "easy"
    },
    {
      id: 9,
      emoji: "🗺️",
      name: "Map",
      hints: ["Shows locations", "Helps with navigation", "Can show countries"],
      category: "Geography",
      difficulty: "easy"
    },
    {
      id: 10,
      emoji: "🏛️",
      name: "Museum",
      hints: ["Displays historical artifacts", "Educational building", "Preserves culture"],
      category: "History",
      difficulty: "medium"
    }
  ];

  const shuffledPictures = [...pictures].sort(() => Math.random() - 0.5);

  const currentPic = shuffledPictures[currentPicture];

  const handleGuess = () => {
    if (!userGuess.trim()) return;

    const isCorrect = userGuess.toLowerCase().trim() === currentPic.name.toLowerCase();
    
    if (isCorrect) {
      // Calculate points based on difficulty and hints used
      let points = 0;
      switch (currentPic.difficulty) {
        case 'easy': points = 10; break;
        case 'medium': points = 20; break;
        case 'hard': points = 30; break;
      }
      
      // Reduce points for hints used
      points = Math.max(5, points - (hintsUsed * 5));
      
      setScore(prev => prev + points);
      setQuestionsAnswered(prev => prev + 1);
      
      // Move to next picture
      if (currentPicture < shuffledPictures.length - 1) {
        setCurrentPicture(prev => prev + 1);
        setUserGuess("");
        setShowHint(false);
        setHintsUsed(0);
      } else {
        handleGameEnd();
      }
    } else {
      setLives(prev => prev - 1);
      if (lives <= 1) {
        handleGameEnd();
      }
    }
    
    setUserGuess("");
  };

  const useHint = () => {
    if (hintsUsed < currentPic.hints.length) {
      setShowHint(true);
      setHintsUsed(prev => prev + 1);
    }
  };

  const handleGameEnd = () => {
    setGameEnded(true);
    const finalScore = score;
    const xpEarned = Math.round(finalScore * 1.4);
    onGameEnd(finalScore, xpEarned);
  };

  const startGame = () => {
    setGameStarted(true);
    setCurrentPicture(0);
    setScore(0);
    setLives(3);
    setUserGuess("");
    setShowHint(false);
    setHintsUsed(0);
    setQuestionsAnswered(0);
    setGameEnded(false);
  };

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

          <div className="text-center mb-8">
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
              <Camera className="w-10 h-10" />
            </div>
            <h1 className={`text-3xl font-bold mb-2 ${gameStyle.textClassName}`}>
              {theme.gameElements.gameTitles.guessThePicture}
            </h1>
            <p className="text-lg opacity-90">
              {theme.gameElements.encouragementTone === 'very-encouraging' 
                ? "Let's guess what the emojis represent! You've got this! 🌟" 
                : "Look at the emoji and guess what it represents!"
              }
            </p>
          </div>

          <div className="bg-white bg-opacity-10 rounded-xl p-6 mb-8 w-full max-w-sm">
            <h3 className="font-semibold mb-4 text-center">How to Play</h3>
            <ul className="space-y-2 text-sm">
              <li>• Look at the emoji shown</li>
              <li>• Type what you think it represents</li>
              <li>• Use hints if you're stuck</li>
              <li>• Easy: 10 points, Medium: 20, Hard: 30</li>
              <li>• You have 3 lives - don't waste them!</li>
            </ul>
          </div>

          <Button
            onClick={startGame}
            size="lg"
            className={`bg-white text-green-600 hover:bg-gray-100 font-bold px-8 py-3 ${gameStyle.buttonClassName}`}
            data-testid="button-start-game"
          >
            {theme.gameElements.encouragementTone === 'very-encouraging' ? "Let's Start! 🚀" : "Start Guessing"}
          </Button>
        </div>
      </div>
    );
  }

  if (gameEnded) {
    const finalScore = score;
    const xpEarned = Math.round(finalScore * 1.4);
    const maxPossibleScore = currentLevel === 'easy' ? 300 : currentLevel === 'medium' ? 600 : 900;
    const scorePercentage = (finalScore / maxPossibleScore) * 100;
    const needsRetry = scorePercentage < 50;
    
    return (
      <div className={`mobile-container ${needsRetry ? 'bg-gradient-to-br from-orange-600 to-red-700' : 'bg-gradient-to-br from-purple-600 to-indigo-700'}`}>
        <div className="flex flex-col items-center justify-center h-full text-white p-6">
          <div className="text-center mb-8">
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
                : 'Great guessing skills!'}
            </p>
          </div>

          <div className="bg-white bg-opacity-10 rounded-xl p-6 mb-8 w-full max-w-sm text-center">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-2xl font-bold text-yellow-300">{finalScore}</div>
                <div className="text-sm opacity-80">Points</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-300">{xpEarned}</div>
                <div className="text-sm opacity-80">XP</div>
              </div>
              <div>
                <div className="text-xl font-bold">{questionsAnswered}</div>
                <div className="text-sm opacity-80">Correct</div>
              </div>
              <div>
                <div className="text-xl font-bold">{3 - lives}</div>
                <div className="text-sm opacity-80">Wrong</div>
              </div>
            </div>
          </div>

          <div className="space-y-3 w-full max-w-sm">
            {needsRetry ? (
              <>
                <Button
                  onClick={startGame}
                  className={`w-full bg-orange-500 text-white hover:bg-orange-600 font-bold ${gameStyle.buttonClassName}`}
                  data-testid="button-retry-required"
                >
                  {theme.gameElements.encouragementTone === 'very-encouraging' ? "Let's Try Again! 🌟" : "Try Again - Practice More!"}
                </Button>
                <div className="p-3 bg-white bg-opacity-10 rounded-lg text-center">
                  <p className="text-sm">
                    You need to score at least 50% to pass. Keep practicing to improve your skills!
                  </p>
                </div>
              </>
            ) : (
              <>
                <Button
                  onClick={startGame}
                  className={`w-full bg-white text-green-600 hover:bg-gray-100 font-bold ${gameStyle.buttonClassName}`}
                  data-testid="button-play-again"
                >
                  {theme.gameElements.encouragementTone === 'very-encouraging' ? "Play Again! 🎮" : "Play Again"}
                </Button>
                <Button
                  onClick={onBack}
                  variant="outline"
                  className={`w-full border-white text-white hover:bg-white hover:text-green-600 ${gameStyle.buttonClassName}`}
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

  return (
    <div className={`mobile-container bg-gradient-to-br ${gameStyle.primaryGradient}`}>
      <div className="flex flex-col h-full text-white p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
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
                rotate: [0, 10, -10, 0]
              }}
              transition={{
                duration: 3.5,
                repeat: Infinity,
                repeatType: "reverse"
              }}
              className="text-3xl"
            >
              {getAvatarEmoji(user.avatarCharacter || "default")}
            </motion.div>
          )}
          
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <Eye className="w-4 h-4" />
              <span className="font-bold" data-testid="text-lives">{lives}</span>
            </div>
            <div className="text-center">
              <div className="font-bold" data-testid="text-score">{score}</div>
              <div className="opacity-80">Score</div>
            </div>
            <div className="text-center">
              <div className="font-bold" data-testid="text-progress">{currentPicture + 1}/{shuffledPictures.length}</div>
              <div className="opacity-80">Picture</div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span>{currentPic.category}</span>
            <span className={`capitalize ${
              currentPic.difficulty === 'easy' ? 'text-green-300' :
              currentPic.difficulty === 'medium' ? 'text-yellow-300' : 'text-red-300'
            }`}>
              {currentPic.difficulty}
            </span>
          </div>
          <div className="w-full bg-white bg-opacity-20 rounded-full h-2">
            <div 
              className="bg-white rounded-full h-2 transition-all duration-300"
              style={{ width: `${((currentPicture + 1) / shuffledPictures.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Picture Display */}
        <div className="flex-1 flex flex-col justify-center">
          <Card className="bg-white bg-opacity-10 border-none mb-6">
            <CardContent className="p-8 text-center">
              <div className="text-8xl mb-6" data-testid="emoji-display">
                {currentPic.emoji}
              </div>
              <p className="text-lg opacity-90 mb-4">What does this represent?</p>
              
              {/* Hints */}
              {showHint && hintsUsed > 0 && (
                <div className="bg-white bg-opacity-10 rounded-lg p-4 mb-4">
                  <div className="text-sm font-semibold mb-2">Hints:</div>
                  {currentPic.hints.slice(0, hintsUsed).map((hint, index) => (
                    <div key={index} className="text-sm opacity-80">
                      {index + 1}. {hint}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Input */}
          <div className="space-y-4">
            <input
              type="text"
              value={userGuess}
              onChange={(e) => setUserGuess(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleGuess()}
              placeholder="Type your guess..."
              className="w-full p-4 rounded-lg bg-white text-black font-medium text-center text-lg"
              data-testid="input-guess"
              autoFocus
            />
            
            <div className="flex space-x-3">
              <Button
                onClick={handleGuess}
                disabled={!userGuess.trim()}
                className="flex-1 bg-white text-green-600 hover:bg-gray-100 font-bold py-3"
                data-testid="button-submit-guess"
              >
                Guess
              </Button>
              
              <Button
                onClick={useHint}
                disabled={hintsUsed >= currentPic.hints.length}
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-green-600 px-6"
                data-testid="button-hint"
              >
                <Lightbulb className="w-5 h-5 mr-2" />
                Hint ({hintsUsed}/{currentPic.hints.length})
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}