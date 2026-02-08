"""
Life OS Command Interface - Backend API Tests
Tests all CRUD operations and critical endpoints
"""

import pytest
import requests
import os
from datetime import datetime

# Get BASE_URL from environment
BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
API_URL = f"{BASE_URL}/api"


class TestHealthAndSystemEndpoints:
    """Basic health and system state tests"""
    
    def test_api_root_returns_operational(self):
        """Test API root endpoint"""
        response = requests.get(f"{API_URL}/")
        assert response.status_code == 200
        data = response.json()
        assert data['status'] == 'operational'
        print("✓ API root operational")

    def test_get_system_state(self):
        """Test GET /api/system/state"""
        response = requests.get(f"{API_URL}/system/state")
        assert response.status_code == 200
        data = response.json()
        assert 'mode' in data
        assert 'distress_level' in data
        assert 'brutal_mode_active' in data
        print(f"✓ System state: mode={data['mode']}, distress={data['distress_level']}")

    def test_update_system_mode_simulation(self):
        """Test PUT /api/system/mode/simulation"""
        response = requests.put(f"{API_URL}/system/mode/simulation")
        assert response.status_code == 200
        data = response.json()
        assert data['mode'] == 'simulation'
        print("✓ System mode updated to simulation")

    def test_update_system_mode_live(self):
        """Test PUT /api/system/mode/live"""
        response = requests.put(f"{API_URL}/system/mode/live")
        assert response.status_code == 200
        data = response.json()
        assert data['mode'] == 'live'
        print("✓ System mode updated to live")

    def test_update_system_mode_brutal(self):
        """Test PUT /api/system/mode/brutal"""
        response = requests.put(f"{API_URL}/system/mode/brutal")
        assert response.status_code == 200
        data = response.json()
        assert data['mode'] == 'brutal'
        print("✓ System mode updated to brutal")

    def test_update_distress_level(self):
        """Test PUT /api/system/distress/{level}"""
        response = requests.put(f"{API_URL}/system/distress/level_2")
        assert response.status_code == 200
        print("✓ Distress level updated to level_2")

    def test_get_dashboard_overview(self):
        """Test GET /api/dashboard/overview"""
        response = requests.get(f"{API_URL}/dashboard/overview")
        assert response.status_code == 200
        data = response.json()
        # Check all expected fields
        assert 'total_assets' in data
        assert 'total_liabilities' in data
        assert 'net_worth' in data
        assert 'habits_streak_avg' in data
        assert 'habits_at_risk' in data
        assert 'active_startups' in data
        assert 'work_kpi_score' in data
        assert 'tasks_overdue' in data
        assert 'tasks_today' in data
        assert 'hours_remaining_today' in data
        assert 'system_mode' in data
        print(f"✓ Dashboard overview: net_worth={data['net_worth']}, mode={data['system_mode']}")


