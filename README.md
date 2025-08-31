# ⏰ AI-Powered Time Capsule Scheduler

A full-stack web application that allows users to create time capsules with AI-powered insights and schedule them for future delivery. Send messages to your future self with intelligent analysis and beautiful email notifications.

## ✨ Features

### 🤖 AI-Powered Analysis
- **Sentiment Analysis**: Automatically detects emotional tone of your messages
- **Keyword Extraction**: Identifies key themes and topics
- **Smart Insights**: Provides meaningful reflections on your content
- **Multiple AI Providers**: Supports OpenAI, HuggingFace, and fallback modes

### ⏰ Smart Scheduling
- **Flexible Delivery**: Schedule capsules for any future date
- **Automatic Delivery**: Background scheduler processes deliveries every minute
- **Email Notifications**: Beautiful HTML emails with AI reflections
- **Status Tracking**: Monitor pending, delivered, and failed capsules

### 🔒 Secure & Private
- **JWT Authentication**: Secure user authentication system
- **Password Hashing**: BCrypt password protection
- **MongoDB Storage**: Secure data persistence
- **CORS Protection**: Configured for production security

### 🎨 Beautiful UI/UX
- **Responsive Design**: Works perfectly on desktop and mobile
- **Modern Interface**: Clean, intuitive user interface
- **Real-time Updates**: Live capsule status updates
- **Email Templates**: Professional delivery notifications

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd time-capsule-scheduler
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   ```

3. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Configuration**
   
   Create `.env` file in backend directory:
   ```env
   MONGODB_URI=mongodb://localhost:27017/time_capsule_scheduler
   JWT_SECRET=your_super_secret_jwt_key_here
   OPENAI_API_KEY=your_openai_api_key_here
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_specific_password
   FRONTEND_URL=http://localhost:3000
   PORT=5000
   ```

5. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   ```

6. **Start Backend Server**
   ```bash
   cd backend
   npm run dev
   ```

7. **Start Frontend Development Server**
   ```bash
   cd frontend
   npm start
   ```

8. **Open Application**
   Navigate to `http://localhost:3000`

## 📁 Project Structure

```
time-capsule-scheduler/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Custom middleware
│   │   ├── models/          # MongoDB models
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic services
│   │   └── server.js        # Express server
│   ├── package.json
│   └── README.md
├── frontend/
│   ├── public/              # Static files
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/          # Page components
│   │   ├── utils/          # Utility functions
│   │   ├── App.js          # Main App component
│   │   └── index.js        # Entry point
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
└── README.md
```

## 🔧 Configuration Options

### AI Service Configuration
The application supports multiple AI providers:

1. **OpenAI** (Recommended): Set `OPENAI_API_KEY` in environment variables
2. **HuggingFace**: Set `HUGGINGFACE_API_KEY` for alternative AI service
3. **Fallback Mode**: Basic sentiment analysis without external APIs

### Email Service
Configure Gmail SMTP:
1. Enable 2-factor authentication on Gmail
2. Generate app-specific password
3. Set `EMAIL_USER` and `EMAIL_PASS` in environment variables

### Database
- **MongoDB Atlas**: Use cloud MongoDB instance
- **Local MongoDB**: Development and testing
- Automatic schema creation and indexing

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Capsules
- `POST /api/capsules` - Create new capsule
- `GET /api/capsules` - Get user capsules
- `GET /api/capsules/:id` - Get specific capsule
- `PUT /api/capsules/:id` - Update capsule
- `DELETE /api/capsules/:id` - Delete capsule

## 🛠️ Development

### Running Tests
```bash
# Backend tests
cd backend
npm test

# Frontend tests  
cd frontend
npm test
```

### Building for Production
```bash
# Build frontend
cd frontend
npm run build

# Start production server
cd backend
npm start
```

### Environment Variables
| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `MONGODB_URI` | MongoDB connection string | Yes | - |
| `JWT_SECRET` | Secret for JWT tokens | Yes | - |
| `OPENAI_API_KEY` | OpenAI API key | No | Fallback mode |
| `HUGGINGFACE_API_KEY` | HuggingFace API key | No | Fallback mode |
| `EMAIL_USER` | Gmail address for notifications | No | Log to console |
| `EMAIL_PASS` | Gmail app password | No | Log to console |
| `FRONTEND_URL` | Frontend URL for CORS | No | http://localhost:3000 |
| `PORT` | Server port | No | 5000 |

## 🚀 Deployment

### Using PM2 (Recommended)
```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start ecosystem.config.js
```

### Docker Deployment
```bash
# Build and run with Docker
docker-compose up -d
```

### Environment Setup for Production
1. Set production database URL
2. Configure secure JWT secret
3. Set up proper CORS origins
4. Configure email service
5. Set up SSL certificates

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section below
2. Review the API documentation
3. Create an issue on GitHub
4. Check server logs for detailed error information

## 🔍 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in environment variables

2. **Email Service Not Working**
   - Verify Gmail credentials
   - Check app-specific password setup

3. **AI Service Errors**
   - Verify API keys are valid
   - Check internet connection

4. **CORS Errors**
   - Verify FRONTEND_URL matches your frontend domain

5. **Build Errors**
   - Clear node_modules and reinstall dependencies
   - Check Node.js version compatibility

### Logs
Check console logs for:
- Database connection status
- Scheduler operations  
- Email delivery status
- AI service responses
- Authentication events

## 🎨 Customization

### Styling
- Modify `tailwind.config.js` for theme changes
- Update CSS in `src/index.css`
- Customize email templates in `emailService.js`

### AI Analysis
- Extend `aiService.js` for additional providers
- Modify analysis parameters
- Add custom reflection templates

### Email Templates
- Update HTML templates in `emailService.js`
- Customize styling and content
- Add branding elements

---

**Happy time traveling! ⏳✨**

*Preserve your memories with AI-powered insights and perfect timing.*
