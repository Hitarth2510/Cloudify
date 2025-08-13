// Shared mock database for development
// This simulates a persistent database with in-memory storage

export interface MockUser {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  company?: string;
  role: string;
  twofa_enabled: boolean;
  created_at: string;
}

export interface MockResource {
  id: string;
  user_id: string;
  provider: 'aws' | 'gcp' | 'azure';
  instance_id: string;
  name: string;
  instance_type: string;
  region: string;
  state: 'running' | 'stopped' | 'terminated';
  cost_per_hour: number;
  hourly_inr: number;
  created_at: string;
}

export interface MockMetric {
  id: string;
  user_id: string;
  timestamp: string;
  provider: 'aws' | 'gcp' | 'azure';
  instance_id: string;
  cpu: number;
  memory: number;
  network_in: number;
  network_out: number;
  cost_inr: number;
  state: string;
}

// Shared storage that persists across API requests
class MockDatabase {
  private static instance: MockDatabase;
  private users: MockUser[] = [];
  private resources: MockResource[] = [];
  private metrics: MockMetric[] = [];

  constructor() {
    // Initialize with default users
    this.users = [
      {
        id: '1',
        name: 'Ravi Sharma',
        email: 'ravi@example.com',
        password_hash: '$2b$10$k0BmCdJV79HL2/fj99hGpu0l7bwXmHeD0XP6GVNWRRsg3jeAm7RFy', // password123
        company: 'TechCorp India',
        role: 'devops',
        twofa_enabled: true,
        created_at: new Date().toISOString()
      },
      {
        id: '2',
        name: 'Ananya Patel',
        email: 'ananya@example.com',
        password_hash: '$2b$10$k0BmCdJV79HL2/fj99hGpu0l7bwXmHeD0XP6GVNWRRsg3jeAm7RFy', // password123
        company: 'FinanceFlow Ltd',
        role: 'finance',
        twofa_enabled: false,
        created_at: new Date().toISOString()
      },
      {
        id: '3',
        name: 'Suresh Kumar',
        email: 'suresh@example.com',
        password_hash: '$2b$10$k0BmCdJV79HL2/fj99hGpu0l7bwXmHeD0XP6GVNWRRsg3jeAm7RFy', // password123
        company: 'CloudStart',
        role: 'admin',
        twofa_enabled: true,
        created_at: new Date().toISOString()
      }
    ];

    // Initialize with default resources
    this.resources = [
      {
        id: '1',
        user_id: '1',
        provider: 'aws',
        instance_id: 'i-0e4acfa45d3',
        name: 'Web Server 1',
        instance_type: 't3.medium',
        region: 'ap-south-1',
        state: 'running',
        cost_per_hour: 12.50,
        hourly_inr: 12.50,
        created_at: new Date().toISOString()
      },
      {
        id: '2',
        user_id: '1',
        provider: 'gcp',
        instance_id: 'gcp-vm-34f2',
        name: 'Analytics Server',
        instance_type: 'n1-standard-2',
        region: 'asia-south1',
        state: 'running',
        cost_per_hour: 18.75,
        hourly_inr: 18.75,
        created_at: new Date().toISOString()
      },
      {
        id: '3',
        user_id: '1',
        provider: 'azure',
        instance_id: 'az-vm-44d9c7b2',
        name: 'Database Server',
        instance_type: 'Standard_D2s_v3',
        region: 'Central India',
        state: 'running',
        cost_per_hour: 22.30,
        hourly_inr: 22.30,
        created_at: new Date().toISOString()
      },
      {
        id: '4',
        user_id: '1',
        provider: 'aws',
        instance_id: 'i-07f8b9e2a1c',
        name: 'Backend API',
        instance_type: 'm5.large',
        region: 'ap-south-1',
        state: 'stopped',
        cost_per_hour: 28.00,
        hourly_inr: 28.00,
        created_at: new Date().toISOString()
      }
    ];
  }

  public static getInstance(): MockDatabase {
    if (!MockDatabase.instance) {
      MockDatabase.instance = new MockDatabase();
    }
    return MockDatabase.instance;
  }

  // User operations
  public findUserByEmail(email: string): MockUser | undefined {
    return this.users.find(user => user.email === email);
  }

  public findUserById(id: string): MockUser | undefined {
    return this.users.find(user => user.id === id);
  }

  public createUser(userData: Omit<MockUser, 'id' | 'created_at'>): MockUser {
    const newUser: MockUser = {
      ...userData,
      id: String(Date.now()), // Simple ID generation
      created_at: new Date().toISOString()
    };
    
    this.users.push(newUser);
    console.log(`✅ Mock user created: ${newUser.email} (ID: ${newUser.id})`);
    return newUser;
  }

