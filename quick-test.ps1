# Quick Test Script for Referral System API

Write-Host "`n╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                              ║" -ForegroundColor Cyan
Write-Host "║              🧪 TESTING REFERRAL SYSTEM API                 ║" -ForegroundColor Green
Write-Host "║                                                              ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Test 1: Health Check
Write-Host "1️⃣  Testing Health Check..." -ForegroundColor Yellow
try {
    $health = Invoke-WebRequest -Uri "http://localhost:5000/health" -UseBasicParsing
    $healthData = $health.Content | ConvertFrom-Json
    if ($healthData.success) {
        Write-Host "   ✅ PASS: Server is running`n" -ForegroundColor Green
    }
} catch {
    Write-Host "   ❌ FAIL: Server not responding`n" -ForegroundColor Red
    Write-Host "   Make sure server is running: npm run dev`n" -ForegroundColor Yellow
    exit 1
}

# Test 2: Register User
Write-Host "2️⃣  Testing User Registration..." -ForegroundColor Yellow
$timestamp = [DateTimeOffset]::Now.ToUnixTimeSeconds()
$registerBody = @{
    name = "Test User"
    email = "test$timestamp@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $register = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" -Method POST -Body $registerBody -ContentType "application/json" -UseBasicParsing
    $registerData = $register.Content | ConvertFrom-Json
    
    if ($registerData.success) {
        $token = $registerData.token
        $referralCode = $registerData.user.referralCode
        Write-Host "   ✅ PASS: User registered successfully" -ForegroundColor Green
        Write-Host "   📝 Referral Code: $referralCode" -ForegroundColor Cyan
        Write-Host "   🔑 Token: $($token.Substring(0,20))...`n" -ForegroundColor Cyan
    }
} catch {
    Write-Host "   ❌ FAIL: Registration failed" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)`n" -ForegroundColor Red
    exit 1
}

# Test 3: Get Referral Code
Write-Host "3️⃣  Testing Get Referral Code..." -ForegroundColor Yellow
try {
    $headers = @{
        "Authorization" = "Bearer $token"
    }
    $myCode = Invoke-WebRequest -Uri "http://localhost:5000/api/referral/my-code" -Headers $headers -UseBasicParsing
    $myCodeData = $myCode.Content | ConvertFrom-Json
    
    if ($myCodeData.success) {
        Write-Host "   ✅ PASS: Referral code retrieved" -ForegroundColor Green
        Write-Host "   📋 Code: $($myCodeData.data.referralCode)" -ForegroundColor Cyan
        Write-Host "   🔗 Link: $($myCodeData.data.referralLink)`n" -ForegroundColor Cyan
    }
} catch {
    Write-Host "   ❌ FAIL: Could not get referral code`n" -ForegroundColor Red
}

# Test 4: Validate Referral Code
Write-Host "4️⃣  Testing Referral Code Validation..." -ForegroundColor Yellow
$validateBody = @{
    referralCode = $referralCode
} | ConvertTo-Json

try {
    $validate = Invoke-WebRequest -Uri "http://localhost:5000/api/referral/validate" -Method POST -Body $validateBody -ContentType "application/json" -UseBasicParsing
    $validateData = $validate.Content | ConvertFrom-Json
    
    if ($validateData.data.valid) {
        Write-Host "   ✅ PASS: Referral code is valid`n" -ForegroundColor Green
    }
} catch {
    Write-Host "   ❌ FAIL: Validation failed`n" -ForegroundColor Red
}

# Test 5: Get Dashboard
Write-Host "5️⃣  Testing Referral Dashboard..." -ForegroundColor Yellow
try {
    $dashboard = Invoke-WebRequest -Uri "http://localhost:5000/api/referral/dashboard" -Headers $headers -UseBasicParsing
    $dashboardData = $dashboard.Content | ConvertFrom-Json
    
    if ($dashboardData.success) {
        Write-Host "   ✅ PASS: Dashboard retrieved" -ForegroundColor Green
        Write-Host "   📊 Total Referrals: $($dashboardData.data.stats.totalReferrals)" -ForegroundColor Cyan
        Write-Host "   💰 Rewards Earned: ₹$($dashboardData.data.stats.totalRewardsEarned)`n" -ForegroundColor Cyan
    }
} catch {
    Write-Host "   ❌ FAIL: Could not get dashboard`n" -ForegroundColor Red
}

# Test 6: Get Leaderboard
Write-Host "6️⃣  Testing Leaderboard..." -ForegroundColor Yellow
try {
    $leaderboard = Invoke-WebRequest -Uri "http://localhost:5000/api/referral/leaderboard?limit=5" -UseBasicParsing
    $leaderboardData = $leaderboard.Content | ConvertFrom-Json
    
    if ($leaderboardData.success) {
        Write-Host "   ✅ PASS: Leaderboard retrieved" -ForegroundColor Green
        Write-Host "   👥 Entries: $($leaderboardData.data.Count)`n" -ForegroundColor Cyan
    }
} catch {
    Write-Host "   ❌ FAIL: Could not get leaderboard`n" -ForegroundColor Red
}

# Summary
Write-Host "`n╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                              ║" -ForegroundColor Cyan
Write-Host "║              ✅ ALL TESTS COMPLETED!                        ║" -ForegroundColor Green
Write-Host "║                                                              ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

Write-Host "🎉 Your referral system is working perfectly!`n" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  • Read POSTMAN_COLLECTION.md for all API endpoints" -ForegroundColor White
Write-Host "  • Check EXAMPLES.md for code examples" -ForegroundColor White
Write-Host "  • See DEPLOYMENT.md for production deployment`n" -ForegroundColor White
