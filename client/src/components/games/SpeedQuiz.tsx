import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Clock, Star, Trophy, RotateCcw } from "lucide-react";

interface Question {
  question: string;
  options: string[];
  answer: string;
}

interface SpeedQuizProps {
  onGameEnd: (score: number, xpEarned: number) => void;
  onBack: () => void;
}

// Placeholder questions - TODO: AI-generated questions here
const PLACEHOLDER_QUESTIONS: Question[] = [
  { question: "What is 2 + 2?", options: ["3", "4", "5", "6"], answer: "4" },
  { question: "Which planet is closest to the Sun?", options: ["Venus", "Mercury", "Earth", "Mars"], answer: "Mercury" },
  { question: "What is the capital of France?", options: ["London", "Berlin", "Paris", "Madrid"], answer: "Paris" },
  { question: "How many sides does a triangle have?", options: ["2", "3", "4", "5"], answer: "3" },
  { question: "What is 5 × 6?", options: ["25", "30", "35", "40"], answer: "30" },
  { question: "Which gas do plants absorb from the air?", options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], answer: "Carbon Dioxide" },
  { question: "What is the largest mammal?", options: ["Elephant", "Blue Whale", "Giraffe", "Hippopotamus"], answer: "Blue Whale" },
  { question: "How many minutes are in an hour?", options: ["50", "60", "70", "80"], answer: "60" },
  { question: "What color do you get by mixing red and blue?", options: ["Green", "Yellow", "Purple", "Orange"], answer: "Purple" },
  { question: "Which season comes after winter?", options: ["Summer", "Fall", "Autumn", "Spring"], answer: "Spring" },
  { question: "What is 100 ÷ 10?", options: ["5", "10", "15", "20"], answer: "10" },
  { question: "Which continent is Egypt in?", options: ["Asia", "Europe", "Africa", "Australia"], answer: "Africa" },
  { question: "How many days are in a week?", options: ["5", "6", "7", "8"], answer: "7" },
  { question: "What is the smallest prime number?", options: ["1", "2", "3", "4"], answer: "2" },
  { question: "Which organ pumps blood in the human body?", options: ["Brain", "Liver", "Heart", "Lungs"], answer: "Heart" }
];

export function SpeedQuiz({ onGameEnd, onBack }: SpeedQuizProps) {
  const [gameState, setGameState] = useState<'waiting' | 'playing' | 'finished'>('waiting');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswering, setIsAnswering] = useState(false);
  const [questionStartTime, setQuestionStartTime] = useState<number>(0);
  const [shuffledQuestions, setShuffledQuestions] = useState<Question[]>([]);

  // Shuffle questions when game starts
  const shuffleQuestions = useCallback(() => {
    const shuffled = [...PLACEHOLDER_QUESTIONS].sort(() => Math.random() - 0.5);
    setShuffledQuestions(shuffled);
  }, []);

  // Start game
  const startGame = () => {
    shuffleQuestions();
    setGameState('playing');
    setCurrentQuestionIndex(0);
    setScore(0);
    setTimeLeft(60);
    setQuestionsAnswered(0);
    setSelectedAnswer(null);
    setQuestionStartTime(Date.now());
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

  // End game
  const endGame = () => {
    setGameState('finished');
    const xpEarned = Math.floor(score * 1.5); // XP calculation
    onGameEnd(score, xpEarned);
  };

  // Handle answer selection
  const handleAnswerSelect = (answer: string) => {
    if (isAnswering) return;
    
    setIsAnswering(true);
    setSelectedAnswer(answer);
    
    const currentQuestion = shuffledQuestions[currentQuestionIndex];
    const isCorrect = answer === currentQuestion.answer;
    const timeToAnswer = (Date.now() - questionStartTime) / 1000;
    
    let pointsEarned = 0;
    if (isCorrect) {
      pointsEarned = 10;
      // Speed bonus for answers under 3 seconds
      if (timeToAnswer < 3) {
        pointsEarned += 5;
      }
    }
    
    setScore(prev => prev + pointsEarned);
    setQuestionsAnswered(prev => prev + 1);
    
    // Show result briefly, then move to next question
    setTimeout(() => {
      if (currentQuestionIndex < shuffledQuestions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setSelectedAnswer(null);
        setIsAnswering(false);
        setQuestionStartTime(Date.now());
      } else {
        endGame();
      }
    }, 1000);
  };

  const currentQuestion = shuffledQuestions[currentQuestionIndex];

  // Waiting screen
  if (gameState === 'waiting') {
    return (
      <div className="mobile-container">
        <div className="page-content">
          <div className="content-safe-wide section-spacing text-center">
            {/* Header */}
            <div className="mb-8">
              <div className="w-20 h-20 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-primary-contrast mb-2">Speed Quiz</h1>
              <p className="text-secondary-contrast">60 seconds to answer as many questions as possible!</p>
            </div>

            {/* Rules */}
            <div className="mobile-card mb-8">
              <h3 className="font-semibold text-primary-contrast mb-4">How to Play:</h3>
              <div className="text-left space-y-2 text-secondary-contrast">
                <div className="flex items-center space-x-2">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span>Correct answer: +10 points</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Star className="w-4 h-4 text-green-500" />
                  <span>Answer under 3 seconds: +5 bonus</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-blue-500" />
                  <span>60 seconds total time</span>
                </div>
              </div>
            </div>

            {/* Start button */}
            <Button
              onClick={startGame}
              className="mobile-button-large w-full bg-yellow-500 hover:bg-yellow-600 text-white"
              data-testid="button-start-speed-quiz"
            >
              Start Game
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
    const xpEarned = Math.floor(score * 1.5);
    return (
      <div className="mobile-container">
        <div className="page-content">
          <div className="content-safe-wide section-spacing text-center">
            {/* Header */}
            <div className="mb-8">
              <div className="w-20 h-20 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-primary-contrast mb-2">Game Over!</h1>
              <p className="text-secondary-contrast">Great job on the Speed Quiz!</p>
            </div>

            {/* Results */}
            <div className="mobile-card mb-8">
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-4xl font-bold text-yellow-500 mb-2" data-testid="text-final-score">
                    {score}
                  </div>
                  <div className="text-secondary-contrast">Final Score</div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-primary" data-testid="text-questions-answered">
                      {questionsAnswered}
                    </div>
                    <div className="text-xs text-secondary-contrast">Questions Answered</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-500" data-testid="text-xp-earned">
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
                className="mobile-button w-full bg-yellow-500 hover:bg-yellow-600 text-white"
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
  return (
    <div className="mobile-container">
      <div className="page-content">
        <div className="content-safe-wide">
          {/* Game header */}
          <div className="mobile-card mb-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary" data-testid="text-current-score">
                  {score}
                </div>
                <div className="text-xs text-secondary-contrast">Score</div>
              </div>
              
              <div className="text-center">
                <div className={`text-2xl font-bold ${timeLeft <= 10 ? 'text-red-500' : 'text-blue-500'}`} data-testid="text-time-left">
                  {timeLeft}s
                </div>
                <div className="text-xs text-secondary-contrast">Time Left</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-green-500" data-testid="text-question-count">
                  {questionsAnswered}
                </div>
                <div className="text-xs text-secondary-contrast">Answered</div>
              </div>
            </div>
            
            {/* Time progress bar */}
            <Progress value={(timeLeft / 60) * 100} className="h-2" />
          </div>

          {/* Question */}
          {currentQuestion && (
            <div className="mobile-card mb-6">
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
        </div>
      </div>
    </div>
  );
}