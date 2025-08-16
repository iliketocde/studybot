import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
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
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
    }
  };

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
              mood="reading" 
              size="small" 
              position="inline"
              interactive={true}
              context="reading"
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
        <Card className="border-2 border-emerald-200">
          <CardContent className="p-6">
            <div className="space-y-4 text-gray-800 dark:text-gray-200 leading-relaxed">
              <div className="text-center mb-6">
                <div className="w-24 h-32 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg mx-auto mb-4 flex items-center justify-center text-white text-4xl">
                  📖
                </div>
                <h3 className="text-lg font-semibold mb-2">{book.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Chapter {currentPage}</p>
              </div>

              {/* Simulated book content based on description and themes */}
              <div className="space-y-4 text-base leading-relaxed">
                {currentPage === 1 && (
                  <div>
                    <p className="mb-4 font-semibold text-lg">Chapter 1: The Beginning</p>
                    <p>{book.description}</p>
                    <p className="mt-4">
                      This story explores themes of {book.themes.join(", ").toLowerCase()}, 
                      taking you on an incredible journey through {book.genre.toLowerCase()}.
                    </p>
                  </div>
                )}
                
                {currentPage > 1 && currentPage < totalPages && (
                  <div>
                    <p className="mb-4 font-semibold text-lg">Chapter {currentPage}: The Adventure Continues</p>
                    <p>
                      As our story unfolds, the characters face new challenges that test their 
                      understanding of {book.themes[Math.min(currentPage - 2, book.themes.length - 1)].toLowerCase()}.
                    </p>
                    <p className="mt-4">
                      The journey becomes more exciting with each page, revealing deeper insights 
                      into the themes that make this book a true {book.genre.toLowerCase()} masterpiece.
                    </p>
                    <p className="mt-4">
                      Perfect for readers at level {book.readingLevel}, this chapter builds on previous 
                      events while introducing new elements that will captivate your imagination.
                    </p>
                  </div>
                )}

                {currentPage === totalPages && (
                  <div>
                    <div className="text-center mb-6">
                      <LunaMascot 
                        mood="celebration" 
                        size="large" 
                        position="inline"
                        interactive={true}
                        context="book-completion"
                      />
                    </div>
                    <p className="mb-4 font-semibold text-lg text-center">The Conclusion</p>
                    <p>
                      As we reach the end of "{book.title}", we've journeyed through a remarkable 
                      exploration of {book.themes.join(", ").toLowerCase()}.
                    </p>
                    <p className="mt-4">
                      This {book.genre.toLowerCase()} has shown us the importance of the themes 
                      woven throughout its pages, leaving us with valuable lessons and unforgettable memories.
                    </p>
                    <div className="mt-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-700">
                      <p className="font-semibold text-emerald-600 text-center mb-2">
                        🎉 Amazing job, reader! 
                      </p>
                      <p className="text-center">
                        You've completed this {book.pages}-page journey! 
                        You've earned <span className="font-bold">{book.xpReward} XP</span> and <span className="font-bold">{book.coinReward} coins</span> for your dedication to reading.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation Controls */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={prevPage}
            disabled={currentPage === 1}
            className="flex items-center"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>

          <div className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-emerald-600" />
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {Math.round(totalReadingTime)} min read
            </span>
          </div>

          {currentPage < totalPages ? (
            <Button
              onClick={nextPage}
              className="flex items-center bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              disabled={completeBookMutation.isPending}
              className="flex items-center bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
            >
              {completeBookMutation.isPending ? "Completing..." : "Complete Book"}
              <Star className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>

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