# Email Configuration Setup Script for Time Capsule Scheduler
# This script helps configure email service environment variables

Write-Host "Email Configuration Setup for Time Capsule Scheduler" -ForegroundColor Green
Write-Host "======================================================" -ForegroundColor Green

# Check if .env file exists, create if not
$envFile = ".\.env"
if (-not (Test-Path $envFile)) {
    Write-Host "Creating .env file..." -ForegroundColor Yellow
    New-Item -ItemType File -Path $envFile -Force | Out-Null
}

# Function to read existing values
function Get-ExistingValue($key) {
    if (Test-Path $envFile) {
        $line = Get-Content $envFile | Where-Object { $_ -like "$key=*" }
        if ($line) {
            return $line.Split('=', 2)[1]
        }
    }
    return $null
}

# Function to set environment variable
function Set-EnvVariable($key, $value, $description) {
    Write-Host "`n$description" -ForegroundColor Cyan
    $currentValue = Get-ExistingValue $key
    if ($currentValue) {
        Write-Host "Current value: $currentValue" -ForegroundColor Yellow
    }
    
    $newValue = Read-Host "Enter new value (press Enter to keep current)"
    if (-not [string]::IsNullOrEmpty($newValue)) {
        # Remove existing line if it exists
        if (Test-Path $envFile) {
            $content = Get-Content $envFile | Where-Object { $_ -notlike "$key=*" }
            $content | Set-Content $envFile
        }
        # Add new line
        Add-Content -Path $envFile -Value "$key=$newValue"
        Write-Host "✅ $key set to: $newValue" -ForegroundColor Green
    } else {
        Write-Host "✅ Keeping current value for $key" -ForegroundColor Green
    }
}

Write-Host "`nChoose email service provider:" -ForegroundColor Magenta
Write-Host "1. SendGrid (Recommended)" -ForegroundColor Yellow
Write-Host "2. Gmail SMTP" -Foreground极Yellow
Write-Host "3. Custom SMTP" -ForegroundColor Yellow

$choice = Read-Host "Enter choice (1-3)"

switch ($choice) {
    "1" {
        Write-Host "`nSendGrid Configuration" -ForegroundColor Green
        Set-EnvVariable "SENDGRID_API_KEY" "" "SendGrid API Key (get from https://app.sendgrid.com/settings/api_keys)"
        Set-EnvVariable "SENDGRID_FROM_EMAIL" "" "SendGrid sender email address"
        Set-EnvVariable "SENDGRID_FROM_NAME" "Time Capsule Scheduler" "Sender name for emails"
    }
    "2" {
        Write-Host "`nGmail SMTP Configuration" -ForegroundColor Green
        Set-EnvVariable "EMAIL_USER" "" "Gmail email address"
        Set-EnvVariable "EMAIL_PASS" "" "Gmail app password (not your regular password)"
        Set-EnvVariable "EMAIL_SERVICE" "gmail" "Email service provider"
        Write-Host "`nNote: For Gmail, you need to:" -ForegroundColor Yellow
        Write-Host "1. Enable 2-factor authentication" -ForegroundColor Yellow
        Write-Host "2. Generate an app password from Google Account settings" -ForegroundColor Yellow
        Write-H极st "3. Use the app password instead of your regular password" -ForegroundColor Yellow
    }
    "3" {
        Write-Host "`nCustom SMTP Configuration" -ForegroundColor Green
        Set-EnvVariable "EMAIL_USER" "" "SMTP username/email"
        Set-EnvVariable "EMAIL_PASS" "" "SMTP password"
        Set-EnvVariable "EMAIL_HOST" "" "SMTP host (e.g., smtp.gmail.com)"
        Set-EnvVariable "EMAIL_PORT" "587" "SMTP port (usually 587 for TLS)"
        Set-EnvVariable "EMAIL_SECURE" "false" "Use SSL (true/false)"
    }
    default {
        Write-Host "Invalid choice. Using SendGrid configuration." -ForegroundColor Red
        Set-EnvVariable "SENDGRID_API_KEY" "" "SendGrid API Key"
        Set-EnvVariable "SENDGRID_FROM_EMAIL" "" "SendGrid sender email"
        Set-EnvVariable "SENDGRID_FROM_NAME" "Time Capsule Scheduler" "Sender name"
    }
}

# Set other required environment variables
Write-Host "`nAdditional Configuration" -ForegroundColor Green
Set-EnvVariable "JWT_SECRET" "your_jwt_secret_key_here" "JWT secret key for authentication"
Set-EnvVariable "MONGODB_URI" "mongodb://localhost:27017/time_capsule_scheduler" "MongoDB connection string"
Set-EnvVariable "OPENAI_API_KEY" "your_openai_api_key_here" "OpenAI API key for AI analysis"

Write-Host "`nConfiguration complete!" -ForegroundColor Green
Write-Host "Environment variables have been saved to .env file" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "1. Restart your backend server to load the new environment variables" -ForegroundColor Yellow
Write-Host "2. Test email functionality using: node test_email_functionality.js" -ForegroundColor Yellow
Write-Host "3. Verify emails are being sent successfully" -ForegroundColor Yellow

Write-Host "`nTip: Keep your .env file secure and never commit it to version control!" -ForegroundColor Red
