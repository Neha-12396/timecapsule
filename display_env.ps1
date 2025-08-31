# Environment Variable Display Script for Time Capsule Scheduler
# This script displays environment variables with security considerations

function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

function Get-SecureEnvironmentDisplay {
    param([string]$EnvFile = ".\.env")
    
    if (-not (Test-Path $EnvFile)) {
        Write-ColorOutput "ERROR: .env file not found at $EnvFile" -Color Red
        return $null
    }
    
    $content = Get-Content $EnvFile
    $secureContent = @()
    
    foreach ($line in $content) {
        if ($line -match "^\s*#") {
            # Keep comments as-is
            $secureContent += $line
        } elseif ($line -match "^\s*$") {
            # Keep empty lines
            $secureContent += $line
        } elseif ($line -match "^(.*?)=(.*)$") {
            $key = $matches[1].Trim()
            $value = $matches[2].Trim()
            
            # Mask sensitive values
            if ($key -match "(EMAIL_PASS|JWT_SECRET|OPENAI_API_KEY|HUGGINGFACE_API_KEY|SENDGRID_API_KEY)") {
                $maskedValue = if ($value.Length -gt 4) { 
                    $value.Substring(0,4) + "..." 
                } else { 
                    "***" 
                }
                $secureContent += "$key=$maskedValue"
            } else {
                $secureContent += "$key=$value"
            }
        } else {
            $secureContent += $line
        }
    }
    
    return $secureContent
}

function Show-EnvironmentSummary {
    param([string]$EnvFile = ".\.env")
    
    if (-not (Test-Path $EnvFile)) {
        Write-ColorOutput "ERROR: .env file not found at $EnvFile" -Color Red
        return
    }
    
    $content = Get-Content $EnvFile
    $variables = @{}
    $sensitiveCount = 0
    $regularCount = 0
    
    foreach ($line in $content) {
        if ($line -match "^\s*#") { continue }
        if ($line -match "^\s*$") { continue }
        if ($line -match "^(.*?)=(.*)$") {
            $key = $matches[1].Trim()
            $variables[$key] = $true
            
            if ($key -match "(EMAIL_PASS|JWT_SECRET|OPENAI_API_KEY|HUGGINGFACE_API_KEY|SENDGRID_API_KEY)") {
                $sensitiveCount++
            } else {
                $regularCount++
            }
        }
    }
    
    Write-ColorOutput "Environment Summary:" -Color Cyan
    Write-ColorOutput "   Total variables: $($variables.Count)" -Color Yellow
    Write-ColorOutput "   Sensitive variables: $sensitiveCount" -Color Yellow
    Write-ColorOutput "   Regular variables: $regularCount" -Color Yellow
    
    if ($variables.Count -eq 0) {
        Write-ColorOutput "WARNING: No environment variables found in the file." -Color Red
    }
}

# Main script execution
Write-ColorOutput "Time Capsule Scheduler Environment Viewer" -Color Green
Write-ColorOutput "===========================================" -Color Green

$envFile = ".\.env"

if (-not (Test-Path $envFile)) {
    Write-ColorOutput "ERROR: .env file not found at $envFile" -Color Red
    Write-ColorOutput "" -Color Green
    Write-ColorOutput "TIP: Run '.\setup_env.ps1' to create a new .env file" -Color Cyan
    exit 1
}

# Show summary first
Show-EnvironmentSummary -EnvFile $envFile

Write-ColorOutput "" -Color Green
Write-ColorOutput "Secure View (sensitive values masked):" -Color Cyan
Write-ColorOutput "=========================================" -Color Cyan

$secureDisplay = Get-SecureEnvironmentDisplay -EnvFile $envFile
if ($secureDisplay) {
    $secureDisplay
}

Write-ColorOutput "" -Color Green
Write-ColorOutput "Raw View (use with caution):" -Color Yellow
Write-ColorOutput "==============================" -Color Yellow
$showRaw = Read-Host "Show raw contents? (y/N - not recommended for production)"
if ($showRaw -eq "y" -or $showRaw -eq "Y") {
    Write-ColorOutput "WARNING: Showing raw contents with sensitive data!" -Color Red
    Get-Content $envFile
} else {
    Write-ColorOutput "Raw view skipped for security." -Color Green
}

Write-ColorOutput "" -Color Green
Write-ColorOutput "Tips:" -Color Cyan
Write-ColorOutput "   - Never commit .env files to version control" -Color Cyan
Write-ColorOutput "   - Use different .env files for different environments" -Color Cyan
Write-ColorOutput "   - Restart the application after changing .env files" -Color Cyan

Write-ColorOutput "" -Color Green
Write-ColorOutput "Management Tools:" -Color Cyan
Write-ColorOutput "   - Run '.\setup_env.ps1' to create/configure environment" -Color Yellow
Write-ColorOutput "   - Run '.\update_env.ps1' to update specific variables" -Color Yellow
Write-ColorOutput "   - Run '.\display_env.ps1' to view current configuration" -Color Yellow
