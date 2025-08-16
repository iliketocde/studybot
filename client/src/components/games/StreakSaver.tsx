import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RotateCcw, Trophy, Flame, Clock, AlertTriangle } from "lucide-react";

interface Question {
  question: string;
  options: string[];
  answer: string;
}

interface StreakSaverProps {
  onGameEnd: (score: number, xpEarned: number, streakSaved: boolean) => void;
  onBack: () => void;
  currentStreak?: number;
}

// Placeholder questions - TODO: AI-generated questions here
const PLACEHOLDER_QUESTIONS: Question[] = [
  { question: "What is 7 + 8?", options: ["14", "15", "16", "17"], answer: "15" },
  { question: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Saturn"], answer: "Mars" },
  { question: "What is the capital of Japan?", options: ["Seoul", "Beijing", "Tokyo", "Bangkok"], answer: "Tokyo" },
  { question: "How many sides does a hexagon have?", options: ["5", "6", "7", "8"], answer: "6" },
  { question: "What is 9 × 7?", options: ["56", "63", "72", "81"], answer: "63" },
  { question: "Which ocean is the largest?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], answer: "Pacific" },
  { question: "What gas makes up most of Earth's atmosphere?", options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"], answer: "Nitrogen" },
  { question: "How many continents are there?", options: ["5", "6", "7", "8"], answer: "7" },
  { question: "What is the freezing point of water?", options: ["0°C", "32°C", "100°C", "-10°C"], answer: "0°C" },
  { question: "Which is the smallest prime number?", options: ["0", "1", "2", "3"], answer: "2" }
];

export function StreakSaver({ onGameEnd, onBack, currentStreak = 5 }: StreakSaverProps) {
  const [gameState, setGameState] = useState<'waiting' | 'playing' | 'finished'>('waiting');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswering, setIsAnswering] = useState(false);
  const [gameQuestions, setGameQuestions] = useState<Question[]>([]);
  const [streakSaved, setStreakSaved] = useState(false);

  // Shuffle and select 5 questions
  const selectGameQuestions = () => {
    const shuffled = [...PLACEHOLDER_QUESTIONS].sort(() => Math.random() - 0.5);
    setGameQuestions(shuffled.slice(0, 5));
  };

  // Start game
  const startGame = () => {
    selectGameQuestions();
    setGameState('playing');
    setCurrentQuestionIndex(0);
    setCorrectAnswers(0);
    setTimeLeft(30);
    setSelectedAnswer(null);
    setIsAnswering(false);
    setStreakSaved(false);
  };

  // Timer effect
  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      endGame();
    }
  }, [gameState, timeLeft]);

  // Handle answer selection
  const handleAnswerSelect = (answer: string) => {
    if (isAnswering) return;
    
    setIsAnswering(true);
    setSelectedAnswer(answer);
    
    const currentQuestion = gameQuestions[currentQuestionIndex];
    const isCorrect = answer === currentQuestion.answer;
    
    if (isCorrect) {
      setCorrectAnswers(prev => prev + 1);
    }
    
    // Show result briefly, then move to next question
    setTimeout(() => {
      if (currentQuestionIndex < 4) { // 5 questions total (0-4)
        setCurrentQuestionIndex(prev => prev + 1);
        setSelectedAnswer(null);
        setIsAnswering(false);
      } else {
        endGame();
      }
    }, 1000);
  };

  // End game
  const endGame = () => {
    const saved = correctAnswers >= 4; // Need 4/5 correct to save streak
    setStreakSaved(saved);
    setGameState('finished');
    
    const score = correctAnswers * 20; // 20 points per correct answer
    const xpEarned = saved ? 100 : 50; // Bonus XP for saving streak
    
    onGameEnd(score, xpEarned, saved);
  };

  const currentQuestion = gameQuestions[currentQuestionIndex];
  const progressPercent = ((currentQuestionIndex + (selectedAnswer ? 1 : 0)) / 5) * 100;

  // Waiting screen
  if (gameState === 'waiting') {
    return (
      <div className="mobile-container">
        <div className="page-content">
          <div className="content-safe-wide section-spacing text-center">
            {/* Header */}
            <div className="mb-8">
              <div className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Flame className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-primary-contrast mb-2">Streak Saver</h1>
              <p className="text-secondary-contrast">Save your learning streak with a quick challenge!</p>
            </div>

            {/* Current streak display */}
            <div className="mobile-card mb-8">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <Flame className="w-8 h-8 text-orange-500" />
                <div>
                  <div className="text-3xl font-bold text-orange-500" data-testid="text-current-streak">
                    {currentStreak}
                  </div>
                  <div className="text-sm text-secondary-contrast">Day Streak</div>
                </div>
              </div>
              
              <div className="bg-red-50 dark:bg-red-900 dark:bg-opacity-30 p-4 rounded-lg">
                <div className="flex items-center space-x-2 text-red-600 dark:text-red-400">
                  <AlertTriangle className="w-5 h-5" />
                  <span className="font-semibold">Streak at Risk!</span>
                </div>
                <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                  Answer 4 out of 5 questions correctly to save your streak.
                </p>
              </div>
            </div>

            {/* Challenge details */}
            <div className="mobile-card mb-8">
              <h3 className="font-semibold text-primary-contrast mb-4">Challenge Rules:</h3>
              <div className="text-left space-y-2 text-secondary-contrast">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-blue-500" />
                  <span>30 seconds total</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-4 h-4 bg-green-500 rounded-full text-center text-white text-xs">5</span>
                  <span>5 quick questions</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-4 h-4 bg-orange-500 rounded-full text-center text-white text-xs">4</span>
                  <span>Need 4 correct to save streak</span>
                </div>
              </div>
            </div>

            {/* Start button */}
            <Button
              onClick={startGame}
              className="mobile-button-large w-full bg-red-500 hover:bg-red-600 text-white"
              data-testid="button-start-streak-saver"
            >
              <Flame className="w-5 h-5 mr-2" />
              Save My Streak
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
    const score = correctAnswers * 20;
    const xpEarned = streakSaved ? 100 : 50;

    return (
      <div className="mobile-container">
        <div className="page-content">
          <div className="content-safe-wide section-spacing text-center">
            {/* Header */}
            <div className="mb-8">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${
                streakSaved ? 'bg-green-500' : 'bg-red-500'
              }`}>
                {streakSaved ? <Trophy className="w-10 h-10 text-white" /> : <AlertTriangle className="w-10 h-10 text-white" />}
              </div>
              <h1 className="text-3xl font-bold text-primary-contrast mb-2">
                {streakSaved ? "Streak Saved!" : "Streak Lost"}
              </h1>
              <p className="text-secondary-contrast">
                {streakSaved 
                  ? "Great job! Your learning streak continues."
                  : "Don't worry, you can start a new streak tomorrow!"}
              </p>
            </div>

            {/* Results */}
            <div className="mobile-card mb-8">
              <div className="space-y-4">
                <div className="text-center">
                  <div className={`text-4xl font-bold mb-2 ${streakSaved ? 'text-green-500' : 'text-red-500'}`} data-testid="text-correct-answers">
                    {correctAnswers}/5
                  </div>
                  <div className="text-secondary-contrast">Correct Answers</div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-xl font-bold text-blue-500" data-testid="text-final-score">
                      {score}
                    </div>
                    <div className="text-xs text-secondary-contrast">Score</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-yellow-500" data-testid="text-xp-earned">
                      +{xpEarned}
                    </div>
                    <div className="text-xs text-secondary-contrast">XP Earned</div>
                  </div>
                </div>

                {streakSaved && (
                  <div className="bg-green-50 dark:bg-green-900 dark:bg-opacity-30 p-4 rounded-lg">
                    <div className="flex items-center justify-center space-x-2 text-green-600 dark:text-green-400">
                      <Flame className="w-5 h-5" />
                      <span className="font-semibold">Streak: {currentStreak} days</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-3">
              <Button
                onClick={startGame}
                className={`mobile-button w-full text-white ${
                  streakSaved ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'
                }`}
                data-testid="button-try-again"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Try Again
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
  return (
    <div className="mobile-container">
      <div className="page-content">
        <div className="content-safe-wide">
          {/* Game header */}
          <div className="mobile-card mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Flame className="w-6 h-6 text-red-500" />
                <span className="text-lg font-bold text-red-500">Streak Saver</span>
              </div>
              
              <div className="text-center">
                <div className={`text-2xl font-bold ${timeLeft <= 5 ? 'text-red-500' : 'text-blue-500'}`} data-testid="text-time-remaining">
                  {timeLeft}s
                </div>
                <div className="text-xs text-secondary-contrast">Time Left</div>
              </div>
            </div>
            
            {/* Progress */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-secondary-contrast">Progress</span>
                <span className="font-semibold" data-testid="text-question-progress">
                  {currentQuestionIndex + (selectedAnswer ? 1 : 0)}/5
                </span>
              </div>
              <Progress value={progressPercent} className="h-3" />
            </div>
            
            {/* Score tracker */}
            <div className="flex justify-between items-center mt-4 text-sm">
              <span className="text-secondary-contrast">Correct:</span>
              <span className={`font-bold ${correctAnswers >= 4 ? 'text-green-500' : 'text-orange-500'}`} data-testid="text-correct-count">
                {correctAnswers}/5 {correctAnswers >= 4 ? '✅ Streak Safe!' : '⚠️ Need ' + (4 - correctAnswers) + ' more'}
              </span>
            </div>
          </div>

          {/* Question */}
          {currentQuestion && (
            <div className="mobile-card mb-6">
              <div className="text-center mb-4">
                <span className="text-sm text-secondary-contrast">Question {currentQuestionIndex + 1}</span>
              </div>
              
              <h2 className="text-xl font-semibold text-primary-contrast mb-6 text-center" data-testid="text-question">
                {currentQuestion.question}
              </h2>
              
              {/* Answer options */}
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => {
                  let buttonClass = "mobile-button w-full text-left justify-start";
                  
                  if (selectedAnswer) {
                    if (option === currentQuestion.answer) {
                      buttonClass += " bg-green-500 text-white hover:bg-green-600";
                    } else if (option === selectedAnswer && option !== currentQuestion.answer) {
                      buttonClass += " bg-red-500 text-white hover:bg-red-600";
                    } else {
                      buttonClass += " opacity-50";
                    }
                  } else {
                    buttonClass += " bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border";
                  }
                  
                  return (
                    <Button
                      key={index}
                      onClick={() => handleAnswerSelect(option)}
                      className={buttonClass}
                      disabled={isAnswering}
                      data-testid={`button-option-${index}`}
                    >
                      <span className="w-6 h-6 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center text-sm font-semibold mr-3">
                        {String.fromCharCode(65 + index)}
                      </span>
                      {option}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TODO: Add visual streak indicator */}
          {/* TODO: Add different difficulty levels based on current streak */}
          {/* TODO: Add streak recovery options (watch ad, complete extra challenge) */}
          {/* TODO: Add streak milestone celebrations */}
        </div>
      </div>
    </div>
  );
}