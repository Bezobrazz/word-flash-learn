import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

// Export Auth Models
export * from "./models/auth";

// === TABLE DEFINITIONS ===
export const words = pgTable("words", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id), // Link to Replit Auth user
  original: text("original").notNull(),
  translation: text("translation").notNull(),
  example: text("example"),
  
  // Progress tracking
  correctCount: integer("correct_count").default(0).notNull(),
  incorrectCount: integer("incorrect_count").default(0).notNull(),
  lastReviewedAt: timestamp("last_reviewed_at"),
  nextReviewAt: timestamp("next_review_at").defaultNow(), // Default to available immediately
});

// === SCHEMAS ===
export const insertWordSchema = createInsertSchema(words).omit({ 
  id: true, 
  userId: true,
  correctCount: true, 
  incorrectCount: true, 
  lastReviewedAt: true, 
  nextReviewAt: true 
});

// === TYPES ===
export type Word = typeof words.$inferSelect;
export type InsertWord = z.infer<typeof insertWordSchema>;

// Request types
export type CreateWordRequest = InsertWord;
export type UpdateWordRequest = Partial<InsertWord>;

// Training types
export type TrainingResultRequest = {
  wordId: number;
  known: boolean;
};

// Response types
export type WordResponse = Word;
