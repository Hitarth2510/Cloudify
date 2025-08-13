#!/usr/bin/env powershell

# CloudCostOptimizer Server Startup Script
Write-Host "🚀 Starting CloudCostOptimizer Server..." -ForegroundColor Green

# Check if .env file exists
$envFile = ".env"
if (-not (Test-Path $envFile)) {
    Write-Host "⚠️  .env file not found. Creating default configuration..." -ForegroundColor Yellow
    
    $defaultEnv = @"
# Environment Configuration for CloudCostOptimizer

# Server Configuration
NODE_ENV=development
PORT=5000

# Database Configuration (Supabase)
# Get these from your Supabase project settings: https://app.supabase.com
SUPABASE_URL=your_supabase_url_here
SUPABASE_ANON_KEY=your_supabase_anon_key_here

# AI Configuration (Google Gemini)
# Get this from Google AI Studio: https://aistudio.google.com/app/apikey
GEMINI_API_KEY=your_gemini_api_key_here

# JWT Configuration (for authentication)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_2024

# Development Mode (will use mock data if DB/AI not configured)
# Set to 'false' to force real API usage even in development
USE_MOCK_DATA=true
"@
    
    $defaultEnv | Out-File -FilePath $envFile -Encoding UTF8
    Write-Host "✅ Created .env file with default configuration" -ForegroundColor Green
    Write-Host "📝 Please edit .env to add your actual API keys if needed" -ForegroundColor Cyan
}

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
}

# Start the development server
Write-Host "🌟 Starting development server with mock data enabled..." -ForegroundColor Cyan
Write-Host "🔗 Server will be available at: http://localhost:5000" -ForegroundColor Green
Write-Host "🤖 AI and DB APIs will use fallback/mock data for development" -ForegroundColor Yellow
Write-Host "" 

npm run dev
