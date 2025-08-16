import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Flame, Clock, Target, Trophy, AlertTriangle } from "lucide-react";

interface Challenge {
  id: number;
  question: string;
  answer: string;
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit: number; // seconds
}

interface StreakSaverProps {
  onGameEnd: (score: number, xpEarned: number, streakSaved?: boolean) => void;
  onBack: () => void;
  currentStreak?: number;
}

export function StreakSaver({ onGameEnd, onBack, currentStreak = 5 }: StreakSaverProps) {
  const [gameStarted, setGameStarted] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [challengesCompleted, setChallengesCompleted] = useState(0);
  const [streakSaved, setStreakSaved] = useState(false);
  const [score, setScore] = useState(0);

  // Streak saving challenges - these need to be completed to save streak
  const challenges: Challenge[] = [
    {
      id: 1,
      question: "What is 25 × 4?",
      answer: "100",
      subject: "Math",
      difficulty: "easy",
      timeLimit: 15
    },
    {
      id: 2,
      question: "What is the capital of Australia?",
      answer: "Canberra",
      subject: "Geography", 
      difficulty: "medium",
      timeLimit: 20
    },
    {
      id: 3,
      question: "How many sides does an octagon have?",
      answer: "8",
      subject: "Math",
      difficulty: "easy",
      timeLimit: 10
    },
    {
      id: 4,
      question: "What gas makes up most of Earth's atmosphere?",
      answer: "Nitrogen",
      subject: "Science",
      difficulty: "hard",
      timeLimit: 25
    },
    {
      id: 5,
      question: "Who wrote 'Pride and Prejudice'?",
      answer: "Jane Austen",
      subject: "Literature",
      difficulty: "medium",
      timeLimit: 20
    }
  ];

  const currentChallenge = challenges[challengeIndex];
  const requiredChallenges = 3; // Need to complete 3 out of 5 to save streak

  useEffect(() => {
    if (gameStarted && !gameEnded && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && gameStarted && !gameEnded) {
      // Time's up - move to next challenge or end game
      handleTimeUp();
    }
  }, [timeLeft, gameStarted, gameEnded]);

  useEffect(() => {
    if (gameStarted && currentChallenge) {
      setTimeLeft(currentChallenge.timeLimit);
    }
  }, [challengeIndex, gameStarted]);

  const handleTimeUp = () => {
    if (challengeIndex < challenges.length - 1) {
      setChallengeIndex(prev => prev + 1);
      setUserAnswer("");
    } else {
      handleGameEnd();
    }
  };

  const handleAnswer = () => {
    if (!userAnswer.trim()) return;

    const isCorrect = userAnswer.toLowerCase().trim() === 
                     currentChallenge.answer.toLowerCase().trim();

    if (isCorrect) {
      // Award points based on difficulty and time remaining
      let points = 0;
      switch (currentChallenge.difficulty) {
        case 'easy': points = 50; break;
        case 'medium': points = 75; break;
        case 'hard': points = 100; break;
      }
      
      // Bonus for time remaining
      const timeBonus = Math.floor(timeLeft * 2);
      points += timeBonus;
      
      setScore(prev => prev + points);
      setChallengesCompleted(prev => prev + 1);
    }

    // Move to next challenge or end game
    if (challengeIndex < challenges.length - 1) {
      setChallengeIndex(prev => prev + 1);
      setUserAnswer("");
    } else {
      handleGameEnd();
    }
  };

  const handleGameEnd = () => {
    setGameEnded(true);
    
    // Determine if streak is saved
    const saved = challengesCompleted >= requiredChallenges;
    setStreakSaved(saved);
    
    const finalScore = score;
    const xpEarned = Math.round(finalScore * (saved ? 1.5 : 1.0)); // Bonus XP if streak saved
    
    onGameEnd(finalScore, xpEarned, saved);
  };

  const startGame = () => {
    setGameStarted(true);
    setChallengeIndex(0);
    setUserAnswer("");
    setTimeLeft(challenges[0].timeLimit);
    setChallengesCompleted(0);
    setStreakSaved(false);
    setScore(0);
    setGameEnded(false);
  };

  if (!gameStarted) {
    return (
      <div className="mobile-container bg-gradient-to-br from-orange-500 to-red-600">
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
              <Flame className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Streak Saver</h1>
            <p className="text-lg opacity-90">Your {currentStreak}-day streak is at risk!</p>
          </div>

          <div className="bg-white bg-opacity-10 rounded-xl p-6 mb-8 w-full max-w-sm">
            <div className="flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6 text-yellow-300 mr-2" />
              <span className="font-semibold">Streak Emergency!</span>
            </div>
            <ul className="space-y-2 text-sm">
              <li>• Complete 3 out of 5 challenges to save your streak</li>
              <li>• Each challenge has a time limit</li>
              <li>• Faster answers = more points</li>
              <li>• Failure means starting a new streak tomorrow</li>
            </ul>
          </div>

          <div className="bg-red-500 bg-opacity-20 border border-red-400 rounded-lg p-4 mb-6 w-full max-w-sm text-center">
            <Flame className="w-8 h-8 mx-auto mb-2 text-orange-300" />
            <div className="text-2xl font-bold text-orange-300">{currentStreak}</div>
            <div className="text-sm">Day Streak at Risk</div>
          </div>

          <Button
            onClick={startGame}
            size="lg"
            className="bg-white text-red-600 hover:bg-gray-100 font-bold px-8 py-3"
            data-testid="button-start-game"
          >
            Save My Streak!
          </Button>
        </div>
      </div>
    );
  }

  if (gameEnded) {
    const finalScore = score;
    const xpEarned = Math.round(finalScore * (streakSaved ? 1.5 : 1.0));
    
    return (
      <div className={`mobile-container ${
        streakSaved 
          ? 'bg-gradient-to-br from-green-500 to-blue-600' 
          : 'bg-gradient-to-br from-gray-600 to-gray-800'
      }`}>
        <div className="flex flex-col items-center justify-center h-full text-white p-6">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              {streakSaved ? <Trophy className="w-10 h-10" /> : <AlertTriangle className="w-10 h-10" />}
            </div>
            <h1 className="text-3xl font-bold mb-2">
              {streakSaved ? 'Streak Saved!' : 'Streak Lost'}
            </h1>
            <p className="text-lg opacity-90">
              {streakSaved 
                ? `Your ${currentStreak}-day streak continues!` 
                : 'Your streak has ended. Start fresh tomorrow!'}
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
                <div className="text-xl font-bold">{challengesCompleted}</div>
                <div className="text-sm opacity-80">Completed</div>
              </div>
              <div>
                <div className="text-xl font-bold">{requiredChallenges}</div>
                <div className="text-sm opacity-80">Required</div>
              </div>
            </div>
            
            {streakSaved && (
              <div className="mt-4 p-3 bg-green-500 bg-opacity-20 rounded-lg">
                <div className="flex items-center justify-center">
                  <Flame className="w-5 h-5 text-orange-300 mr-2" />
                  <span className="text-lg font-bold text-orange-300">{currentStreak}</span>
                  <span className="text-sm ml-1">day streak preserved!</span>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 w-full max-w-sm">
            <Button
              onClick={startGame}
              className={`w-full font-bold ${
                streakSaved
                  ? 'bg-white text-green-600 hover:bg-gray-100'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
              data-testid="button-play-again"
            >
              Try Again
            </Button>
            <Button
              onClick={onBack}
              variant="outline"
              className="w-full border-white text-white hover:bg-white hover:text-red-600"
              data-testid="button-back-to-games"
            >
              Back to Games
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mobile-container bg-gradient-to-br from-orange-500 to-red-600">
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
          
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span className="font-bold text-lg" data-testid="text-timer">{timeLeft}s</span>
            </div>
            <div className="text-center">
              <div className="font-bold" data-testid="text-score">{score}</div>
              <div className="opacity-80">Score</div>
            </div>
            <div className="flex items-center space-x-1">
              <Flame className="w-4 h-4 text-orange-300" />
              <span className="font-bold" data-testid="text-streak">{currentStreak}</span>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span>Challenge {challengeIndex + 1} of {challenges.length}</span>
            <span>Need {requiredChallenges - challengesCompleted} more to save streak</span>
          </div>
          <div className="w-full bg-white bg-opacity-20 rounded-full h-2 mb-2">
            <div 
              className="bg-white rounded-full h-2 transition-all duration-300"
              style={{ width: `${((challengeIndex + 1) / challenges.length) * 100}%` }}
            />
          </div>
          <div className="w-full bg-white bg-opacity-20 rounded-full h-2">
            <div 
              className="bg-green-400 rounded-full h-2 transition-all duration-300"
              style={{ width: `${(challengesCompleted / requiredChallenges) * 100}%` }}
            />
          </div>
        </div>

        {/* Challenge */}
        <div className="flex-1 flex flex-col justify-center">
          <Card className="bg-white bg-opacity-10 border-none mb-6">
            <CardContent className="p-6 text-center">
              <div className="flex items-center justify-center mb-4">
                <span className="text-sm bg-white bg-opacity-20 px-3 py-1 rounded-full">
                  {currentChallenge.subject}
                </span>
                <span className={`text-sm px-3 py-1 rounded-full ml-2 ${
                  currentChallenge.difficulty === 'easy' ? 'bg-green-500' :
                  currentChallenge.difficulty === 'medium' ? 'bg-yellow-500' : 'bg-red-500'
                } bg-opacity-30`}>
                  {currentChallenge.difficulty}
                </span>
              </div>
              
              <h2 className="text-xl font-bold text-white mb-6" data-testid="text-question">
                {currentChallenge.question}
              </h2>
              
              <div className="bg-red-500 bg-opacity-20 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-center text-yellow-300">
                  <Target className="w-5 h-5 mr-2" />
                  <span className="text-sm">
                    You have {timeLeft} seconds to answer!
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Input */}
          <div className="space-y-4">
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAnswer()}
              placeholder="Type your answer..."
              className="w-full p-4 rounded-lg bg-white text-black font-medium text-center text-lg"
              data-testid="input-answer"
              autoFocus
            />
            
            <Button
              onClick={handleAnswer}
              disabled={!userAnswer.trim()}
              className="w-full bg-white text-red-600 hover:bg-gray-100 font-bold py-3 text-lg"
              data-testid="button-submit-answer"
            >
              Save My Streak!
            </Button>
          </div>
        </div>

        {/* Completed Challenges Indicator */}
        <div className="mt-4">
          <div className="flex justify-center space-x-2">
            {Array.from({ length: requiredChallenges }, (_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full ${
                  i < challengesCompleted ? 'bg-green-400' : 'bg-white bg-opacity-30'
                }`}
              />
            ))}
          </div>
          <div className="text-center text-xs mt-2 opacity-80">
            {challengesCompleted}/{requiredChallenges} challenges completed
          </div>
        </div>
      </div>
    </div>
  );
}