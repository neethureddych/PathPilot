# PathPilot — AI-Powered Career OS

PathPilot is a full-stack React + Vite web application powered by the **Google Gemini API** through a secure **Vercel Serverless API** endpoint. Built for students, it turns a quick onboarding profile into an interactive Career Operating System with AI career discovery, structured learning roadmaps, Beginner/Intermediate/Advanced projects, verified opportunity portals, and a context-aware AI Career Agent.

## Key Features

1. **Student Onboarding**
   - Captures Name, Education Level, Branch/Stream, Current Year, Interests, Existing Skills, Career Goal, and Daily Study Hours.
   - Includes a one-click **Load Demo Student Journey** ("Aarav Sharma") so evaluators can explore immediately.
2. **AI Career Discovery (`/api/gemini` -> `discover_careers`)**
   - Uses Google Gemini structured JSON output to analyze the student's profile and recommend 4 tailored career paths with fit scores, explanations, skill gaps, and readiness timelines.
3. **Personalized Roadmap (`/api/gemini` -> `generate_roadmap`)**
   - Generates Skills to Learn, Learning Resources, Recommended Certifications, Weekly Milestones, Practical Assignments, and Career Milestones.
   - Interactive checkboxes persist progress to `localStorage` and update the Dashboard live.
4. **Learn & Build (`/api/gemini` -> `generate_projects`)**
   - Recommends Beginner, Intermediate, and Advanced projects tailored to the student's stack, with checkable implementation tasks and learning-outcome modals.
5. **Opportunity Discovery**
   - Filterable cards across Hackathons, Internships, Scholarships, and Coding Competitions.
   - Explicitly separates **`Verified Official Portal`** links (linking to real official portals with no fabricated deadlines) from **`Sample / Demo Opportunity`** cards.
6. **AI Career Agent (`/api/gemini` -> `career_agent`)**
   - Conversational mentor synced with the student's saved profile, roadmap progress, and active projects.
   - Supports one-click **Identify Missing Skills**, **Suggest Next Best Action**, and **Generate Weekly Action Plan** (with one-click sync to Dashboard Weekly Goals).
7. **Career OS Dashboard**
   - Live overview of Career Goal, Overall Progress ring, Skills Completed, Projects Completed, Weekly Goals, Saved Opportunities, and Next Recommended Action.

## Tech Stack & Security

- **Frontend:** React 19, Vite 6, JavaScript, Modern CSS (`color-scheme: dark`, `@layer`, native `<dialog>`, `:user-invalid`)
- **Icons:** `lucide-react`
- **AI Backend:** `@google/genai` inside `api/gemini.js` (Vercel Serverless Function)
- **Persistence:** Browser `localStorage` (`pathpilot_career_os_v1`)
- **Security:** `GEMINI_API_KEY` is read **strictly server-side** via `process.env.GEMINI_API_KEY` in `api/gemini.js` and Vite's dev middleware (`vite.config.js`). No API keys are ever bundled into client code or committed to the repository.

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and add your Google Gemini API key:

```bash
cp .env.example .env
```

Edit `.env`:

```env
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

> Get a free API key from [Google AI Studio](https://aistudio.google.com/).

### 3. Run locally

```bash
npm run dev
```

`vite.config.js` automatically mounts `api/gemini.js` at `/api/gemini` during `npm run dev` so the full serverless API works locally out of the box (no separate backend server needed). You can also run with `vercel dev` if using the Vercel CLI.

### 4. Build for production

```bash
npm run build
npm run preview
```

## Deploying to Vercel

1. Push this repository to GitHub / GitLab / Bitbucket (`.env` is gitignored).
2. Import the project in the [Vercel Dashboard](https://vercel.com/new).
3. Under **Project Settings -> Environment Variables**, add:
   - `GEMINI_API_KEY` = your Google Gemini API key
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite` (optional)
4. Deploy. `vercel.json` configures the Vite SPA build (`dist/`) and keeps `/api/*` routed to `api/gemini.js`.

## Project Structure

```text
PathPilot/
├── api/
│   └── gemini.js              # Vercel serverless function for all Gemini AI actions
├── src/
│   ├── components/
│   │   ├── CareerAgentView.jsx
│   │   ├── CareerDiscoveryView.jsx
│   │   ├── DashboardView.jsx
│   │   ├── LoadingState.jsx
│   │   ├── OnboardingView.jsx
│   │   ├── OpportunitiesView.jsx
│   │   ├── ProjectsView.jsx
│   │   ├── RichText.jsx
│   │   └── RoadmapView.jsx
│   ├── data/
│   │   ├── demoJourney.js     # Realistic demo student journey & form presets
│   │   └── opportunities.js   # Verified official portals + clearly labeled sample cards
│   ├── services/
│   │   └── geminiClient.js    # Frontend client for /api/gemini
│   ├── styles/
│   │   ├── components.css
│   │   └── theme.css
│   ├── utils/
│   │   └── storage.js         # LocalStorage persistence & progress calculations
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```
