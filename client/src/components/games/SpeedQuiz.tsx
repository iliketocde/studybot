import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Clock, Zap, CheckCircle, XCircle } from "lucide-react";

interface Question {
  id: number;
  question: string;
  options: string[];
  correct: number;
  subject: string;
}

interface SpeedQuizProps {
  onGameEnd: (score: number, xpEarned: number) => void;
  onBack: () => void;
}

export function SpeedQuiz({ onGameEnd, onBack }: SpeedQuizProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);

  // Sample questions for the speed quiz
  const questions: Question[] = [
    {
      id: 1,
      question: "What is 12 × 8?",
      options: ["84", "96", "102", "88"],
      correct: 1,
      subject: "Math"
    },
    {
      id: 2,
      question: "Which planet is closest to the Sun?",
      options: ["Venus", "Mercury", "Mars", "Earth"],
      correct: 1,
      subject: "Science"
    },
    {
      id: 3,
      question: "What is the capital of France?",
      options: ["London", "Berlin", "Paris", "Rome"],
      correct: 2,
      subject: "Geography"
    },
    {
      id: 4,
      question: "Who wrote 'Romeo and Juliet'?",
      options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
      correct: 1,
      subject: "Literature"
    },
    {
      id: 5,
      question: "What is 15 + 27?",
      options: ["42", "41", "43", "40"],
      correct: 0,
      subject: "Math"
    },
    {
      id: 6,
      question: "Which gas do plants absorb from the atmosphere?",
      options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
      correct: 2,
      subject: "Science"
    },
    {
      id: 7,
      question: "What is the largest ocean on Earth?",
      options: ["Atlantic", "Indian", "Arctic", "Pacific"],
      correct: 3,
      subject: "Geography"
    },
    {
      id: 8,
      question: "What is 144 ÷ 12?",
      options: ["11", "12", "13", "14"],
      correct: 1,
      subject: "Math"
    }
  ];

  useEffect(() => {
    if (gameStarted && !gameEnded && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !gameEnded) {
      handleGameEnd();
    }
  }, [timeLeft, gameStarted, gameEnded]);

  const startGame = () => {
    setGameStarted(true);
    setTimeLeft(30);
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setGameEnded(false);
  };

  const handleAnswer = (answerIndex: number) => {
    if (selectedAnswer !== null || gameEnded) return;
    
    setSelectedAnswer(answerIndex);
    setShowResult(true);
    
    const isCorrect = answerIndex === questions[currentQuestion].correct;
    if (isCorrect) {
      setScore(score + 10);
    }

    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
        setShowResult(false);
      } else {
        handleGameEnd();
      }
    }, 1500);
  };

  const handleGameEnd = () => {
    setGameEnded(true);
    const finalScore = score + (selectedAnswer === questions[currentQuestion]?.correct ? 10 : 0);
    const xpEarned = Math.round(finalScore * 1.5);
    onGameEnd(finalScore, xpEarned);
  };

  if (!gameStarted) {
    return (
      <div className="mobile-container bg-gradient-to-br from-blue-500 to-purple-600">
        <div className="flex flex-col items-center justify-center h-full text-white p-6">
          <Button
            variant="ghost"
            onClick={onBack}
            className="absolute top-4 left-4 text-white hover:bg-white hover:bg-opacity-20"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>

          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Speed Quiz</h1>
            <p className="text-lg opacity-90">Answer as many questions as you can in 30 seconds!</p>
          </div>

          <div className="bg-white bg-opacity-10 rounded-xl p-6 mb-8 w-full max-w-sm">
            <h3 className="font-semibold mb-4 text-center">Game Rules</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 mr-2 text-green-300" />
                30 seconds to answer questions
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 mr-2 text-green-300" />
                10 points per correct answer
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 mr-2 text-green-300" />
                Earn 1.5x XP for your final score
              </li>
            </ul>
          </div>

          <Button
            onClick={startGame}
            size="lg"
            className="bg-white text-purple-600 hover:bg-gray-100 font-bold px-8 py-3"
            data-testid="button-start-game"
          >
            Start Quiz
          </Button>
        </div>
      </div>
    );
  }

  if (gameEnded) {
    const finalScore = score;
    const xpEarned = Math.round(finalScore * 1.5);
    
    return (
      <div className="mobile-container bg-gradient-to-br from-green-500 to-blue-600">
        <div className="flex flex-col items-center justify-center h-full text-white p-6">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Quiz Complete!</h1>
            <p className="text-lg opacity-90">Great job on finishing the speed quiz!</p>
          </div>

          <div className="bg-white bg-opacity-10 rounded-xl p-6 mb-8 w-full max-w-sm text-center">
            <div className="mb-4">
              <div className="text-4xl font-bold text-yellow-300">{finalScore}</div>
              <div className="text-sm opacity-80">Points Earned</div>
            </div>
            <div className="mb-4">
              <div className="text-2xl font-bold text-green-300">{xpEarned}</div>
              <div className="text-sm opacity-80">XP Gained</div>
            </div>
            <div>
              <div className="text-xl font-bold">{currentQuestion + 1}/{questions.length}</div>
              <div className="text-sm opacity-80">Questions Answered</div>
            </div>
          </div>

          <div className="space-y-3 w-full max-w-sm">
            <Button
              onClick={startGame}
              className="w-full bg-white text-purple-600 hover:bg-gray-100 font-bold"
              data-testid="button-play-again"
            >
              Play Again
            </Button>
            <Button
              onClick={onBack}
              variant="outline"
              className="w-full border-white text-white hover:bg-white hover:text-purple-600"
              data-testid="button-back-to-games"
            >
              Back to Games
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="mobile-container bg-gradient-to-br from-blue-500 to-purple-600">
      <div className="flex flex-col h-full text-white p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={onBack}
            className="text-white hover:bg-white hover:bg-opacity-20"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5" />
              <span className="font-bold text-lg" data-testid="text-timer">{timeLeft}s</span>
            </div>
            <div className="text-right">
              <div className="font-bold" data-testid="text-score">{score}</div>
              <div className="text-xs opacity-80">Score</div>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span>Question {currentQuestion + 1} of {questions.length}</span>
            <span>{question.subject}</span>
          </div>
          <div className="w-full bg-white bg-opacity-20 rounded-full h-2">
            <div 
              className="bg-white rounded-full h-2 transition-all duration-300"
              style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="flex-1 flex flex-col justify-center">
          <Card className="bg-white bg-opacity-10 border-none mb-6">
            <CardContent className="p-6 text-center">
              <h2 className="text-xl font-bold text-white mb-4" data-testid="text-question">
                {question.question}
              </h2>
            </CardContent>
          </Card>

          {/* Answer Options */}
          <div className="grid grid-cols-1 gap-3">
            {question.options.map((option, index) => {
              let buttonClass = "bg-white bg-opacity-20 text-white border-white hover:bg-white hover:text-purple-600";
              
              if (showResult && selectedAnswer !== null) {
                if (index === question.correct) {
                  buttonClass = "bg-green-500 text-white border-green-500";
                } else if (index === selectedAnswer) {
                  buttonClass = "bg-red-500 text-white border-red-500";
                } else {
                  buttonClass = "bg-white bg-opacity-10 text-white border-white opacity-50";
                }
              }

              return (
                <Button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  disabled={selectedAnswer !== null}
                  variant="outline"
                  className={`p-4 text-left justify-start font-medium ${buttonClass}`}
                  data-testid={`button-option-${index}`}
                >
                  <div className="flex items-center">
                    <span className="w-6 h-6 rounded-full bg-current bg-opacity-20 flex items-center justify-center mr-3 text-sm font-bold">
                      {String.fromCharCode(65 + index)}
                    </span>
                    {option}
                  </div>
                  {showResult && index === question.correct && (
                    <CheckCircle className="w-5 h-5 ml-auto" />
                  )}
                  {showResult && index === selectedAnswer && index !== question.correct && (
                    <XCircle className="w-5 h-5 ml-auto" />
                  )}
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}