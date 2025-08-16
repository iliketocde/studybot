import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/PageTransition";
import { 
  ArrowLeft, 
  Play, 
  CheckCircle, 
  Lock, 
  Clock, 
  Star,
  BookOpen,
  Video,
  FileText,
  Target,
  Trophy
} from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  description: string;
  duration: number; // in minutes
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  type: 'video' | 'reading' | 'interactive';
  isCompleted: boolean;
  isLocked: boolean;
  videoUrl?: string;
  content: string;
  exercises: Exercise[];
  xpReward: number;
}

interface Exercise {
  id: string;
  question: string;
  type: 'multiple-choice' | 'fill-blank' | 'true-false';
  options?: string[];
  correctAnswer: string | number;
  explanation: string;
}

interface SubjectLessonsProps {
  subjectName: string;
}

// Sample lesson data - in real app this would come from API
const getLessonsForSubject = (subject: string): Lesson[] => {
  const mathLessons: Lesson[] = [
    {
      id: "math-1",
      title: "Introduction to Algebra",
      description: "Learn the basics of algebraic expressions and variables",
      duration: 15,
      difficulty: 'beginner',
      type: 'video',
      isCompleted: false,
      isLocked: false,
      videoUrl: "/videos/algebra-intro.mp4",
      content: `
# Introduction to Algebra

Algebra is a branch of mathematics that uses letters and symbols to represent numbers and quantities in formulas and equations.

## What is a Variable?
A variable is a letter (like x, y, or z) that represents an unknown number. For example:
- x + 5 = 12
- In this equation, x is the variable

## Basic Algebraic Expressions
An algebraic expression is a combination of variables, numbers, and operations:
- 3x + 2 (three times x plus two)
- 2y - 5 (two times y minus five)
- x² + 4x + 3 (x squared plus four x plus three)

## Key Rules
1. Variables can represent any number
2. We can add, subtract, multiply, and divide with variables
3. The goal is often to find the value of the variable
      `,
      exercises: [
        {
          id: "ex1",
          question: "If x = 5, what is the value of 2x + 3?",
          type: "multiple-choice",
          options: ["10", "13", "8", "15"],
          correctAnswer: 1,
          explanation: "When x = 5, we substitute: 2(5) + 3 = 10 + 3 = 13"
        },
        {
          id: "ex2",
          question: "Which of these is an algebraic expression?",
          type: "multiple-choice",
          options: ["5 + 3", "x + 7", "12", "9 - 4"],
          correctAnswer: 1,
          explanation: "x + 7 contains a variable (x), making it an algebraic expression"
        }
      ],
      xpReward: 100
    },
    {
      id: "math-2",
      title: "Solving Linear Equations",
      description: "Master the art of solving equations with one variable",
      duration: 20,
      difficulty: 'beginner',
      type: 'interactive',
      isCompleted: false,
      isLocked: true,
      content: `
# Solving Linear Equations

A linear equation is an equation where the variable has a power of 1. Examples:
- x + 5 = 12
- 2y - 3 = 7
- 4z + 1 = 13

## Steps to Solve Linear Equations
1. **Isolate the variable** - Get the variable by itself on one side
2. **Use inverse operations** - Add/subtract, multiply/divide to both sides
3. **Check your answer** - Substitute back into the original equation

## Example: Solve x + 5 = 12
1. Subtract 5 from both sides: x + 5 - 5 = 12 - 5
2. Simplify: x = 7
3. Check: 7 + 5 = 12 ✓

## Example: Solve 2x = 10
1. Divide both sides by 2: 2x ÷ 2 = 10 ÷ 2
2. Simplify: x = 5
3. Check: 2(5) = 10 ✓
      `,
      exercises: [
        {
          id: "ex3",
          question: "Solve: x + 8 = 15",
          type: "multiple-choice",
          options: ["7", "23", "8", "15"],
          correctAnswer: 0,
          explanation: "Subtract 8 from both sides: x = 15 - 8 = 7"
        },
        {
          id: "ex4",
          question: "Solve: 3x = 21",
          type: "multiple-choice",
          options: ["7", "18", "24", "63"],
          correctAnswer: 0,
          explanation: "Divide both sides by 3: x = 21 ÷ 3 = 7"
        }
      ],
      xpReward: 150
    }
  ];

  const scienceLessons: Lesson[] = [
    {
      id: "science-1",
      title: "The Scientific Method",
      description: "Learn how scientists investigate and understand our world",
      duration: 12,
      difficulty: 'beginner',
      type: 'reading',
      isCompleted: false,
      isLocked: false,
      content: `
# The Scientific Method

The scientific method is a systematic way of learning about the world around us and answering questions.

## Steps of the Scientific Method

### 1. Observation
Scientists start by observing something interesting in the natural world.
*Example: "I notice that plants grow toward the window."*

### 2. Question
Form a question based on your observation.
*Example: "Why do plants grow toward windows?"*

### 3. Hypothesis
Make an educated guess (hypothesis) about the answer.
*Example: "Plants grow toward windows because they need light."*

### 4. Experiment
Design and conduct an experiment to test your hypothesis.
*Example: Put some plants in dark rooms and others by windows.*

### 5. Analysis
Look at your results and see what they tell you.
*Example: Plants by windows grew normally, plants in dark rooms grew slowly.*

### 6. Conclusion
Decide if your hypothesis was supported or not.
*Example: "My hypothesis was correct - plants do need light to grow properly."*

## Why is this important?
The scientific method helps us:
- Make reliable discoveries
- Avoid bias and errors
- Build knowledge systematically
- Understand cause and effect
      `,
      exercises: [
        {
          id: "sci-ex1",
          question: "What is the first step of the scientific method?",
          type: "multiple-choice",
          options: ["Hypothesis", "Observation", "Experiment", "Conclusion"],
          correctAnswer: 1,
          explanation: "The scientific method always starts with making an observation about the natural world."
        },
        {
          id: "sci-ex2",
          question: "A hypothesis is...",
          type: "multiple-choice",
          options: ["A proven fact", "An educated guess", "The final answer", "A type of experiment"],
          correctAnswer: 1,
          explanation: "A hypothesis is an educated guess that can be tested through experimentation."
        }
      ],
      xpReward: 80
    }
  ];

  const englishLessons: Lesson[] = [
    {
      id: "english-1",
      title: "Parts of Speech",
      description: "Master nouns, verbs, adjectives, and more",
      duration: 18,
      difficulty: 'beginner',
      type: 'interactive',
      isCompleted: false,
      isLocked: false,
      content: `
# Parts of Speech

Every word in English belongs to a category called a "part of speech." Understanding these helps you build better sentences.

## The 8 Main Parts of Speech

### 1. Nouns
Words that name people, places, things, or ideas.
*Examples: dog, school, happiness, Maria*

### 2. Verbs
Words that show action or state of being.
*Examples: run, jump, is, seems*

### 3. Adjectives
Words that describe nouns.
*Examples: big, red, beautiful, fast*

### 4. Adverbs
Words that describe verbs, adjectives, or other adverbs.
*Examples: quickly, very, carefully, extremely*

### 5. Pronouns
Words that replace nouns.
*Examples: he, she, it, they, we*

### 6. Prepositions
Words that show relationships between other words.
*Examples: in, on, under, beside, through*

### 7. Conjunctions
Words that connect other words or groups of words.
*Examples: and, but, or, because*

### 8. Interjections
Words that express strong emotion.
*Examples: Wow! Ouch! Hey! Amazing!*

## Practice Sentence
"The quick brown fox jumps over the lazy dog."
- The, the: articles (special adjectives)
- quick, brown, lazy: adjectives
- fox, dog: nouns
- jumps: verb
- over: preposition
      `,
      exercises: [
        {
          id: "eng-ex1",
          question: "In the sentence 'The cat ran quickly,' what part of speech is 'quickly'?",
          type: "multiple-choice",
          options: ["Noun", "Verb", "Adjective", "Adverb"],
          correctAnswer: 3,
          explanation: "'Quickly' describes HOW the cat ran, making it an adverb."
        },
        {
          id: "eng-ex2",
          question: "Which word is a pronoun?",
          type: "multiple-choice",
          options: ["House", "They", "Beautiful", "Running"],
          correctAnswer: 1,
          explanation: "'They' is a pronoun because it can replace a noun (like 'the students')."
        }
      ],
      xpReward: 120
    }
  ];

  switch (subject.toLowerCase()) {
    case 'mathematics':
      return mathLessons;
    case 'science':
      return scienceLessons;
    case 'english':
      return englishLessons;
    default:
      return mathLessons; // fallback
  }
};

