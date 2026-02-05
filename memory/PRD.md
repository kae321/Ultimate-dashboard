# Life OS Command Interface - PRD

## Original Problem Statement
Build a Fortune 50-grade "Life OS" dashboard - a command interface for a high-performance life system. Design and generate a complete, governed, multi-agent analytical application with:
- Finance, Habit/Life Improvement, Startup Creation, Work Optimization
- Recommendation Engine, Personal Assistance, Personal Clones
- Project/Portfolio Management
- Multi-agent council governance logic
- n8n webhook integration for all external services

## Architecture
- **Frontend**: React + Tailwind CSS (Dark mode only)
- **Backend**: FastAPI + MongoDB
- **Integrations**: n8n webhook-based (Google Sheets, Notion, ClickUp, Calendar, Drive)
- **AI Agents**: Prepared for n8n workflow integration

## User Personas
1. **High-Performance Individual**: Seeks systematic life optimization through data-driven governance
2. **Startup Founder**: Needs GO/NO-GO decision frameworks
3. **Knowledge Worker**: Requires KPI tracking and task management

## Core Requirements (Static)
- Dark mode only (matte blacks, no pure white)
- Time pressure always visible
- Bloomberg-style finance terminal
- Cyberpunk habit pressure grid
- Military ops startup dashboard
- Minimalist executive work KPIs
- Council governance with approval workflows
- Live/Brutal/Simulation mode toggles
- Distress detection system

## What's Been Implemented (Jan 2026)

### Backend API (FastAPI)
- [x] System state management (mode, distress level)
- [x] Dashboard overview aggregation
- [x] Finance CRUD (assets, liabilities, income, expenses)
- [x] Habits CRUD with streak tracking
- [x] Startups CRUD with GO/NO-GO decisions
- [x] Work KPIs CRUD with deviation tracking
- [x] Tasks CRUD with status management
- [x] Projects CRUD
- [x] Personal Clones CRUD with toggle
- [x] Recommendations CRUD
- [x] Council Logs CRUD with approval workflow
- [x] Webhooks CRUD for n8n integration

### Frontend Pages
- [x] Command Center/Overview - Critical metrics, time pressure, deviations
- [x] Finance Terminal - Bloomberg-style dense tables
- [x] Habits Pressure Grid - Cyberpunk aesthetic with streaks
- [x] Startups Operations Room - Military GO/NO-GO matrix
- [x] Work KPIs Dashboard - Minimalist executive style
- [x] Projects Management - Tasks and project tracking
- [x] Personal Clones - AI agent management
- [x] Intel/Recommendations - AI suggestions with accept/reject
- [x] Council Logs - Decision governance
- [x] Settings - System mode control, n8n webhooks

### Design Implementation
- [x] Dark theme (void black #050505, obsidian #0A0A0A)
- [x] Barlow Condensed headings, IBM Plex Sans body, JetBrains Mono data
- [x] Terminal yellow accents, red failures, amber warnings
- [x] Grid background pattern
- [x] Critical pulse animations
- [x] Sharp corners (no rounded)

## Prioritized Backlog

### P0 - Critical (Next Phase)
1. Actual n8n workflow JSON generation
2. Google Sheets integration via webhooks
3. AI Council logic implementation
4. Live mode activation with real calendar writes

### P1 - High Priority
1. Notion integration for soft memory
2. ClickUp integration for task sync
3. Activity tracking (Rize, Blizit) integration
4. Distress detection automation
5. Brutal mode enforcement rules

### P2 - Medium Priority
1. Google Drive document storage
2. Historical trend charts
3. AI recommendation engine
4. Clone performance analytics
5. Council voting system

### P3 - Lower Priority
1. Mobile responsive refinements
2. Export to GitHub automation
3. Firebase deployment configuration
4. Antigravity reconstruction specs

## Next Tasks
1. Implement n8n workflow JSON generation for each integration
2. Add real-time data sync with Google Sheets
3. Build AI council decision logic with LLM integration
4. Create Live Mode activation protocol with safety checks
5. Implement distress detection based on behavioral signals
