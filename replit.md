# CloudPilot AI - AI-Powered Cloud Cost Optimization Platform

## Overview

CloudPilot AI is a production-ready AI-powered cloud cost optimization dashboard providing real-time insights and intelligent suggestions for reducing cloud costs across AWS, GCP, and Azure. The application features live KPI tracking, performance monitoring, cost analysis, **real-time metrics streaming via Server-Sent Events (SSE)** from a Supabase database, and **AI-powered optimization suggestions via Google Gemini**.

The platform is built as a production MVP that works exclusively with authentic database data, featuring a modern React frontend with TypeScript, enhanced animations, loading states, and interactive elements. It includes real-time streaming metrics, live instance monitoring, cost tracking standardized in Indian Rupees (₹), **authentic data streaming from Supabase** that updates every 5 seconds, and **comprehensive AI suggestions panel** for cost optimization.

## Recent Changes (August 2025)

- ✅ **Enhanced Visual Design**: Updated branding from "Cloudify" to "CloudPilot AI" across all components
- ✅ **Currency Standardization**: Standardized all cost displays to Indian Rupees (₹) with proper locale formatting
- ✅ **AI Integration Enhancement**: Created comprehensive AISuggestionsPanel with real-time Gemini AI integration
- ✅ **Enhanced Charts**: Added EnhancedCharts component with better data visualization and IST timezone support
- ✅ **Dashboard Header Enhancement**: Added DashboardHeader component with live status indicators and sandbox mode display
- ✅ **Cloud Connection Management**: Implemented secure cloud provider connection storage with sandbox mode
- ✅ **Database Schema Updates**: Added cloud_connections, ai_suggestions, and alerts tables with proper RLS policies
- ✅ **Real-time Features**: Enhanced streaming with better error handling and timezone consistency (IST UTC+5:30)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server for fast hot reloading
- **Tailwind CSS** for utility-first styling with shadcn/ui components
- **Framer Motion** for smooth animations and micro-interactions
- **TanStack React Query** for server state management and API caching
- **Recharts** for interactive data visualizations and cost trend charts
- **Context API** with useReducer for global application state management

The frontend follows a component-based architecture with clear separation of concerns. Pages are organized by feature (Dashboard, Resources, Suggestions, Alerts, Settings) with shared UI components in the components directory. The app uses a custom hook system for reusable logic and maintains responsive design principles for mobile compatibility.

### Backend Architecture
- **Express.js** server with TypeScript for API endpoints
- **Supabase integration** with real-time data streaming
- **Server-Sent Events (SSE)** for live metrics streaming
- **Database seeding system** for realistic cloud metrics generation
- **User management** with authentication-ready architecture
- **Development/Production** environment separation with Vite integration

The backend implements direct Supabase integration for all data operations. API routes are organized by feature and include comprehensive error handling for database operations.

### Data Storage Solutions
- **Supabase PostgreSQL** database with real-time capabilities
- **Schema-first approach** with user and cloud_metrics tables
- **Foreign key relationships** linking metrics to specific users
- **Real-time subscriptions** for live data streaming
- **Cost tracking in Indian Rupees (₹)** for localized pricing

The database schema includes users table with role-based access and cloud_metrics table with comprehensive performance and cost data. All interactions use authentic database operations with no mock data dependencies.

### Authentication and Authorization
- **Supabase Authentication** integration with email/password
- **Session-based** user management with JWT tokens
- **Real authentication** flow with secure password hashing via bcrypt
- **Role-based access control** (DevOps, Finance, Admin roles)
- **User context** management through React Context API

The authentication system uses Supabase for secure user management with comprehensive session handling and role-based permissions.

### Component Design System
- **shadcn/ui** component library for consistent design language
- **Radix UI primitives** for accessible, unstyled components
- **Custom theming** with CSS variables for light/dark mode support
- **Responsive design** patterns using Tailwind's mobile-first approach

### State Management Strategy
- **Global state** managed through React Context with useReducer
- **Server state** handled by TanStack React Query for caching and synchronization
- **Local component state** using useState for UI-specific interactions
- **State normalization** for efficient data updates and rendering

### Error Handling and Loading States
- **Comprehensive error boundaries** for graceful failure handling
- **Loading skeletons** and states for better user experience
- **Toast notifications** system for user feedback
- **Validation schemas** using Zod for runtime type checking

## External Dependencies

### Cloud Provider Integration Placeholders
- **AWS, GCP, Azure** mock integrations with realistic data simulation
- **Cost APIs** placeholder endpoints for billing data retrieval
- **Resource monitoring** mock services for CPU, memory, and usage metrics
- **Provider authentication** placeholder flows for cloud account connections

### Development and Build Tools
- **Vite** for frontend build system and development server
- **esbuild** for backend bundling and production builds
- **TypeScript compiler** for type checking and compilation
- **PostCSS** with Autoprefixer for CSS processing

### UI and Visualization Libraries
- **Recharts** for cost trend charts and data visualization
- **Lucide React** for consistent iconography
- **Framer Motion** for animations and transitions
- **date-fns** for date manipulation and formatting

### Database and ORM
- **@neondatabase/serverless** for PostgreSQL connection
- **Drizzle ORM** for type-safe database operations
- **Drizzle Kit** for schema migrations and database management
- **connect-pg-simple** for session storage (prepared for future use)

### Validation and Type Safety
- **Zod** for runtime validation and schema definition
- **drizzle-zod** for automatic schema-to-Zod validation generation
- **TypeScript** for compile-time type safety throughout the stack

### Development Experience
- **@replit/vite-plugin-runtime-error-modal** for enhanced error reporting
- **@replit/vite-plugin-cartographer** for development tooling integration
- **ESLint and TypeScript** configurations for code quality