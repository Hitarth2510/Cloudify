import type { Express } from "express";
import { createServer, type Server } from "http";
import { supabase, ensureCloudMetricsTable } from "./lib/supabase.js";
import { isSupabaseMock } from "./lib/supabase.js";
import { seedCloudMetrics, cleanOldMetrics, ensureDemoUsers } from "./lib/seedData.js";
import { 
  hashPassword, 
  verifyPassword, 
  generateJWT, 
  verifyJWT,
  authenticateJWT,
  setAuthCookie,
  clearAuthCookie,
  type JWTPayload 
} from "./lib/auth.js";
import { 
  insertUserSchema, 
  loginSchema, 
  userResponseSchema,
  type LoginRequest,
  type UserResponse 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // ====== SECURE AUTHENTICATION ROUTES ======

  /**
   * POST /api/auth/register - Create new user with bcrypt password hashing
   */
  app.post("/api/auth/register", async (req, res) => {
    try {
      // Validate request body
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.email)
        .single();
      
      if (existingUser) {
        return res.status(400).json({ 
          message: "User already exists with this email address" 
        });
      }

      // Hash password using bcrypt
      const password_hash = await hashPassword(userData.password);
      
      // Create user in Supabase
      const { data: newUser, error } = await supabase
        .from('users')
        .insert({
          username: userData.username,
          email: userData.email,
          password_hash,
          companyName: userData.companyName,
          monthlyBudget: userData.monthlyBudget,
          selectedProvider: userData.selectedProvider,
          role: userData.role || 'devops'
        })
        .select('id, username, email, companyName, monthlyBudget, selectedProvider, role, createdAt')
        .single();

      if (error) {
        console.error('❌ User creation failed:', error.message);
        return res.status(500).json({ 
          message: "Failed to create user account" 
        });
      }

      // Generate JWT token
      const jwtPayload: JWTPayload = {
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role
      };
      
      const token = generateJWT(jwtPayload);
      
      // Set secure HTTP-only cookie
      setAuthCookie(res, token);
      
      // Return user data (without sensitive information)
      const userResponse: UserResponse = userResponseSchema.parse(newUser);
      
      res.status(201).json({ 
        message: "Account created successfully",
        user: userResponse,
        redirectTo: "/dashboard"
      });
      
    } catch (error: any) {
      console.error('❌ Registration error:', error.message);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid registration data",
          errors: error.errors
        });
      }
      
      res.status(500).json({ 
        message: "Registration failed" 
      });
    }
  });

  /**
   * POST /api/auth/login - Authenticate user with email/password using bcrypt
   */
  app.post("/api/auth/login", async (req, res) => {
    try {
      // Validate request body
      const loginData: LoginRequest = loginSchema.parse(req.body);
      
      // Find user by email in Supabase or mock
      let user: any = null;
      let error: any = null;
      if (isSupabaseMock) {
        // Use demo users when mocked
        const demoUsers = [
          { id: 'demo-user-1', name: 'Ravi Sharma', email: 'ravi.sharma@example.com', password_hash: 'password123', company: 'TechCorp India', role: 'devops', created_at: new Date().toISOString() },
          { id: 'demo-user-2', name: 'Priya Patel', email: 'priya.patel@example.com', password_hash: 'password123', company: 'FinanceFlow Ltd', role: 'finance', created_at: new Date().toISOString() },
          { id: 'demo-admin', name: 'System Admin', email: 'admin@cloudify.com', password_hash: 'admin123', company: 'Cloudify', role: 'admin', created_at: new Date().toISOString() },
        ];
        user = demoUsers.find(u => u.email === loginData.email) || null;
      } else {
        const result = await supabase
          .from('users')
          .select('id, name, email, password_hash, company, role, created_at')
          .eq('email', loginData.email)
          .single();
        user = result.data;
        error = result.error;
      }
      
      if (error || !user) {
        console.log('❌ User not found for email:', loginData.email);
        return res.status(401).json({ 
          message: "Invalid email or password" 
        });
      }

      // Verify password using bcrypt
      const isPasswordValid = isSupabaseMock
        ? loginData.password === user.password_hash
        : await verifyPassword(loginData.password, user.password_hash);
      
      if (!isPasswordValid) {
        console.log('❌ Invalid password for user:', loginData.email);
        return res.status(401).json({ 
          message: "Invalid email or password" 
        });
      }

      console.log('✅ Successful login for:', user.email);

      // Generate JWT token
      const jwtPayload: JWTPayload = {
        userId: user.id,
        email: user.email,
        role: user.role
      };
      
      const token = generateJWT(jwtPayload);
      
      // Set secure HTTP-only cookie
      setAuthCookie(res, token);

      // Ensure user has some metrics data for demo purposes
      if (!isSupabaseMock) {
        const { data: metrics } = await supabase
          .from('cloud_metrics')
          .select('count', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .limit(1);

        // If no metrics exist, seed some for this user
        if (!metrics || (Array.isArray(metrics) && metrics.length === 0)) {
          await cleanOldMetrics(user.id);
          await seedCloudMetrics(user.id, 2); // 2 hours of data
        }
      }
      
      // Return user data (without sensitive information)
      const userResponse = {
        id: user.id,
        username: user.name, // Map 'name' to 'username' for frontend compatibility
        email: user.email,
        companyName: user.company || '', // Map 'company' to 'companyName'
        monthlyBudget: 50000, // Default budget for demo
        selectedProvider: 'multi' as const,
        role: user.role,
        createdAt: user.created_at
      };
      
      res.json({ 
        message: "Login successful",
        user: userResponse,
        redirectTo: "/dashboard"
      });
      
    } catch (error: any) {
      console.error('❌ Login error:', error.message);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid login data",
          errors: error.errors
        });
      }
      
      res.status(500).json({ 
        message: "Authentication failed" 
      });
    }
  });

  /**
   * POST /api/auth/logout - Clear authentication cookie and logout user
   */
  app.post("/api/auth/logout", (req, res) => {
    clearAuthCookie(res);
    res.json({ 
      message: "Logged out successfully",
      redirectTo: "/login"
    });
  });

  /**
   * GET /api/auth/me - Get current authenticated user
   */
  app.get("/api/auth/me", authenticateJWT, async (req, res) => {
    try {
      const user = (req as any).user as JWTPayload;
      
      // Fetch fresh user data from Supabase or mock
      let userData: any = null;
      if (isSupabaseMock) {
        userData = {
          id: user.userId,
          name: 'Demo User',
          email: user.email,
          company: 'Cloudify',
          role: user.role,
          created_at: new Date().toISOString(),
        };
      } else {
        const result = await supabase
          .from('users')
          .select('id, name, email, company, role, created_at')
          .eq('id', user.userId)
          .single();
        userData = result.data;
        if (result.error) throw result.error;
      }
      
      if (!userData) {
        console.error('❌ User not found:', user.userId);
        clearAuthCookie(res);
        return res.status(401).json({ 
          message: "User not found",
          redirectTo: "/login"
        });
      }
      
      // Map Supabase fields to frontend expected format
      const userResponse = {
        id: userData.id,
        username: userData.name,
        email: userData.email,
        companyName: userData.company || '',
        monthlyBudget: 50000,
        selectedProvider: 'multi' as const,
        role: userData.role,
        createdAt: userData.created_at
      };
      
      res.json({ user: userResponse });
      
    } catch (error: any) {
      console.error('❌ Get current user error:', error.message);
      clearAuthCookie(res);
      res.status(401).json({ 
        message: "Authentication required",
        redirectTo: "/login"
      });
    }
  });

  // ====== CLOUD CONNECTION MANAGEMENT ======

  /**
   * POST /api/cloud/connect - Save cloud provider connection (sandbox mode)
   */
  app.post("/api/cloud/connect", authenticateJWT, async (req, res) => {
    try {
      const { provider, apiKeyMasked, region } = req.body;
      const userId = (req as any).user.userId;

      // Validate input
      if (!provider || !['aws', 'gcp', 'azure'].includes(provider)) {
        return res.status(400).json({ message: 'Invalid provider' });
      }

      // For demo purposes, we'll simulate a successful connection
      // In production, this would save to the cloud_connections table
      console.log(`🔗 Simulating cloud connection for user ${userId}: ${provider}`);
      
      // Simulate validation delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      res.json({ 
        message: 'Cloud connection simulated successfully',
        sandbox: true,
        provider,
        connected: true
      });

    } catch (error: any) {
      console.error('❌ Cloud connection error:', error.message);
      res.status(500).json({ message: 'Failed to save cloud connection' });
    }
  });

  /**
   * GET /api/cloud/connections - Get user's cloud provider connections
   */
  app.get("/api/cloud/connections", authenticateJWT, async (req, res) => {
    try {
      const userId = (req as any).user.userId;

      // For demo purposes, return simulated connections
      const simulatedConnections = [
        {
          id: 'demo-aws',
          user_id: userId,
          provider: 'aws',
          api_key_masked: 'AKIA••••••••••••••7H2Q',
          connected_at: new Date().toISOString(),
          sandbox: true
        },
        {
          id: 'demo-gcp',
          user_id: userId,
          provider: 'gcp',
          api_key_masked: 'AIza••••••••••••••••••8K',
          connected_at: new Date().toISOString(),
          sandbox: true
        }
      ];

      res.json({ connections: simulatedConnections });

    } catch (error: any) {
      console.error('❌ Cloud connections error:', error.message);
      res.status(500).json({ message: 'Failed to fetch connections' });
    }
  });

  // ====== PROTECTED ROUTES (require authentication) ======

  /**
   * GET /api/stream/supabase - Stream real metrics from Supabase (protected)
   */
  app.get("/api/stream/supabase", authenticateJWT, (req, res) => {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    });

    const user = (req as any).user as JWTPayload;
    const userId = user.userId;

    let lastTimestamp = new Date(Date.now() - 60000).toISOString(); // Start from 1 minute ago

    const streamInterval = setInterval(async () => {
      try {
        // Fetch new metrics since last timestamp for this authenticated user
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
          const groupedMetrics = metrics.reduce((acc: any, metric: any) => {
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
              cost: metric.cost_inr,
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

  // ====== DATABASE MANAGEMENT ROUTES ======

  /**
   * POST /api/setup/users - Create demo users only
   */
  app.post("/api/setup/users", async (req, res) => {
    try {
      console.log('👤 Creating demo users...');
      
      // Create demo users with hashed passwords
      const users = await ensureDemoUsers();
      
      res.json({ 
        message: "Demo users created successfully", 
        users: users.length,
        demoCredentials: [
          { email: 'ravi.sharma@example.com', password: 'password123', role: 'devops' },
          { email: 'priya.patel@example.com', password: 'password123', role: 'finance' },
          { email: 'admin@cloudify.com', password: 'admin123', role: 'admin' }
        ]
      });
    } catch (error: any) {
      console.error('❌ User creation failed:', error.message);
      res.status(500).json({ 
        message: "Failed to create users", 
        error: error.message 
      });
    }
  });

  /**
   * POST /api/setup/init - Initialize demo users and seed database (setup only)
   */
  app.post("/api/setup/init", async (req, res) => {
    try {
      console.log('🚀 Starting initial setup...');
      
      // Check Supabase connection
      const isConnected = await ensureCloudMetricsTable();
      if (!isConnected) {
        return res.status(500).json({ 
          message: "Cannot connect to Supabase. Please ensure the tables exist." 
        });
      }

      // Create demo users with hashed passwords
      const users = await ensureDemoUsers();
      if (users.length === 0) {
        return res.status(500).json({
          message: "Failed to create demo users"
        });
      }

      // Seed metrics for the first user
      const primaryUser = users[0];
      await cleanOldMetrics(primaryUser.id);
      const recordCount = await seedCloudMetrics(primaryUser.id, 2); // 2 hours of data
      
      res.json({ 
        message: "Initial setup completed successfully", 
        users: users.length,
        records: recordCount,
        demoCredentials: [
          { email: 'ravi.sharma@example.com', password: 'password123', role: 'devops' },
          { email: 'priya.patel@example.com', password: 'password123', role: 'finance' },
          { email: 'admin@cloudify.com', password: 'admin123', role: 'admin' }
        ]
      });
    } catch (error: any) {
      console.error('❌ Initial setup failed:', error.message);
      res.status(500).json({ 
        message: "Failed to initialize setup", 
        error: error.message 
      });
    }
  });

  /**
   * POST /api/db/seed - Seed database with demo data (admin only)
   */
  app.post("/api/db/seed", authenticateJWT, async (req, res) => {
    try {
      const user = (req as any).user as JWTPayload;
      
      // Only admins can seed database
      if (user.role !== 'admin') {
        return res.status(403).json({ 
          message: "Admin access required" 
        });
      }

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

  /**
   * GET /api/db/status - Get database status
   */
  app.get("/api/db/status", async (req, res) => {
    try {
      const isConnected = await ensureCloudMetricsTable();

      if (!isConnected) {
        if (isSupabaseMock) {
          return res.json({
            connected: true,
            recordCount: 1200,
            latestTimestamp: new Date().toISOString(),
            needsSeeding: false,
          });
        }
        return res.json({
          connected: false,
          message: "Cannot connect to Supabase"
        });
      }

      if (isSupabaseMock) {
        return res.json({
          connected: true,
          recordCount: 1200,
          latestTimestamp: new Date().toISOString(),
          needsSeeding: false,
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

  /**
   * GET /api/debug/users - List all users (development only)
   */
  app.get("/api/debug/users", async (req, res) => {
    if (process.env.NODE_ENV !== 'development') {
      return res.status(404).json({ message: "Not found" });
    }
    
    try {
      const { data: users, error } = await supabase
        .from('users')
        .select('id, name, email, role, company, created_at');

      if (error) throw error;
      
      res.json({ users, count: users?.length || 0 });
    } catch (error: any) {
      console.error('❌ Failed to fetch users:', error.message);
      res.status(500).json({ 
        message: "Failed to fetch users", 
        error: error.message 
      });
    }
  });

  /**
   * GET /api/debug/find-user/:email - Find user by email (development only)
   */
  app.get("/api/debug/find-user/:email", async (req, res) => {
    if (process.env.NODE_ENV !== 'development') {
      return res.status(404).json({ message: "Not found" });
    }
    
    try {
      const email = req.params.email;
      
      // Try to find user with same query as login
      const { data: user, error } = await supabase
        .from('users')
        .select('id, name, email, password_hash, company, role, created_at')
        .eq('email', email)
        .single();
        
      res.json({ 
        email,
        found: !!user,
        user: user || null,
        error: error?.message || null
      });
    } catch (error: any) {
      console.error('❌ Failed to find user:', error.message);
      res.status(500).json({ 
        message: "Failed to find user", 
        error: error.message 
      });
    }
  });

  /**
   * POST /api/debug/create-user - Manually create a single user (development only)
   */
  app.post("/api/debug/create-user", async (req, res) => {
    if (process.env.NODE_ENV !== 'development') {
      return res.status(404).json({ message: "Not found" });
    }
    
    try {
      const { name, email, password, role = 'devops', company } = req.body;
      
      if (!name || !email || !password) {
        return res.status(400).json({ 
          message: "Missing required fields: name, email, password" 
        });
      }

      // Check if user exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('email')
        .eq('email', email)
        .single();
        
      if (existingUser) {
        return res.status(400).json({ 
          message: "User already exists with this email" 
        });
      }

      // Hash password
      const password_hash = await hashPassword(password);
      
      // Create user
      const { data: newUser, error } = await supabase
        .from('users')
        .insert({
          name,
          email,
          password_hash,
          company,
          role
        })
        .select('id, name, email, role, company, created_at')
        .single();
        
      if (error) throw error;
      
      res.json({ 
        message: "User created successfully", 
        user: newUser 
      });
    } catch (error: any) {
      console.error('❌ Failed to create user:', error.message);
      res.status(500).json({ 
        message: "Failed to create user", 
        error: error.message 
      });
    }
  });

  // ====== AI ROUTES ======
  
  /**
   * GET /api/ai/suggestions - Generate AI optimization suggestions (protected)
   */
  app.get("/api/ai/suggestions", authenticateJWT, async (req, res) => {
    try {
      const user = (req as any).user as JWTPayload;
      const userId = user.userId;

      // Fetch recent metrics data for the authenticated user
      const hoursBack = 24; // Last 24 hours
      const cutoffTime = new Date(Date.now() - hoursBack * 60 * 60 * 1000).toISOString();

      let metrics: any[] = [];
      let error: any = null;
      if (isSupabaseMock) {
        // Provide mock metrics so AI suggestions work in dev
        const now = Date.now();
        const ts = (m: number) => new Date(now - m).toISOString();
        metrics = [
          { user_id: userId, timestamp: ts(600000), provider: 'aws', instance_id: 'i-0e4acfa45d3f82bc', cpu: 42, memory: 55, network_in: 80, network_out: 40, cost_inr: 1.2, state: 'running' },
          { user_id: userId, timestamp: ts(300000), provider: 'gcp', instance_id: 'gcp-vm-34f2e8a9', cpu: 28, memory: 48, network_in: 60, network_out: 32, cost_inr: 0.9, state: 'running' },
          { user_id: userId, timestamp: ts(120000), provider: 'azure', instance_id: 'az-vm-44d9c7b2', cpu: 65, memory: 70, network_in: 120, network_out: 75, cost_inr: 1.8, state: 'running' },
        ];
      } else {
        const result = await supabase
          .from('cloud_metrics')
          .select('*')
          .eq('user_id', userId)
          .gte('timestamp', cutoffTime)
          .order('timestamp', { ascending: false });
        metrics = result.data || [];
        error = result.error;
      }

      if (error) {
        console.error('❌ Failed to fetch metrics for AI analysis:', error.message);
        return res.status(500).json({
          message: 'Failed to fetch metrics data',
          error: error.message
        });
      }

      if (!metrics || metrics.length === 0) {
        return res.status(200).json({
          suggestions: [],
          message: 'No metrics data available for analysis. Please ensure your cloud resources are connected and generating data.'
        });
      }

      // Aggregate metrics data for AI analysis
      const totalInstances = new Set(metrics.map(m => m.instance_id)).size;
      const totalCostINR = metrics.reduce((sum, m) => sum + m.cost_inr, 0);
      const avgCpuUsage = metrics.reduce((sum, m) => sum + m.cpu, 0) / metrics.length;
      const avgMemoryUsage = metrics.reduce((sum, m) => sum + m.memory, 0) / metrics.length;
      const avgNetworkIn = metrics.reduce((sum, m) => sum + m.network_in, 0) / metrics.length;
      const avgNetworkOut = metrics.reduce((sum, m) => sum + m.network_out, 0) / metrics.length;

      // Calculate provider costs
      const providerCosts = {
        aws: metrics.filter(m => m.provider === 'aws').reduce((sum, m) => sum + m.cost_inr, 0),
        gcp: metrics.filter(m => m.provider === 'gcp').reduce((sum, m) => sum + m.cost_inr, 0),
        azure: metrics.filter(m => m.provider === 'azure').reduce((sum, m) => sum + m.cost_inr, 0)
      };

      // Find top costly instances
      const instanceCosts = new Map<string, { provider: string; totalCost: number; avgCpu: number; avgMemory: number }>();
      
      metrics.forEach(metric => {
        const key = metric.instance_id;
        if (!instanceCosts.has(key)) {
          instanceCosts.set(key, {
            provider: metric.provider,
            totalCost: 0,
            avgCpu: 0,
            avgMemory: 0
          });
        }
        const instance = instanceCosts.get(key)!;
        instance.totalCost += metric.cost_inr;
        instance.avgCpu += metric.cpu;
        instance.avgMemory += metric.memory;
      });

      // Calculate averages and sort by cost
      const topCostlyInstances = Array.from(instanceCosts.entries())
        .map(([instanceId, data]) => {
          const instanceMetrics = metrics.filter(m => m.instance_id === instanceId);
          return {
            instanceId,
            provider: data.provider,
            costINR: data.totalCost,
            cpu: data.avgCpu / instanceMetrics.length,
            memory: data.avgMemory / instanceMetrics.length
          };
        })
        .sort((a, b) => b.costINR - a.costINR)
        .slice(0, 5);

      const metricsData = {
        totalInstances,
        totalCostINR,
        avgCpuUsage,
        avgMemoryUsage,
        avgNetworkIn,
        avgNetworkOut,
        providerCosts,
        topCostlyInstances,
        timeRange: `Last ${hoursBack} hours`
      };

      console.log('🤖 Generating AI suggestions for user:', userId);

      // Import Gemini function dynamically
      const { generateOptimizationSuggestions } = await import('./lib/gemini.js');
      const suggestions = await generateOptimizationSuggestions(metricsData);

      console.log('✅ Generated', suggestions.length, 'AI suggestions');

      res.json({
        suggestions,
        metricsData: {
          totalInstances,
          totalCostINR: Math.round(totalCostINR),
          avgCpuUsage: Math.round(avgCpuUsage * 10) / 10,
          avgMemoryUsage: Math.round(avgMemoryUsage * 10) / 10,
          timeRange: metricsData.timeRange
        },
        generatedAt: new Date().toISOString()
      });

    } catch (error: any) {
      console.error('❌ AI suggestions generation failed:', error.message);
      res.status(500).json({
        message: 'Failed to generate optimization suggestions',
        error: error.message
      });
    }
  });

  /**
   * GET /api/ai/status - Check AI connection status
   */
  app.get("/api/ai/status", async (req, res) => {
    try {
      // Import Gemini function dynamically
      const { testGeminiConnection } = await import('./lib/gemini.js');
      const isConnected = await testGeminiConnection();
      
      res.json({
        connected: isConnected || process.env.NODE_ENV === 'development',
        provider: 'Google Gemini',
        model: 'gemini-2.5-flash',
        capabilities: [
          'Cost optimization analysis',
          'Resource right-sizing recommendations',
          'Multi-cloud strategy suggestions',
          'Performance optimization insights'
        ]
      });
    } catch (error: any) {
      console.error('❌ AI status check failed:', error.message);
      res.status(500).json({
        connected: false,
        error: error.message
      });
    }
  });

  /**
   * GET /api/stream/latest-metrics - Get latest metrics for authenticated user
   */
  app.get("/api/stream/latest-metrics", authenticateJWT, async (req, res) => {
    try {
      const user = (req as any).user as JWTPayload;
      const userId = user.userId;

      // Get recent metrics (last 2 hours)
      const cutoffTime = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

      if (isSupabaseMock) {
        const now = Date.now();
        const make = (m: number, i: number) => ({
          user_id: userId,
          timestamp: new Date(now - m).toISOString(),
          provider: ['aws','gcp','azure'][i % 3] as any,
          instance_id: ['i-0e4acfa45d3f82bc','gcp-vm-34f2e8a9','az-vm-44d9c7b2'][i % 3],
          cpu: Math.max(5, Math.min(95, 40 + Math.sin((now - m)/60000 + i) * 30 + i)),
          memory: Math.max(10, Math.min(90, 60 + Math.cos((now - m)/70000 + i) * 20)),
          network_in: 50 + (i*7) % 100,
          network_out: 30 + (i*5) % 80,
          cost_inr: 0.5 + (i % 5) * 0.2,
          state: 'running' as const,
        });
        const metrics = Array.from({ length: 60 }, (_, i) => make(i * 60000, i)).reverse();
        return res.json({
          data: metrics,
          count: metrics.length,
          timeRange: '2 hours',
          lastUpdated: new Date().toISOString()
        });
      }

      const { data: metrics, error } = await supabase
        .from('cloud_metrics')
        .select('*')
        .eq('user_id', userId)
        .gte('timestamp', cutoffTime)
        .order('timestamp', { ascending: true });

      if (error) {
        console.error('❌ Failed to fetch latest metrics:', error.message);
        return res.status(500).json({
          message: 'Failed to fetch metrics',
          error: error.message
        });
      }

      res.json({
        data: metrics || [],
        count: metrics?.length || 0,
        timeRange: '2 hours',
        lastUpdated: new Date().toISOString()
      });

    } catch (error: any) {
      console.error('❌ Latest metrics error:', error.message);
      res.status(500).json({
        message: 'Failed to fetch latest metrics',
        error: error.message
      });
    }
  });

  const server = createServer(app);
  return server;
}