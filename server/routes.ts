import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertCloudResourceSchema, insertSuggestionSchema, insertCostHistorySchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const existingUser = await storage.getUserByEmail(userData.email);
      
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const user = await storage.createUser(userData);
      res.json({ user: { id: user.id, email: user.email, username: user.username } });
    } catch (error) {
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await storage.getUserByEmail(email);
      
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      res.json({ user: { id: user.id, email: user.email, username: user.username } });
    } catch (error) {
      res.status(400).json({ message: "Invalid login data" });
    }
  });

  // User profile routes
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      const updateData = req.body;
      const user = await storage.updateUser(req.params.id, updateData);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  // Cloud resources routes
  app.get("/api/resources", async (req, res) => {
    try {
      const { userId, provider } = req.query;
      if (!userId) {
        return res.status(400).json({ message: "User ID required" });
      }

      let resources;
      if (provider && provider !== 'all') {
        resources = await storage.getCloudResourcesByProvider(userId as string, provider as string);
      } else {
        resources = await storage.getCloudResources(userId as string);
      }

      res.json(resources);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/resources", async (req, res) => {
    try {
      const resourceData = insertCloudResourceSchema.parse(req.body);
      const resource = await storage.createCloudResource(resourceData);
      res.json(resource);
    } catch (error) {
      res.status(400).json({ message: "Invalid resource data" });
    }
  });

  app.patch("/api/resources/:id", async (req, res) => {
    try {
      const updateData = req.body;
      const resource = await storage.updateCloudResource(req.params.id, updateData);
      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }
      res.json(resource);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  // Suggestions routes
  app.get("/api/suggestions", async (req, res) => {
    try {
      const { userId, provider } = req.query;
      if (!userId) {
        return res.status(400).json({ message: "User ID required" });
      }

      let suggestions;
      if (provider && provider !== 'all') {
        suggestions = await storage.getSuggestionsByProvider(userId as string, provider as string);
      } else {
        suggestions = await storage.getSuggestions(userId as string);
      }

      res.json(suggestions);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/suggestions", async (req, res) => {
    try {
      const suggestionData = insertSuggestionSchema.parse(req.body);
      const suggestion = await storage.createSuggestion(suggestionData);
      res.json(suggestion);
    } catch (error) {
      res.status(400).json({ message: "Invalid suggestion data" });
    }
  });

  app.patch("/api/suggestions/:id", async (req, res) => {
    try {
      const updateData = req.body;
      const suggestion = await storage.updateSuggestion(req.params.id, updateData);
      if (!suggestion) {
        return res.status(404).json({ message: "Suggestion not found" });
      }
      res.json(suggestion);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  // Cost history routes
  app.get("/api/costs", async (req, res) => {
    try {
      const { userId } = req.query;
      if (!userId) {
        return res.status(400).json({ message: "User ID required" });
      }

      const costs = await storage.getCostHistory(userId as string);
      res.json(costs);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/costs", async (req, res) => {
    try {
      const costData = insertCostHistorySchema.parse(req.body);
      const cost = await storage.createCostHistory(costData);
      res.json(cost);
    } catch (error) {
      res.status(400).json({ message: "Invalid cost data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
