import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/PageTransition";
import { ConfettiCelebration, QuickCelebration } from "@/components/confetti-celebration";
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
  Trophy,
  Zap,
  Heart,
  Sparkles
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
  lessonId?: string;
}

// Fun, engaging lesson data
const getLessonsForSubject = (subject: string): Lesson[] => {
  const mathLessons: Lesson[] = [
    {
      id: "math-1",
      title: "Algebra Adventure: Meet the Mystery Letters! 🔍",
      description: "Discover how letters become math superheroes in disguise!",
      duration: 10,
      difficulty: 'beginner',
      type: 'interactive',
      isCompleted: false,
      isLocked: false,
      content: `
# 🎭 Welcome to Algebra Adventure!

Think of algebra like a fun mystery game! 🕵️‍♀️

## 🎯 Meet the Mystery Letters
Instead of boring numbers, we use **mystery letters** like x, y, and z. These letters are hiding numbers inside them!

🔍 **Example**: If x = 5, then x is just wearing a disguise - it's really the number 5!

## 🎮 How to Play the Algebra Game
- **x + 5 = 12** means "some mystery number plus 5 equals 12"
- Your job: Figure out what x is hiding! (Hint: it's 7!)

## 🚀 Power Moves You Can Do
✨ Add mystery letters: x + 2
⚡ Multiply them: 3x (that's 3 times whatever x is!)
🎯 Mix it up: 2x + 5

Ready to become an algebra detective? Let's solve some mysteries!
      `,
      exercises: [
        {
          id: "ex1",
          question: "🕵️ Detective Challenge! If x = 5, what's 2x + 3?",
          type: "multiple-choice",
          options: ["10", "13", "8", "15"],
          correctAnswer: 1,
          explanation: "Great detective work! 🎉 When x = 5: 2×5 + 3 = 10 + 3 = 13. You cracked the code!"
        },
        {
          id: "ex2",
          question: "🎯 Which one has a mystery letter (variable)?",
          type: "multiple-choice",
          options: ["5 + 3", "x + 7", "12", "9 - 4"],
          correctAnswer: 1,
          explanation: "Perfect! 🌟 x + 7 has our mystery letter 'x' - that makes it algebraic!"
        },
        {
          id: "ex3",
          question: "🚀 If y = 10, what's y - 4?",
          type: "multiple-choice",
          options: ["6", "14", "40", "4"],
          correctAnswer: 0,
          explanation: "Awesome! 🎊 y - 4 = 10 - 4 = 6. You're becoming an algebra master!"
        }
      ],
      xpReward: 150
    },
    {
      id: "math-2",
      title: "Equation Escape Room! 🗝️",
      description: "Unlock the secrets by isolating the mystery variable!",
      duration: 12,
      difficulty: 'beginner',
      type: 'interactive',
      isCompleted: false,
      isLocked: true,
      content: `
# 🏃‍♀️ Welcome to the Equation Escape Room!

You're trapped! The only way out is to solve equations and find the mystery numbers! 🔐

## 🎯 Your Mission
Free the variable! Get it all alone on one side of the equation.

## 🛠️ Your Escape Tools
- **Opposite Actions**: If someone adds 5, you subtract 5!
- **Balance Rule**: Whatever you do to one side, do to the other!
- **The Check**: Always test your answer!

## 🚀 Escape Example: x + 5 = 12
1. 🎯 Goal: Get x alone
2. ⚡ Action: Subtract 5 from BOTH sides
3. 🧮 Result: x = 7
4. ✅ Check: 7 + 5 = 12 ✓ ESCAPE SUCCESSFUL!

## 🏆 Pro Escape Tips
- Addition? Use subtraction to escape!
- Multiplication? Use division to break free!
- Always check your escape route!

Ready to break out? Let's solve some equation puzzles!
      `,
      exercises: [
        {
          id: "ex4",
          question: "🔓 ESCAPE CHALLENGE: Solve x + 8 = 15",
          type: "multiple-choice",
          options: ["7", "23", "8", "15"],
          correctAnswer: 0,
          explanation: "🎉 ESCAPED! You subtracted 8 from both sides: x = 15 - 8 = 7. Freedom!"
        },
        {
          id: "ex5",
          question: "🚨 FINAL ESCAPE: Solve 3x = 21",
          type: "multiple-choice",
          options: ["7", "18", "24", "63"],
          correctAnswer: 0,
          explanation: "🏆 MASTER ESCAPE ARTIST! You divided both sides by 3: x = 21 ÷ 3 = 7!"
        },
        {
          id: "ex6",
          question: "🎯 BONUS ESCAPE: Solve y - 6 = 9",
          type: "multiple-choice",
          options: ["15", "3", "54", "1.5"],
          correctAnswer: 0,
          explanation: "🌟 INCREDIBLE! You added 6 to both sides: y = 9 + 6 = 15. You're unstoppable!"
        }
      ],
      xpReward: 200
    }
  ];

  const scienceLessons: Lesson[] = [
    {
      id: "science-1",
      title: "Become a Science Detective! 🔬",
      description: "Solve mysteries like a real scientist - step by step!",
      duration: 8,
      difficulty: 'beginner',
      type: 'interactive',
      isCompleted: false,
      isLocked: false,
      content: `
# 🕵️‍♀️ Welcome, Science Detective!

Every great scientist is really a detective solving nature's mysteries! 🌟

## 🔍 Your Detective Toolkit (The Scientific Method)

### 1. 👀 **OBSERVE** - Notice Something Cool!
"Whoa! That plant is leaning toward the window like it's trying to say hi to the sun!" ☀️🪴

### 2. ❓ **ASK** - Get Curious!
"Why is that plant doing the window wiggle?"

### 3. 🤔 **GUESS** - Make Your Best Detective Guess!
"Maybe plants are secretly solar-powered and need sunlight to party!"

### 4. 🧪 **TEST** - Run Your Experiment!
Put one plant by the window, one in a dark closet. Wait and see what happens!

### 5. 📊 **ANALYZE** - Check Your Clues!
Window plant = Happy and growing! Closet plant = Sad and droopy...

### 6. 🎯 **CONCLUDE** - Crack the Case!
"Case closed! Plants definitely need light to thrive!"

## 🏆 Why Being a Science Detective Rocks
- Solve real-world mysteries!
- Avoid fake news and bad info
- Make amazing discoveries
- Understand how everything works!

Ready to solve your first case?
      `,
      exercises: [
        {
          id: "sci-ex1",
          question: "🔍 Detective Challenge: What's the FIRST thing a science detective does?",
          type: "multiple-choice",
          options: ["Make a guess", "Look around and notice things", "Do an experiment", "Write a conclusion"],
          correctAnswer: 1,
          explanation: "🎯 Perfect detective instincts! You always start by OBSERVING - noticing what's happening around you!"
        },
        {
          id: "sci-ex2",
          question: "🤔 What's a hypothesis in detective terms?",
          type: "multiple-choice",
          options: ["The final answer", "Your best educated guess", "A proven fact", "A type of microscope"],
          correctAnswer: 1,
          explanation: "🌟 Brilliant! A hypothesis is your best detective guess before you test it out!"
        },
        {
          id: "sci-ex3",
          question: "🧪 Why do science detectives test their guesses?",
          type: "multiple-choice",
          options: ["To prove they're always right", "To find out if their guess is correct", "To make things complicated", "To use cool equipment"],
          correctAnswer: 1,
          explanation: "🏆 Exactly! Testing helps us discover if our detective guess was right or if we need to investigate more!"
        }
      ],
      xpReward: 120
    }
  ];

  const englishLessons: Lesson[] = [
    {
      id: "english-1",
      title: "Word Squad Heroes! 🦸‍♀️",
      description: "Meet the superhero words that make sentences awesome!",
      duration: 10,
      difficulty: 'beginner',
      type: 'interactive',
      isCompleted: false,
      isLocked: false,
      content: `
# 🦸‍♀️ Welcome to Word Squad Academy!

Every sentence is like a superhero team! Each word has a special power! 💪

## 🌟 Meet Your Word Squad Heroes

### 🏷️ **NOUN** - The Name Heroes
They name everything! People, places, things, and ideas.
*Team: puppy, pizza, friendship, Maria*

### ⚡ **VERB** - The Action Heroes  
They bring the energy! They DO things or ARE things.
*Team: jump, dance, is, sparkles*

### 🎨 **ADJECTIVE** - The Description Heroes
They make nouns look amazing!
*Team: fluffy, purple, gigantic, delicious*

### 🚀 **ADVERB** - The Boost Heroes
They power up verbs and adjectives!
*Team: quickly, super, carefully, incredibly*

### 🎭 **PRONOUN** - The Substitute Heroes
They jump in to replace nouns!
*Team: he, she, it, they, we*

### 🌉 **PREPOSITION** - The Location Heroes
They show where things are!
*Team: under, beside, through, on*

### 🔗 **CONJUNCTION** - The Connection Heroes
They link words together!
*Team: and, but, or, because*

### 🎉 **INTERJECTION** - The Emotion Heroes
They express BIG feelings!
*Team: Wow! Awesome! Oops! Yay!*

## 🎯 Hero Squad in Action:
"The fluffy cat quickly jumped over the fence!"
Can you spot each hero's role?
      `,
      exercises: [
        {
          id: "eng-ex1",
          question: "🚀 In 'The cat ran quickly,' which hero describes HOW the cat ran?",
          type: "multiple-choice",
          options: ["Noun Hero", "Verb Hero", "Adjective Hero", "Adverb Hero"],
          correctAnswer: 3,
          explanation: "🎯 Perfect! 'Quickly' is an ADVERB HERO - it powers up the verb 'ran' by telling us HOW!"
        },
        {
          id: "eng-ex2",
          question: "🎭 Which word is a PRONOUN HERO (substitute hero)?",
          type: "multiple-choice",
          options: ["House", "They", "Beautiful", "Running"],
          correctAnswer: 1,
          explanation: "🌟 Amazing! 'They' is a PRONOUN HERO - it can substitute for any group of people!"
        },
        {
          id: "eng-ex3",
          question: "🏷️ Which hero would 'rainbow' be?",
          type: "multiple-choice",
          options: ["Noun Hero", "Verb Hero", "Adjective Hero", "Adverb Hero"],
          correctAnswer: 0,
          explanation: "🎉 Fantastic! 'Rainbow' is a NOUN HERO because it names a beautiful thing in the sky!"
        }
      ],
      xpReward: 140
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

export default function SubjectLessons({ subjectName, lessonId }: SubjectLessonsProps) {
  const [, navigate] = useLocation();
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [lessonProgress, setLessonProgress] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showQuickCelebration, setShowQuickCelebration] = useState(false);
  const [correctAnswers, setCorrectAnswers] = useState(0);

  const lessons = getLessonsForSubject(subjectName);
  const completedLessons = lessons.filter(l => l.isCompleted).length;
  const totalProgress = (completedLessons / lessons.length) * 100;

  // Handle direct lesson navigation when lessonId is provided
  useEffect(() => {
    if (lessonId && lessons.length > 0) {
      const lesson = lessons.find(l => l.id === lessonId);
      if (lesson) {
        setSelectedLesson(lesson);
        setCurrentExerciseIndex(0);
        setSelectedAnswer(null);
        setShowExplanation(false);
        setLessonProgress(0);
        setCorrectAnswers(0);
      }
    }
  }, [lessonId, lessons]);

  const handleLessonSelect = (lesson: Lesson) => {
    if (lesson.isLocked) return;
    setSelectedLesson(lesson);
    setCurrentExerciseIndex(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setLessonProgress(0);
    setShowConfetti(false);
    setShowQuickCelebration(false);
    setCorrectAnswers(0);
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
      setCorrectAnswers(prev => prev + 1);
      setShowQuickCelebration(true);
      
      // Show full confetti for every 2nd correct answer or final question
      if ((correctAnswers + 1) % 2 === 0 || currentExerciseIndex === selectedLesson!.exercises.length - 1) {
        setTimeout(() => setShowConfetti(true), 500);
      }
      
      const newProgress = ((currentExerciseIndex + 1) / selectedLesson!.exercises.length) * 100;
      setLessonProgress(newProgress);
      
      // Hide quick celebration after a moment
      setTimeout(() => setShowQuickCelebration(false), 1500);
    }
  };

  const handleNextExercise = () => {
    setShowConfetti(false);
    
    if (currentExerciseIndex < selectedLesson!.exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      // Lesson completed - show final celebration
      setShowConfetti(true);
      setTimeout(() => {
        setSelectedLesson(null);
        setCorrectAnswers(0);
        setShowConfetti(false);
        // In real app, mark lesson as completed via API
      }, 3000);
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

        <ConfettiCelebration 
          show={showConfetti} 
          onComplete={() => setShowConfetti(false)} 
        />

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
                    className="w-full mt-6 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transform hover:scale-105 transition-all"
                    data-testid="button-start-exercises"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Start Your Challenge!
                    <Zap className="w-4 h-4 ml-2" />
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
                  <h3 className="text-lg font-medium flex items-center">
                    {currentExercise.question}
                    <QuickCelebration show={showQuickCelebration} />
                  </h3>
                  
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
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-4 rounded-lg border ${
                        selectedAnswer === currentExercise.correctAnswer
                          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                          : 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
                      }`}
                    >
                      <p className={`text-sm ${
                        selectedAnswer === currentExercise.correctAnswer
                          ? 'text-green-800 dark:text-green-200'
                          : 'text-orange-800 dark:text-orange-200'
                      }`}>
                        {selectedAnswer === currentExercise.correctAnswer && (
                          <span className="inline-flex items-center mr-2">
                            <Heart className="w-4 h-4 mr-1" />
                            <strong>Awesome!</strong>
                          </span>
                        )}
                        {currentExercise.explanation}
                      </p>
                    </motion.div>
                  )}

                  <div className="flex space-x-3">
                    {!showExplanation ? (
                      <Button
                        onClick={handleSubmitAnswer}
                        disabled={selectedAnswer === null}
                        className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 transform hover:scale-105 transition-all"
                        data-testid="button-submit-answer"
                      >
                        <Zap className="w-4 h-4 mr-2" />
                        Check My Answer!
                      </Button>
                    ) : (
                      <Button
                        onClick={handleNextExercise}
                        className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 transform hover:scale-105 transition-all"
                        data-testid="button-next-exercise"
                      >
                        <Sparkles className="w-4 h-4 mr-2" />
                        {currentExerciseIndex < selectedLesson.exercises.length - 1 ? 'Next Challenge!' : 'Finish Strong! 🏆'}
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