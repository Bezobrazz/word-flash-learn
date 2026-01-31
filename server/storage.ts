import { db } from "./db";
import { words, type InsertWord, type Word, type UpdateWordRequest } from "@shared/schema";
import { eq, and, lte, isNull, or } from "drizzle-orm";

export interface IStorage {
  // Word operations
  getWords(userId: string): Promise<Word[]>;
  getWord(userId: string, id: number): Promise<Word | undefined>;
  createWord(userId: string, word: InsertWord): Promise<Word>;
  updateWord(userId: string, id: number, updates: UpdateWordRequest): Promise<Word>;
  deleteWord(userId: string, id: number): Promise<void>;
  
  // Training operations
  getDueWords(userId: string): Promise<Word[]>;
  updateWordProgress(userId: string, id: number, known: boolean): Promise<Word>;
}

export class DatabaseStorage implements IStorage {
  async getWords(userId: string): Promise<Word[]> {
    return await db.select().from(words).where(eq(words.userId, userId));
  }

  async getWord(userId: string, id: number): Promise<Word | undefined> {
    const [word] = await db
      .select()
      .from(words)
      .where(and(eq(words.id, id), eq(words.userId, userId)));
    return word;
  }

  async createWord(userId: string, insertWord: InsertWord): Promise<Word> {
    const [word] = await db
      .insert(words)
      .values({ ...insertWord, userId })
      .returning();
    return word;
  }

  async updateWord(userId: string, id: number, updates: UpdateWordRequest): Promise<Word> {
    const [updated] = await db
      .update(words)
      .set(updates)
      .where(and(eq(words.id, id), eq(words.userId, userId)))
      .returning();
    return updated;
  }

  async deleteWord(userId: string, id: number): Promise<void> {
    await db
      .delete(words)
      .where(and(eq(words.id, id), eq(words.userId, userId)));
  }

  async getDueWords(userId: string): Promise<Word[]> {
    const now = new Date();
    return await db
      .select()
      .from(words)
      .where(
        and(
          eq(words.userId, userId),
          or(isNull(words.nextReviewAt), lte(words.nextReviewAt, now))
        )
      );
  }

  async updateWordProgress(userId: string, id: number, known: boolean): Promise<Word> {
    const word = await this.getWord(userId, id);
    if (!word) throw new Error("Word not found");

    const now = new Date();
    let nextReview = new Date();

    // Simple spaced repetition logic
    // If known, push review date further based on correct count
    // If unknown, reset or keep short interval
    
    let correctCount = word.correctCount;
    let incorrectCount = word.incorrectCount;

    if (known) {
      correctCount++;
      // Exponential backoff: 1 min, 10 min, 1 hour, 1 day, 3 days, 1 week... roughly
      const daysToAdd = Math.pow(2, correctCount) * 0.5; // Simple formula
      nextReview.setMinutes(nextReview.getMinutes() + Math.max(1, daysToAdd * 24 * 60));
    } else {
      incorrectCount++;
      nextReview.setMinutes(nextReview.getMinutes() + 1); // Review again in 1 minute
      correctCount = 0; // Reset streak
    }

    const [updated] = await db
      .update(words)
      .set({
        correctCount,
        incorrectCount,
        lastReviewedAt: now,
        nextReviewAt: nextReview,
      })
      .where(and(eq(words.id, id), eq(words.userId, userId)))
      .returning();
      
    return updated;
  }
}

export const storage = new DatabaseStorage();
