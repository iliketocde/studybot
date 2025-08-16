import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { BottomNavigation } from "@/components/bottom-navigation";
import { LunaMascot } from "@/components/luna-mascot";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Book, Clock, Trophy, Star, Bookmark, Users } from "lucide-react";
import { books, getRecommendedBooks, getBooksByDifficulty } from "@shared/books";
import type { Book as BookType } from "@shared/books";

export default function Books() {
  const [, navigate] = useLocation();
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');

  const { data: userData, isLoading: userLoading } = useQuery<{ user: any }>({
    queryKey: ["/api/auth/me"],
  });

  const { data: progressData, isLoading: progressLoading } = useQuery<{ progress: any[] }>({
    queryKey: ["/api/progress"],
  });

  if (userLoading || progressLoading) {
    return (
      <div className="mobile-container">
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Loading books...</p>
          </div>
        </div>
      </div>
    );
  }

  const user = userData?.user;
  if (!user) {
    navigate("/login");
    return null;
  }

  // Calculate user's reading level based on progress
  const userReadingLevel = Math.max(1, Math.floor((user.xp || 0) / 500) + 1);
  const recommendedBooks = getRecommendedBooks(userReadingLevel, 3);
  
  // Filter books based on selected difficulty
  const filteredBooks = selectedDifficulty === 'all' 
    ? books 
    : getBooksByDifficulty(selectedDifficulty);

  const handleBookSelect = (book: BookType) => {
    navigate(`/books/${book.id}`);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300';
      case 'intermediate': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300';
      case 'advanced': return 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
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
        <div className="text-center">
          <div className="flex items-center justify-center space-x-4 mb-4">
            <Book className="w-16 h-16" />
            <LunaMascot 
              mood="excited" 
              size="medium" 
              position="inline"
              interactive={true}
              context="reading"
            />
          </div>
          <h1 className="text-2xl font-bold mb-2">Reading Library</h1>
          <p className="text-emerald-100 text-sm">Luna and I picked these books just for you!</p>
          <div className="mt-4 text-center">
            <Badge variant="secondary" className="bg-white bg-opacity-20 text-white">
              Your Reading Level: {userReadingLevel}
            </Badge>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="page-content space-y-6">
        {/* Recommended Books */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center">
              <Star className="w-5 h-5 mr-2 text-yellow-500" />
              Recommended for You
            </h2>
          </div>
          
          <div className="space-y-3">
            {recommendedBooks.map((book) => (
              <Card 
                key={book.id} 
                className="cursor-pointer hover:shadow-lg transition-all duration-200 border-2 hover:border-emerald-300"
                onClick={() => handleBookSelect(book)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start space-x-4">
                    <div className="w-16 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg flex items-center justify-center text-white font-bold text-xs">
                      📖
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 dark:text-white mb-1">{book.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">by {book.author}</p>
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge className={getDifficultyColor(book.difficulty)}>
                          {book.difficulty.charAt(0).toUpperCase() + book.difficulty.slice(1)}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          Level {book.readingLevel}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                        <div className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {book.estimatedReadingTime} min
                        </div>
                        <div className="flex items-center">
                          <Trophy className="w-3 h-3 mr-1" />
                          {book.xpReward} XP
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center">
            <Bookmark className="w-5 h-5 mr-2" />
            All Books
          </h2>
          
          <div className="flex space-x-2 overflow-x-auto">
            <Button
              variant={selectedDifficulty === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedDifficulty('all')}
              className="whitespace-nowrap"
            >
              All Books
            </Button>
            <Button
              variant={selectedDifficulty === 'beginner' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedDifficulty('beginner')}
              className="whitespace-nowrap"
            >
              Beginner
            </Button>
            <Button
              variant={selectedDifficulty === 'intermediate' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedDifficulty('intermediate')}
              className="whitespace-nowrap"
            >
              Intermediate
            </Button>
            <Button
              variant={selectedDifficulty === 'advanced' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedDifficulty('advanced')}
              className="whitespace-nowrap"
            >
              Advanced
            </Button>
          </div>
        </div>

        {/* Books Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBooks.map((book) => (
            <Card 
              key={book.id} 
              className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
              onClick={() => handleBookSelect(book)}
            >
              <CardContent className="p-4">
                <div className="text-center mb-3">
                  <div className="w-full h-32 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg flex items-center justify-center text-white text-4xl mb-3">
                    📚
                  </div>
                  <h3 className="font-semibold text-gray-800 dark:text-white text-sm mb-1">{book.title}</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">by {book.author}</p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-center">
                    <Badge className={getDifficultyColor(book.difficulty)}>
                      Level {book.readingLevel}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {book.estimatedReadingTime}m
                    </div>
                    <div className="flex items-center">
                      <Trophy className="w-3 h-3 mr-1" />
                      {book.xpReward} XP
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Reading Stats */}
        <Card className="border-2 border-emerald-200">
          <CardHeader>
            <CardTitle className="text-center text-emerald-600">Your Reading Journey</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-emerald-600">0</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Books Read</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-emerald-600">{userReadingLevel}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Reading Level</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-emerald-600">0</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Reading Streak</div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Progress to Next Level</span>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {(user.xp || 0) % 500}/500 XP
                </span>
              </div>
              <Progress value={((user.xp || 0) % 500) / 500 * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation />
    </div>
  );
}