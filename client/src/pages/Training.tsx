import { useState, useEffect } from "react";
import { useTrainingSession, useSubmitTraining } from "@/hooks/use-words";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, RefreshCw, Trophy, Volume2, Eye } from "lucide-react";
import confetti from "canvas-confetti";
import { Link } from "wouter";

export default function Training() {
  const { data: sessionWords, isLoading, refetch } = useTrainingSession();
  const submitProgress = useSubmitTraining();
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [finished, setFinished] = useState(false);

  // When session data loads, reset state
  useEffect(() => {
    if (sessionWords) {
      setCurrentIndex(0);
      setFinished(sessionWords.length === 0);
      setIsRevealed(false);
    }
  }, [sessionWords]);

  const currentWord = sessionWords?.[currentIndex];

  const handleNext = (known: boolean) => {
    if (!currentWord) return;

    // Optimistically update UI
    submitProgress.mutate({ wordId: currentWord.id, known });
    
    setIsRevealed(false);
    
    if (currentIndex < (sessionWords?.length || 0) - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setFinished(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  const handleSpeak = () => {
    if (!currentWord) return;
    const utterance = new SpeechSynthesisUtterance(currentWord.original);
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-muted-foreground font-medium animate-pulse">Loading session...</p>
        </div>
      </div>
    );
  }

  // Finished State
  if (finished) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white dark:bg-card max-w-md w-full rounded-3xl p-8 shadow-xl text-center border border-border"
        >
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600 dark:text-green-400">
            <Trophy className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-display font-bold mb-3">All Caught Up!</h2>
          <p className="text-muted-foreground mb-8 text-lg">
            You've reviewed all your due words for now. Great job keeping your streak alive!
          </p>
          <div className="flex flex-col gap-3">
            <Link href="/">
              <Button className="w-full h-12 rounded-xl text-lg font-medium">
                Back to Dictionary
              </Button>
            </Link>
            <Button 
              variant="ghost" 
              onClick={() => refetch()}
              className="w-full h-12 rounded-xl text-muted-foreground hover:bg-muted"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Check Again
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!currentWord) return null;

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col items-center justify-center p-4 pb-24 md:pb-4">
      {/* Progress Bar */}
      <div className="w-full max-w-lg mb-8 flex justify-between items-center px-2">
        <span className="text-sm font-medium text-muted-foreground">Word {currentIndex + 1} of {sessionWords.length}</span>
        <div className="h-2 w-32 bg-muted rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex + 1) / sessionWords.length) * 100}%` }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentWord.id}
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -50, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-lg"
        >
          {/* Flashcard */}
          <div className="bg-white dark:bg-card rounded-3xl shadow-xl border border-border/50 overflow-hidden relative min-h-[400px] flex flex-col">
            {/* Front of card (Always visible) */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center border-b border-border/10">
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-6 text-foreground">
                {currentWord.original}
              </h2>
              
              <button 
                onClick={handleSpeak}
                className="p-3 rounded-full bg-primary/5 text-primary hover:bg-primary/10 transition-colors mb-4"
              >
                <Volume2 className="w-6 h-6" />
              </button>

              {!isRevealed && (
                <p className="text-muted-foreground text-sm italic">Tap "Show Answer" to verify</p>
              )}
            </div>

            {/* Back of card (Revealed state) */}
            {isRevealed && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="bg-muted/30 p-8 text-center border-t border-border"
              >
                <h3 className="text-2xl font-bold text-primary mb-3">
                  {currentWord.translation}
                </h3>
                {currentWord.example && (
                  <p className="text-muted-foreground italic">
                    "{currentWord.example}"
                  </p>
                )}
              </motion.div>
            )}

            {/* Reveal Button Overlay */}
            {!isRevealed && (
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-white via-white to-transparent dark:from-card dark:via-card pt-20 flex justify-center">
                <Button 
                  onClick={() => setIsRevealed(true)}
                  className="rounded-full h-12 px-8 shadow-lg bg-foreground text-background hover:bg-foreground/90 font-medium"
                >
                  <Eye className="mr-2 h-4 w-4" />
                  Show Answer
                </Button>
              </div>
            )}
          </div>

          {/* Controls */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isRevealed ? 1 : 0, y: isRevealed ? 0 : 20 }}
            className="flex gap-4 mt-8 pointer-events-none data-[visible=true]:pointer-events-auto"
            data-visible={isRevealed}
          >
            <Button
              size="lg"
              variant="outline"
              onClick={() => handleNext(false)}
              className="flex-1 h-14 rounded-2xl border-destructive/30 text-destructive hover:bg-destructive/10 hover:border-destructive font-semibold text-lg"
            >
              <X className="mr-2 h-5 w-5" />
              Hard
            </Button>
            <Button
              size="lg"
              onClick={() => handleNext(true)}
              className="flex-1 h-14 rounded-2xl bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-500/20 font-semibold text-lg border-0"
            >
              <Check className="mr-2 h-5 w-5" />
              Easy
            </Button>
          </motion.div>

        </motion.div>
      </AnimatePresence>
    </div>
  );
}
