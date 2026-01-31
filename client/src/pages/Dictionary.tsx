import { useState } from "react";
import { useWords, useDeleteWord } from "@/hooks/use-words";
import { WordCard } from "@/components/WordCard";
import { WordFormDialog } from "@/components/WordFormDialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Plus, BookOpen, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Dictionary() {
  const { data: words, isLoading, isError } = useWords();
  const deleteWord = useDeleteWord();
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);

  const filteredWords = words?.filter(word => 
    word.original.toLowerCase().includes(search.toLowerCase()) ||
    word.translation.toLowerCase().includes(search.toLowerCase())
  ) || [];

  if (isError) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            Failed to load your dictionary. Please check your connection and try again.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 pb-24 md:pb-12">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">
              My Dictionary
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">
              You have learned <strong className="text-primary">{words?.length || 0}</strong> words so far.
            </p>
          </div>
          
          <Button 
            onClick={() => setIsFormOpen(true)}
            className="w-full md:w-auto shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-12 px-6 font-semibold"
          >
            <Plus className="mr-2 h-5 w-5" />
            Add New Word
          </Button>
        </div>

        {/* Search Bar */}
        <div className="relative mb-8 group">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-muted-foreground group-focus-within:text-primary transition-colors">
            <Search className="h-5 w-5" />
          </div>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search words..."
            className="pl-10 h-14 rounded-2xl bg-white dark:bg-card border-border shadow-sm focus:ring-2 focus:ring-primary/20 text-lg"
          />
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-48 rounded-2xl bg-muted/50 animate-pulse" />
            ))}
          </div>
        ) : filteredWords.length > 0 ? (
          <motion.div 
            layout
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredWords.map((word) => (
                <WordCard
                  key={word.id}
                  word={word}
                  onDelete={(id) => deleteWord.mutate(id)}
                  isDeleting={deleteWord.isPending}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="text-center py-20 bg-white dark:bg-card rounded-3xl border border-dashed border-border">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
              <BookOpen className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2 font-display">No words found</h3>
            <p className="text-muted-foreground max-w-sm mx-auto mb-6">
              {search ? `No matches for "${search}".` : "Your dictionary is empty. Start by adding your first word!"}
            </p>
            {!search && (
              <Button onClick={() => setIsFormOpen(true)} variant="outline" className="rounded-xl border-primary/20 text-primary hover:bg-primary/5">
                Create First Word
              </Button>
            )}
          </div>
        )}
      </div>

      <WordFormDialog
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        mode="create"
      />
    </div>
  );
}