export default function SubjectLessons({ subjectName }: SubjectLessonsProps) {
  const [, navigate] = useLocation();
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [lessonProgress, setLessonProgress] = useState(0);

  const lessons = getLessonsForSubject(subjectName);
  const completedLessons = lessons.filter(l => l.isCompleted).length;
  const totalProgress = (completedLessons / lessons.length) * 100;

  const handleLessonSelect = (lesson: Lesson) => {
    if (lesson.isLocked) return;
    setSelectedLesson(lesson);
    setCurrentExerciseIndex(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setLessonProgress(0);
  };

  const handleAnswerSelect = (answerIndex: number) => {
    if (showExplanation) return;
    setSelectedAnswer(answerIndex);
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null) return;
    setShowExplanation(true);
    
    const currentExercise = selectedLesson!.exercises[currentExerciseIndex];
    const isCorrect = selectedAnswer === currentExercise.correctAnswer;
    
    if (isCorrect) {
      // Award points, update progress
      const newProgress = ((currentExerciseIndex + 1) / selectedLesson!.exercises.length) * 100;
      setLessonProgress(newProgress);
    }
  };

  const handleNextExercise = () => {
    if (currentExerciseIndex < selectedLesson!.exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      // Lesson completed
      setSelectedLesson(null);
      // In real app, mark lesson as completed via API
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-500';
      case 'intermediate': return 'bg-yellow-500';
      case 'advanced': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return <Video className="w-4 h-4" />;
      case 'reading': return <FileText className="w-4 h-4" />;
      case 'interactive': return <Target className="w-4 h-4" />;
      default: return <BookOpen className="w-4 h-4" />;
    }
  };

  if (selectedLesson) {
    // Lesson View
    const currentExercise = selectedLesson.exercises[currentExerciseIndex];
    
    return (
      <div className="mobile-container">
        <div className="status-bar">
          <span>9:41</span>
          <span>{selectedLesson.title}</span>
          <span>🔋 📶</span>
        </div>

        <PageTransition>
          <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedLesson(null)}
                data-testid="button-back-to-lessons"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div className="flex-1">
                <h1 className="text-xl font-bold text-gray-800 dark:text-white">
                  {selectedLesson.title}
                </h1>
                <Progress value={lessonProgress} className="w-full mt-2" />
              </div>
            </div>

            {/* Lesson Content */}
            {currentExerciseIndex === 0 && (
              <Card>
                <CardContent className="p-6">
                  <div className="prose prose-sm max-w-none dark:prose-invert">
                    {selectedLesson.content.split('\n').map((line, index) => {
                      if (line.startsWith('# ')) {
                        return <h1 key={index} className="text-2xl font-bold mb-4">{line.slice(2)}</h1>;
                      } else if (line.startsWith('## ')) {
                        return <h2 key={index} className="text-xl font-semibold mb-3 mt-6">{line.slice(3)}</h2>;
                      } else if (line.startsWith('### ')) {
                        return <h3 key={index} className="text-lg font-medium mb-2 mt-4">{line.slice(4)}</h3>;
                      } else if (line.startsWith('*') && line.endsWith('*')) {
                        return <p key={index} className="italic text-gray-600 dark:text-gray-400 mb-2">{line.slice(1, -1)}</p>;
                      } else if (line.trim()) {
                        return <p key={index} className="mb-3">{line}</p>;
                      }
                      return <br key={index} />;
                    })}
                  </div>
                  
                  <Button
                    onClick={() => setCurrentExerciseIndex(0)}
                    className="w-full mt-6 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                    data-testid="button-start-exercises"
                  >
                    Start Practice Exercises
                    <Target className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Exercise */}
            {currentExerciseIndex >= 0 && currentExercise && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Question {currentExerciseIndex + 1} of {selectedLesson.exercises.length}</span>
                    <Badge variant="secondary">
                      +{Math.floor(selectedLesson.xpReward / selectedLesson.exercises.length)} XP
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <h3 className="text-lg font-medium">{currentExercise.question}</h3>
                  
                  <div className="space-y-2">
                    {currentExercise.options?.map((option, index) => (
                      <Button
                        key={index}
                        variant={selectedAnswer === index ? "default" : "outline"}
                        className={`w-full text-left justify-start h-auto p-4 ${
                          showExplanation && index === currentExercise.correctAnswer
                            ? 'bg-green-500 hover:bg-green-600 text-white'
                            : showExplanation && selectedAnswer === index && index !== currentExercise.correctAnswer
                            ? 'bg-red-500 hover:bg-red-600 text-white'
                            : ''
                        }`}
                        onClick={() => handleAnswerSelect(index)}
                        disabled={showExplanation}
                        data-testid={`option-${index}`}
                      >
                        <span className="font-semibold mr-3">{String.fromCharCode(65 + index)}.</span>
                        {option}
                      </Button>
                    ))}
                  </div>

                  {showExplanation && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        <strong>Explanation:</strong> {currentExercise.explanation}
                      </p>
                    </div>
                  )}

                  <div className="flex space-x-3">
                    {!showExplanation ? (
                      <Button
                        onClick={handleSubmitAnswer}
                        disabled={selectedAnswer === null}
                        className="flex-1"
                        data-testid="button-submit-answer"
                      >
                        Submit Answer
                      </Button>
                    ) : (
                      <Button
                        onClick={handleNextExercise}
                        className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                        data-testid="button-next-exercise"
                      >
                        {currentExerciseIndex < selectedLesson.exercises.length - 1 ? 'Next Question' : 'Complete Lesson'}
                        <CheckCircle className="w-4 h-4 ml-2" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </PageTransition>
      </div>
    );
  }

  // Lessons List View
  return (
    <div className="mobile-container">
      <div className="status-bar">
        <span>9:41</span>
        <span>{subjectName} Lessons</span>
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
                  {subjectName} Lessons
                </h1>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Course Progress</span>
                <span className="text-sm text-gray-600">{completedLessons}/{lessons.length} lessons</span>
              </div>
              <Progress value={totalProgress} className="w-full" />
            </div>
          </div>

          {/* Lessons List */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Available Lessons</h2>
            
            <StaggerContainer className="space-y-3">
              {lessons.map((lesson, index) => (
                <StaggerItem key={lesson.id} index={index}>
                  <Card 
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      lesson.isLocked ? 'opacity-50' : 'hover:border-purple-300'
                    }`}
                    onClick={() => handleLessonSelect(lesson)}
                    data-testid={`lesson-${lesson.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-4">
                        <div className={`p-2 rounded-full ${lesson.isLocked ? 'bg-gray-300' : 'bg-purple-100'}`}>
                          {lesson.isCompleted ? (
                            <CheckCircle className="w-6 h-6 text-green-500" />
                          ) : lesson.isLocked ? (
                            <Lock className="w-6 h-6 text-gray-500" />
                          ) : (
                            getTypeIcon(lesson.type)
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-semibold text-gray-800 dark:text-white">
                              {lesson.title}
                            </h3>
                            <div className="flex items-center space-x-2">
                              <Badge 
                                variant="secondary" 
                                className={`text-xs ${getDifficultyColor(lesson.difficulty)} text-white`}
                              >
                                {lesson.difficulty}
                              </Badge>
                            </div>
                          </div>
                          
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            {lesson.description}
                          </p>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                              <div className="flex items-center">
                                <Clock className="w-3 h-3 mr-1" />
                                {lesson.duration} min
                              </div>
                              <div className="flex items-center">
                                <Star className="w-3 h-3 mr-1" />
                                {lesson.xpReward} XP
                              </div>
                            </div>
                            
                            {!lesson.isLocked && (
                              <Button size="sm" variant="outline">
                                <Play className="w-3 h-3 mr-1" />
                                Start
                              </Button>
                            )}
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