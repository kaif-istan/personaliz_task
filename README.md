# Personaliz - Personalized Video Creation & WhatsApp Delivery

A full-stack application that creates personalized videos using AI voice cloning and delivers them via WhatsApp. Built with Next.js, Express.js, PostgreSQL, and integrated with SyncLabs API and WhatsApp Business API.

## 🎯 Features

- **AI Voice Cloning**: Uses SyncLabs API for voice cloning and lipsync
- **Personalized Videos**: Creates custom videos with user's name and city
- **WhatsApp Delivery**: Sends videos directly to user's WhatsApp number
- **Real-time Status**: Live tracking of video generation and delivery status
- **Actor Selection**: Choose from multiple AI actors with different voices
- **Webhook Support**: Handles delivery confirmations from WhatsApp

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (Next.js)     │◄──►│   (Express.js)  │◄──►│   (PostgreSQL)  │
│   Port: 3000    │    │   Port: 3001    │    │   Port: 5432    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │
         │                       ▼
         │              ┌─────────────────┐
         │              │   External      │
         │              │   APIs          │
         │              │                 │
         │              │ • SyncLabs API  │
         │              │ • WhatsApp API  │
         │              │ • Webhooks      │
         │              └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)
- API Keys for SyncLabs and WhatsApp (Wati/Twilio)

### 1. Clone and Setup

```bash
git clone <repository-url>
cd personaliz_task
```

### 2. Environment Configuration

Create environment files:

**Backend (.env in backend/ directory):**
```env
# Database
DATABASE_URL="postgresql://personaliz_user:personaliz_password@postgres:5432/personaliz_db"

# SyncLabs API
SYNCLABS_API_KEY="your_synclabs_api_key"
SYNCLABS_BASE_URL="https://api.synclabs.so"

# WhatsApp API (Wati example)
WATI_API_KEY="your_wati_api_key"
WATI_BASE_URL="https://live-server-100100.wati.io"
WATI_INSTANCE_ID="your_wati_instance_id"

# Server
PORT=3001
NODE_ENV=development

# File Storage
UPLOAD_DIR="./uploads"
MAX_FILE_SIZE=50000000
```

### 3. Run with Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### 4. Database Setup

```bash
# Access backend container
docker-compose exec backend sh

# Generate Prisma client
npm run db:generate

# Push database schema
npm run db:push

# Seed with sample data
npm run db:seed
```

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## 🛠️ Local Development

### Backend Development

```bash
cd backend

# Install dependencies
npm install

# Start development server
npm run dev

# Database commands
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:migrate   # Create migration
npm run db:seed      # Seed database
```

### Frontend Development

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## 📊 API Endpoints

### Video Management

- `POST /api/videos/create` - Create new video request
- `GET /api/videos/status/:requestId` - Get video request status
- `GET /api/videos/requests` - Get all video requests (admin)

### Actor Management

- `GET /api/actors` - Get all actors
- `GET /api/actors/:id` - Get actor by ID
- `POST /api/actors` - Create new actor (admin)
- `PUT /api/actors/:id` - Update actor (admin)
- `DELETE /api/actors/:id` - Delete actor (admin)

### Webhooks

- `POST /api/webhooks/whatsapp` - WhatsApp delivery status
- `POST /api/webhooks/synclabs` - SyncLabs video generation status
- `GET /api/webhooks/health` - Webhook health check

## 🔧 Configuration

### SyncLabs API Setup

1. Sign up at [SyncLabs](https://synclabs.so/)
2. Get your API key
3. Configure voice IDs for each actor
4. Set up webhook endpoints (optional)

### WhatsApp API Setup (Wati)

1. Sign up at [Wati](https://wati.io/)
2. Get your API key and instance ID
3. Configure webhook URL: `https://yourdomain.com/api/webhooks/whatsapp`
4. Test message delivery

### Database Schema

The application uses the following main entities:

- **Actor**: AI actors with voice profiles
- **VideoRequest**: User requests for personalized videos
- **VideoLog**: Activity logs for tracking
- **Webhook**: Status updates from external services

## 🎬 Usage Flow

1. **User Input**: User fills form with name, city, phone, and selects actor
2. **Video Generation**: Backend calls SyncLabs API to generate personalized video
3. **Status Tracking**: Real-time updates on video generation progress
4. **WhatsApp Delivery**: Completed video sent to user's WhatsApp
5. **Confirmation**: Webhook confirms delivery status

## 🐳 Docker Services

- **postgres**: PostgreSQL database
- **backend**: Express.js API server
- **frontend**: Next.js web application

## 📝 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `SYNCLABS_API_KEY` | SyncLabs API key | Yes |
| `WATI_API_KEY` | WhatsApp API key | Yes |
| `WATI_INSTANCE_ID` | WhatsApp instance ID | Yes |
| `PORT` | Backend server port | No (default: 3001) |
| `NODE_ENV` | Environment mode | No (default: development) |

## 🔍 Monitoring & Logs

- **Health Check**: `GET /health`
- **Video Status**: Real-time status updates
- **Activity Logs**: Detailed logs for each video request
- **Error Tracking**: Comprehensive error logging

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection**: Ensure PostgreSQL is running and accessible
2. **API Keys**: Verify all API keys are correct and active
3. **CORS Issues**: Check frontend-backend communication
4. **File Uploads**: Ensure upload directory has proper permissions

### Debug Commands

```bash
# Check container status
docker-compose ps

# View specific service logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs postgres

# Access database
docker-compose exec postgres psql -U personaliz_user -d personaliz_db
```

## 📈 Performance Considerations

- **Video Processing**: SyncLabs API has processing time limits
- **WhatsApp Rate Limits**: Respect API rate limits
- **Database Indexing**: Optimize queries for large datasets
- **File Storage**: Consider cloud storage for production

## 🔒 Security

- **API Keys**: Store securely in environment variables
- **CORS**: Configure appropriate origins
- **Input Validation**: Validate all user inputs
- **Rate Limiting**: Implement API rate limiting
- **HTTPS**: Use HTTPS in production

## 🚀 Production Deployment

1. **Environment**: Set `NODE_ENV=production`
2. **Database**: Use managed PostgreSQL service
3. **Storage**: Use cloud storage for video files
4. **Monitoring**: Implement logging and monitoring
5. **SSL**: Configure SSL certificates
6. **Scaling**: Use container orchestration (Kubernetes)

## 📄 License

This project is licensed under the ISC License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For issues and questions:
- Check the troubleshooting section
- Review the logs for error details
- Ensure all environment variables are set correctly
- Verify API keys are valid and active

---

**Built with ❤️ using Next.js, Express.js, PostgreSQL, and AI APIs**
