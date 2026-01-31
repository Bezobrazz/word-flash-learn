import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type WordInput, type TrainingSubmitInput } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// ============================================
// WORDS HOOKS (CRUD)
// ============================================

export function useWords() {
  return useQuery({
    queryKey: [api.words.list.path],
    queryFn: async () => {
      const res = await fetch(api.words.list.path, { credentials: "include" });
      if (res.status === 401) throw new Error("Unauthorized");
      if (!res.ok) throw new Error("Failed to fetch words");
      return api.words.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateWord() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: WordInput) => {
      const validated = api.words.create.input.parse(data);
      const res = await fetch(api.words.create.path, {
        method: api.words.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.words.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create word");
      }
      return api.words.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.words.list.path] });
      // Invalidate training session too in case the new word is due
      queryClient.invalidateQueries({ queryKey: [api.training.session.path] });
      toast({ title: "Word Added", description: "Successfully added to your dictionary." });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

export function useUpdateWord() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<WordInput>) => {
      const validated = api.words.update.input.parse(updates);
      const url = buildUrl(api.words.update.path, { id });
      
      const res = await fetch(url, {
        method: api.words.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to update word");
      }
      return api.words.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.words.list.path] });
      toast({ title: "Word Updated", description: "Changes saved successfully." });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

export function useDeleteWord() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.words.delete.path, { id });
      const res = await fetch(url, { 
        method: api.words.delete.method, 
        credentials: "include" 
      });

      if (!res.ok) throw new Error("Failed to delete word");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.words.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.training.session.path] });
      toast({ title: "Word Deleted", description: "Word removed from dictionary." });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

// ============================================
// TRAINING HOOKS
// ============================================

export function useTrainingSession() {
  return useQuery({
    queryKey: [api.training.session.path],
    queryFn: async () => {
      const res = await fetch(api.training.session.path, { credentials: "include" });
      if (res.status === 401) throw new Error("Unauthorized");
      if (!res.ok) throw new Error("Failed to fetch training session");
      return api.training.session.responses[200].parse(await res.json());
    },
  });
}

export function useSubmitTraining() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: TrainingSubmitInput) => {
      const validated = api.training.submit.input.parse(data);
      const res = await fetch(api.training.submit.path, {
        method: api.training.submit.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to submit progress");
      return api.training.submit.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      // Invalidate both lists to keep counts in sync
      queryClient.invalidateQueries({ queryKey: [api.words.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.training.session.path] });
    },
  });
}
