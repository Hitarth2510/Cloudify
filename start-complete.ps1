#!/usr/bin/env powershell

# CloudPilot AI Complete Startup Script
Write-Host "🚀 Starting CloudPilot AI - Complete Production-Quality Demo" -ForegroundColor Green
Write-Host "=" * 70 -ForegroundColor Cyan

# Check if .env file exists
$envFile = ".env"
if (-not (Test-Path $envFile)) {
    Write-Host "⚠️  .env file not found. Creating default configuration..." -ForegroundColor Yellow
    
    $defaultEnv = @"
# CloudPilot AI Environment Configuration

# Server Configuration
NODE_ENV=development
PORT=5000

# Next.js Configuration  
NEXT_PUBLIC_API_URL=http://localhost:5000

# Database Configuration (Supabase)
# Get these from your Supabase project: https://app.supabase.com
SUPABASE_URL=your_supabase_url_here
SUPABASE_ANON_KEY=your_supabase_anon_key_here
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here

# AI Configuration (Google Gemini)
# Get this from Google AI Studio: https://aistudio.google.com/app/apikey
GEMINI_API_KEY=your_gemini_api_key_here

# JWT Configuration (for authentication)
JWT_SECRET=cloudpilot_ai_super_secret_jwt_key_2024_production_ready

# Development Mode (will use mock data if DB/AI not configured)
USE_MOCK_DATA=true
"@
    
    $defaultEnv | Out-File -FilePath $envFile -Encoding UTF8
    Write-Host "✅ Created .env file with default configuration" -ForegroundColor Green
}

# Check dependencies
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "🏗️  CloudPilot AI Architecture Overview:" -ForegroundColor Cyan
Write-Host "├── 🎨 Frontend: Next.js 14 App Router + Tailwind + TypeScript" -ForegroundColor White
Write-Host "├── 🔧 Backend: Express.js API + Next.js API Routes" -ForegroundColor White  
Write-Host "├── 🗄️  Database: Supabase (PostgreSQL) with production schema" -ForegroundColor White
Write-Host "├── 🤖 AI: Google Gemini for cost optimization suggestions" -ForegroundColor White
Write-Host "├── 🔐 Auth: JWT + bcrypt + TOTP 2FA" -ForegroundColor White
Write-Host "├── 💰 Currency: INR formatting" -ForegroundColor White
Write-Host "├── 🕐 Timezone: IST (UTC+5:30)" -ForegroundColor White
Write-Host "└── 📊 Charts: Real-time metrics + synthetic data" -ForegroundColor White
Write-Host ""

Write-Host "🌟 Starting servers..." -ForegroundColor Green

# Start Express server in background
Write-Host "🚀 Starting Express API server on port 5000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-Command", "cd '$PWD'; npm run dev" -WindowStyle Minimized

# Wait a moment for Express server to start
Start-Sleep -Seconds 3

# Start Next.js server
Write-Host "🚀 Starting Next.js frontend on port 3000..." -ForegroundColor Cyan

Write-Host ""
Write-Host "🎯 DEMO FLOW - Follow this exact sequence for judges:" -ForegroundColor Yellow
Write-Host "1. 🔐 Login at http://localhost:3000 with:" -ForegroundColor White
Write-Host "   📧 ravi@example.com / password123 (DevOps - already connected)" -ForegroundColor Green
Write-Host "   📧 ananya@example.com / password123 (Finance - needs setup)" -ForegroundColor Blue
Write-Host ""
Write-Host "2. 🔗 If new user → Cloud Connect Wizard (enter dummy keys)" -ForegroundColor White
Write-Host "3. 🔒 2FA Setup → Scan QR with authenticator app" -ForegroundColor White  
Write-Host "4. 📊 Dashboard → Live charts with INR costs + IST times" -ForegroundColor White
Write-Host "5. 🤖 AI Suggestions → Gemini-powered optimization ideas" -ForegroundColor White
Write-Host "6. ⚡ Actions Page → 2FA-gated stop/downsize with savings projection" -ForegroundColor White
Write-Host ""

Write-Host "🔗 URLs:" -ForegroundColor Yellow
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Green
Write-Host "API: http://localhost:5000" -ForegroundColor Green  
Write-Host "Supabase: https://app.supabase.com (for real DB setup)" -ForegroundColor Blue
Write-Host ""

Write-Host "💾 Database Schema: Run supabase-schema-production.sql in your Supabase SQL editor" -ForegroundColor Yellow
Write-Host ""

npm run next:dev
