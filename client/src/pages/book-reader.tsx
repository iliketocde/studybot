import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { LunaMascot, LunaHelper } from "@/components/luna-mascot";
import { 
  ArrowLeft, 
  Clock, 
  Trophy, 
  BookOpen, 
  Star,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause
} from "lucide-react";
import { books } from "@shared/books";
import type { Book } from "@shared/books";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface BookReaderProps {
  bookId: string;
}

export default function BookReader({ bookId }: BookReaderProps) {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [isReading, setIsReading] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [totalReadingTime, setTotalReadingTime] = useState(0);
  const [animationStep, setAnimationStep] = useState(0);
  const [showCharacters, setShowCharacters] = useState(false);
  const [currentScene, setCurrentScene] = useState('intro');

  const book = books.find(b => b.id === bookId);

  const { data: userData } = useQuery<{ user: any }>({
    queryKey: ["/api/auth/me"],
  });

  const user = userData?.user;

  useEffect(() => {
    if (isReading && !startTime) {
      setStartTime(new Date());
    } else if (!isReading && startTime) {
      const readingSession = (new Date().getTime() - startTime.getTime()) / 1000 / 60; // minutes
      setTotalReadingTime(prev => prev + readingSession);
      setStartTime(null);
    }
  }, [isReading, startTime]);

  const completeBookMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/books/complete", {
        bookId,
        readingTime: totalReadingTime,
        pages: book?.pages || 0
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
      toast({
        title: "🎉 Book Completed!",
        description: `Congratulations! You earned ${book?.xpReward} XP and ${book?.coinReward} coins for reading "${book?.title}".`,
      });
      navigate("/books");
    },
  });

  if (!book) {
    return (
      <div className="mobile-container">
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Book Not Found</h2>
            <Button onClick={() => navigate("/books")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Library
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    navigate("/login");
    return null;
  }

  const totalPages = Math.ceil(book.pages / 10); // Simulate 10 pages per view
  const progressPercentage = (currentPage / totalPages) * 100;

  const handleComplete = () => {
    if (currentPage >= totalPages) {
      completeBookMutation.mutate();
    }
  };

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
      setAnimationStep(0);
      setShowCharacters(false);
      // Trigger new scene animation after a delay
      setTimeout(() => {
        setShowCharacters(true);
        progressScene();
      }, 300);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
      setAnimationStep(0);
      setShowCharacters(false);
      setTimeout(() => {
        setShowCharacters(true);
        progressScene();
      }, 300);
    }
  };

  const progressScene = () => {
    const scenes = ['intro', 'action', 'climax', 'resolution'];
    const sceneIndex = Math.min(currentPage - 1, scenes.length - 1);
    setCurrentScene(scenes[sceneIndex]);
  };

  // Auto-progress animation steps during reading
  useEffect(() => {
    if (isReading) {
      const interval = setInterval(() => {
        setAnimationStep(prev => (prev + 1) % 4);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isReading]);

  // Initialize scene when reading starts
  useEffect(() => {
    if (isReading && !showCharacters) {
      setShowCharacters(true);
      progressScene();
    }
  }, [isReading]);

  // Get story-specific content and animations
  const getStoryContent = () => {
    const storyData = {
      'book-1': { // The Cat in the Hat
        characters: ['🐱', '👦', '👧'],
        backgrounds: ['🏠', '🌧️', '🎪', '🧹'],
        actions: ['dancing', 'juggling', 'cleaning', 'celebrating']
      },
      'book-2': { // Green Eggs and Ham  
        characters: ['🐶', '🦆'],
        backgrounds: ['🏠', '🚗', '🚂', '⛵'],
        actions: ['offering', 'refusing', 'traveling', 'tasting']
      },
      'book-4': { // Frog and Toad
        characters: ['🐸', '🐸'],
        backgrounds: ['🌲', '🏞️', '🏊', '🎿'],
        actions: ['swimming', 'sledding', 'walking', 'helping']
      }
    };
    
    return storyData[bookId as keyof typeof storyData] || {
      characters: ['📚', '✨'],
      backgrounds: ['🌟', '🎭', '🎨', '🌈'],
      actions: ['reading', 'learning', 'growing', 'discovering']
    };
  };

  const storyContent = getStoryContent();

  return (
    <div className="mobile-container">
      {/* Status Bar */}
      <div className="status-bar">
        <span>9:41</span>
        <span>StudyQuest</span>
        <span>🔋 📶</span>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 content-safe-wide text-white page-header">
        <div className="flex items-center justify-between mb-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate("/books")}
            className="text-white hover:bg-white hover:bg-opacity-20"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Library
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsReading(!isReading)}
            className={`text-white hover:bg-white hover:bg-opacity-20 ${
              isReading ? 'bg-white bg-opacity-20' : ''
            }`}
          >
            {isReading ? (
              <>
                <Pause className="w-4 h-4 mr-2" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Start Reading
              </>
            )}
          </Button>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <h1 className="text-xl font-bold">{book.title}</h1>
            <LunaMascot 
              mood="happy" 
              size="small" 
              position="inline"
              interactive={true}
              context="lesson"
            />
          </div>
          <p className="text-emerald-100 text-sm mb-4">by {book.author}</p>
          
          <div className="flex items-center justify-center space-x-4 text-sm">
            <Badge className="bg-white bg-opacity-20 text-white">
              Level {book.readingLevel}
            </Badge>
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              {book.estimatedReadingTime} min
            </div>
            <div className="flex items-center">
              <Trophy className="w-4 h-4 mr-1" />
              {book.xpReward} XP
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="px-6 py-4 bg-white dark:bg-gray-800 border-b">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Page {currentPage} of {totalPages}
          </span>
          <span className="text-sm font-medium text-emerald-600">
            {Math.round(progressPercentage)}% Complete
          </span>
        </div>
        <Progress value={progressPercentage} className="h-2" />
      </div>

      {/* Reading Content */}
      <div className="page-content space-y-6">
        <Card className="border-2 border-emerald-200 overflow-hidden">
          <CardContent className="p-0">
            {/* Animated Story Scene */}
            <div className="relative h-64 bg-gradient-to-br from-blue-200 via-purple-200 to-pink-200 overflow-hidden">
              {/* Background Animation */}
              <motion.div
                className="absolute inset-0 text-6xl flex items-center justify-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ 
                  scale: isReading ? [0.8, 1.2, 1] : 0.8,
                  opacity: isReading ? 1 : 0.5,
                  rotate: animationStep * 5
                }}
                transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
              >
                {storyContent.backgrounds[animationStep]}
              </motion.div>

              {/* Character Animations */}
              <AnimatePresence>
                {showCharacters && storyContent.characters.map((character, index) => (
                  <motion.div
                    key={`${character}-${currentPage}-${index}`}
                    className="absolute text-5xl"
                    initial={{ 
                      x: -100,
                      y: Math.random() * 100 + 50,
                      scale: 0,
                      rotate: -180
                    }}
                    animate={{ 
                      x: [
                        50 + (index * 80),
                        70 + (index * 80),
                        50 + (index * 80)
                      ],
                      y: [
                        80 + (index * 30),
                        60 + (index * 30), 
                        80 + (index * 30)
                      ],
                      scale: isReading ? [1, 1.2, 1] : 1,
                      rotate: [0, 10, -10, 0]
                    }}
                    exit={{ 
                      x: 400,
                      scale: 0,
                      rotate: 180,
                      transition: { duration: 0.5 }
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      repeatType: "reverse",
                      delay: index * 0.5
                    }}
                  >
                    {character}
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Magical Effects */}
              {isReading && (
                <motion.div
                  className="absolute top-4 right-4 text-3xl"
                  animate={{
                    scale: [1, 1.5, 1],
                    rotate: [0, 360],
                    opacity: [0.7, 1, 0.7]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: 1
                  }}
                >
                  ✨
                </motion.div>
              )}

              {/* Story Action Indicator */}
              <motion.div
                className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white bg-opacity-90 px-4 py-2 rounded-full text-sm font-medium text-gray-700"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {isReading ? `Characters are ${storyContent.actions[animationStep]}...` : 'Press Start Reading to begin the adventure!'}
              </motion.div>

              {/* Page Scene Indicator */}
              <div className="absolute top-4 left-4">
                <motion.div
                  className="bg-emerald-500 text-white px-3 py-1 rounded-full text-sm font-bold"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  Scene {currentPage}
                </motion.div>
              </div>
            </div>

            {/* Story Text Content */}
            <div className="p-6 space-y-4 text-gray-800 dark:text-gray-200 leading-relaxed">

              {/* Dynamic Story Content with Animations */}
              <motion.div 
                className="space-y-4 text-base leading-relaxed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                {currentPage === 1 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                  >
                    <p className="mb-4 font-semibold text-lg">✨ Chapter 1: The Beginning</p>
                    <motion.p
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1 }}
                    >
                      {book.description}
                    </motion.p>
                    <motion.p 
                      className="mt-4"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.3 }}
                    >
                      Watch as the animated story comes to life above! This tale explores themes of{" "}
                      <span className="font-semibold text-emerald-600">
                        {book.themes.join(", ").toLowerCase()}
                      </span>, taking you on an incredible journey through {book.genre.toLowerCase()}.
                    </motion.p>
                    {isReading && (
                      <motion.div
                        className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border-l-4 border-blue-500"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 2 }}
                      >
                        <p className="text-sm text-blue-700 dark:text-blue-300">
                          📖 The characters are beginning their adventure! Watch them move and interact as you read.
                        </p>
                      </motion.div>
                    )}
                  </motion.div>
                )}
                
                {currentPage > 1 && currentPage < totalPages && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                  >
                    <p className="mb-4 font-semibold text-lg">🎭 Chapter {currentPage}: The Adventure Unfolds</p>
                    <motion.p
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1 }}
                    >
                      As our animated story unfolds above, the characters face new challenges that test their 
                      understanding of <span className="font-semibold text-purple-600">
                        {book.themes[Math.min(currentPage - 2, book.themes.length - 1)].toLowerCase()}
                      </span>.
                    </motion.p>
                    <motion.p 
                      className="mt-4"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.3 }}
                    >
                      The journey becomes more exciting with each animated scene, revealing deeper insights 
                      into the themes that make this book a true {book.genre.toLowerCase()} masterpiece.
                    </motion.p>
                    {isReading && (
                      <motion.div
                        className="mt-4 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border-l-4 border-purple-500"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1.6 }}
                      >
                        <p className="text-sm text-purple-700 dark:text-purple-300">
                          🎬 Scene {currentPage}: Watch how the characters are {storyContent.actions[animationStep]} in this chapter!
                        </p>
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {currentPage === totalPages && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.7 }}
                  >
                    <div className="text-center mb-6">
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: 1, type: "spring", stiffness: 200 }}
                      >
                        <LunaMascot 
                          mood="celebrating" 
                          size="large" 
                          position="inline"
                          interactive={true}
                          context="achievement"
                        />
                      </motion.div>
                    </div>
                    <motion.p 
                      className="mb-4 font-semibold text-lg text-center"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.2 }}
                    >
                      🎬 The Grand Finale
                    </motion.p>
                    <motion.p
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.4 }}
                    >
                      As we reach the end of "{book.title}", our animated characters have taken us through a remarkable 
                      exploration of <span className="font-semibold text-emerald-600">
                        {book.themes.join(", ").toLowerCase()}
                      </span>.
                    </motion.p>
                    <motion.p 
                      className="mt-4"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.6 }}
                    >
                      This {book.genre.toLowerCase()} has come alive through animation, showing us the importance of the themes 
                      woven throughout its pages, leaving us with valuable lessons and unforgettable memories.
                    </motion.p>
                    <motion.div 
                      className="mt-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-700"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.8, type: "spring" }}
                    >
                      <motion.p 
                        className="font-semibold text-emerald-600 text-center mb-2"
                        animate={{ scale: [1, 1.05, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        🎉 Amazing job, reader! 
                      </motion.p>
                      <p className="text-center">
                        You've experienced this {book.pages}-page animated journey! 
                        You've earned <span className="font-bold text-yellow-600">{book.xpReward} XP</span> and <span className="font-bold text-blue-600">{book.coinReward} coins</span> for your dedication to reading.
                      </p>
                      <motion.div
                        className="mt-4 flex justify-center"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 2 }}
                      >
                        <motion.div
                          className="text-4xl"
                          animate={{ 
                            rotate: [0, 10, -10, 0],
                            scale: [1, 1.2, 1]
                          }}
                          transition={{ 
                            duration: 1,
                            repeat: Infinity,
                            repeatType: "reverse"
                          }}
                        >
                          🌟
                        </motion.div>
                      </motion.div>
                    </motion.div>
                  </motion.div>
                )}
              </motion.div>
            </div>
          </CardContent>
        </Card>

        {/* Enhanced Navigation Controls */}
        <motion.div 
          className="flex items-center justify-between space-x-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1"
          >
            <Button
              onClick={prevPage}
              disabled={currentPage === 1}
              variant="outline"
              className="w-full relative overflow-hidden"
            >
              <motion.div
                className="flex items-center"
                initial={{ x: 0 }}
                whileHover={{ x: -2 }}
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Previous Scene
              </motion.div>
            </Button>
          </motion.div>
          
          {currentPage === totalPages ? (
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex-1"
            >
              <Button
                onClick={handleComplete}
                disabled={completeBookMutation.isPending}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 relative overflow-hidden"
              >
                <motion.div
                  className="flex items-center"
                  animate={completeBookMutation.isPending ? { opacity: [1, 0.7, 1] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  {completeBookMutation.isPending ? "Completing Story..." : "Finish Adventure"}
                  <Trophy className="w-4 h-4 ml-2" />
                </motion.div>
                {!completeBookMutation.isPending && (
                  <motion.div
                    className="absolute inset-0 bg-white opacity-0"
                    animate={{ opacity: [0, 0.1, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}
              </Button>
            </motion.div>
          ) : (
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex-1"
            >
              <Button
                onClick={nextPage}
                disabled={currentPage >= totalPages}
                variant="outline"
                className="w-full relative overflow-hidden"
              >
                <motion.div
                  className="flex items-center"
                  initial={{ x: 0 }}
                  whileHover={{ x: 2 }}
                >
                  Next Scene
                  <ChevronRight className="w-4 h-4 ml-2" />
                </motion.div>
              </Button>
            </motion.div>
          )}
        </motion.div>

        {/* Book Info */}
        <Card className="border-emerald-200">
          <CardHeader>
            <CardTitle className="text-emerald-600">About This Book</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-600 dark:text-gray-400">Author:</span>
                <p className="text-gray-800 dark:text-gray-200">{book.author}</p>
              </div>
              <div>
                <span className="font-medium text-gray-600 dark:text-gray-400">Pages:</span>
                <p className="text-gray-800 dark:text-gray-200">{book.pages}</p>
              </div>
              <div>
                <span className="font-medium text-gray-600 dark:text-gray-400">Age Range:</span>
                <p className="text-gray-800 dark:text-gray-200">{book.ageRange}</p>
              </div>
              <div>
                <span className="font-medium text-gray-600 dark:text-gray-400">Genre:</span>
                <p className="text-gray-800 dark:text-gray-200">{book.genre}</p>
              </div>
            </div>
            
            <div>
              <span className="font-medium text-gray-600 dark:text-gray-400">Themes:</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {book.themes.map((theme, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {theme}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}