import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Trophy, BookOpen, Clock, CheckCircle, XCircle } from "lucide-react";
import { ConfettiCelebration } from "@/components/confetti-celebration";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PlacementQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  difficulty: "beginner" | "intermediate" | "advanced";
}

interface PlacementTestProps {
  subjectName?: string;
}

const placementQuestions = {
  Math: [
    // Beginner
    { 
      id: "math1", 
      question: "What is 5 + 3?", 
      options: ["6", "7", "8", "9"], 
      correctAnswer: 2, 
      difficulty: "beginner" 
    },
    { 
      id: "math2", 
      question: "What is 12 × 4?", 
      options: ["44", "46", "48", "50"], 
      correctAnswer: 2, 
      difficulty: "beginner" 
    },
    // Intermediate
    { 
      id: "math3", 
      question: "Solve: 2x + 5 = 15", 
      options: ["x = 3", "x = 5", "x = 7", "x = 10"], 
      correctAnswer: 1, 
      difficulty: "intermediate" 
    },
    { 
      id: "math4", 
      question: "What is the area of a circle with radius 3?", 
      options: ["6π", "9π", "12π", "18π"], 
      correctAnswer: 1, 
      difficulty: "intermediate" 
    },
    // Advanced
    { 
      id: "math5", 
      question: "Find the derivative of x² + 3x - 2", 
      options: ["2x + 3", "x² + 3", "2x - 3", "3x + 2"], 
      correctAnswer: 0, 
      difficulty: "advanced" 
    }
  ],
  Science: [
    // Beginner
    { 
      id: "sci1", 
      question: "What gas do plants absorb during photosynthesis?", 
      options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"], 
      correctAnswer: 1, 
      difficulty: "beginner" 
    },
    { 
      id: "sci2", 
      question: "How many bones are in the human body?", 
      options: ["186", "206", "226", "246"], 
      correctAnswer: 1, 
      difficulty: "beginner" 
    },
    // Intermediate
    { 
      id: "sci3", 
      question: "What is the chemical formula for water?", 
      options: ["H2O", "CO2", "NaCl", "CH4"], 
      correctAnswer: 0, 
      difficulty: "intermediate" 
    },
    { 
      id: "sci4", 
      question: "Which force keeps planets in orbit around the sun?", 
      options: ["Magnetic", "Electric", "Gravitational", "Nuclear"], 
      correctAnswer: 2, 
      difficulty: "intermediate" 
    },
    // Advanced
    { 
      id: "sci5", 
      question: "What is the speed of light in a vacuum?", 
      options: ["3×10⁸ m/s", "3×10⁶ m/s", "3×10¹⁰ m/s", "3×10⁴ m/s"], 
      correctAnswer: 0, 
      difficulty: "advanced" 
    }
  ],
  English: [
    // Beginner
    { 
      id: "eng1", 
      question: "Which is a proper noun?", 
      options: ["dog", "city", "London", "book"], 
      correctAnswer: 2, 
      difficulty: "beginner" 
    },
    { 
      id: "eng2", 
      question: "What is the past tense of 'run'?", 
      options: ["runned", "ran", "running", "runs"], 
      correctAnswer: 1, 
      difficulty: "beginner" 
    },
    // Intermediate
    { 
      id: "eng3", 
      question: "Identify the metaphor: 'Time is money'", 
      options: ["Time", "is", "money", "The whole phrase"], 
      correctAnswer: 3, 
      difficulty: "intermediate" 
    },
    { 
      id: "eng4", 
      question: "Which sentence uses correct punctuation?", 
      options: [
        "Hello, how are you.",
        "Hello; how are you?",
        "Hello, how are you?",
        "Hello how are you?"
      ], 
      correctAnswer: 2, 
      difficulty: "intermediate" 
    },
    // Advanced
    { 
      id: "eng5", 
      question: "What literary device is used in 'The wind whispered through the trees'?", 
      options: ["Metaphor", "Simile", "Personification", "Alliteration"], 
      correctAnswer: 2, 
      difficulty: "advanced" 
    }
  ]
};