class TestFinanceEndpoints:
    """Finance CRUD tests"""
    
    created_entry_id = None
    
    def test_get_finance_entries(self):
        """Test GET /api/finance"""
        response = requests.get(f"{API_URL}/finance")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved {len(data)} finance entries")
    
    def test_create_finance_entry(self):
        """Test POST /api/finance"""
        payload = {
            "category": "asset",
            "name": "TEST_Savings Account",
            "amount": 15000.00,
            "currency": "USD",
            "risk_level": "low",
            "notes": "Test entry for API validation"
        }
        response = requests.post(f"{API_URL}/finance", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data['name'] == payload['name']
        assert data['amount'] == payload['amount']
        assert 'id' in data
        TestFinanceEndpoints.created_entry_id = data['id']
        print(f"✓ Created finance entry: {data['name']}")
    
    def test_update_finance_entry(self):
        """Test PUT /api/finance/{id}"""
        if not TestFinanceEndpoints.created_entry_id:
            pytest.skip("No entry to update")
        
        payload = {
            "category": "asset",
            "name": "TEST_Updated Savings",
            "amount": 20000.00,
            "currency": "USD",
            "risk_level": "medium"
        }
        response = requests.put(f"{API_URL}/finance/{TestFinanceEndpoints.created_entry_id}", json=payload)
        assert response.status_code == 200
        print("✓ Finance entry updated")
    
    def test_delete_finance_entry(self):
        """Test DELETE /api/finance/{id}"""
        if not TestFinanceEndpoints.created_entry_id:
            pytest.skip("No entry to delete")
        
        response = requests.delete(f"{API_URL}/finance/{TestFinanceEndpoints.created_entry_id}")
        assert response.status_code == 200
        print("✓ Finance entry deleted")


class TestHabitsEndpoints:
    """Habits CRUD tests"""
    
    created_habit_id = None
    
    def test_get_habits(self):
        """Test GET /api/habits"""
        response = requests.get(f"{API_URL}/habits")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved {len(data)} habits")
    
    def test_create_habit(self):
        """Test POST /api/habits"""
        payload = {
            "name": "TEST_Morning Meditation",
            "description": "Daily meditation practice",
            "frequency": "daily",
            "decay_rate": 0.15
        }
        response = requests.post(f"{API_URL}/habits", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data['name'] == payload['name']
        assert data['frequency'] == payload['frequency']
        assert 'id' in data
        assert 'current_streak' in data
        TestHabitsEndpoints.created_habit_id = data['id']
        print(f"✓ Created habit: {data['name']}")
    
    def test_log_habit_completion_success(self):
        """Test POST /api/habits/{id}/log with completion"""
        if not TestHabitsEndpoints.created_habit_id:
            pytest.skip("No habit to log")
        
        response = requests.post(f"{API_URL}/habits/{TestHabitsEndpoints.created_habit_id}/log?completed=true")
        assert response.status_code == 200
        data = response.json()
        assert data['completed'] == True
        print("✓ Habit completion logged successfully")
    
    def test_log_habit_completion_failure(self):
        """Test POST /api/habits/{id}/log with failure (streak break)"""
        if not TestHabitsEndpoints.created_habit_id:
            pytest.skip("No habit to log")
        
        response = requests.post(f"{API_URL}/habits/{TestHabitsEndpoints.created_habit_id}/log?completed=false")
        assert response.status_code == 200
        data = response.json()
        assert data['completed'] == False
        print("✓ Habit failure logged (streak broken)")
    
    def test_delete_habit(self):
        """Test DELETE /api/habits/{id}"""
        if not TestHabitsEndpoints.created_habit_id:
            pytest.skip("No habit to delete")
        
        response = requests.delete(f"{API_URL}/habits/{TestHabitsEndpoints.created_habit_id}")
        assert response.status_code == 200
        print("✓ Habit deleted")


class TestStartupsEndpoints:
    """Startups CRUD tests"""
    
    created_startup_id = None
    
    def test_get_startups(self):
        """Test GET /api/startups"""
        response = requests.get(f"{API_URL}/startups")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved {len(data)} startups")
    
    def test_create_startup(self):
        """Test POST /api/startups"""
        payload = {
            "name": "TEST_TechStartup",
            "description": "AI-powered test platform",
            "status": "validation",
            "burn_rate": 50000,
            "runway_months": 18
        }
        response = requests.post(f"{API_URL}/startups", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data['name'] == payload['name']
        assert data['status'] == payload['status']
        assert 'id' in data
        assert 'go_no_go' in data
        TestStartupsEndpoints.created_startup_id = data['id']
        print(f"✓ Created startup: {data['name']}")
    
    def test_update_startup_decision_go(self):
        """Test PUT /api/startups/{id}/decision/go"""
        if not TestStartupsEndpoints.created_startup_id:
            pytest.skip("No startup to update")
        
        response = requests.put(f"{API_URL}/startups/{TestStartupsEndpoints.created_startup_id}/decision/go")
        assert response.status_code == 200
        print("✓ Startup decision updated to GO")
    
    def test_update_startup_decision_pivot(self):
        """Test PUT /api/startups/{id}/decision/pivot"""
        if not TestStartupsEndpoints.created_startup_id:
            pytest.skip("No startup to update")
        
        response = requests.put(f"{API_URL}/startups/{TestStartupsEndpoints.created_startup_id}/decision/pivot")
        assert response.status_code == 200
        print("✓ Startup decision updated to PIVOT")
    
    def test_delete_startup(self):
        """Test DELETE /api/startups/{id}"""
        if not TestStartupsEndpoints.created_startup_id:
            pytest.skip("No startup to delete")
        
        response = requests.delete(f"{API_URL}/startups/{TestStartupsEndpoints.created_startup_id}")
        assert response.status_code == 200
        print("✓ Startup deleted")


class TestWorkKPIsEndpoints:
    """Work KPIs CRUD tests"""
    
    created_kpi_id = None
    
    def test_get_work_kpis(self):
        """Test GET /api/work-kpis"""
        response = requests.get(f"{API_URL}/work-kpis")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved {len(data)} work KPIs")
    
    def test_create_work_kpi(self):
        """Test POST /api/work-kpis"""
        payload = {
            "metric_name": "TEST_Code Reviews",
            "current_value": 15,
            "target_value": 20,
            "unit": "count",
            "category": "output"
        }
        response = requests.post(f"{API_URL}/work-kpis", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data['metric_name'] == payload['metric_name']
        assert data['current_value'] == payload['current_value']
        assert 'id' in data
        assert 'deviation_percentage' in data
        assert 'trend' in data
        TestWorkKPIsEndpoints.created_kpi_id = data['id']
        print(f"✓ Created KPI: {data['metric_name']}, deviation: {data['deviation_percentage']}%")
    
    def test_delete_work_kpi(self):
        """Test DELETE /api/work-kpis/{id}"""
        if not TestWorkKPIsEndpoints.created_kpi_id:
            pytest.skip("No KPI to delete")
        
        response = requests.delete(f"{API_URL}/work-kpis/{TestWorkKPIsEndpoints.created_kpi_id}")
        assert response.status_code == 200
        print("✓ Work KPI deleted")


class TestTasksEndpoints:
    """Tasks CRUD tests"""
    
    created_task_id = None
    
    def test_get_tasks(self):
        """Test GET /api/tasks"""
        response = requests.get(f"{API_URL}/tasks")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved {len(data)} tasks")
    
    def test_create_task(self):
        """Test POST /api/tasks"""
        payload = {
            "title": "TEST_Complete API Testing",
            "description": "Run comprehensive API tests",
            "priority": "high",
            "due_date": "2026-01-15",
            "estimated_hours": 2
        }
        response = requests.post(f"{API_URL}/tasks", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data['title'] == payload['title']
        assert data['priority'] == payload['priority']
        assert 'id' in data
        assert 'status' in data
        TestTasksEndpoints.created_task_id = data['id']
        print(f"✓ Created task: {data['title']}")
    
    def test_update_task_status_completed(self):
        """Test PUT /api/tasks/{id}/status/completed"""
        if not TestTasksEndpoints.created_task_id:
            pytest.skip("No task to update")
        
        response = requests.put(f"{API_URL}/tasks/{TestTasksEndpoints.created_task_id}/status/completed")
        assert response.status_code == 200
        print("✓ Task status updated to completed")
    
    def test_update_task_status_pending(self):
        """Test PUT /api/tasks/{id}/status/pending"""
        if not TestTasksEndpoints.created_task_id:
            pytest.skip("No task to update")
        
        response = requests.put(f"{API_URL}/tasks/{TestTasksEndpoints.created_task_id}/status/pending")
        assert response.status_code == 200
        print("✓ Task status updated to pending")
    
    def test_delete_task(self):
        """Test DELETE /api/tasks/{id}"""
        if not TestTasksEndpoints.created_task_id:
            pytest.skip("No task to delete")
        
        response = requests.delete(f"{API_URL}/tasks/{TestTasksEndpoints.created_task_id}")
        assert response.status_code == 200
        print("✓ Task deleted")


class TestProjectsEndpoints:
    """Projects CRUD tests"""
    
    created_project_id = None
    
    def test_get_projects(self):
        """Test GET /api/projects"""
        response = requests.get(f"{API_URL}/projects")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved {len(data)} projects")
    
    def test_create_project(self):
        """Test POST /api/projects"""
        payload = {
            "name": "TEST_Life OS Development",
            "description": "Build the ultimate personal management system",
            "target_end_date": "2026-06-01"
        }
        response = requests.post(f"{API_URL}/projects", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data['name'] == payload['name']
        assert 'id' in data
        assert 'status' in data
        assert 'progress_percentage' in data
        TestProjectsEndpoints.created_project_id = data['id']
        print(f"✓ Created project: {data['name']}")
    
    def test_delete_project(self):
        """Test DELETE /api/projects/{id}"""
        if not TestProjectsEndpoints.created_project_id:
            pytest.skip("No project to delete")
        
        response = requests.delete(f"{API_URL}/projects/{TestProjectsEndpoints.created_project_id}")
        assert response.status_code == 200
        print("✓ Project deleted")


class TestClonesEndpoints:
    """Clones CRUD tests"""
    
    created_clone_id = None
    
    def test_get_clones(self):
        """Test GET /api/clones"""
        response = requests.get(f"{API_URL}/clones")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved {len(data)} clones")
    
    def test_create_clone(self):
        """Test POST /api/clones"""
        payload = {
            "name": "TEST_TaskOptimizer",
            "role": "task_optimizer",
            "description": "Automated task prioritization agent"
        }
        response = requests.post(f"{API_URL}/clones", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data['name'] == payload['name']
        assert data['role'] == payload['role']
        assert 'id' in data
        assert 'is_active' in data
        TestClonesEndpoints.created_clone_id = data['id']
        print(f"✓ Created clone: {data['name']}")
    
    def test_toggle_clone(self):
        """Test PUT /api/clones/{id}/toggle"""
        if not TestClonesEndpoints.created_clone_id:
            pytest.skip("No clone to toggle")
        
        response = requests.put(f"{API_URL}/clones/{TestClonesEndpoints.created_clone_id}/toggle")
        assert response.status_code == 200
        print("✓ Clone toggled")
    
    def test_delete_clone(self):
        """Test DELETE /api/clones/{id}"""
        if not TestClonesEndpoints.created_clone_id:
            pytest.skip("No clone to delete")
        
        response = requests.delete(f"{API_URL}/clones/{TestClonesEndpoints.created_clone_id}")
        assert response.status_code == 200
        print("✓ Clone deleted")


class TestWebhooksEndpoints:
    """Webhooks CRUD tests"""
    
    created_webhook_id = None
    
    def test_get_webhooks(self):
        """Test GET /api/webhooks"""
        response = requests.get(f"{API_URL}/webhooks")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved {len(data)} webhooks")
    
    def test_create_webhook(self):
        """Test POST /api/webhooks"""
        payload = {
            "name": "TEST_Notion Sync",
            "url": "https://n8n.example.com/webhook/test",
            "integration_type": "notion",
            "is_active": True
        }
        response = requests.post(f"{API_URL}/webhooks", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data['name'] == payload['name']
        assert data['url'] == payload['url']
        assert 'id' in data
        TestWebhooksEndpoints.created_webhook_id = data['id']
        print(f"✓ Created webhook: {data['name']}")
    
    def test_delete_webhook(self):
        """Test DELETE /api/webhooks/{id}"""
        if not TestWebhooksEndpoints.created_webhook_id:
            pytest.skip("No webhook to delete")
        
        response = requests.delete(f"{API_URL}/webhooks/{TestWebhooksEndpoints.created_webhook_id}")
        assert response.status_code == 200
        print("✓ Webhook deleted")


class TestCouncilLogsEndpoints:
    """Council Logs tests (uses query params for create)"""
    
    created_log_id = None
    
    def test_get_council_logs(self):
        """Test GET /api/council-logs"""
        response = requests.get(f"{API_URL}/council-logs")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved {len(data)} council logs")
    
    def test_create_council_log(self):
        """Test POST /api/council-logs (uses query params)"""
        params = {
            "council_type": "domain",
            "proposal": "TEST_Increase savings rate by 10%",
            "rationale": "Market conditions favorable for cash preservation",
            "domain": "finance"
        }
        response = requests.post(f"{API_URL}/council-logs", params=params)
        assert response.status_code == 200
        data = response.json()
        assert data['proposal'] == params['proposal']
        assert data['council_type'] == params['council_type']
        assert 'id' in data
        assert 'decision' in data
        TestCouncilLogsEndpoints.created_log_id = data['id']
        print(f"✓ Created council log: {data['proposal'][:40]}...")
    
    def test_update_council_decision_approved(self):
        """Test PUT /api/council-logs/{id}/decision/approved"""
        if not TestCouncilLogsEndpoints.created_log_id:
            pytest.skip("No log to update")
        
        response = requests.put(f"{API_URL}/council-logs/{TestCouncilLogsEndpoints.created_log_id}/decision/approved")
        assert response.status_code == 200
        print("✓ Council decision updated to approved")


class TestRecommendationsEndpoints:
    """Recommendations tests (uses query params for create)"""
    
    created_rec_id = None
    
    def test_get_recommendations(self):
        """Test GET /api/recommendations"""
        response = requests.get(f"{API_URL}/recommendations")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Retrieved {len(data)} recommendations")
    
    def test_create_recommendation(self):
        """Test POST /api/recommendations (uses query params)"""
        params = {
            "domain": "finance",
            "title": "TEST_Diversify Investment Portfolio",
            "description": "Consider adding index funds to reduce risk exposure",
            "priority": "medium",
            "roi_estimate": 15.5
        }
        response = requests.post(f"{API_URL}/recommendations", params=params)
        assert response.status_code == 200
        data = response.json()
        assert data['title'] == params['title']
        assert data['domain'] == params['domain']
        assert 'id' in data
        assert 'status' in data
        TestRecommendationsEndpoints.created_rec_id = data['id']
        print(f"✓ Created recommendation: {data['title']}")
    
    def test_update_recommendation_status_accepted(self):
        """Test PUT /api/recommendations/{id}/status/accepted"""
        if not TestRecommendationsEndpoints.created_rec_id:
            pytest.skip("No recommendation to update")
        
        response = requests.put(f"{API_URL}/recommendations/{TestRecommendationsEndpoints.created_rec_id}/status/accepted")
        assert response.status_code == 200
        print("✓ Recommendation status updated to accepted")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
