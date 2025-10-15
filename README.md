# 🎵 PolyVibe

A simple, modern web interface for [Qwen Code](https://github.com/QwenLM/qwen-code), making AI-powered code assistance accessible through a browser.

## ✨ Features

- 🌐 **Web-based Interface** - No terminal commands needed
- 💬 **Real-time Streaming** - See responses as they're generated
- 🔄 **WebSocket Connection** - Fast, bidirectional communication
- 🆓 **Qwen OAuth Support** - Free tier with 2,000 requests/day
- 📱 **Responsive Design** - Works on desktop and mobile
- 🎨 **Clean UI** - Modern, intuitive interface

## 🚀 Quick Start

### Prerequisites

- Node.js 20+ installed
- npm or yarn package manager

### Installation & Running

1. **Install Backend Dependencies**
```bash
cd backend
npm install
```

2. **Install Frontend Dependencies**
```bash
cd ../frontend
npm install
```

3. **Start Backend** (Terminal 1)
```bash
cd backend
npm run dev
```

4. **Start Frontend** (Terminal 2)
```bash
cd frontend
npm run dev
```

5. **Open Browser**
```
http://localhost:3000
```

## ⚙️ Configuration

### Qwen OAuth (Default - Free)

No configuration needed! The system will authenticate automatically on first use.

### Custom API (Optional)

Create `backend/.env`:

```bash
OPENAI_API_KEY=your-api-key
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini
PORT=3001
```

## 📖 Usage

1. Wait for "🟢 Connected" status
2. Type your question in the text area
3. Press Enter or click "📤 Send"
4. Watch the AI response stream in real-time

### Example Prompts

```
Explain how async/await works in JavaScript
```

```
Write a Python function to calculate factorial
```

```
What's the difference between var, let, and const?
```

## 🏗️ Architecture

```
Frontend (React + Vite)  ←─ WebSocket ─→  Backend (Node.js)  ─→  Qwen Code  ─→  AI
    :3000                                      :3001
```

## 📁 Project Structure

```
Polyvibe/
├── backend/
│   ├── server.js           # Backend server
│   ├── package.json        # Dependencies
│   └── .env               # Configuration (optional)
│
├── frontend/
│   ├── index.html         # HTML entry
│   ├── main.jsx           # React app
│   ├── style.css          # Styling
│   ├── vite.config.js     # Vite config
│   └── package.json       # Dependencies
│
├── .gitignore             # Git ignore rules
├── start.sh               # Start both servers
├── check-status.sh        # Check server status
└── README.md              # This file
```

## 🔧 Development

### Check Status
```bash
./check-status.sh
```

### Stop Servers
```bash
pkill -f "node server.js"
pkill -f "vite"
```

## 🐛 Troubleshooting

### Backend won't start
```bash
cd backend
npm install
npm run dev
```

### Frontend won't start
```bash
cd frontend
npm install
npm run dev
```

### Can't connect
1. Ensure backend is running: `curl http://localhost:3001/health`
2. Check browser console (F12) for errors
3. Refresh the page

## 📄 License

This project wraps [Qwen Code](https://github.com/QwenLM/qwen-code), adapted from [Google Gemini CLI](https://github.com/google-gemini/gemini-cli).

## 🙏 Acknowledgments

- [Qwen Code](https://github.com/QwenLM/qwen-code) - The underlying AI assistant
- [Google Gemini CLI](https://github.com/google-gemini/gemini-cli) - Original project base

---

**Built for developers who prefer browsers over terminals** ❤️
