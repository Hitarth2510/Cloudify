import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password_hash: text("password_hash").notNull(), // Changed to password_hash for bcrypt
  email: text("email").notNull().unique(),
  companyName: text("company_name"),
  monthlyBudget: integer("monthly_budget"),
  selectedProvider: text("selected_provider"),
  role: text("role").notNull().default("devops"), // Add role field
  createdAt: timestamp("created_at").defaultNow(),
});

export const cloudResources = pgTable("cloud_resources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  provider: text("provider").notNull(), // aws, gcp, azure
  type: text("type").notNull(), // ec2, rds, compute-engine, etc.
  resourceId: text("resource_id").notNull(),
  cpuUsage: real("cpu_usage"),
  memoryUsage: real("memory_usage"),
  monthlyCost: real("monthly_cost").notNull(),
  status: text("status").notNull(), // idle, oversized, healthy
  lastActiveDays: integer("last_active_days"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const suggestions = pgTable("suggestions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  resourceId: varchar("resource_id").references(() => cloudResources.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  suggestionType: text("suggestion_type").notNull(), // terminate, downsize, optimize
  projectedSavings: real("projected_savings").notNull(),
  severity: text("severity").notNull(), // high, medium, low
  provider: text("provider").notNull(),
  isApplied: boolean("is_applied").default(false),
  isSimulated: boolean("is_simulated").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const costHistory = pgTable("cost_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  date: timestamp("date").notNull(),
  totalCost: real("total_cost").notNull(),
  awsCost: real("aws_cost"),
  gcpCost: real("gcp_cost"),
  azureCost: real("azure_cost"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cloudConnections = pgTable("cloud_connections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  provider: text("provider").notNull(),
  apiKeyMasked: text("api_key_masked").notNull(),
  connectedAt: timestamp("connected_at").defaultNow(),
  sandbox: boolean("sandbox").notNull().default(true),
});

export const aiSuggestions = pgTable("ai_suggestions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  timeRange: text("time_range").notNull(), // Will store as ISO range
  contextHash: text("context_hash").notNull(),
  suggestions: jsonb("suggestions").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const alerts = pgTable("alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  kind: text("kind").notNull(),
  message: text("message").notNull(),
  detectedAt: timestamp("detected_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
  action: jsonb("action"),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  password_hash: true, // Don't allow direct password_hash insertion
}).extend({
  password: z.string().min(6, "Password must be at least 6 characters"), // Add plain password field for validation
});

// Login schema
export const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

// User response schema (without sensitive data)
export const userResponseSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string(),
  companyName: z.string().optional(),
  monthlyBudget: z.number().optional(),
  selectedProvider: z.string().optional(),
  role: z.string(),
  createdAt: z.date().optional(),
});

export const insertCloudResourceSchema = createInsertSchema(cloudResources).omit({
  id: true,
  createdAt: true,
});

export const insertSuggestionSchema = createInsertSchema(suggestions).omit({
  id: true,
  createdAt: true,
});

export const insertCostHistorySchema = createInsertSchema(costHistory).omit({
  id: true,
  createdAt: true,
});

export const insertCloudConnectionSchema = createInsertSchema(cloudConnections).omit({
  id: true,
  connectedAt: true,
});

export const insertAiSuggestionSchema = createInsertSchema(aiSuggestions).omit({
  id: true,
  createdAt: true,
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  detectedAt: true,
});

// Real-time metrics types for SSE streaming
export type CloudProvider = 'aws' | 'gcp' | 'azure';
export type InstanceState = 'running' | 'stopped' | 'terminated';

export interface Instance {
  id: string;
  provider: CloudProvider;
  type: string;
  region: string;
  vcpu: number;
  memGb: number;
  hourlyUsd: number;
  state: InstanceState;
}

export interface MetricPoint {
  ts: number;
  cpu: number;
  mem: number;
  netIn: number;
  netOut: number;
  costUsd: number;
  instances: number;
}

export interface StreamEnvelope {
  scenario: string;
  points: MetricPoint[];
  instances: Instance[];
}

export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoginRequest = z.infer<typeof loginSchema>;
export type UserResponse = z.infer<typeof userResponseSchema>;
export type User = typeof users.$inferSelect;
export type InsertCloudResource = z.infer<typeof insertCloudResourceSchema>;
export type CloudResource = typeof cloudResources.$inferSelect;
export type InsertSuggestion = z.infer<typeof insertSuggestionSchema>;
export type Suggestion = typeof suggestions.$inferSelect;
export type InsertCostHistory = z.infer<typeof insertCostHistorySchema>;
export type CostHistory = typeof costHistory.$inferSelect;
export type InsertCloudConnection = z.infer<typeof insertCloudConnectionSchema>;
export type CloudConnection = typeof cloudConnections.$inferSelect;
export type InsertAiSuggestion = z.infer<typeof insertAiSuggestionSchema>;
export type AiSuggestion = typeof aiSuggestions.$inferSelect;
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Alert = typeof alerts.$inferSelect;
