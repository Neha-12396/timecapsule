# Environment Variables Documentation for Time Capsule Scheduler

## Overview
This document provides a comprehensive guide to the environment variables used in the Time Capsule Scheduler application. Proper configuration of these variables is essential for the application to function correctly.

## Environment Variables

### 1. **EMAIL_USER**
- **Description**: The email address used for sending emails from the application.
- **Example**: `your.email@gmail.com`
- **Notes**: It is recommended to use a Gmail account with an app password.

### 2. **EMAIL_PASS**
- **Description**: The app password for the email account specified in `EMAIL_USER`.
- **Example**: `your_app_password`
- **Notes**: Do not use your regular email password. Generate an app password from your email account settings.

### 3. **EMAIL_FROM**
- **Description**: The "From" email address that will appear in sent emails.
- **Example**: `your.email@gmail.com`
- **Notes**: If not specified, it defaults to the value of `EMAIL_USER`.

### 4. **JWT_SECRET**
- **Description**: A secret key used for signing JSON Web Tokens (JWT) for authentication.
- **Example**: `your_jwt_secret_key`
- **Notes**: Should be at least 32 characters long for security.

### 5. **MONGODB_URI**
- **Description**: The connection string for the MongoDB database.
- **Example**: `mongodb://localhost:27017/time_capsule_scheduler`
- **Notes**: Ensure that MongoDB is running on the specified host and port.

### 6. **OPENAI_API_KEY**
- **Description**: The API key for accessing OpenAI services.
- **Example**: `your_openai_api_key`
- **Notes**: This variable is optional. Leave it empty if not using OpenAI services.

### 7. **HUGGINGFACE_API_KEY**
- **Description**: The API key for accessing Hugging Face services.
- **Example**: `your_huggingface_api_key`
- **Notes**: This variable is optional. Leave it empty if not using Hugging Face services.

### 8. **SENDGRID_API_KEY**
- **Description**: The API key for SendGrid email services.
- **Example**: `your_sendgrid_api_key`
- **Notes**: This variable is optional. Leave it empty if not using SendGrid services.

### 9. **PORT**
- **Description**: The port on which the backend server will run.
- **Example**: `5000`
- **Notes**: Default is 5000. Change if needed.

### 10. **NODE_ENV**
- **Description**: The environment in which the application is running (e.g., development or production).
- **Example**: `development`
- **Notes**: Default is `development`. Change to `production` for production deployments.

## Usage
To set these environment variables, you can use the `setup_env.ps1` script provided in the project. This script will prompt you for the necessary values and create or update the `.env` file accordingly.

## Security Considerations
- Never commit the `.env` file to version control.
- Keep sensitive information secure and do not expose it in logs or error messages.
- Use different `.env` files for different environments (development, testing, production).

## Conclusion
Proper configuration of these environment variables is crucial for the successful operation of the Time Capsule Scheduler application. Ensure that all required variables are set before running the application.
