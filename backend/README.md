# Time Capsule Scheduler - Backend

Backend API for the AI-Powered Time Capsule Scheduler application.

## 🚀 Features

- **User Authentication**: JWT-based registration and login
- **Capsule Management**: Create, read, update, delete time capsules
- **AI Integration**: Sentiment analysis and reflection generation
- **Scheduled Delivery**: Automated capsule delivery system
- **Email Notifications**: Send capsules with AI-generated reflections
- **MongoDB Integration**: Secure data persistence

## 📦 Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables in `.env`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/time_capsule_scheduler
   JWT_SECRET=your_jwt_secret_key
   OPENAI_API_KEY=your_openai_api_key
   EMAIL_USER=your_email@example.com
   EMAIL_PASS=your_email_password
   FRONTEND_URL=http://localhost:3000
   PORT=5000
   ```

3. Start MongoDB service

4. Run the server:
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```

## 🗄️ Database Setup

Make sure MongoDB is running on your system. The application will automatically create the database and collections.

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update profile (protected)
- `PUT /api/auth/change-password` - Change password (protected)
- `POST /api/auth/forgot-password` - Request password reset

### Capsules
- `POST /api/capsules` - Create new capsule (protected)
- `GET /api/capsules` - Get all user capsules (protected)
- `GET /api/capsules/:id` - Get specific capsule (protected)
- `PUT /api/capsules/:id` - Update capsule (protected)
- `DELETE /api/capsules/:id` - Delete capsule (protected)

### Health Check
- `GET /health` - Server status

## 🤖 AI Services

The backend integrates with OpenAI API for:
- **Sentiment Analysis**: Classifies capsule content as positive/negative/neutral
- **Keyword Extraction**: Identifies key themes and topics
- **Reflection Generation**: Creates thoughtful notes for delivered capsules

### Fallback Modes
If OpenAI API is not configured, the system falls back to:
1. HuggingFace API (if configured)
2. Local analysis with basic sentiment detection

## 📧 Email Service

Uses Nodemailer with Gmail SMTP to send:
- Welcome emails for new users
- Capsule delivery notifications with AI reflections

### Email Configuration
Set up Gmail app password for the email service:
1. Enable 2-factor authentication on Gmail
2. Generate app-specific password
3. Use that password in `EMAIL_PASS`

## ⏰ Scheduler

The scheduler runs every minute to:
- Check for capsules with past delivery dates
- Generate AI reflections
- Send email notifications
- Update capsule status

### Manual Controls
The scheduler service provides methods for:
- Starting/stopping the scheduler
- Manual capsule delivery
- Force checking for deliverable capsules
- Getting scheduler statistics

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS configuration
- Environment variable protection

## 🧪 Testing

Run tests with:
```bash
npm test
```

## 📊 Database Schema

### Users Collection
```javascript
{
  username: String,
  email: String,
  password: String,
  createdAt: Date
}
```

### Capsules Collection
```javascript
{
  title: String,
  content: String,
  deliveryDate: Date,
  status: String, // pending/delivered/failed
  aiAnalysis: {
    sentiment: String,
    keywords: [String],
    themes: [String],
    confidence: Number
  },
  aiReflection: String,
  userId: ObjectId,
  createdAt: Date,
  deliveredAt: Date
}
```

## 🚀 Deployment

1. Set production environment variables
2. Build the application
3. Use process manager like PM2
4. Configure reverse proxy (nginx)
5. Set up MongoDB Atlas or similar cloud database

## 🆘 Troubleshooting

### Common Issues
1. **MongoDB Connection**: Ensure MongoDB is running
2. **Email Service**: Check Gmail app password configuration
3. **OpenAI API**: Verify API key is valid
4. **CORS Errors**: Check FRONTEND_URL environment variable

### Logs
Check console logs for:
- Database connection status
- Scheduler operations
- Email delivery status
- AI service responses

## 📝 License

MIT License - see main project README for details.
