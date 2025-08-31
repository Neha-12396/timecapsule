# Environment Variable Update Script for Time Capsule Scheduler
# This script helps update specific environment variables in the .env file

function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

function Update-EnvironmentVariable {
    param(
        [string]$VariableName,
        [string]$NewValue,
        [string]$EnvFile = ".\.env"
    )
    
    if (-not (Test-Path $EnvFile)) {
        Write-ColorOutput "ERROR: .env file not found at $EnvFile" -Color Red
        return $false
    }
    
    try {
        $content = Get-Content $EnvFile -ErrorAction Stop
        
        # Check if variable already exists
        $variableExists = $content -match "^$VariableName="
        
        if ($variableExists) {
            # Update existing variable
            $content = $content -replace "^$VariableName=.*", "$VariableName=$NewValue"
            Write-ColorOutput "SUCCESS: Updated $VariableName" -Color Green
        } else {
            # Add new variable
            $content += "$VariableName=$NewValue"
            Write-ColorOutput "SUCCESS: Added new variable: $VariableName" -Color Green
        }
        
        Set-Content -Path $EnvFile -Value $content -ErrorAction Stop
        return $true
        
    } catch {
        Write-ColorOutput "ERROR updating $VariableName : $($_.Exception.Message)" -Color Red
        return $false
    }
}

function Show-EnvironmentVariables {
    param([string]$EnvFile = ".\.env")
    
    if (-not (Test-Path $EnvFile)) {
        Write-ColorOutput "ERROR: .env file not found at $EnvFile" -Color Red
        return
    }
    
    Write-ColorOutput "Current environment variables:" -Color Yellow
    Get-Content $EnvFile | ForEach-Object {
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
}

# Main script execution
Write-ColorOutput "Time Capsule Scheduler Environment Updater" -Color Green
Write-ColorOutput "=============================================" -Color Green

# Show current environment variables
Show-EnvironmentVariables

Write-ColorOutput "" -Color Green
Write-ColorOutput "Available environment variables to update:" -Color Cyan
Write-ColorOutput "1. EMAIL_USER - Email address for sending emails" -Color Yellow
Write-ColorOutput "2. EMAIL_PASS - Email app password" -Color Yellow
Write-ColorOutput "3. EMAIL_FROM - 'From' email address" -Color Yellow
Write-ColorOutput "4. JWT_SECRET - JWT authentication secret" -Color Yellow
Write-ColorOutput "5. MONGODB_URI - MongoDB connection string" -Color Yellow
Write-ColorOutput "6. OPENAI_API_KEY - OpenAI API key" -Color Yellow
Write-ColorOutput "7. HUGGINGFACE_API_KEY - HuggingFace API key" -Color Yellow
Write-ColorOutput "8. SENDGRID_API_KEY - SendGrid API key" -Color Yellow
Write-ColorOutput "9. PORT - Backend server port" -Color Yellow
Write-ColorOutput "10. NODE_ENV - Node environment (production/development)" -Color Yellow

Write-ColorOutput "" -Color Green
$choice = Read-Host "Enter the number of the variable you want to update (1-10, or press Enter to specify custom variable)"

$variableName = ""
$newValue = ""

switch ($choice) {
    "1" { $variableName = "EMAIL_USER" }
    "2" { $variableName = "EMAIL_PASS" }
    "3" { $variableName = "EMAIL_FROM" }
    "4" { $variableName = "JWT_SECRET" }
    "5" { $variableName = "MONGODB_URI" }
    "6" { $variableName = "OPENAI_API_KEY" }
    "7" { $variableName = "HUGGINGFACE_API_KEY" }
    "8" { $variableName = "SENDGRID_API_KEY" }
    "9" { $variableName = "PORT" }
    "10" { $variableName = "NODE_ENV" }
    default { 
        $variableName = Read-Host "Enter the variable name (e.g., CUSTOM_VARIABLE)"
        if ([string]::IsNullOrWhiteSpace($variableName)) {
            Write-ColorOutput "ERROR: Variable name cannot be empty!" -Color Red
            exit 1
        }
    }
}

if ($variableName -eq "EMAIL_PASS" -or $variableName -eq "JWT_SECRET" -or 
    $variableName -match "API_KEY") {
    $newValue = Read-Host "Enter the new value for $variableName" -AsSecureString
    $newValue = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($newValue))
} else {
    $newValue = Read-Host "Enter the new value for $variableName"
}

if ([string]::IsNullOrWhiteSpace($newValue)) {
    Write-ColorOutput "ERROR: Value cannot be empty!" -Color Red
    exit 1
}

# Update the environment variable
if (Update-EnvironmentVariable -VariableName $variableName -NewValue $newValue) {
    Write-ColorOutput "" -Color Green
    Write-ColorOutput "SUCCESS: Successfully updated environment variable!" -Color Green
    Write-ColorOutput "Updated configuration:" -Color Yellow
    Show-EnvironmentVariables
    
    Write-ColorOutput "" -Color Green
    Write-ColorOutput "NOTE: You may need to restart the application for changes to take effect." -Color Cyan
} else {
    Write-ColorOutput "ERROR: Failed to update environment variable." -Color Red
    exit 1
}
