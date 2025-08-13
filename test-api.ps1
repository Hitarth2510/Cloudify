# Test API endpoints for CloudPilot AI

Write-Host "Testing CloudPilot AI API Endpoints..." -ForegroundColor Green

# Test real-time status
Write-Host "`nTesting real-time status..." -ForegroundColor Cyan
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/dashboard/realtime" -Method GET
    Write-Host "Real-time Status:" -ForegroundColor Yellow
    $response | ConvertTo-Json -Depth 3
} catch {
    Write-Host "Error testing real-time endpoint: $($_.Exception.Message)" -ForegroundColor Red
}

# Test Supabase seed status
Write-Host "`nTesting Supabase seed status..." -ForegroundColor Cyan
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/supabase/seed" -Method GET
    Write-Host "Supabase Status:" -ForegroundColor Yellow
    $response | ConvertTo-Json -Depth 3
} catch {
    Write-Host "Error testing Supabase endpoint: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nAPI testing completed!" -ForegroundColor Green
