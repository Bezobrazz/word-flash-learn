import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertWordSchema, type WordResponse } from "@shared/schema";
import { type WordInput } from "@shared/routes";
import { useCreateWord, useUpdateWord } from "@/hooks/use-words";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

interface WordFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "create" | "edit";
  initialData?: WordResponse;
}

export function WordFormDialog({ isOpen, onClose, mode, initialData }: WordFormDialogProps) {
  const createWord = useCreateWord();
  const updateWord = useUpdateWord();

  const isEditing = mode === "edit";
  const isPending = createWord.isPending || updateWord.isPending;

  const form = useForm<WordInput>({
    resolver: zodResolver(insertWordSchema),
    defaultValues: {
      original: "",
      translation: "",
      example: "",
    },
  });

  // Reset form when opening/closing or changing initialData
  useEffect(() => {
    if (isOpen) {
      if (initialData && isEditing) {
        form.reset({
          original: initialData.original,
          translation: initialData.translation,
          example: initialData.example || "",
        });
      } else {
        form.reset({
          original: "",
          translation: "",
          example: "",
        });
      }
    }
  }, [isOpen, initialData, isEditing, form]);

  const onSubmit = (data: WordInput) => {
    if (isEditing && initialData) {
      updateWord.mutate(
        { id: initialData.id, ...data },
        { onSuccess: onClose }
      );
    } else {
      createWord.mutate(data, { onSuccess: onClose });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="rounded-2xl sm:max-w-md bg-card border-border/50 shadow-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {isEditing ? "Edit Word" : "Add New Word"}
          </DialogTitle>
          <DialogDescription>
            {isEditing 
              ? "Update the translation or example usage."
              : "Expand your vocabulary one word at a time."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="original">English Word</Label>
              <Input
                id="original"
                {...form.register("original")}
                placeholder="e.g. Ephemeral"
                className="rounded-xl h-11 bg-muted/30 border-border focus:ring-primary/20"
              />
              {form.formState.errors.original && (
                <p className="text-sm text-destructive font-medium">{form.formState.errors.original.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="translation">Translation</Label>
              <Input
                id="translation"
                {...form.register("translation")}
                placeholder="Meaning in your language"
                className="rounded-xl h-11 bg-muted/30 border-border focus:ring-primary/20"
              />
              {form.formState.errors.translation && (
                <p className="text-sm text-destructive font-medium">{form.formState.errors.translation.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="example">Example Sentence (Optional)</Label>
              <Textarea
                id="example"
                {...form.register("example")}
                placeholder="Use it in a sentence..."
                className="rounded-xl min-h-[80px] bg-muted/30 border-border focus:ring-primary/20 resize-none"
              />
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isPending}
              className="rounded-xl border-border hover:bg-muted"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground min-w-[100px]"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                isEditing ? "Save Changes" : "Add Word"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
