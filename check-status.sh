#!/bin/bash

echo "╔═══════════════════════════════════════════════════════╗"
echo "║         🎵 PolyVibe Status Check                     ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""

# Check backend
echo "📡 Backend Server (Port 3001):"
if curl -s http://localhost:3001/health > /dev/null 2>&1; then
    echo "   ✅ RUNNING"
    curl -s http://localhost:3001/health | head -1
else
    echo "   ❌ NOT RUNNING"
    echo "   Start with: cd backend && npm run dev"
fi
echo ""

# Check frontend
echo "🌐 Frontend Server (Port 3000):"
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "   ✅ RUNNING"
    echo "   Access at: http://localhost:3000"
else
    echo "   ❌ NOT RUNNING"
    echo "   Start with: cd frontend && npm run dev"
fi
echo ""

# Check processes
echo "🔧 Running Processes:"
BACKEND_COUNT=$(ps aux | grep "node server.js" | grep -v grep | wc -l)
FRONTEND_COUNT=$(ps aux | grep "vite" | grep -v grep | wc -l)
echo "   Backend: $BACKEND_COUNT process(es)"
echo "   Frontend: $FRONTEND_COUNT process(es)"
echo ""

# Check dependencies
echo "📦 Dependencies:"
if [ -d "backend/node_modules" ]; then
    echo "   ✅ Backend dependencies installed"
else
    echo "   ❌ Backend dependencies missing"
    echo "      Run: cd backend && npm install"
fi

if [ -d "frontend/node_modules" ]; then
    echo "   ✅ Frontend dependencies installed"
else
    echo "   ❌ Frontend dependencies missing"
    echo "      Run: cd frontend && npm install"
fi
echo ""

echo "═══════════════════════════════════════════════════════"
if curl -s http://localhost:3001/health > /dev/null 2>&1 && curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ PolyVibe is ready!"
    echo "🌐 Open: http://localhost:3000"
else
    echo "⚠️  PolyVibe is not fully running"
    echo "📖 Check README.md for setup instructions"
fi
echo "═══════════════════════════════════════════════════════"

