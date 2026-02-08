# Life OS Command Interface - PRD

## Original Problem Statement
Build a "Life OS" - a highly sophisticated, multi-agent analytical application designed as a "command interface" for a high-performance life system. Core philosophy: "calm dominance" through clarity and control.

## Architecture
- **Frontend:** React + Tailwind CSS + Shadcn UI + @nivo charts (radar, sankey, sunburst, line) + react-big-calendar + framer-motion
- **Backend:** FastAPI (Python) on port 8001 with /api prefix
- **Database:** MongoDB (planned, currently in-memory mock data)
- **Design:** Dark-mode-only "liquid glass + cyberpunk neon" command interface

## Pages (13 Total)
1. **Command Center** (/) - Overview dashboard with radar chart, sparkline stats, system status
2. **Finance Terminal** (/finance) - Bloomberg-style with Sankey flow, Kanban drill-down, trend lines
3. **Habits Pressure Grid** (/habits) - Cyberpunk with radar, sunburst charts, pressure cells
4. **Startups Operations Room** (/startups) - Military-style with TAM/SAM/SOM, MRR/ARR, moat analysis, editable stage dropdown
5. **Work** (/work) - KPIs, career trajectory, skill radar, job recommendations
6. **Projects** (/projects) - Project cards, task management, sunburst charts
7. **Calendar** (/calendar) - react-big-calendar with month/week/day views
8. **Learning** (/learning) - Category tabs (Languages/Music/Coding/Subjects), progress radar, API-backed for Google Sheets MCP sync
9. **Marketing** (/marketing) - Social media content pipeline: 6-column table (Sr No, Media with fullscreen viewer, Caption, Platform multi-select, Approval workflow, Date picker). n8n placeholder for 24/7 content generation & posting
10. **Clones** (/clones) - AI agent management with roles and performance tracking
11. **Intel** (/recommendations) - Recommendation engine with accept/reject
12. **Council** (/council) - Decision logs with approve/reject, override tracking
13. **Settings** (/settings) - System modes, distress level, integration grid

## What's Been Implemented (Completed)
- [2025-02-08] Full visual overhaul with "liquid glass + cyberpunk neon" aesthetic
- [2025-02-08] All 12 pages loading with @nivo data visualizations
- [2025-02-08] Backend: 45/45 API endpoints tested and passing (in-memory mock data)
- [2025-02-08] Consistent color theme across all pages (migrated from old obsidian/void/success/failure tokens)
- [2025-02-08] Finance Kanban overlay close handler fixed
- [2025-02-08] Removed unused WorkKPIs.jsx
- [2025-02-08] Toned down neon glow on headers/numbers while preserving button glow effects
- [2025-02-08] Learning page now fetches data from backend API (/api/learning) with CRUD + bulk sync endpoint for MCP Google Sheets integration
- [2025-02-08] Startup cards have editable stage dropdown (ideation/validation/building/scaling/pivot/kill) via /api/startups/{id}/status/{status}
- [2025-02-08] Marketing section: 6-column content pipeline table with fullscreen media viewer, platform multi-select, approval workflow (platform prerequisite), date picker scheduling. n8n placeholder endpoints for content sync & posting

## Backend Endpoints (All Working)
- GET/POST/PUT/DELETE /api/finance
- GET/POST/PUT/DELETE /api/habits + POST /api/habits/{id}/log
- GET/POST/PUT/DELETE /api/startups + PUT /api/startups/{id}/decision/{decision} + PUT /api/startups/{id}/status/{status}
- GET/POST/PUT/DELETE /api/work-kpis
- GET/POST/PUT/DELETE /api/tasks + PUT /api/tasks/{id}/status/{status}
- GET/POST/DELETE /api/projects
- GET/POST/DELETE /api/clones + PUT /api/clones/{id}/toggle
- GET/POST /api/recommendations + PUT /api/recommendations/{id}/status/{status}
- GET/POST /api/council-logs + PUT /api/council-logs/{id}/decision/{decision}
- GET/POST/DELETE /api/webhooks
- GET /api/dashboard/overview
- GET /api/system/state + PUT /api/system/mode/{mode} + PUT /api/system/distress/{level}
- GET/POST/PUT/DELETE /api/learning + POST /api/learning/sync (bulk MCP sync)
- GET/POST/PUT/DELETE /api/marketing + POST /api/marketing/sync (n8n content sync)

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
