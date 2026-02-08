from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="Life OS Command Interface API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============== ENUMS ==============
class SystemMode(str, Enum):
    SIMULATION = "simulation"
    LIVE = "live"
    BRUTAL = "brutal"
    STABILITY_HOLD = "stability_hold"

class DistressLevel(str, Enum):
    BASELINE = "level_0"
    STRAIN = "level_1"
    DISTRESS = "level_2"
    INSTABILITY = "level_3"
    CRITICAL = "level_4"

class TaskStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    OVERDUE = "overdue"
    BLOCKED = "blocked"

class CouncilDecision(str, Enum):
    APPROVED = "approved"
    REJECTED = "rejected"
    PENDING = "pending"
    ESCALATED = "escalated"

# ============== MODELS ==============

# System State
class SystemState(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    mode: SystemMode = SystemMode.SIMULATION
    brutal_mode_active: bool = False
    distress_level: DistressLevel = DistressLevel.BASELINE
    live_mode_activated_at: Optional[str] = None
    simulation_hours_completed: float = 0
    last_updated: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Webhook Configuration
class WebhookConfig(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    url: str
    integration_type: str  # google_sheets, notion, clickup, calendar, drive
    is_active: bool = True
    last_triggered: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class WebhookConfigCreate(BaseModel):
    name: str
    url: str
    integration_type: str
    is_active: bool = True

# Finance Models
class FinanceEntry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    category: str  # asset, liability, income, expense
    name: str
    amount: float
    currency: str = "USD"
    risk_level: str = "low"  # low, medium, high, critical
    notes: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class FinanceEntryCreate(BaseModel):
    category: str
    name: str
    amount: float
    currency: str = "USD"
    risk_level: str = "low"
    notes: Optional[str] = None

# Habit Models
class Habit(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    frequency: str = "daily"  # daily, weekly, monthly
    current_streak: int = 0
    best_streak: int = 0
    last_completed: Optional[str] = None
    decay_rate: float = 0.1  # How fast streak decays if missed
    pressure_level: str = "normal"  # low, normal, high, critical
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class HabitCreate(BaseModel):
    name: str
    description: Optional[str] = None
    frequency: str = "daily"
    decay_rate: float = 0.1

class HabitLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    habit_id: str
    completed: bool
    notes: Optional[str] = None
    logged_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Startup Models
class Startup(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    status: str = "ideation"  # ideation, validation, building, scaling, pivot, kill
    go_no_go: str = "pending"  # go, no_go, pending
    kpi_score: float = 0
    burn_rate: float = 0
    runway_months: float = 0
    ai_recommendation: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class StartupCreate(BaseModel):
    name: str
    description: Optional[str] = None
    status: str = "ideation"
    burn_rate: float = 0
    runway_months: float = 0

# Work KPI Models
class WorkKPI(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    metric_name: str
    current_value: float
    target_value: float
    unit: str = "count"
    category: str  # output, visibility, leverage
    trend: str = "stable"  # up, down, stable
    deviation_percentage: float = 0
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class WorkKPICreate(BaseModel):
    metric_name: str
    current_value: float
    target_value: float
    unit: str = "count"
    category: str

# Task/Project Models
class Task(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: Optional[str] = None
    project_id: Optional[str] = None
    status: TaskStatus = TaskStatus.PENDING
    priority: str = "medium"  # low, medium, high, critical
    due_date: Optional[str] = None
    estimated_hours: float = 1
    actual_hours: float = 0
    assigned_to: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    project_id: Optional[str] = None
    priority: str = "medium"
    due_date: Optional[str] = None
    estimated_hours: float = 1

class Project(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    status: str = "active"  # active, completed, on_hold, cancelled
    progress_percentage: float = 0
    health_score: float = 100
    start_date: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    target_end_date: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None
    target_end_date: Optional[str] = None

# Council Decision Log
class CouncilLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    council_type: str  # domain, meta, chief_of_staff
    domain: Optional[str] = None  # finance, habits, startup, work
    decision: CouncilDecision
    proposal: str
    rationale: str
    votes: Dict[str, str] = {}
    roi_impact: Optional[float] = None
    user_override: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Clone/Agent Models
class PersonalClone(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    role: str  # behavioral_analyst, task_optimizer, schedule_guardian, etc.
    description: Optional[str] = None
    is_active: bool = True
    last_action: Optional[str] = None
    last_action_at: Optional[str] = None
    performance_score: float = 100
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class CloneCreate(BaseModel):
    name: str
    role: str
    description: Optional[str] = None

# Recommendation Model
class Recommendation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    domain: str
    title: str
    description: str
    priority: str = "medium"
    roi_estimate: float = 0
    status: str = "pending"  # pending, accepted, rejected, implemented
    source: str = "ai"  # ai, council, user
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Learning Models
class LearningItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    category: str  # languages, music, coding, subjects
    name: str
    description: Optional[str] = None
    progress: float = 0
    lessons: int = 0
    hours: float = 0
    streak: int = 0
    source: str = "manual"  # manual, google_sheets
    sheet_row_id: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class LearningItemCreate(BaseModel):
    category: str
    name: str
    description: Optional[str] = None
    progress: float = 0
    lessons: int = 0
    hours: float = 0
    streak: int = 0
    source: str = "manual"
    sheet_row_id: Optional[str] = None

# Marketing Models
class MarketingPost(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    sr_no: int = 0
    media_url: str = ""
    media_type: str = "image"  # image, video
    caption: str = ""
    platforms: List[str] = Field(default_factory=list)
    approval_status: str = "-"  # -, Approved, Not Approved
    rejection_date: Optional[str] = None
    scheduled_date: Optional[str] = None
    n8n_posted: bool = False
    sheet_row_id: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class MarketingPostCreate(BaseModel):
    media_url: str = ""
    media_type: str = "image"
    caption: str = ""
    platforms: List[str] = Field(default_factory=list)
    sheet_row_id: Optional[str] = None

class MarketingPostUpdate(BaseModel):
    platforms: Optional[List[str]] = None
    approval_status: Optional[str] = None
    scheduled_date: Optional[str] = None

# Dashboard Overview
class DashboardOverview(BaseModel):
    total_assets: float = 0
    total_liabilities: float = 0
    net_worth: float = 0
    habits_streak_avg: float = 0
    habits_at_risk: int = 0
    active_startups: int = 0
    startups_needing_attention: int = 0
    work_kpi_score: float = 0
    tasks_overdue: int = 0
    tasks_today: int = 0
    hours_remaining_today: float = 0
    distress_level: str = "baseline"
    system_mode: str = "simulation"
    critical_deviations: int = 0
    pending_council_decisions: int = 0

# ============== ENDPOINTS ==============

# Root
@api_router.get("/")
async def root():
    return {"message": "Life OS Command Interface API", "status": "operational"}

# System State
@api_router.get("/system/state", response_model=SystemState)
async def get_system_state():
    state = await db.system_state.find_one({}, {"_id": 0})
    if not state:
        default_state = SystemState()
        await db.system_state.insert_one(default_state.model_dump())
        return default_state
    return SystemState(**state)

@api_router.put("/system/mode/{mode}")
async def update_system_mode(mode: SystemMode):
    now = datetime.now(timezone.utc).isoformat()
    update_data = {"mode": mode.value, "last_updated": now}
    if mode == SystemMode.LIVE:
        update_data["live_mode_activated_at"] = now
    elif mode == SystemMode.BRUTAL:
        update_data["brutal_mode_active"] = True
    elif mode == SystemMode.SIMULATION:
        update_data["brutal_mode_active"] = False
    
    await db.system_state.update_one({}, {"$set": update_data}, upsert=True)
    return {"message": f"System mode updated to {mode.value}", "mode": mode.value}

@api_router.put("/system/distress/{level}")
async def update_distress_level(level: DistressLevel):
    await db.system_state.update_one(
        {}, 
        {"$set": {"distress_level": level.value, "last_updated": datetime.now(timezone.utc).isoformat()}},
        upsert=True
    )
    return {"message": f"Distress level updated to {level.value}"}

# Dashboard Overview
@api_router.get("/dashboard/overview", response_model=DashboardOverview)
async def get_dashboard_overview():
    # Finance aggregation
    finance_entries = await db.finance.find({}, {"_id": 0}).to_list(1000)
    total_assets = sum(e.get("amount", 0) for e in finance_entries if e.get("category") == "asset")
    total_liabilities = sum(e.get("amount", 0) for e in finance_entries if e.get("category") == "liability")
    
    # Habits aggregation
    habits = await db.habits.find({}, {"_id": 0}).to_list(1000)
    streaks = [h.get("current_streak", 0) for h in habits]
    habits_streak_avg = sum(streaks) / len(streaks) if streaks else 0
    habits_at_risk = sum(1 for h in habits if h.get("pressure_level") in ["high", "critical"])
    
    # Startups
    startups = await db.startups.find({}, {"_id": 0}).to_list(1000)
    active_startups = sum(1 for s in startups if s.get("status") not in ["kill", "pivot"])
    startups_needing_attention = sum(1 for s in startups if s.get("go_no_go") == "pending")
    
    # Work KPIs
    kpis = await db.work_kpis.find({}, {"_id": 0}).to_list(1000)
    kpi_scores = []
    for kpi in kpis:
        if kpi.get("target_value", 0) > 0:
            score = (kpi.get("current_value", 0) / kpi.get("target_value", 1)) * 100
            kpi_scores.append(min(score, 100))
    work_kpi_score = sum(kpi_scores) / len(kpi_scores) if kpi_scores else 0
    
    # Tasks
    tasks = await db.tasks.find({}, {"_id": 0}).to_list(1000)
    now = datetime.now(timezone.utc)
    tasks_overdue = sum(1 for t in tasks if t.get("status") == "overdue")
    tasks_today = sum(1 for t in tasks if t.get("status") in ["pending", "in_progress"])
    
    # Calculate hours remaining today (assuming 18-hour work ceiling)
    current_hour = now.hour
    hours_remaining = max(0, 24 - current_hour)
    
    # System state
    state = await db.system_state.find_one({}, {"_id": 0})
    system_mode = state.get("mode", "simulation") if state else "simulation"
    distress_level = state.get("distress_level", "baseline") if state else "baseline"
    
    # Council decisions pending
    pending_decisions = await db.council_logs.count_documents({"decision": "pending"})
    
    # Critical deviations (KPIs below 70%)
    critical_deviations = sum(1 for kpi in kpis if kpi.get("deviation_percentage", 0) < -30)
    
    return DashboardOverview(
        total_assets=total_assets,
        total_liabilities=total_liabilities,
        net_worth=total_assets - total_liabilities,
        habits_streak_avg=habits_streak_avg,
        habits_at_risk=habits_at_risk,
        active_startups=active_startups,
        startups_needing_attention=startups_needing_attention,
        work_kpi_score=work_kpi_score,
        tasks_overdue=tasks_overdue,
        tasks_today=tasks_today,
        hours_remaining_today=hours_remaining,
        distress_level=distress_level,
        system_mode=system_mode,
        critical_deviations=critical_deviations,
        pending_council_decisions=pending_decisions
    )

# Webhook Configuration
@api_router.get("/webhooks", response_model=List[WebhookConfig])
async def get_webhooks():
    webhooks = await db.webhooks.find({}, {"_id": 0}).to_list(100)
    return [WebhookConfig(**w) for w in webhooks]

@api_router.post("/webhooks", response_model=WebhookConfig)
async def create_webhook(config: WebhookConfigCreate):
    webhook = WebhookConfig(**config.model_dump())
    await db.webhooks.insert_one(webhook.model_dump())
    return webhook

@api_router.put("/webhooks/{webhook_id}")
async def update_webhook(webhook_id: str, config: WebhookConfigCreate):
    result = await db.webhooks.update_one(
        {"id": webhook_id},
        {"$set": config.model_dump()}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Webhook not found")
    return {"message": "Webhook updated"}

@api_router.delete("/webhooks/{webhook_id}")
async def delete_webhook(webhook_id: str):
    result = await db.webhooks.delete_one({"id": webhook_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Webhook not found")
    return {"message": "Webhook deleted"}

# Finance Endpoints
@api_router.get("/finance", response_model=List[FinanceEntry])
async def get_finance_entries():
    entries = await db.finance.find({}, {"_id": 0}).to_list(1000)
    return [FinanceEntry(**e) for e in entries]

@api_router.post("/finance", response_model=FinanceEntry)
async def create_finance_entry(entry: FinanceEntryCreate):
    finance_entry = FinanceEntry(**entry.model_dump())
    await db.finance.insert_one(finance_entry.model_dump())
    return finance_entry

@api_router.put("/finance/{entry_id}")
async def update_finance_entry(entry_id: str, entry: FinanceEntryCreate):
    update_data = entry.model_dump()
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.finance.update_one({"id": entry_id}, {"$set": update_data})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Finance entry not found")
    return {"message": "Finance entry updated"}

@api_router.delete("/finance/{entry_id}")
async def delete_finance_entry(entry_id: str):
    result = await db.finance.delete_one({"id": entry_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Finance entry not found")
    return {"message": "Finance entry deleted"}

# Habits Endpoints
@api_router.get("/habits", response_model=List[Habit])
async def get_habits():
    habits = await db.habits.find({}, {"_id": 0}).to_list(1000)
    return [Habit(**h) for h in habits]

@api_router.post("/habits", response_model=Habit)
async def create_habit(habit: HabitCreate):
    new_habit = Habit(**habit.model_dump())
    await db.habits.insert_one(new_habit.model_dump())
    return new_habit

@api_router.put("/habits/{habit_id}")
async def update_habit(habit_id: str, habit: HabitCreate):
    result = await db.habits.update_one({"id": habit_id}, {"$set": habit.model_dump()})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Habit not found")
    return {"message": "Habit updated"}

@api_router.post("/habits/{habit_id}/log")
async def log_habit_completion(habit_id: str, completed: bool = True, notes: str = None):
    habit = await db.habits.find_one({"id": habit_id}, {"_id": 0})
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    
    now = datetime.now(timezone.utc).isoformat()
    log_entry = HabitLog(habit_id=habit_id, completed=completed, notes=notes)
    await db.habit_logs.insert_one(log_entry.model_dump())
    
    if completed:
        new_streak = habit.get("current_streak", 0) + 1
        best_streak = max(habit.get("best_streak", 0), new_streak)
        await db.habits.update_one(
            {"id": habit_id},
            {"$set": {"current_streak": new_streak, "best_streak": best_streak, "last_completed": now}}
        )
    else:
        await db.habits.update_one({"id": habit_id}, {"$set": {"current_streak": 0}})
    
    return {"message": "Habit logged", "completed": completed}

@api_router.delete("/habits/{habit_id}")
async def delete_habit(habit_id: str):
    result = await db.habits.delete_one({"id": habit_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Habit not found")
    return {"message": "Habit deleted"}

# Startups Endpoints
@api_router.get("/startups", response_model=List[Startup])
async def get_startups():
    startups = await db.startups.find({}, {"_id": 0}).to_list(100)
    return [Startup(**s) for s in startups]

@api_router.post("/startups", response_model=Startup)
async def create_startup(startup: StartupCreate):
    new_startup = Startup(**startup.model_dump())
    await db.startups.insert_one(new_startup.model_dump())
    return new_startup

@api_router.put("/startups/{startup_id}")
async def update_startup(startup_id: str, startup: StartupCreate):
    update_data = startup.model_dump()
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.startups.update_one({"id": startup_id}, {"$set": update_data})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Startup not found")
    return {"message": "Startup updated"}

@api_router.put("/startups/{startup_id}/decision/{decision}")
async def update_startup_decision(startup_id: str, decision: str):
    if decision not in ["go", "no_go", "pending", "kill", "pivot", "proceed"]:
        raise HTTPException(status_code=400, detail="Invalid decision")
    result = await db.startups.update_one(
        {"id": startup_id},
        {"$set": {"go_no_go": decision, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Startup not found")
    return {"message": f"Startup decision updated to {decision}"}

@api_router.delete("/startups/{startup_id}")
async def delete_startup(startup_id: str):
    result = await db.startups.delete_one({"id": startup_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Startup not found")
    return {"message": "Startup deleted"}

# Work KPIs Endpoints
@api_router.get("/work-kpis", response_model=List[WorkKPI])
async def get_work_kpis():
    kpis = await db.work_kpis.find({}, {"_id": 0}).to_list(1000)
    return [WorkKPI(**k) for k in kpis]

@api_router.post("/work-kpis", response_model=WorkKPI)
async def create_work_kpi(kpi: WorkKPICreate):
    # Calculate deviation
    deviation = ((kpi.current_value - kpi.target_value) / kpi.target_value * 100) if kpi.target_value > 0 else 0
    trend = "up" if deviation > 0 else "down" if deviation < 0 else "stable"
    
    new_kpi = WorkKPI(**kpi.model_dump(), deviation_percentage=deviation, trend=trend)
    await db.work_kpis.insert_one(new_kpi.model_dump())
    return new_kpi

@api_router.put("/work-kpis/{kpi_id}")
async def update_work_kpi(kpi_id: str, kpi: WorkKPICreate):
    deviation = ((kpi.current_value - kpi.target_value) / kpi.target_value * 100) if kpi.target_value > 0 else 0
    trend = "up" if deviation > 0 else "down" if deviation < 0 else "stable"
    
    update_data = kpi.model_dump()
    update_data["deviation_percentage"] = deviation
    update_data["trend"] = trend
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.work_kpis.update_one({"id": kpi_id}, {"$set": update_data})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="KPI not found")
    return {"message": "KPI updated"}

@api_router.delete("/work-kpis/{kpi_id}")
async def delete_work_kpi(kpi_id: str):
    result = await db.work_kpis.delete_one({"id": kpi_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="KPI not found")
    return {"message": "KPI deleted"}

# Tasks Endpoints
@api_router.get("/tasks", response_model=List[Task])
async def get_tasks():
    tasks = await db.tasks.find({}, {"_id": 0}).to_list(1000)
    return [Task(**t) for t in tasks]

@api_router.post("/tasks", response_model=Task)
async def create_task(task: TaskCreate):
    new_task = Task(**task.model_dump())
    await db.tasks.insert_one(new_task.model_dump())
    return new_task

@api_router.put("/tasks/{task_id}")
async def update_task(task_id: str, task: TaskCreate):
    update_data = task.model_dump()
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.tasks.update_one({"id": task_id}, {"$set": update_data})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task updated"}

@api_router.put("/tasks/{task_id}/status/{status}")
async def update_task_status(task_id: str, status: TaskStatus):
    result = await db.tasks.update_one(
        {"id": task_id},
        {"$set": {"status": status.value, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": f"Task status updated to {status.value}"}

@api_router.delete("/tasks/{task_id}")
async def delete_task(task_id: str):
    result = await db.tasks.delete_one({"id": task_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted"}

# Projects Endpoints
@api_router.get("/projects", response_model=List[Project])
async def get_projects():
    projects = await db.projects.find({}, {"_id": 0}).to_list(100)
    return [Project(**p) for p in projects]

@api_router.post("/projects", response_model=Project)
async def create_project(project: ProjectCreate):
    new_project = Project(**project.model_dump())
    await db.projects.insert_one(new_project.model_dump())
    return new_project

@api_router.put("/projects/{project_id}")
async def update_project(project_id: str, project: ProjectCreate):
    result = await db.projects.update_one({"id": project_id}, {"$set": project.model_dump()})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": "Project updated"}

@api_router.delete("/projects/{project_id}")
async def delete_project(project_id: str):
    result = await db.projects.delete_one({"id": project_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": "Project deleted"}

# Council Logs Endpoints
@api_router.get("/council-logs", response_model=List[CouncilLog])
async def get_council_logs():
    logs = await db.council_logs.find({}, {"_id": 0}).to_list(1000)
    return [CouncilLog(**l) for l in logs]

@api_router.post("/council-logs", response_model=CouncilLog)
async def create_council_log(
    council_type: str,
    proposal: str,
    rationale: str,
    domain: str = None,
    decision: CouncilDecision = CouncilDecision.PENDING
):
    log = CouncilLog(
        council_type=council_type,
        domain=domain,
        decision=decision,
        proposal=proposal,
        rationale=rationale
    )
    await db.council_logs.insert_one(log.model_dump())
    return log

@api_router.put("/council-logs/{log_id}/decision/{decision}")
async def update_council_decision(log_id: str, decision: CouncilDecision, user_override: bool = False):
    result = await db.council_logs.update_one(
        {"id": log_id},
        {"$set": {"decision": decision.value, "user_override": user_override}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Council log not found")
    return {"message": f"Decision updated to {decision.value}"}

# Clones Endpoints
@api_router.get("/clones", response_model=List[PersonalClone])
async def get_clones():
    clones = await db.clones.find({}, {"_id": 0}).to_list(100)
    return [PersonalClone(**c) for c in clones]

@api_router.post("/clones", response_model=PersonalClone)
async def create_clone(clone: CloneCreate):
    new_clone = PersonalClone(**clone.model_dump())
    await db.clones.insert_one(new_clone.model_dump())
    return new_clone

@api_router.put("/clones/{clone_id}/toggle")
async def toggle_clone(clone_id: str):
    clone = await db.clones.find_one({"id": clone_id}, {"_id": 0})
    if not clone:
        raise HTTPException(status_code=404, detail="Clone not found")
    
    new_status = not clone.get("is_active", True)
    await db.clones.update_one({"id": clone_id}, {"$set": {"is_active": new_status}})
    return {"message": f"Clone {'activated' if new_status else 'deactivated'}"}

@api_router.delete("/clones/{clone_id}")
async def delete_clone(clone_id: str):
    result = await db.clones.delete_one({"id": clone_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Clone not found")
    return {"message": "Clone deleted"}

# Recommendations Endpoints
@api_router.get("/recommendations", response_model=List[Recommendation])
async def get_recommendations():
    recs = await db.recommendations.find({}, {"_id": 0}).to_list(100)
    return [Recommendation(**r) for r in recs]

@api_router.post("/recommendations", response_model=Recommendation)
async def create_recommendation(
    domain: str,
    title: str,
    description: str,
    priority: str = "medium",
    roi_estimate: float = 0
):
    rec = Recommendation(
        domain=domain,
        title=title,
        description=description,
        priority=priority,
        roi_estimate=roi_estimate
    )
    await db.recommendations.insert_one(rec.model_dump())
    return rec

@api_router.put("/recommendations/{rec_id}/status/{status}")
async def update_recommendation_status(rec_id: str, status: str):
    if status not in ["pending", "accepted", "rejected", "implemented"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    result = await db.recommendations.update_one({"id": rec_id}, {"$set": {"status": status}})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Recommendation not found")
    return {"message": f"Recommendation status updated to {status}"}

# Startup Status Endpoint
@api_router.put("/startups/{startup_id}/status/{status}")
async def update_startup_status(startup_id: str, status: str):
    valid_statuses = ["ideation", "validation", "building", "scaling", "pivot", "kill"]
    if status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    result = await db.startups.update_one(
        {"id": startup_id},
        {"$set": {"status": status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Startup not found")
    return {"message": f"Startup status updated to {status}"}

# Learning Endpoints
@api_router.get("/learning", response_model=List[LearningItem])
async def get_learning_items(category: Optional[str] = None):
    query = {}
    if category:
        query["category"] = category
    items = await db.learning.find(query, {"_id": 0}).to_list(1000)
    if not items:
        # Seed default learning data if empty
        defaults = [
            LearningItem(category="languages", name="Spanish", description="Conversational fluency goal", progress=45, lessons=120, hours=48, streak=15),
            LearningItem(category="languages", name="Japanese", description="JLPT N3 preparation", progress=28, lessons=200, hours=72, streak=8),
            LearningItem(category="languages", name="French", description="Business French", progress=62, lessons=80, hours=32, streak=22),
            LearningItem(category="music", name="Piano", description="Classical repertoire", progress=35, lessons=60, hours=45, streak=12),
            LearningItem(category="music", name="Guitar", description="Jazz improvisation", progress=52, lessons=48, hours=36, streak=18),
            LearningItem(category="music", name="Music Theory", description="Harmony and composition", progress=70, lessons=40, hours=20, streak=25),
            LearningItem(category="coding", name="Python", description="Advanced data structures", progress=78, lessons=150, hours=80, streak=30),
            LearningItem(category="coding", name="C++", description="Systems programming", progress=42, lessons=120, hours=60, streak=10),
            LearningItem(category="coding", name="Rust", description="Memory-safe systems", progress=25, lessons=80, hours=35, streak=5),
            LearningItem(category="coding", name="TypeScript", description="Full-stack development", progress=65, lessons=100, hours=50, streak=20),
            LearningItem(category="subjects", name="Machine Learning", description="Deep learning fundamentals", progress=55, lessons=90, hours=45, streak=14),
            LearningItem(category="subjects", name="Quantum Computing", description="Quantum algorithms", progress=20, lessons=60, hours=30, streak=3),
            LearningItem(category="subjects", name="Economics", description="Macroeconomics principles", progress=40, lessons=50, hours=25, streak=8),
            LearningItem(category="subjects", name="Philosophy", description="Logic and epistemology", progress=68, lessons=40, hours=20, streak=12),
        ]
        for item in defaults:
            await db.learning.insert_one(item.model_dump())
        items = [item.model_dump() for item in defaults]
        if category:
            items = [i for i in items if i["category"] == category]
    return [LearningItem(**i) if isinstance(i, dict) else i for i in items]

@api_router.post("/learning", response_model=LearningItem)
async def create_learning_item(item: LearningItemCreate):
    new_item = LearningItem(**item.model_dump())
    await db.learning.insert_one(new_item.model_dump())
    return new_item

@api_router.put("/learning/{item_id}")
async def update_learning_item(item_id: str, item: LearningItemCreate):
    update_data = item.model_dump()
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.learning.update_one({"id": item_id}, {"$set": update_data})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Learning item not found")
    return {"message": "Learning item updated"}

@api_router.delete("/learning/{item_id}")
async def delete_learning_item(item_id: str):
    result = await db.learning.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Learning item not found")
    return {"message": "Learning item deleted"}

@api_router.post("/learning/sync")
async def sync_learning_from_sheets(items: List[LearningItemCreate]):
    """Bulk sync endpoint for MCP to push Google Sheets data."""
    synced = 0
    for item_data in items:
        data = item_data.model_dump()
        if data.get("sheet_row_id"):
            existing = await db.learning.find_one({"sheet_row_id": data["sheet_row_id"]}, {"_id": 0})
            if existing:
                data["updated_at"] = datetime.now(timezone.utc).isoformat()
                await db.learning.update_one({"sheet_row_id": data["sheet_row_id"]}, {"$set": data})
                synced += 1
                continue
        new_item = LearningItem(**data)
        await db.learning.insert_one(new_item.model_dump())
        synced += 1
    return {"message": f"Synced {synced} learning items", "count": synced}

# Marketing Endpoints
@api_router.get("/marketing", response_model=List[MarketingPost])
async def get_marketing_posts():
    posts = await db.marketing.find({}, {"_id": 0}).sort("sr_no", 1).to_list(1000)
    if not posts:
        # Seed sample data (simulating n8n-generated content)
        samples = [
            MarketingPost(sr_no=1, media_url="https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400", media_type="image", caption="Unlock your potential with AI-driven productivity. Your life, optimized. #LifeOS #Productivity #AITools"),
            MarketingPost(sr_no=2, media_url="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400", media_type="image", caption="Track every metric that matters. From habits to finances — one command center. #DataDriven #LifeHacks"),
            MarketingPost(sr_no=3, media_url="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400", media_type="image", caption="Your startup deserves military-grade ops. GO/PIVOT/KILL decisions in real-time. #StartupLife #Founders"),
            MarketingPost(sr_no=4, media_url="https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=400", media_type="image", caption="Brutal mode activated. No excuses, no shortcuts. Just results. #GrindMode #Discipline #Focus"),
            MarketingPost(sr_no=5, media_url="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400", media_type="image", caption="Build habits that compound. The pressure grid keeps you accountable 24/7. #HabitTracking #Growth"),
            MarketingPost(sr_no=6, media_url="https://images.unsplash.com/photo-1553877522-43269d4ea984?w=400", media_type="image", caption="Finance terminal: Bloomberg-grade analytics for your personal wealth. #PersonalFinance #WealthBuilding"),
            MarketingPost(sr_no=7, media_url="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400", media_type="image", caption="Learn languages, music, coding — all tracked in one system. Progress is non-negotiable. #NeverStopLearning"),
            MarketingPost(sr_no=8, media_url="https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=400", media_type="image", caption="Calendar synced. Tasks prioritized. Time is the only asset you can't recover. #TimeManagement #Efficiency"),
        ]
        for post in samples:
            await db.marketing.insert_one(post.model_dump())
        return samples
    return [MarketingPost(**p) for p in posts]

@api_router.post("/marketing", response_model=MarketingPost)
async def create_marketing_post(post: MarketingPostCreate):
    # Auto-assign sr_no
    last = await db.marketing.find({}, {"_id": 0}).sort("sr_no", -1).to_list(1)
    next_sr = (last[0]["sr_no"] + 1) if last else 1
    new_post = MarketingPost(sr_no=next_sr, **post.model_dump())
    await db.marketing.insert_one(new_post.model_dump())
    return new_post

@api_router.put("/marketing/{post_id}")
async def update_marketing_post(post_id: str, update: MarketingPostUpdate):
    post = await db.marketing.find_one({"id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    update_data = {}
    if update.platforms is not None:
        update_data["platforms"] = update.platforms
    if update.scheduled_date is not None:
        update_data["scheduled_date"] = update.scheduled_date

    if update.approval_status is not None:
        if update.approval_status == "Approved":
            current_platforms = update.platforms if update.platforms is not None else post.get("platforms", [])
            if not current_platforms:
                raise HTTPException(status_code=400, detail="Platform must be selected before approving")
            update_data["approval_status"] = "Approved"
        elif update.approval_status == "Not Approved":
            update_data["approval_status"] = "Not Approved"
            update_data["rejection_date"] = datetime.now(timezone.utc).isoformat()
        else:
            update_data["approval_status"] = update.approval_status

    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.marketing.update_one({"id": post_id}, {"$set": update_data})
    return {"message": "Post updated"}

@api_router.delete("/marketing/{post_id}")
async def delete_marketing_post(post_id: str):
    result = await db.marketing.delete_one({"id": post_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"message": "Post deleted"}

@api_router.post("/marketing/sync")
async def sync_marketing_from_n8n(posts: List[MarketingPostCreate]):
    """Bulk sync endpoint for n8n to push generated content."""
    synced = 0
    last = await db.marketing.find({}, {"_id": 0}).sort("sr_no", -1).to_list(1)
    next_sr = (last[0]["sr_no"] + 1) if last else 1
    for post_data in posts:
        data = post_data.model_dump()
        if data.get("sheet_row_id"):
            existing = await db.marketing.find_one({"sheet_row_id": data["sheet_row_id"]}, {"_id": 0})
            if existing:
                data["updated_at"] = datetime.now(timezone.utc).isoformat()
                await db.marketing.update_one({"sheet_row_id": data["sheet_row_id"]}, {"$set": data})
                synced += 1
                continue
        new_post = MarketingPost(sr_no=next_sr, **data)
        await db.marketing.insert_one(new_post.model_dump())
        next_sr += 1
        synced += 1
    return {"message": f"Synced {synced} marketing posts", "count": synced}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
