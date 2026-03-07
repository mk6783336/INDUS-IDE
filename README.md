# 🌊 Indus IDE

**Where Code Begins.**

A browser-based cloud IDE with real terminal, 4 free AI models, Docker containers, and one-click deployment.

## Quick Start

### Prerequisites
- Node.js 20+
- Ollama (for AI models)
- Docker Desktop (optional, for container features)

### AI Setup (Ollama — Free, Local)

```bash
# 1. Install Ollama
# Windows: Download from https://ollama.com/download
# Mac: brew install ollama
# Linux: curl -fsSL https://ollama.com/install.sh | sh

# 2. Pull the 4 free models
ollama pull qwen2.5-coder:7b
ollama pull deepseek-coder-v2:lite
ollama pull codestral
ollama pull llama3.1:8b

# 3. Ollama runs automatically on port 11434
# Verify: curl http://localhost:11434
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

### Backend

```bash
cd backend
npm install
cp .env.example .env  # Edit with your Supabase credentials
node server.js
# Runs at http://localhost:4000
```

### Docker (Optional — for real containers)

```bash
# Build the base user image
cd docker
docker build -f Dockerfile.user -t indus-base:latest .

# Or use docker-compose for full stack
docker-compose up
```

## Architecture

```
Browser → Nginx → Node.js Backend → Ollama (AI)
                                   → Docker (Containers)
                                   → Supabase (Auth/DB)
```

## AI Models (All Free, All Local via Ollama)

| Model | Ollama ID | Best For |
|-------|-----------|----------|
| ⚡ Qwen Coder | `qwen2.5-coder:7b` | Fast coding help |
| 🧠 DeepSeek Coder | `deepseek-coder-v2:lite` | Smart analysis |
| 💻 Codestral | `codestral` | Code generation |
| 💬 Llama 3.1 | `llama3.1:8b` | General purpose |

No API keys. No costs. Everything runs on your machine.

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Editor**: Monaco Editor (VS Code engine)
- **Terminal**: Xterm.js + Socket.io
- **Backend**: Node.js + Express
- **AI**: Ollama (local inference)
- **Auth**: Supabase
- **Containers**: Docker
- **Proxy**: Nginx

---

**Indus IDE** — The Indus Valley built the world's first civilization. Now it builds software.