  public getAllUsers(): MockUser[] {
    return [...this.users]; // Return copy to prevent external modifications
  }

  public updateUser(id: string, updates: Partial<MockUser>): MockUser | null {
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex === -1) return null;

    this.users[userIndex] = { ...this.users[userIndex], ...updates };
    return this.users[userIndex];
  }

  public deleteUser(id: string): boolean {
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex === -1) return false;

    this.users.splice(userIndex, 1);
    return true;
  }

  // Resource operations
  public getResourcesByUserId(userId: string): MockResource[] {
    return this.resources.filter(resource => resource.user_id === userId);
  }

  public getResourceByInstanceId(instanceId: string): MockResource | undefined {
    return this.resources.find(resource => resource.instance_id === instanceId);
  }

  public updateResource(instanceId: string, updates: Partial<MockResource>): MockResource | null {
    const resourceIndex = this.resources.findIndex(resource => resource.instance_id === instanceId);
    if (resourceIndex === -1) return null;

    this.resources[resourceIndex] = { ...this.resources[resourceIndex], ...updates };
    return this.resources[resourceIndex];
  }

  public addResource(resource: Omit<MockResource, 'id' | 'created_at'>): MockResource {
    const newResource: MockResource = {
      ...resource,
      id: String(Date.now()),
      created_at: new Date().toISOString()
    };
    
    this.resources.push(newResource);
    return newResource;
  }

  // Metrics operations
  public addMetric(metric: Omit<MockMetric, 'id'>): MockMetric {
    const newMetric: MockMetric = {
      ...metric,
      id: String(Date.now()) + Math.random().toString(36).substr(2, 9)
    };
    
    this.metrics.push(newMetric);
    
    // Keep only last 1000 metrics to prevent memory issues
    if (this.metrics.length > 1000) {
      this.metrics = this.metrics.slice(-1000);
    }
    
    return newMetric;
  }

  public getMetricsByUserId(userId: string, fromDate?: Date): MockMetric[] {
    let userMetrics = this.metrics.filter(metric => metric.user_id === userId);
    
    if (fromDate) {
      userMetrics = userMetrics.filter(metric => new Date(metric.timestamp) >= fromDate);
    }
    
    return userMetrics.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }

  public generateRealtimeMetrics(userId: string): void {
    const userResources = this.getResourcesByUserId(userId);
    const now = Date.now();
    const timestamp = new Date(now).toISOString();
    const timeOfDay = new Date(now).getHours();
    const dayOfWeek = new Date(now).getDay();
    
    // Business hours pattern (9 AM - 6 PM weekdays)
    const isBusinessHours = dayOfWeek >= 1 && dayOfWeek <= 5 && timeOfDay >= 9 && timeOfDay <= 18;
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    userResources.forEach(resource => {
      // Randomly change service state occasionally (1% chance)
      if (Math.random() < 0.01) {
        const newState = resource.state === 'running' ? 'stopped' : 'running';
        this.updateResource(resource.instance_id, { state: newState });
        
        // Trigger popup notification
        if (typeof window !== 'undefined') {
          const event = new CustomEvent('serviceStateChange', {
            detail: {
              serviceName: resource.name,
              instanceId: resource.instance_id,
              provider: resource.provider,
              oldState: resource.state,
              newState: newState,
              timestamp: timestamp
            }
          });
          window.dispatchEvent(event);
        }
        
        resource.state = newState; // Update local reference
        console.log(`🔄 Service state changed: ${resource.name} (${resource.instance_id}) → ${newState}`);
      }

      if (resource.state === 'running') {
        // Enhanced realistic patterns
        let cpuBaseline = 25;
        let memoryBaseline = 40;
        let networkBaseline = 15;
        
        // Adjust based on resource type and name
        if (resource.name.toLowerCase().includes('database') || resource.name.toLowerCase().includes('db')) {
          cpuBaseline = 45;
          memoryBaseline = 65;
          networkBaseline = 25;
        } else if (resource.name.toLowerCase().includes('web') || resource.name.toLowerCase().includes('frontend')) {
          cpuBaseline = 35;
          memoryBaseline = 50;
          networkBaseline = 40;
        } else if (resource.name.toLowerCase().includes('analytics') || resource.name.toLowerCase().includes('processing')) {
          cpuBaseline = 60;
          memoryBaseline = 75;
          networkBaseline = 20;
        }
        
        // Time-based patterns
        if (isBusinessHours) {
          cpuBaseline *= 1.5;
          memoryBaseline *= 1.3;
          networkBaseline *= 2.0;
        } else if (isWeekend) {
          cpuBaseline *= 0.6;
          memoryBaseline *= 0.8;
          networkBaseline *= 0.4;
        }
        
        // Add realistic variations
        const timeVariation = Math.sin(now / 600000) * 0.3; // 10-minute cycles
        const randomVariation = (Math.random() - 0.5) * 0.4; // ±20% random
        const spikeProbability = Math.random();
        
        // Occasional spikes (5% chance)
        let spikeMultiplier = 1;
        if (spikeProbability < 0.05) {
          spikeMultiplier = 1.5 + Math.random() * 0.8; // 150%-230% spike
        }
        
        // Calculate metrics with all factors
        const cpu = Math.max(1, Math.min(98, 
          (cpuBaseline + timeVariation * 15 + randomVariation * 20) * spikeMultiplier
        ));
        
        const memory = Math.max(5, Math.min(95,
          (memoryBaseline + timeVariation * 10 + randomVariation * 15) * Math.min(spikeMultiplier, 1.3)
        ));
        
        const networkIn = Math.max(0,
          (networkBaseline + timeVariation * 25 + randomVariation * 30) * spikeMultiplier
        );
        
        const networkOut = Math.max(0,
          (networkBaseline * 0.7 + timeVariation * 20 + randomVariation * 25) * spikeMultiplier
        );

        const metric: Omit<MockMetric, 'id'> = {
          user_id: userId,
          timestamp: timestamp,
          provider: resource.provider,
          instance_id: resource.instance_id,
          cpu: Math.round(cpu * 10) / 10,
          memory: Math.round(memory * 10) / 10,
          network_in: Math.round(networkIn * 10) / 10,
          network_out: Math.round(networkOut * 10) / 10,
          cost_inr: resource.cost_per_hour * (5 / 3600), // Cost for 5 seconds
          state: resource.state
        };
        
        this.addMetric(metric);
      }
    });
  }

  // Debug methods
  public getUserCount(): number {
    return this.users.length;
  }

  public getResourceCount(): number {
    return this.resources.length;
  }

  public getMetricCount(): number {
    return this.metrics.length;
  }

  public listAllEmails(): string[] {
    return this.users.map(user => user.email);
  }

  public debugUsers(): void {
    console.log('🔍 Mock Database Debug:');
    console.log(`📊 Total Users: ${this.users.length}`);
    this.users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} (ID: ${user.id}) - ${user.name}`);
    });
  }

  public debugResources(): void {
    console.log('🔍 Mock Resources Debug:');
    console.log(`📊 Total Resources: ${this.resources.length}`);
    this.resources.forEach((resource, index) => {
      console.log(`${index + 1}. ${resource.name} (${resource.instance_id}) - ${resource.provider}/${resource.state} - ₹${resource.cost_per_hour}/hr`);
    });
  }

  public resetToDefaults(): void {
    console.log('🔄 Resetting mock database to defaults...');
    this.users = [
      {
        id: '1',
        name: 'Ravi Sharma',
        email: 'ravi@example.com',
        password_hash: '$2b$10$k0BmCdJV79HL2/fj99hGpu0l7bwXmHeD0XP6GVNWRRsg3jeAm7RFy', // password123
        company: 'TechCorp India',
        role: 'devops',
        twofa_enabled: true,
        created_at: new Date().toISOString()
      },
      {
        id: '2',
        name: 'Ananya Patel',
        email: 'ananya@example.com',
        password_hash: '$2b$10$k0BmCdJV79HL2/fj99hGpu0l7bwXmHeD0XP6GVNWRRsg3jeAm7RFy', // password123
        company: 'FinanceFlow Ltd',
        role: 'finance',
        twofa_enabled: false,
        created_at: new Date().toISOString()
      },
      {
        id: '3',
        name: 'Suresh Kumar',
        email: 'suresh@example.com',
        password_hash: '$2b$10$k0BmCdJV79HL2/fj99hGpu0l7bwXmHeD0XP6GVNWRRsg3jeAm7RFy', // password123
        company: 'CloudStart',
        role: 'admin',
        twofa_enabled: true,
        created_at: new Date().toISOString()
      }
    ];
    this.resources = [];
    this.metrics = [];
    console.log('✅ Database reset complete');
  }
}

// Export singleton instance
export const mockDB = MockDatabase.getInstance();

// Start generating realtime metrics for active users
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    mockDB.generateRealtimeMetrics('1'); // Generate for user 1 (Ravi)
  }, 5000); // Every 5 seconds
}
