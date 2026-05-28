# Zero Out Of School System

A full-stack school management system focused on reducing student dropout rates. Features AI-powered parent letter generation for absent students.

## Features

- **Dashboard** — KPI overview (total children, re-enrolled, schools, attendance)
- **Student Management** — Register, view, and edit children
- **Attendance Tracking** — Mark daily attendance (present / absent)
- **AI Parent Letters** — Auto-generates professional letters when a student is absent
  - Smart template engine (works without API key)
  - Optional OpenAI integration for AI-generated letters
  - Preview letters before sending
  - Mock SMS and email sending
  - Bulk generate and send
- **School Management** — Add and track schools
- **Authentication** — JWT-based user registration and login

## Tech Stack

| Layer    | Technology                        |
| -------- | --------------------------------- |
| Frontend | React 18 + Vite + Tailwind CSS    |
| Backend  | Express.js                        |
| Database | SQLite (better-sqlite3)           |
| AI       | OpenAI API (optional) / Templates |

## Getting Started

```bash
# Install dependencies
npm install

# Start both frontend and backend
npm start

# Or run separately:
npm run server   # Backend on http://localhost:4000
npm run dev      # Frontend on http://localhost:5173
```

### Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

| Variable        | Description                                    | Required |
| --------------- | ---------------------------------------------- | -------- |
| `PORT`          | Backend server port (default: 4000)            | No       |
| `JWT_SECRET`    | Secret for JWT token signing                   | Yes      |
| `OPENAI_API_KEY`| OpenAI API key for AI letter generation        | No       |

> Without `OPENAI_API_KEY`, the system uses built-in smart templates that generate varied, context-aware letters.

## AI Parent Letter Flow

1. Teacher/admin marks a student as **absent** via attendance form
2. System automatically generates an AI parent letter
3. Letter is stored in the database with `draft` status
4. Admin can **preview** the letter on the Parent Letters page
5. Admin can **regenerate** with AI if the letter needs changes
6. Admin clicks **Send** to dispatch via SMS/email (mock)
7. Bulk actions available: generate for all absences, send all drafts
