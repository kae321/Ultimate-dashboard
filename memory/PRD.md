# Life OS Command Interface - PRD

## Original Problem Statement
Build a "Life OS" - a highly sophisticated, multi-agent analytical application designed as a "command interface" for a high-performance life system. Core philosophy: "calm dominance" through clarity and control.

## Architecture
- **Frontend:** React + Tailwind CSS + Shadcn UI + @nivo charts (radar, sankey, sunburst, line) + react-big-calendar + framer-motion
- **Backend:** FastAPI (Python) on port 8001 with /api prefix
- **Database:** MongoDB (planned, currently in-memory mock data)
- **Design:** Dark-mode-only "liquid glass + cyberpunk neon" command interface

## Pages (12 Total)
1. **Command Center** (/) - Overview dashboard with radar chart, sparkline stats, system status
2. **Finance Terminal** (/finance) - Bloomberg-style with Sankey flow, Kanban drill-down, trend lines
3. **Habits Pressure Grid** (/habits) - Cyberpunk with radar, sunburst charts, pressure cells
4. **Startups Operations Room** (/startups) - Military-style with TAM/SAM/SOM, MRR/ARR, moat analysis
5. **Work** (/work) - KPIs, career trajectory, skill radar, job recommendations
6. **Projects** (/projects) - Project cards, task management, sunburst charts
7. **Calendar** (/calendar) - react-big-calendar with month/week/day views
8. **Learning** (/learning) - Category tabs (Languages/Music/Coding/Subjects), progress radar
9. **Clones** (/clones) - AI agent management with roles and performance tracking
10. **Intel** (/recommendations) - Recommendation engine with accept/reject
11. **Council** (/council) - Decision logs with approve/reject, override tracking
12. **Settings** (/settings) - System modes, distress level, integration grid

## What's Been Implemented (Completed)
- [2025-02-08] Full visual overhaul with "liquid glass + cyberpunk neon" aesthetic
- [2025-02-08] All 12 pages loading with @nivo data visualizations
- [2025-02-08] Backend: 45/45 API endpoints tested and passing (in-memory mock data)
- [2025-02-08] Consistent color theme across all pages (migrated from old obsidian/void/success/failure tokens)
- [2025-02-08] Finance Kanban overlay close handler fixed
- [2025-02-08] Removed unused WorkKPIs.jsx

## Backend Endpoints (All Working)
- GET/POST/PUT/DELETE /api/finance
- GET/POST/PUT/DELETE /api/habits + POST /api/habits/{id}/log
- GET/POST/PUT/DELETE /api/startups + PUT /api/startups/{id}/decision/{decision}
- GET/POST/PUT/DELETE /api/work-kpis
- GET/POST/PUT/DELETE /api/tasks + PUT /api/tasks/{id}/status/{status}
- GET/POST/DELETE /api/projects
- GET/POST/DELETE /api/clones + PUT /api/clones/{id}/toggle
- GET/POST /api/recommendations + PUT /api/recommendations/{id}/status/{status}
- GET/POST /api/council-logs + PUT /api/council-logs/{id}/decision/{decision}
- GET/POST/DELETE /api/webhooks
- GET /api/dashboard/overview
- GET /api/system/state + PUT /api/system/mode/{mode} + PUT /api/system/distress/{level}

## Backlog (Prioritized)
### P1 - Backend Data Alignment
- Update backend endpoints to serve data matching new frontend components
- Connect to MongoDB, replace in-memory mock data with persistent storage

### P2 - System Mode Logic
- Implement Live/Brutal/Simulation/Stability Hold mode effects on UI
- Wire mode switching to affect all domains

### P3 - Future
- n8n webhook architecture for Google Sheets, Notion, ClickUp, Calendar, Drive
- AI Council LLM integration (Emergent LLM key available)
- User distress detection system
- Mobile responsive refinements

### Refactoring
- Break server.py into modular route files by domain
- Break large frontend pages into smaller reusable components
