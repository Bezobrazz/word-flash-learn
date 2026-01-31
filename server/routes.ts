import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Protect all API routes
  const protectedApiRouter = (req: any, res: any, next: any) => {
    if (req.path.startsWith("/api/auth")) {
      return next();
    }
    return isAuthenticated(req, res, next);
  };
  
  // Apply middleware globally to /api words routes if we wanted, 
  // but let's apply it per route handler to be explicit or use a router.
  // Actually, let's just use it in the handlers or wrap them.

  // Words Routes
  app.get(api.words.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const words = await storage.getWords(userId);
    res.json(words);
  });

  app.post(api.words.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.words.create.input.parse(req.body);
      const word = await storage.createWord(userId, input);
      res.status(201).json(word);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.words.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const id = parseInt(req.params.id);
      const input = api.words.update.input.parse(req.body);
      const word = await storage.updateWord(userId, id, input);
      if (!word) {
        return res.status(404).json({ message: "Word not found" });
      }
      res.json(word);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.words.delete.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const id = parseInt(req.params.id);
    await storage.deleteWord(userId, id);
    res.status(204).send();
  });

  // Training Routes
  app.get(api.training.session.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const dueWords = await storage.getDueWords(userId);
    res.json(dueWords);
  });

  app.post(api.training.submit.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.training.submit.input.parse(req.body);
      const updatedWord = await storage.updateWordProgress(userId, input.wordId, input.known);
      res.json(updatedWord);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      if (err instanceof Error && err.message === "Word not found") {
        return res.status(404).json({ message: "Word not found" });
      }
      throw err;
    }
  });

  return httpServer;
}
