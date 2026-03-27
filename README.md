# 🧠 AI Notes Organizer

A production-ready, full-stack intelligent notes application with AI-powered tagging, summarization, and smart search — built with Next.js, Express, MongoDB, and Groq.

---

## ✨ Features

| Feature | Description |
|---|---|
| 📝 **CRUD Notes** | Create, read, update, delete with rich UI |
| 🏷️ **Auto Tagging** | Groq AI generates 5 relevant tags per note |
| 📄 **Summarization** | 2–3 bullet AI summary stored in DB |
| 🔍 **Smart Search** | Basic (MongoDB text) + AI (Groq ranking) modes |
| 🎨 **Color Labels** | 7 color options for visual organization |
| 📌 **Pinning** | Pin important notes to the top |
| 🌙 **Dark Mode** | Full dark/light theme with persistence |
| 🔐 **JWT Auth** | Secure signup/login with bcrypt |
| 📁 **Categories** | Organize notes with custom categories |
| ♻️ **AI Regeneration** | Re-run AI on any note on demand |

---

## 🏗️ Tech Stack

**Frontend:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Axios

**Backend:** Node.js · Express · MongoDB · Mongoose

**AI:** Groq API (llama3-70b-8192 + llama3-8b-8192)

**Auth:** JWT + bcryptjs

---

## 📁 Project Structure

```
ai-notes-organizer/
├── server/                        # Express backend
│   ├── index.js                   # Entry point
│   ├── models/
│   │   ├── User.js                # User schema
│   │   └── Note.js                # Note schema (text index)
│   ├── controllers/
│   │   ├── authController.js      # Signup, login, profile
│   │   └── notesController.js     # Full CRUD + AI triggers
│   ├── routes/
│   │   ├── auth.js
│   │   └── notes.js
│   ├── services/
│   │   └── groqService.js         # All AI functions
│   ├── middleware/
│   │   ├── authenticate.js        # JWT guard
│   │   ├── errorHandler.js        # Global error handler
│   │   └── validators.js          # Input validation
│   └── utils/
│       ├── db.js                  # MongoDB connection
│       ├── jwt.js                 # Token helpers
│       └── response.js            # Response helpers
│
└── client/                        # Next.js frontend
    ├── app/
    │   ├── auth/
    │   │   ├── login/page.tsx
    │   │   └── signup/page.tsx
    │   └── dashboard/
    │       ├── page.tsx           # Notes grid
    │       ├── search/page.tsx    # Smart search
    │       └── notes/
    │           ├── new/page.tsx
    │           └── [id]/
    │               ├── page.tsx   # Note detail
    │               └── edit/page.tsx
    ├── components/
    │   ├── layout/
    │   │   ├── Sidebar.tsx
    │   │   └── TopBar.tsx
    │   ├── notes/
    │   │   ├── NoteCard.tsx
    │   │   ├── NoteForm.tsx
    │   │   ├── FilterBar.tsx
    │   │   └── StatsBar.tsx
    │   └── ui/
    │       ├── ColorPicker.tsx
    │       ├── EmptyState.tsx
    │       └── Loading.tsx
    ├── lib/
    │   ├── apiClient.ts           # Axios + interceptors
    │   ├── authContext.tsx        # Global auth state
    │   ├── themeContext.tsx       # Dark mode
    │   └── utils.ts              # Helpers
    ├── services/
    │   ├── authService.ts
    │   └── notesService.ts
    └── types/index.ts             # TypeScript types
```

---

## 🚀 Quick Start

### 1. Prerequisites

