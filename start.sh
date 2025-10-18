#!/bin/bash

# PolyVibe Startup Script with Automatic Port Management

echo "🚀 Starting PolyVibe..."
echo ""

# Function to kill processes on specific ports
kill_port_processes() {
    local port=$1
    local pids=$(lsof -ti :$port 2>/dev/null)
    if [ ! -z "$pids" ]; then
        echo "🔧 Liberating port $port..."
        kill -9 $pids 2>/dev/null
        sleep 1
    fi
}

# Step 1: Clean up any existing processes
echo "🧹 Cleaning up existing processes..."
pkill -9 -f "vite" 2>/dev/null
pkill -9 -f "node.*server" 2>/dev/null
pkill -9 -f "npm.*dev" 2>/dev/null
sleep 2

# Step 2: Free up ports if they're still in use
kill_port_processes 3000
kill_port_processes 3001

# Verify ports are free
if lsof -i :3000 2>/dev/null | grep -q LISTEN; then
    echo "❌ Error: Port 3000 is still in use"
    exit 1
fi

if lsof -i :3001 2>/dev/null | grep -q LISTEN; then
    echo "❌ Error: Port 3001 is still in use"
    exit 1
fi

echo "✅ Ports 3000 and 3001 are free"
echo ""

# Step 3: Check if dependencies are installed
if [ ! -d "backend/node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    cd frontend && npm install && cd ..
fi

# Step 4: Display startup banner
echo ""
echo "╔═══════════════════════════════════════════════════════╗"
echo "║                                                       ║"
echo "║   🎵 PolyVibe - Web Interface for Qwen Code         ║"
echo "║                                                       ║"
echo "║   Starting servers...                                ║"
echo "║                                                       ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""
echo "📡 Backend will run on:  http://localhost:3001"
echo "🌐 Frontend will run on: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Step 5: Set up cleanup trap for graceful shutdown
cleanup() {
    echo ""
    echo "🛑 Shutting down PolyVibe..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    pkill -P $$ 2>/dev/null
    echo "✅ Cleanup complete"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Step 6: Start backend and frontend concurrently
(cd backend && npm run dev) &
BACKEND_PID=$!

(cd frontend && npm run dev) &
FRONTEND_PID=$!

# Step 7: Wait for both processes
wait $BACKEND_PID $FRONTEND_PID

