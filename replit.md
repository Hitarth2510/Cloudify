# Cloudify - Smart Cloud Cost Optimization Platform

## Overview

Cloudify is a smart multi-cloud cost optimization dashboard designed for hackathon demos, providing AI-powered insights and interactive simulations for reducing cloud costs across AWS, GCP, and Azure. The application features real-time KPI tracking, savings simulation, enhanced visualizations, live scenario demonstrations, and **real-time metrics streaming via Server-Sent Events (SSE)** to engage judges and showcase optimization capabilities.

The platform is built as a production-ready MVP with comprehensive mock data for demo purposes, featuring a modern React frontend with TypeScript, enhanced animations, loading states, and interactive elements. It includes demo scenario buttons, circular health scores, dual-line forecast charts, polished UI components optimized for live presentations, and **live streaming metrics with deterministic mock data generation** that updates every 5 seconds.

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
- **RESTful API design** with structured route handling
- **In-memory storage** implementation with interface abstraction for easy database migration
- **Middleware pipeline** for request logging, JSON parsing, and error handling
- **Development/Production** environment separation with Vite integration

The backend implements a clean separation between storage interfaces and business logic, making it easy to swap storage implementations. API routes are organized by feature and include comprehensive error handling.

### Data Storage Solutions
- **Drizzle ORM** configured for PostgreSQL with schema definitions
- **PostgreSQL** database setup through Neon serverless connection
- **Schema-first approach** with Zod validation for type safety
- **Migration system** using Drizzle Kit for database versioning

The database schema includes tables for users, cloud resources, cost history, and optimization suggestions. All database interactions are abstracted through the storage interface pattern.

### Authentication and Authorization
- **Custom authentication** system with email/password
- **Session-based** user management
- **Mock authentication** flow for demo purposes with placeholder integration points
- **User context** management through React Context API

The authentication system is designed with extensibility in mind, featuring placeholder integration points for external providers like Supabase.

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