export default function PlacementTest({ subjectName }: PlacementTestProps = {}) {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [testComplete, setTestComplete] = useState(false);
  const [testResults, setTestResults] = useState<any>(null);

  // Get subject from props or URL parameter
  const urlParts = window.location.pathname.split('/');
  const subject = subjectName || decodeURIComponent(urlParts[2]) || 'Math';
  const questions = placementQuestions[subject as keyof typeof placementQuestions] || placementQuestions.Math;

  const submitTestMutation = useMutation({
    mutationFn: async (testData: any) => {
      return await apiRequest('POST', '/api/placement-test/submit', testData);
    },
    onSuccess: (data) => {
      setTestResults(data);
      setTestComplete(true);
      setShowCelebration(true);
      toast({
        title: "Test Complete! 🎉",
        description: `Your suggested level: ${data.suggestedLevel}. You earned ${data.xpEarned} XP!`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to submit placement test. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleNextQuestion = () => {
    if (selectedAnswer === null) return;

    const newAnswers = [...answers, selectedAnswer];
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
    } else {
      // Test complete, calculate results
      const score = newAnswers.reduce((total, answer, index) => {
        return total + (answer === questions[index].correctAnswer ? 1 : 0);
      }, 0);

      let suggestedLevel = "beginner";
      if (score >= 4) suggestedLevel = "advanced";
      else if (score >= 2) suggestedLevel = "intermediate";

      submitTestMutation.mutate({
        subject,
        questions,
        answers: newAnswers,
        score,
        totalQuestions: questions.length,
        suggestedLevel,
      });
    }
  };

  const handleReturnToSubjects = () => {
    navigate('/subjects');
  };

  if (testComplete && testResults) {
    return (
      <div className="mobile-container">
        {showCelebration && (
          <ConfettiCelebration
            show={showCelebration}
            onComplete={() => setShowCelebration(false)}
          />
        )}

        {/* Status Bar */}
        <div className="status-bar">
          <span>9:41</span>
          <span>StudyQuest</span>
          <span>🔋 📶</span>
        </div>

        {/* Header */}
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 content-safe-wide text-white page-header">
          <div className="text-center">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-300" />
            <h1 className="text-2xl font-bold mb-2">Test Complete!</h1>
            <p className="text-blue-100 text-sm">{subject} Placement Results</p>
          </div>
        </div>

        {/* Results */}
        <div className="page-content space-y-6">
          <Card className="border-2 border-blue-200">
            <CardHeader className="text-center">
              <CardTitle className="text-xl text-blue-600">Your Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">
                  {testResults.score}/{testResults.totalQuestions}
                </div>
                <p className="text-gray-600 dark:text-gray-400">Questions Correct</p>
              </div>

              <div className="text-center">
                <Badge 
                  variant="secondary" 
                  className={`text-lg px-4 py-2 ${
                    testResults.suggestedLevel === 'advanced' ? 'bg-purple-100 text-purple-700' :
                    testResults.suggestedLevel === 'intermediate' ? 'bg-blue-100 text-blue-700' :
                    'bg-green-100 text-green-700'
                  }`}
                >
                  Suggested Level: {testResults.suggestedLevel.charAt(0).toUpperCase() + testResults.suggestedLevel.slice(1)}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-green-600">+{testResults.xpEarned}</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">XP Earned</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-yellow-600">+{Math.floor(testResults.xpEarned / 5)}</div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Coins Earned</p>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold">What's Next?</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Based on your performance, you'll start with {testResults.suggestedLevel} level lessons in {subject}. 
                  You can always adjust your level as you progress!
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            <Button 
              onClick={() => {
                if (subject === "English" || subject === "Reading") {
                  navigate('/books');
                } else {
                  navigate(`/subjects/${encodeURIComponent(subject)}/lessons`);
                }
              }}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
              size="lg"
            >
              <BookOpen className="w-5 h-5 mr-2" />
              {subject === "English" || subject === "Reading" ? "Start Reading" : `Start ${subject} Lessons`}
            </Button>

            <Button 
              onClick={handleReturnToSubjects}
              variant="outline"
              className="w-full"
              size="lg"
            >
              Return to Subjects
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mobile-container">
      {/* Status Bar */}
      <div className="status-bar">
        <span>9:41</span>
        <span>StudyQuest</span>
        <span>🔋 📶</span>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 content-safe-wide text-white page-header">
        <div className="text-center">
          <Clock className="w-12 h-12 mx-auto mb-2" />
          <h1 className="text-2xl font-bold mb-2">{subject} Placement Test</h1>
          <p className="text-blue-100 text-sm">Let's find your perfect starting level!</p>
        </div>
      </div>

      {/* Progress */}
      <div className="page-content space-y-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {currentQuestion + 1} of {questions.length}
              </span>
            </div>
            <Progress value={((currentQuestion + 1) / questions.length) * 100} className="h-2" />
          </CardContent>
        </Card>

        {/* Question */}
        <Card className="border-2 border-blue-200">
          <CardHeader>
            <CardTitle className="text-lg text-center">
              Question {currentQuestion + 1}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <h3 className="text-xl font-semibold mb-4">
                {questions[currentQuestion].question}
              </h3>
            </div>

            <div className="space-y-3">
              {questions[currentQuestion].options.map((option, index) => (
                <Button
                  key={index}
                  variant={selectedAnswer === index ? "default" : "outline"}
                  className={`w-full text-left justify-start h-auto p-4 ${
                    selectedAnswer === index 
                      ? "bg-blue-500 text-white border-blue-500" 
                      : "hover:bg-blue-50 dark:hover:bg-blue-900"
                  }`}
                  onClick={() => handleAnswerSelect(index)}
                  data-testid={`option-${index}`}
                >
                  <span className="mr-3 text-lg font-bold">
                    {String.fromCharCode(65 + index)}
                  </span>
                  {option}
                </Button>
              ))}
            </div>

            <div className="pt-4">
              <Button
                onClick={handleNextQuestion}
                disabled={selectedAnswer === null || submitTestMutation.isPending}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
                size="lg"
              >
                {currentQuestion < questions.length - 1 ? "Next Question" : "Complete Test"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Difficulty indicator */}
        <div className="text-center">
          <Badge 
            variant="secondary" 
            className={`${
              questions[currentQuestion].difficulty === 'advanced' ? 'bg-red-100 text-red-700' :
              questions[currentQuestion].difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-700' :
              'bg-green-100 text-green-700'
            }`}
          >
            {questions[currentQuestion].difficulty.charAt(0).toUpperCase() + questions[currentQuestion].difficulty.slice(1)} Level
          </Badge>
        </div>
      </div>
    </div>
  );
}