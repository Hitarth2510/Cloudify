import { type User, type InsertUser, type CloudResource, type InsertCloudResource, type Suggestion, type InsertSuggestion, type CostHistory, type InsertCostHistory } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  
  getCloudResources(userId: string): Promise<CloudResource[]>;
  getCloudResourcesByProvider(userId: string, provider: string): Promise<CloudResource[]>;
  createCloudResource(resource: InsertCloudResource): Promise<CloudResource>;
  updateCloudResource(id: string, resource: Partial<InsertCloudResource>): Promise<CloudResource | undefined>;
  
  getSuggestions(userId: string): Promise<Suggestion[]>;
  getSuggestionsByProvider(userId: string, provider: string): Promise<Suggestion[]>;
  createSuggestion(suggestion: InsertSuggestion): Promise<Suggestion>;
  updateSuggestion(id: string, suggestion: Partial<InsertSuggestion>): Promise<Suggestion | undefined>;
  
  getCostHistory(userId: string): Promise<CostHistory[]>;
  createCostHistory(costHistory: InsertCostHistory): Promise<CostHistory>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private cloudResources: Map<string, CloudResource>;
  private suggestions: Map<string, Suggestion>;
  private costHistory: Map<string, CostHistory>;

  constructor() {
    this.users = new Map();
    this.cloudResources = new Map();
    this.suggestions = new Map();
    this.costHistory = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: new Date() 
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updateData: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updateData };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getCloudResources(userId: string): Promise<CloudResource[]> {
    return Array.from(this.cloudResources.values()).filter(
      (resource) => resource.userId === userId,
    );
  }

  async getCloudResourcesByProvider(userId: string, provider: string): Promise<CloudResource[]> {
    return Array.from(this.cloudResources.values()).filter(
      (resource) => resource.userId === userId && resource.provider === provider,
    );
  }

  async createCloudResource(insertResource: InsertCloudResource): Promise<CloudResource> {
    const id = randomUUID();
    const resource: CloudResource = { 
      ...insertResource, 
      id, 
      createdAt: new Date() 
    };
    this.cloudResources.set(id, resource);
    return resource;
  }

  async updateCloudResource(id: string, updateData: Partial<InsertCloudResource>): Promise<CloudResource | undefined> {
    const resource = this.cloudResources.get(id);
    if (!resource) return undefined;
    
    const updatedResource = { ...resource, ...updateData };
    this.cloudResources.set(id, updatedResource);
    return updatedResource;
  }

  async getSuggestions(userId: string): Promise<Suggestion[]> {
    return Array.from(this.suggestions.values()).filter(
      (suggestion) => suggestion.userId === userId,
    );
  }

  async getSuggestionsByProvider(userId: string, provider: string): Promise<Suggestion[]> {
    return Array.from(this.suggestions.values()).filter(
      (suggestion) => suggestion.userId === userId && suggestion.provider === provider,
    );
  }

  async createSuggestion(insertSuggestion: InsertSuggestion): Promise<Suggestion> {
    const id = randomUUID();
    const suggestion: Suggestion = { 
      ...insertSuggestion, 
      id, 
      createdAt: new Date() 
    };
    this.suggestions.set(id, suggestion);
    return suggestion;
  }

  async updateSuggestion(id: string, updateData: Partial<InsertSuggestion>): Promise<Suggestion | undefined> {
    const suggestion = this.suggestions.get(id);
    if (!suggestion) return undefined;
    
    const updatedSuggestion = { ...suggestion, ...updateData };
    this.suggestions.set(id, updatedSuggestion);
    return updatedSuggestion;
  }

  async getCostHistory(userId: string): Promise<CostHistory[]> {
    return Array.from(this.costHistory.values()).filter(
      (cost) => cost.userId === userId,
    ).sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  async createCostHistory(insertCostHistory: InsertCostHistory): Promise<CostHistory> {
    const id = randomUUID();
    const costHistory: CostHistory = { 
      ...insertCostHistory, 
      id, 
      createdAt: new Date() 
    };
    this.costHistory.set(id, costHistory);
    return costHistory;
  }
}

export const storage = new MemStorage();
