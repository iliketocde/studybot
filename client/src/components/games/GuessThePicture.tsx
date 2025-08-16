import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RotateCcw, Trophy, Eye, Camera } from "lucide-react";

interface PictureData {
  id: number;
  answer: string;
  imageUrl: string;
  hints: string[];
}

interface GuessThePictureProps {
  onGameEnd: (score: number, xpEarned: number) => void;
  onBack: () => void;
}

// Placeholder images - TODO: Replace with actual images or AI-generated content
const PLACEHOLDER_PICTURES: PictureData[] = [
  { 
    id: 1, 
    answer: "elephant", 
    imageUrl: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><rect width='200' height='200' fill='%23e5e7eb'/><text x='50%' y='50%' text-anchor='middle' dy='0.3em' font-family='Arial' font-size='16' fill='%236b7280'>🐘 Elephant</text></svg>",
    hints: ["Large mammal", "Has a trunk", "Lives in Africa and Asia"]
  },
  { 
    id: 2, 
    answer: "pyramid", 
    imageUrl: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><rect width='200' height='200' fill='%23e5e7eb'/><text x='50%' y='50%' text-anchor='middle' dy='0.3em' font-family='Arial' font-size='16' fill='%236b7280'>🔺 Pyramid</text></svg>",
    hints: ["Ancient structure", "Found in Egypt", "Triangular shape"]
  },
  { 
    id: 3, 
    answer: "butterfly", 
    imageUrl: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><rect width='200' height='200' fill='%23e5e7eb'/><text x='50%' y='50%' text-anchor='middle' dy='0.3em' font-family='Arial' font-size='16' fill='%236b7280'>🦋 Butterfly</text></svg>",
    hints: ["Flying insect", "Colorful wings", "Starts as a caterpillar"]
  },
  { 
    id: 4, 
    answer: "volcano", 
    imageUrl: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><rect width='200' height='200' fill='%23e5e7eb'/><text x='50%' y='50%' text-anchor='middle' dy='0.3em' font-family='Arial' font-size='16' fill='%236b7280'>🌋 Volcano</text></svg>",
    hints: ["Mountain that erupts", "Shoots out lava", "Found at plate boundaries"]
  }
];

