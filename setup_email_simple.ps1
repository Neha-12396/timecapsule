# Simple Email Configuration Setup
Write-Host "Email Configuration Setup" -ForegroundColor Green
Write-Host "==========================" -ForegroundColor Green

# Create or update .env file
$envFile = ".\.env"
if (-not (Test-Path $envFile)) {
    New-Item -ItemType File -Path $envFile -Force | Out-Null
}

# Display current configuration
Write-Host "`nCurrent .env file contents:" -ForegroundColor Yellow
if (Test-Path $envFile) {
    Get-Content $envFile
} else {
    Write-Host "No .env file found" -ForegroundColor Red
}

Write-Host "`nConfiguration Options:" -ForegroundColor Magenta
Write-Host "1. SendGrid API Key" -ForegroundColor Yellow
Write-Host "2. Gmail SMTP Settings" -ForegroundColor Yellow
Write-Host "3. Custom SMTP Settings" -ForegroundColor Yellow
Write-Host "4. View current settings" -ForegroundColor Yellow

$choice = Read-Host "`nEnter choice (1-4)"

switch ($choice) {
    "1" {
        $apiKey = Read-Host "Enter SendGrid API Key"
        $email = Read-Host "Enter sender email"
        $name = Read-Host "Enter sender name (default: Time Capsule Scheduler)"
        if (-not $name) { $name = "Time Capsule Scheduler" }
        
        Add-Content -Path $envFile -Value "SENDGRID_API_KEY=$apiKey"
        Add-Content -Path $envFile -Value "SENDGRID_FROM_EMAIL=$email"
        Add-Content -Path $envFile -Value "SENDGRID_FROM_NAME=$name"
        Write-Host "✅ SendGrid configuration saved" -ForegroundColor Green
    }
    "2" {
        $email = Read-Host "Enter Gmail address"
        $password = Read-Host "Enter Gmail app password" -AsSecureString
        $plainPassword = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($password))
        
        Add-Content -Path $envFile -Value "EMAIL_USER=$email"
        Add-Content -Path $envFile -Value "EMAIL_PASS=$plainPassword"
        Add-Content -Path $envFile -Value "EMAIL_SERVICE=gmail"
        Write-Host "✅ Gmail configuration saved" -ForegroundColor Green
    }
    "3" {
        $host = Read-Host "Enter SMTP host (e.g., smtp.gmail.com)"
        $port = Read-Host "Enter SMTP port (default: 587)"
        if (-not $port) { $port = "587" }
        $user = Read-Host "Enter SMTP username"
        $pass = Read-Host "Enter SMTP password" -AsSecureString
        $plainPass = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($pass))
        
        Add-Content -Path $envFile -Value "EMAIL_HOST=$host"
        Add-Content -Path $envFile -Value "EMAIL_PORT=$port"
        Add-Content -Path $envFile -Value "EMAIL_USER=$user"
        Add-Content -Path $envFile -Value "EMAIL_PASS=$plainPass"
        Write-Host "✅ Custom SMTP configuration saved" -ForegroundColor Green
    }
    "4" {
        if (Test-Path $envFile) {
            Write-Host "`nCurrent .env file:" -ForegroundColor Cyan
            Get-Content $envFile
        } else {
            Write-Host "No .env file found" -ForegroundColor Red
        }
    }
    default {
        Write-Host "Invalid choice" -ForegroundColor Red
    }
}

Write-Host "`nRestart your server to apply changes: npm run dev --prefix backend" -ForegroundColor Yellow