- Node.js ≥ 18
- MongoDB (local or Atlas)
- Groq API key → [console.groq.com](https://console.groq.com) (free)

### 2. Clone & Install

```bash
git clone <your-repo>
cd ai-notes-organizer

# Install all dependencies at once
npm run install:all
```

### 3. Configure Environment

**Server** (`server/.env`):
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-notes-organizer
JWT_SECRET=your-super-secret-key-min-32-chars
JWT_EXPIRES_IN=7d
GROQ_API_KEY=gsk_your_key_here
GROQ_MODEL=llama3-70b-8192
CLIENT_URL=http://localhost:3000
```

**Client** (`client/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 4. Run Development

```bash
# Run both server + client in parallel
npm run dev

# Or separately:
npm run dev:server   # Express on :5000
npm run dev:client   # Next.js on :3000
```

Open [http://localhost:3000](http://localhost:3000) → Sign up → Start taking notes!

---

## 🔌 API Reference

### Auth

| Method | Endpoint | Body | Auth |
|---|---|---|---|
| POST | `/api/auth/signup` | `{name, email, password}` | ❌ |
| POST | `/api/auth/login` | `{email, password}` | ❌ |
| GET | `/api/auth/me` | — | ✅ |
| PUT | `/api/auth/preferences` | `{theme}` | ✅ |

### Notes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/notes` | Get all notes (paginated) | ✅ |
| POST | `/api/notes` | Create note (triggers AI) | ✅ |
| GET | `/api/notes/:id` | Get single note | ✅ |
| PUT | `/api/notes/:id` | Update note | ✅ |
| DELETE | `/api/notes/:id` | Delete note | ✅ |
| GET | `/api/notes/search?q=&mode=` | Search (basic\|ai) | ✅ |
| GET | `/api/notes/categories` | List all categories | ✅ |
| POST | `/api/notes/:id/regenerate` | Re-run AI enrichment | ✅ |

**Query params for GET /api/notes:**
- `category` — filter by category
- `page` — page number (default: 1)
- `limit` — items per page (default: 20)
- `sortBy` — `updatedAt` | `createdAt` | `title`
- `order` — `asc` | `desc`
- `pinned` — `true` | `false`

---

## 🤖 AI Architecture

### Non-blocking Enrichment

```
POST /api/notes
  ↓
Create note in MongoDB immediately
  ↓
Return 201 to client ← user sees note right away
  ↓ (async, background)
generateTags() + summarizeNote() in parallel
  ↓
Update note with AI results
```

### Smart Search Flow

```
GET /api/notes/search?mode=ai&q=...
  ↓
MongoDB text search → top 50 candidates
  ↓
Groq rankNotes(query, candidates)
  → Prompt: rank these note indices by relevance
  → Returns sorted indices JSON array
  ↓
Reorder and return to client
```

### Groq Functions

| Function | Model | Purpose |
|---|---|---|
| `generateTags()` | llama3-8b | 5 tags as JSON array |
| `summarizeNote()` | llama3-70b | 2–3 bullet summary |
| `generateTitle()` | llama3-8b | Auto title from content |
| `rankNotes()` | llama3-8b | Reorder by search relevance |

---

## 🔒 Security

- Passwords hashed with **bcrypt** (12 rounds)
- JWT tokens expire in **7 days**
- **Helmet.js** sets security headers
- **CORS** restricted to client origin
- **Rate limiting**: 100 req / 15 min
- Passwords never returned in responses (`select: false`)
- Input sanitization with **express-validator**
- MongoDB ObjectId validation

---

## 🚢 Deployment

### Backend (Railway / Render / Fly.io)

```bash
# Set environment variables in your platform dashboard
# Then deploy with:
git push
```

### Frontend (Vercel)

```bash
cd client
vercel --prod
# Set NEXT_PUBLIC_API_URL to your deployed backend URL
```

### MongoDB Atlas

1. Create free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Whitelist your server IP
3. Update `MONGODB_URI` in server `.env`

---

## 📸 Screenshots

**Dashboard** — Card grid with AI tags and summaries  
**Note Detail** — Full content with AI summary panel  
**Smart Search** — Basic/AI toggle with live debounced search  
**Auth** — Split-panel login/signup with password strength  

---

## 🛣️ Roadmap

- [ ] Note sharing / public links
- [ ] Export to Markdown / PDF
- [ ] AI Q&A on individual notes
- [ ] Embedding-based semantic search
- [ ] Note templates
- [ ] Collaborative editing

---

## 📄 License

MIT — feel free to use this as a portfolio project or starting point.
