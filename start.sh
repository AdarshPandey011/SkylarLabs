#!/bin/bash

echo "🚀 Starting Real-Time Multi-Camera Face Detection Dashboard"
echo "=========================================================="

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose and try again."
    exit 1
fi

echo "📦 Building and starting all services..."
docker-compose up --build -d

echo "⏳ Waiting for services to be ready..."
sleep 10

echo "🌱 Seeding database..."
docker-compose exec backend npm run db:push
docker-compose exec backend npm run db:seed

echo ""
echo "✅ All services are running!"
echo ""
echo "🌐 Access URLs:"
echo "   Frontend Dashboard: http://localhost:3000"
echo "   Backend API:        http://localhost:8000"
echo "   MediaMTX:           http://localhost:8888"
echo "   Worker Service:      http://localhost:8080"
echo ""
echo "🔐 Demo Credentials:"
echo "   Username: admin"
echo "   Password: password"
echo ""
echo "📊 To view logs: docker-compose logs -f"
echo "🛑 To stop:      docker-compose down"
echo ""
