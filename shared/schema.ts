import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  companyName: text("company_name"),
  monthlyBudget: integer("monthly_budget"),
  selectedProvider: text("selected_provider"),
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

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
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
export type User = typeof users.$inferSelect;
export type InsertCloudResource = z.infer<typeof insertCloudResourceSchema>;
export type CloudResource = typeof cloudResources.$inferSelect;
export type InsertSuggestion = z.infer<typeof insertSuggestionSchema>;
export type Suggestion = typeof suggestions.$inferSelect;
export type InsertCostHistory = z.infer<typeof insertCostHistorySchema>;
export type CostHistory = typeof costHistory.$inferSelect;
