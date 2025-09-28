@echo off
echo 🚀 Starting Personaliz Application...

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker first.
    pause
    exit /b 1
)

echo 📦 Building and starting services...

REM Start services
docker-compose up -d --build

echo ⏳ Waiting for services to be ready...

REM Wait for database to be ready
echo 🗄️  Waiting for database...
timeout /t 10 /nobreak >nul

REM Setup database
echo 🔧 Setting up database...
docker-compose exec -T backend npm run db:generate
docker-compose exec -T backend npm run db:push
docker-compose exec -T backend npm run db:seed

echo ✅ Application is ready!
echo.
echo 🌐 Frontend: http://localhost:3000
echo 🔧 Backend API: http://localhost:3001
echo 📊 Health Check: http://localhost:3001/health
echo.
echo 📝 To view logs: docker-compose logs -f
echo 🛑 To stop: docker-compose down
pause