export function GuessThePicture({ onGameEnd, onBack }: GuessThePictureProps) {
  const [gameState, setGameState] = useState<'waiting' | 'playing' | 'finished'>('waiting');
  const [currentPictureIndex, setCurrentPictureIndex] = useState(0);
  const [blurLevel, setBlurLevel] = useState(20);
  const [guess, setGuess] = useState("");
  const [score, setScore] = useState(0);
  const [gameTime, setGameTime] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [pictureStartTime, setPictureStartTime] = useState(0);
  const [guessedCorrectly, setGuessedCorrectly] = useState(false);
  const [shuffledPictures, setShuffledPictures] = useState<PictureData[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);

  // Shuffle pictures when game starts
  const shufflePictures = () => {
    const shuffled = [...PLACEHOLDER_PICTURES].sort(() => Math.random() - 0.5);
    setShuffledPictures(shuffled);
  };

  // Start game
  const startGame = () => {
    shufflePictures();
    setGameState('playing');
    setCurrentPictureIndex(0);
    setBlurLevel(20);
    setGuess("");
    setScore(0);
    setStartTime(Date.now());
    setPictureStartTime(Date.now());
    setGuessedCorrectly(false);
    setHintsUsed(0);
    setGameTime(0);
  };

  // Timer effects
  useEffect(() => {
    if (gameState === 'playing') {
      const gameTimer = setInterval(() => {
        setGameTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
      return () => clearInterval(gameTimer);
    }
  }, [gameState, startTime]);

  // Blur reduction effect
  useEffect(() => {
    if (gameState === 'playing' && !guessedCorrectly && blurLevel > 0) {
      const blurTimer = setInterval(() => {
        setBlurLevel(prev => Math.max(0, prev - 2)); // Reduce blur every 2 seconds
      }, 2000);
      return () => clearInterval(blurTimer);
    }
  }, [gameState, guessedCorrectly, blurLevel]);

  // Handle guess submission
  const handleGuessSubmit = () => {
    if (!guess.trim()) return;

    const currentPicture = shuffledPictures[currentPictureIndex];
    const isCorrect = guess.toLowerCase().trim() === currentPicture.answer.toLowerCase();
    
    if (isCorrect) {
      setGuessedCorrectly(true);
      
      // Calculate score based on speed and blur level
      const timeToGuess = (Date.now() - pictureStartTime) / 1000;
      const speedBonus = Math.max(0, 20 - timeToGuess); // Bonus for quick guesses
      const clarityBonus = blurLevel; // More points for guessing with higher blur
      const hintPenalty = hintsUsed * 5; // Penalty for using hints
      const pointsEarned = Math.floor(50 + speedBonus + clarityBonus - hintPenalty);
      
      setScore(prev => prev + Math.max(10, pointsEarned)); // Minimum 10 points
      
      // Move to next picture after brief delay
      setTimeout(() => {
        if (currentPictureIndex < shuffledPictures.length - 1) {
          setCurrentPictureIndex(prev => prev + 1);
          setBlurLevel(20);
          setGuess("");
          setGuessedCorrectly(false);
          setPictureStartTime(Date.now());
          setHintsUsed(0);
        } else {
          endGame();
        }
      }, 2000);
    } else {
      // Wrong guess - provide feedback
      setGuess("");
      // TODO: Add visual feedback for wrong answer
    }
  };

  // Handle hint request
  const showHint = () => {
    if (hintsUsed < shuffledPictures[currentPictureIndex].hints.length) {
      setHintsUsed(prev => prev + 1);
    }
  };

  // Handle Enter key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleGuessSubmit();
    }
  };

  // End game
  const endGame = () => {
    setGameState('finished');
    const xpEarned = Math.floor(score * 1.4);
    onGameEnd(score, xpEarned);
  };

  // Skip current picture
  const skipPicture = () => {
    if (currentPictureIndex < shuffledPictures.length - 1) {
      setCurrentPictureIndex(prev => prev + 1);
      setBlurLevel(20);
      setGuess("");
      setGuessedCorrectly(false);
      setPictureStartTime(Date.now());
      setHintsUsed(0);
    } else {
      endGame();
    }
  };

  // Waiting screen
  if (gameState === 'waiting') {
    return (
      <div className="mobile-container">
        <div className="page-content">
          <div className="content-safe-wide section-spacing text-center">
            {/* Header */}
            <div className="mb-8">
              <div className="w-20 h-20 bg-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Camera className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-primary-contrast mb-2">Guess the Picture</h1>
              <p className="text-secondary-contrast">Identify images as they become clearer!</p>
            </div>

            {/* Rules */}
            <div className="mobile-card mb-8">
              <h3 className="font-semibold text-primary-contrast mb-4">How to Play:</h3>
              <div className="text-left space-y-2 text-secondary-contrast">
                <div>• Images start very blurry and clear up over time</div>
                <div>• Guess earlier for more points</div>
                <div>• Use hints if you're stuck (points penalty)</div>
                <div>• Complete all pictures to finish</div>
              </div>
            </div>

            {/* Start button */}
            <Button
              onClick={startGame}
              className="mobile-button-large w-full bg-pink-500 hover:bg-pink-600 text-white"
              data-testid="button-start-guess-picture"
            >
              Start Guessing
            </Button>

            <Button
              onClick={onBack}
              variant="ghost"
              className="mt-4 text-secondary-contrast"
              data-testid="button-back-to-games"
            >
              Back to Games
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Game over screen
  if (gameState === 'finished') {
    const xpEarned = Math.floor(score * 1.4);
    return (
      <div className="mobile-container">
        <div className="page-content">
          <div className="content-safe-wide section-spacing text-center">
            {/* Header */}
            <div className="mb-8">
              <div className="w-20 h-20 bg-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-primary-contrast mb-2">Great Job!</h1>
              <p className="text-secondary-contrast">You've identified all the pictures!</p>
            </div>

            {/* Results */}
            <div className="mobile-card mb-8">
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-4xl font-bold text-pink-500 mb-2" data-testid="text-final-score">
                    {score}
                  </div>
                  <div className="text-secondary-contrast">Final Score</div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-xl font-bold text-blue-500" data-testid="text-total-time">
                      {Math.floor(gameTime / 60)}:{(gameTime % 60).toString().padStart(2, '0')}
                    </div>
                    <div className="text-xs text-secondary-contrast">Total Time</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-green-500" data-testid="text-xp-earned">
                      +{xpEarned}
                    </div>
                    <div className="text-xs text-secondary-contrast">XP Earned</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-3">
              <Button
                onClick={startGame}
                className="mobile-button w-full bg-pink-500 hover:bg-pink-600 text-white"
                data-testid="button-play-again"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Play Again
              </Button>
              
              <Button
                onClick={onBack}
                variant="outline"
                className="mobile-button w-full"
                data-testid="button-back-to-games"
              >
                Back to Games
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Playing screen
  const currentPicture = shuffledPictures[currentPictureIndex];
  
  return (
    <div className="mobile-container">
      <div className="page-content">
        <div className="content-safe-wide">
          {/* Game header */}
          <div className="mobile-card mb-6">
            <div className="flex items-center justify-between">
              <div className="text-center">
                <div className="text-lg font-bold text-pink-500" data-testid="text-current-score">
                  {score}
                </div>
                <div className="text-xs text-secondary-contrast">Score</div>
              </div>
              
              <div className="text-center">
                <div className="text-lg font-bold text-blue-500" data-testid="text-picture-progress">
                  {currentPictureIndex + 1}/{shuffledPictures.length}
                </div>
                <div className="text-xs text-secondary-contrast">Pictures</div>
              </div>
              
              <div className="text-center">
                <div className="text-lg font-bold text-orange-500" data-testid="text-blur-level">
                  {Math.max(0, 100 - (blurLevel * 5))}%
                </div>
                <div className="text-xs text-secondary-contrast">Clear</div>
              </div>
            </div>
          </div>

          {/* Picture display */}
          {currentPicture && (
            <div className="mobile-card mb-6 text-center">
              <div className="mb-4">
                <img
                  src={currentPicture.imageUrl}
                  alt="Guess this picture"
                  className="w-full max-w-sm mx-auto rounded-lg"
                  style={{
                    filter: `blur(${blurLevel}px)`,
                    transition: 'filter 0.5s ease-in-out'
                  }}
                  data-testid="picture-to-guess"
                />
              </div>
              
              {/* Clarity indicator */}
              <div className="flex items-center justify-center space-x-2 text-secondary-contrast">
                <Eye className="w-4 h-4" />
                <span className="text-sm">
                  {blurLevel > 15 ? "Very Blurry" : blurLevel > 10 ? "Blurry" : blurLevel > 5 ? "Slightly Blurry" : "Clear"}
                </span>
              </div>
            </div>
          )}

          {/* Hints */}
          {currentPicture && hintsUsed > 0 && (
            <div className="mobile-card mb-6">
              <h3 className="font-semibold text-primary-contrast mb-3">Hints:</h3>
              <div className="space-y-2">
                {currentPicture.hints.slice(0, hintsUsed).map((hint, index) => (
                  <div key={index} className="text-sm text-secondary-contrast bg-blue-50 dark:bg-blue-900 dark:bg-opacity-30 p-2 rounded">
                    💡 {hint}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Input area */}
          <div className="mobile-card mb-6">
            <div className="space-y-4">
              <div className="flex space-x-2">
                <Input
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="What do you see?"
                  className="flex-1"
                  disabled={guessedCorrectly}
                  data-testid="input-guess"
                />
                <Button
                  onClick={handleGuessSubmit}
                  disabled={!guess.trim() || guessedCorrectly}
                  className="mobile-button px-6"
                  data-testid="button-submit-guess"
                >
                  Guess
                </Button>
              </div>
              
              <div className="flex space-x-2">
                <Button
                  onClick={showHint}
                  variant="outline"
                  className="flex-1"
                  disabled={hintsUsed >= currentPicture?.hints.length || guessedCorrectly}
                  data-testid="button-show-hint"
                >
                  💡 Hint ({hintsUsed}/{currentPicture?.hints.length || 0})
                </Button>
                <Button
                  onClick={skipPicture}
                  variant="outline"
                  className="flex-1"
                  disabled={guessedCorrectly}
                  data-testid="button-skip-picture"
                >
                  Skip
                </Button>
              </div>
            </div>
            
            {guessedCorrectly && (
              <div className="mt-4 text-center text-green-600 font-semibold">
                ✅ Correct! Moving to next picture...
              </div>
            )}
          </div>

          {/* TODO: Add actual image loading and blurring */}
          {/* TODO: Add category-based images (animals, geography, objects) */}
          {/* TODO: Add difficulty levels with different blur reduction speeds */}
          {/* TODO: Add sound effects for correct/incorrect guesses */}
        </div>
      </div>
    </div>
  );
}