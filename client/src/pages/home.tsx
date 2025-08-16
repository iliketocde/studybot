import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ArrowRight, BookOpen, Brain, Trophy, Zap, Users, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { BottomNavigation } from "@/components/bottom-navigation";
import { XPProgressBar } from "@/components/XPProgressBar";
import { User } from "@shared/schema";

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Check if user is authenticated (but don't redirect)
  const { data: authData } = useQuery({
    queryKey: ["/api/auth/me"],
    retry: false,
  });

  const user = authData && typeof authData === 'object' && authData !== null && 'user' in authData ? authData.user as User : null;
  const isAuthenticated = !!user;

  const handleGetStarted = () => {
    if (isAuthenticated) {
      setLocation("/dashboard");
    } else {
      setLocation("/login");
    }
  };

  const handleFeatureClick = (featureName: string) => {
    if (isAuthenticated) {
      // Navigate to the feature
      switch (featureName) {
        case "games":
          setLocation("/games");
          break;
        case "subjects":
          setLocation("/subjects");
          break;
        case "ai-tutor":
          setLocation("/ai-tutor");
          break;
        case "profile":
          setLocation("/profile");
          break;
        default:
          setLocation("/dashboard");
      }
    } else {
      // Show login prompt
      toast({
        title: "Sign in Required",
        description: `Please sign in to access ${featureName}`,
        action: (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLocation("/login")}
            data-testid="toast-login-button"
          >
            Sign In
          </Button>
        ),
      });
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

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 content-safe-wide text-white">
        <div className="px-6 py-12 text-center">
          <div className="mb-6">
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold mb-2">StudyQuest</h1>
            <p className="text-lg opacity-90">Learn • Play • Grow</p>
          </div>
          
          {isAuthenticated && user ? (
            <div className="mb-8 space-y-4">
              <p className="text-lg opacity-95">
                Welcome back, {user.name}! Ready to continue your learning adventure?
              </p>
              
              {/* XP Progress Bar for authenticated users */}
              <div className="bg-white bg-opacity-10 backdrop-blur-md rounded-xl p-4 max-w-md mx-auto">
                <XPProgressBar 
                  currentXP={user.xp || 0} 
                  size="md"
                  showTitle={true}
                  showProgress={true}
                />
              </div>
            </div>
          ) : (
            <p className="text-lg mb-8 opacity-95 leading-relaxed">
              Transform your learning journey with AI-powered tutoring, interactive games, and personalized study paths
            </p>
          )}

          <Button
            onClick={handleGetStarted}
            className="bg-white text-purple-600 hover:bg-gray-100 text-lg px-8 py-3 rounded-full font-semibold shadow-lg"
            data-testid="button-get-started"
          >
            {isAuthenticated ? "Continue Learning" : "Get Started"}
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>

          {!isAuthenticated && (
            <p className="text-sm opacity-80 mt-4">
              Already have an account?{" "}
              <button
                onClick={() => setLocation("/login")}
                className="underline hover:no-underline font-medium"
                data-testid="button-sign-in"
              >
                Sign In
              </button>
            </p>
          )}
        </div>
      </div>

      {/* Features Section */}
      <div className="page-content">
        <div className="section-spacing content-safe-wide">
          <h2 className="text-2xl font-bold text-center mb-8 text-primary-contrast">
            Everything You Need to Excel
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {/* Interactive Games */}
            <div 
              className="mobile-card cursor-pointer transition-all hover:shadow-md"
              onClick={() => handleFeatureClick("games")}
              data-testid="feature-games"
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-xl flex items-center justify-center">
                  <Zap className="w-6 h-6 text-orange-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-secondary-contrast mb-2">Interactive Games</h3>
                  <p className="text-sm text-muted-contrast mb-3">
                    Speed Quiz, Memory Match, Tower Defense, and more engaging learning games
                  </p>
                  <div className="flex items-center text-xs text-orange-500">
                    <Trophy className="w-3 h-3 mr-1" />
                    <span>Earn XP & Badges</span>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Tutoring */}
            <div 
              className="mobile-card cursor-pointer transition-all hover:shadow-md"
              onClick={() => handleFeatureClick("ai-tutor")}
              data-testid="feature-ai-tutor"
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-xl flex items-center justify-center">
                  <Brain className="w-6 h-6 text-blue-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-secondary-contrast mb-2">AI Tutoring</h3>
                  <p className="text-sm text-muted-contrast mb-3">
                    Get personalized help with Socratic method guidance from our AI tutor
                  </p>
                  <div className="flex items-center text-xs text-blue-500">
                    <Star className="w-3 h-3 mr-1" />
                    <span>Powered by GPT-4o</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Subject Learning */}
            <div 
              className="mobile-card cursor-pointer transition-all hover:shadow-md"
              onClick={() => handleFeatureClick("subjects")}
              data-testid="feature-subjects"
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-green-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-secondary-contrast mb-2">Subject Mastery</h3>
                  <p className="text-sm text-muted-contrast mb-3">
                    Comprehensive coverage of Math, Science, English, History, and more
                  </p>
                  <div className="flex items-center text-xs text-green-500">
                    <BookOpen className="w-3 h-3 mr-1" />
                    <span>K-12 Curriculum</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Progress Tracking */}
            <div 
              className="mobile-card cursor-pointer transition-all hover:shadow-md"
              onClick={() => handleFeatureClick("profile")}
              data-testid="feature-progress"
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-purple-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-secondary-contrast mb-2">Progress Tracking</h3>
                  <p className="text-sm text-muted-contrast mb-3">
                    Track your learning journey with detailed analytics and achievements
                  </p>
                  <div className="flex items-center text-xs text-purple-500">
                    <Trophy className="w-3 h-3 mr-1" />
                    <span>Streaks & Rewards</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="mobile-card bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border-indigo-200 dark:border-indigo-800">
            <div className="text-center">
              <h3 className="font-semibold text-secondary-contrast mb-4">Join Thousands of Learners</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">10K+</div>
                  <div className="text-xs text-muted-contrast">Students</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">50K+</div>
                  <div className="text-xs text-muted-contrast">Games Played</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-pink-600 dark:text-pink-400">95%</div>
                  <div className="text-xs text-muted-contrast">Love It</div>
                </div>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          {!isAuthenticated && (
            <div className="text-center mt-8 bottom-safe-area">
              <h3 className="text-xl font-bold text-secondary-contrast mb-4">
                Ready to Start Your Learning Adventure?
              </h3>
              <Button
                onClick={() => setLocation("/login")}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-3 rounded-full text-lg font-semibold shadow-lg"
                data-testid="button-cta-signup"
              >
                Create Free Account
              </Button>
              <p className="text-sm text-muted-contrast mt-3">
                No credit card required • Start learning in minutes
              </p>
            </div>
          )}
        </div>
      </div>
      
      <BottomNavigation />
    </div>
  );
}