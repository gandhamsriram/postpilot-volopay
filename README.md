# PostPilot

**Plan Smarter. Publish Better.**

PostPilot is a full-stack Social Media Content Management SaaS platform built for businesses and content creators to create, manage, edit, schedule, and publish social media posts across Instagram, Facebook, LinkedIn, and X — with native **Claude integration via Model Context Protocol (MCP)**.

---

## Architecture Overview

1. **Frontend (`frontend/`)**: React + Vite + Tailwind CSS + Lucide React + Recharts
   - Linear/Buffer/Notion-inspired workspace communicating with the Express API via `/api` proxy.
2. **Backend (`backend/`)**: Node.js + Express.js + MongoDB (Mongoose) + JWT + bcrypt
   - RESTful API for posts, schedules, social accounts, analytics, settings, and authentication.
   - Collections: `Users`, `Posts`, `SocialAccounts`, `ScheduledPosts`, `PublishingHistory`.
3. **MCP Server (`mcp-server/`)**: Official TypeScript MCP SDK (`@modelcontextprotocol/sdk`) + Zod over `stdio`
   - Connects directly to the Express REST API (`POSTPILOT_API_URL`) so Claude Desktop can create, read, update, schedule, and delete posts in MongoDB without embedding any external AI API keys in PostPilot.

---

## Live Vercel Deployments

| Service | Production URL | Connected To |
| :--- | :--- | :--- |
| **Frontend (React + Vite)** | https://postpilot-frontend-xi.vercel.app | `VITE_API_URL=https://postpilot-backend-rho.vercel.app/api` |
| **Backend (Express + MongoDB Atlas)** | https://postpilot-backend-rho.vercel.app | `CORS_ORIGIN=https://postpilot-frontend-xi.vercel.app` |
| **MCP Server (Streamable HTTP)** | https://postpilot-mcp-server.vercel.app/api/mcp | `POSTPILOT_API_URL=https://postpilot-backend-rho.vercel.app/api` |

---

## Quick Start (Local Development)

### 1. Start the Backend (`http://localhost:5000`)

Ensure MongoDB is running locally on `127.0.0.1:27017` (or set `MONGODB_URI` in `backend/.env`).

```bash
cd backend
npm install
npm start
```

### 2. Start the Frontend (`http://localhost:5173`)

```bash
cd frontend
npm install
npm run dev
```

---

## Claude Desktop MCP Setup

### 1. Build the TypeScript MCP Server

```bash
cd mcp-server
npm install
npm run build
```

### 2. Configure Claude Desktop

Open your Claude Desktop configuration file:
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`

Add the `postpilot` server entry (see [claude_desktop_config.example.json](file:///e:/volopay/mcp-server/claude_desktop_config.example.json)):

```json
{
  "mcpServers": {
    "postpilot": {
      "command": "node",
      "args": ["E:/volopay/mcp-server/dist/index.js"],
      "env": {
        "POSTPILOT_API_URL": "https://postpilot-backend-rho.vercel.app/api"
      }
    }
  }
}
```

- **Production HTTP MCP Endpoint (Streamable HTTP)**: `https://postpilot-mcp-server.vercel.app/api/mcp`
- For local-only development, set `POSTPILOT_API_URL` to `http://localhost:5000/api`.

### 3. Restart Claude Desktop

Restart Claude Desktop completely. You will see **9 PostPilot tools** available in Claude's tool menu:

| Tool | Description |
| :--- | :--- |
| `create_post` | Create a new post (`Draft`, `Scheduled`, or `Published`) |
| `get_all_posts` | List posts with optional `status`, `platform`, or `search` filters |
| `get_post` | Fetch a single post by MongoDB ID |
| `update_post` | Update title, caption, platforms, hashtags, imageUrl, status, or scheduledDate |
| `delete_post` | Delete a post from PostPilot and MongoDB |
| `schedule_post` | Schedule or reschedule a post for an ISO-8601 datetime |
| `get_scheduled_posts` | List all currently scheduled posts |
| `get_analytics` | Retrieve dashboard & platform-wise analytics from MongoDB |
| `get_connected_accounts` | List Instagram, Facebook, LinkedIn, and X connection statuses |

### 4. Example Prompts for Claude
- *"Check my PostPilot analytics and tell me which platform has the most posts."*
- *"Create a LinkedIn and X draft in PostPilot announcing our v2.0 release with hashtags #SaaS #PostPilot."*
- *"Schedule that draft for tomorrow at 10:00 AM UTC."*
- *"Show all scheduled posts in PostPilot."*

---

## Testing the MCP Server

With the backend and frontend running:

```bash
cd mcp-server
npm test
```
