# Environment Setup Script for Time Capsule Scheduler
# This script helps set up the required environment variables with validation

function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

function Test-EmailFormat {
    param([string]$Email)
    $emailRegex = '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return $Email -match $emailRegex
}

function Test-RequiredInput {
    param([string]$Input, [string]$FieldName)
    if ([string]::IsNullOrWhiteSpace($Input)) {
        Write-ColorOutput "ERROR: $FieldName is required!" -Color Red
        return $false
    }
    return $true
}

Write-ColorOutput "Time Capsule Scheduler Environment Setup" -Color Green
Write-ColorOutput "========================================" -Color Green
Write-ColorOutput "This script will help you configure all necessary environment variables" -Color Cyan
Write-ColorOutput ""

# Check if .env file exists
if (Test-Path ".env") {
    Write-ColorOutput "Found existing .env file" -Color Yellow
    Write-ColorOutput "Current contents:" -Color Yellow
    Get-Content ".env"
    Write-ColorOutput ""
    $backupChoice = Read-Host "Would you like to create a backup before proceeding? (y/N)"
    if ($backupChoice -eq "y" -or $backupChoice -eq "Y") {
        $backupPath = ".env.backup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
        Copy-Item ".env" $backupPath
        Write-ColorOutput "Backup created: $backupPath" -Color Green
    }
    Write-ColorOutput ""
}

# Database Configuration
Write-ColorOutput "Database Configuration" -Color Cyan
Write-ColorOutput "Default MongoDB URI: mongodb://localhost:27017/time_capsule_scheduler" -Color Yellow
$mongodbUri = Read-Host "Enter MongoDB URI (press Enter for default)"
if ([string]::IsNullOrWhiteSpace($mongodbUri)) {
    $mongodbUri = "mongodb://localhost:27017/time_capsule_scheduler"
}

# Security Configuration
Write-ColorOutput "Security Configuration" -Color Cyan
do {
    $jwtSecret = Read-Host "Enter a JWT secret key (minimum 32 characters)"
    if ([string]::IsNullOrWhiteSpace($jwtSecret) -or $jwtSecret.Length -lt 32) {
        Write-ColorOutput "ERROR: JWT secret must be at least 32 characters long!" -Color Red
    }
} while ([string]::IsNullOrWhiteSpace($jwtSecret) -or $jwtSecret.Length -lt 32)

# Email Configuration
Write-ColorOutput "Email Configuration" -Color Cyan
Write-ColorOutput "Note: Gmail with app password is recommended" -Color Yellow

do {
    $emailUser = Read-Host "Enter your email address (e.g., your.email@gmail.com)"
    if (-not (Test-EmailFormat $emailUser)) {
        Write-ColorOutput "ERROR: Please enter a valid email address!" -Color Red
    }
} while (-not (Test-EmailFormat $emailUser))

do {
    $emailPass = Read-Host "Enter your email app password (not your regular password)" -AsSecureString
    $emailPassPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($emailPass))
    if (-not (Test-RequiredInput $emailPassPlain "Email password")) {
        continue
    }
} while ([string]::IsNullOrWhiteSpace($emailPassPlain))

$emailFrom = Read-Host "Enter 'From' email address (press Enter to use the same as email user)"
if ([string]::IsNullOrWhiteSpace($emailFrom)) {
    $emailFrom = $emailUser
}

# API Keys (Optional)
Write-ColorOutput "API Keys (Optional)" -Color Cyan
$openaiKey = Read-Host "Enter your OpenAI API key (press Enter to skip)"
$huggingfaceKey = Read-Host "Enter your HuggingFace API key (press Enter to skip)"
$sendgridKey = Read-Host "Enter your SendGrid API key (press Enter to skip)"

# Application Configuration
Write-ColorOutput "Application Configuration" -Color Cyan
$port = Read-Host "Enter backend port (press Enter for default: 5000)"
if ([string]::IsNullOrWhiteSpace($port)) {
    $port = "5000"
}

$nodeEnv = Read-Host "Enter NODE_ENV (production/development, press Enter for development)"
if ([string]::IsNullOrWhiteSpace($nodeEnv)) {
    $nodeEnv = "development"
}

# Create or update .env file
$envContent = @"
# Application Configuration
NODE_ENV=$nodeEnv
PORT=$port

# Database
MONGODB_URI=$mongodbUri

# Security
JWT_SECRET=$jwtSecret

# Email Configuration
EMAIL_USER=$emailUser
EMAIL_PASS=$emailPassPlain
EMAIL_FROM=$emailFrom

# API Keys (Optional)
$(if (-not [string]::IsNullOrWhiteSpace($openaiKey)) { "OPENAI_API_KEY=$openaiKey" })
$(if (-not [string]::IsNullOrWhiteSpace($huggingfaceKey)) { "HUGGINGFACE_API_KEY=$huggingfaceKey" })
$(if (-not [string]::IsNullOrWhiteSpace($sendgridKey)) { "SENDGRID_API_KEY=$sendgridKey" })
"@

try {
    Set-Content -Path ".env" -Value $envContent -ErrorAction Stop
    Write-ColorOutput "Environment file created/updated successfully!" -Color Green
    Write-ColorOutput "Created/Updated .env file:" -Color Yellow
    
    # Display non-sensitive info only
    $displayContent = Get-Content ".env" | ForEach-Object {
        if ($_ -match "(EMAIL_PASS|JWT_SECRET|OPENAI_API_KEY|HUGGINGFACE_API_KEY|SENDGRID_API_KEY)=") {
            $parts = $_ -split "="
            if ($parts.Length -ge 2) {
                $key = $parts[0]
                $value = if ($parts[1].Length -gt 4) { 
                    $parts[1].Substring(0,4) + "..." 
                } else { 
                    "***" 
                }
                "$key=$value"
            } else {
                $_
            }
        } else {
            $_
        }
    }
    $displayContent
    
} catch {
    Write-ColorOutput "Error creating .env file: $($_.Exception.Message)" -Color Red
    exit 1
}

Write-ColorOutput "" -Color Green
Write-ColorOutput "Next steps:" -Color Green
Write-ColorOutput "1. Make sure MongoDB is running on localhost:27017" -Color Yellow
Write-ColorOutput "2. Run 'npm run dev' in the backend directory" -Color Yellow
Write-ColorOutput "3. Run 'npm start' in the frontend directory" -Color Yellow
Write-ColorOutput "4. Open http://localhost:$port in your browser" -Color Yellow

Write-ColorOutput "" -Color Green
Write-ColorOutput "Important Notes:" -Color Cyan
Write-ColorOutput "   - For Gmail: Enable 2FA and generate an app password" -Color Cyan
Write-ColorOutput "   - Keep your .env file secure and never commit it to version control" -Color Cyan
Write-ColorOutput "   - Restart the application after making changes to .env" -Color Cyan

Write-ColorOutput "" -Color Green
Write-ColorOutput "Documentation:" -Color Cyan
Write-ColorOutput "   - Run '.\display_env.ps1' to view current configuration" -Color Cyan
Write-ColorOutput "   - Run '.\update_env.ps1' to update specific variables" -Color Cyan
