import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertCloudResourceSchema, insertSuggestionSchema, insertCostHistorySchema } from "@shared/schema";
import { createMockMetricsEngine } from "../shared/mockMetrics.js";
import { supabase, ensureCloudMetricsTable } from "./lib/supabase.js";
import { seedCloudMetrics, cleanOldMetrics, ensureDemoUsers } from "./lib/seedData.js";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize metrics engine
  const metricsEngine = createMockMetricsEngine();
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

  // Real-time metrics streaming via SSE
  app.get("/api/metrics/stream", (req, res) => {
    const scenario = (req.query.scenario as string) || 'steady';
    
    // Validate scenario
    if (!['steady', 'spiky', 'idle'].includes(scenario)) {
      return res.status(400).json({ message: "Invalid scenario. Use 'steady', 'spiky', or 'idle'" });
    }

    // Set SSE headers
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control',
    });

    // Send initial historical data
    try {
      const historicalData = metricsEngine.getHistoricalData(scenario);
      res.write(`data: ${JSON.stringify(historicalData)}\n\n`);
    } catch (error) {
      console.error('Error sending historical data:', error);
      res.write(`event: error\ndata: ${JSON.stringify({ message: 'Failed to load historical data' })}\n\n`);
    }

    // Set up interval to send new data points every 5 seconds
    const intervalId = setInterval(() => {
      try {
        const envelope = metricsEngine.generateNextPoint(scenario);
        res.write(`data: ${JSON.stringify(envelope)}\n\n`);
      } catch (error) {
        console.error('Error generating metrics:', error);
        res.write(`event: error\ndata: ${JSON.stringify({ message: 'Failed to generate metrics' })}\n\n`);
      }
    }, 5000);

    // Clean up on client disconnect
    req.on('close', () => {
      clearInterval(intervalId);
    });

    req.on('error', () => {
      clearInterval(intervalId);
    });

    // Send keep-alive ping every 30 seconds
    const keepAliveId = setInterval(() => {
      res.write(`event: ping\ndata: ${Date.now()}\n\n`);
    }, 30000);

    req.on('close', () => {
      clearInterval(keepAliveId);
    });
  });

  // Get initial metrics data (for non-streaming requests)
  app.get("/api/metrics", (req, res) => {
    try {
      const scenario = (req.query.scenario as string) || 'steady';
      
      if (!['steady', 'spiky', 'idle'].includes(scenario)) {
        return res.status(400).json({ message: "Invalid scenario. Use 'steady', 'spiky', or 'idle'" });
      }

      const data = metricsEngine.getHistoricalData(scenario);
      res.json(data);
    } catch (error) {
      console.error('Error fetching metrics:', error);
      res.status(500).json({ message: "Server error" });
    }
  });

  // Supabase database endpoints
  app.post("/api/db/seed", async (req, res) => {
    try {
      console.log('🌱 Starting database seeding...');
      
      // Check Supabase connection
      const isConnected = await ensureCloudMetricsTable();
      if (!isConnected) {
        return res.status(500).json({ 
          message: "Cannot connect to Supabase. Please ensure the tables exist." 
        });
      }

      // Ensure demo users exist
      const users = await ensureDemoUsers();
      if (users.length === 0) {
        return res.status(500).json({
          message: "Failed to create demo users"
        });
      }

      // Clean old data and seed new data for the first user
      const primaryUser = users[0];
      await cleanOldMetrics(primaryUser.id);
      const recordCount = await seedCloudMetrics(primaryUser.id, 2); // 2 hours of data
      
      res.json({ 
        message: "Database seeded successfully", 
        records: recordCount,
        user: { id: primaryUser.id, name: primaryUser.name, email: primaryUser.email }
      });
    } catch (error: any) {
      console.error('❌ Seeding failed:', error.message);
      res.status(500).json({ 
        message: "Failed to seed database", 
        error: error.message 
      });
    }
  });

  // Stream real metrics from Supabase
  app.get("/api/stream/supabase", (req, res) => {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    });

    let lastTimestamp = new Date(Date.now() - 60000).toISOString(); // Start from 1 minute ago

    const streamInterval = setInterval(async () => {
      try {
        // Get the first user for demo purposes
        const { data: users } = await supabase
          .from('users')
          .select('id')
          .limit(1);
          
        if (!users || users.length === 0) {
          res.write(`data: ${JSON.stringify({ error: 'No users found' })}\n\n`);
          return;
        }
        
        const userId = users[0].id;

        // Fetch new metrics since last timestamp for this user
        const { data: metrics, error } = await supabase
          .from('cloud_metrics')
          .select('*')
          .eq('user_id', userId)
          .gte('timestamp', lastTimestamp)
          .order('timestamp', { ascending: true })
          .limit(50);

        if (error) {
          console.error('❌ Supabase query error:', error.message);
          res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
          return;
        }

        if (metrics && metrics.length > 0) {
          // Update last timestamp to the latest record
          lastTimestamp = metrics[metrics.length - 1].timestamp;

          // Group metrics by timestamp for streaming
          const groupedMetrics = metrics.reduce((acc: any, metric) => {
            const time = new Date(metric.timestamp).getTime();
            if (!acc[time]) {
              acc[time] = {
                timestamp: time,
                points: [],
                instances: []
              };
            }

            // Add to chart points
            acc[time].points.push({
              timestamp: time,
              cpu: metric.cpu,
              memory: metric.memory,
              cost: metric.cost_inr, // Already in INR
              provider: metric.provider
            });

            // Add to instances table
            acc[time].instances.push({
              id: metric.instance_id,
              provider: metric.provider,
              cpu: metric.cpu,
              memory: metric.memory,
              network: {
                in: metric.network_in,
                out: metric.network_out
              },
              cost: metric.cost_inr,
              state: metric.state
            });

            return acc;
          }, {});

          // Send each timestamp group as a separate event
          Object.values(groupedMetrics).forEach((data) => {
            res.write(`data: ${JSON.stringify(data)}\n\n`);
          });
        }
      } catch (error: any) {
        console.error('❌ Stream error:', error.message);
        res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
      }
    }, 5000);

    req.on('close', () => {
      clearInterval(streamInterval);
    });

    req.on('error', () => {
      clearInterval(streamInterval);
    });

    // Send initial connection confirmation
    res.write(`data: ${JSON.stringify({ connected: true, timestamp: Date.now() })}\n\n`);
  });

  // Get database status and metrics count
  app.get("/api/db/status", async (req, res) => {
    try {
      const isConnected = await ensureCloudMetricsTable();
      
      if (!isConnected) {
        return res.json({
          connected: false,
          message: "Cannot connect to Supabase"
        });
      }

      // Get metrics count and latest timestamp
      const { data: countData, error: countError } = await supabase
        .from('cloud_metrics')
        .select('*', { count: 'exact', head: true });

      const { data: latestData, error: latestError } = await supabase
        .from('cloud_metrics')
        .select('timestamp')
        .order('timestamp', { ascending: false })
        .limit(1);

      if (countError || latestError) {
        throw new Error(countError?.message || latestError?.message);
      }

      res.json({
        connected: true,
        recordCount: countData?.length || 0,
        latestTimestamp: latestData?.[0]?.timestamp || null,
        needsSeeding: !latestData || latestData.length === 0
      });
    } catch (error: any) {
      console.error('❌ Database status check failed:', error.message);
      res.status(500).json({
        connected: false,
        error: error.message
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
