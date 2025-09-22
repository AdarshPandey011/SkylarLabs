#!/bin/bash

echo "🛑 Stopping Real-Time Multi-Camera Face Detection Dashboard"
echo "=========================================================="

docker-compose down

echo "✅ All services stopped!"
echo ""
echo "💡 To remove all data: docker-compose down -v"
echo "💡 To remove images:    docker-compose down --rmi all"
echo ""
