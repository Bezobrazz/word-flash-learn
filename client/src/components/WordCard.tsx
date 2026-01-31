import { useState } from "react";
import { type WordResponse } from "@shared/schema";
import { Edit2, Trash2, Volume2 } from "lucide-react";
import { motion } from "framer-motion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { WordFormDialog } from "./WordFormDialog";

interface WordCardProps {
  word: WordResponse;
  onDelete: (id: number) => void;
  isDeleting?: boolean;
}

export function WordCard({ word, onDelete, isDeleting }: WordCardProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    const utterance = new SpeechSynthesisUtterance(word.original);
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  };

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="group relative bg-white dark:bg-card border border-border/50 hover:border-primary/30 rounded-2xl p-5 shadow-sm hover:shadow-lg transition-all duration-300"
      >
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center gap-3">
            <h3 className="text-xl font-bold text-foreground font-display">{word.original}</h3>
            <button
              onClick={handleSpeak}
              className="p-1.5 rounded-full text-muted-foreground hover:bg-muted hover:text-primary transition-colors"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              onClick={() => setShowEditDialog(true)}
              className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-primary transition-colors"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-2 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <p className="text-muted-foreground text-lg mb-3">{word.translation}</p>

        {word.example && (
          <div className="relative pl-3 border-l-2 border-primary/20 italic text-sm text-muted-foreground/80">
            "{word.example}"
          </div>
        )}

        <div className="mt-4 flex items-center gap-4 text-xs font-medium text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span>{word.correctCount} known</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-red-400" />
            <span>{word.incorrectCount} learning</span>
          </div>
        </div>
      </motion.div>

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this word?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove "{word.original}" from your dictionary? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => onDelete(word.id)}
              disabled={isDeleting}
              className="bg-destructive hover:bg-destructive/90 rounded-xl"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <WordFormDialog
        isOpen={showEditDialog}
        onClose={() => setShowEditDialog(false)}
        mode="edit"
        initialData={word}
      />
    </>
  );
}
