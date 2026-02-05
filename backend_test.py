#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any

class LifeOSAPITester:
    def __init__(self, base_url="https://lifeoscontrol.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.session = requests.Session()
        self.session.headers.update({'Content-Type': 'application/json'})

    def run_test(self, name: str, method: str, endpoint: str, expected_status: int, data: Dict[Any, Any] = None) -> tuple:
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = self.session.get(url)
            elif method == 'POST':
                response = self.session.post(url, json=data)
            elif method == 'PUT':
                response = self.session.put(url, json=data)
            elif method == 'DELETE':
                response = self.session.delete(url)
            else:
                raise ValueError(f"Unsupported method: {method}")

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                self.failed_tests.append({
                    'name': name,
                    'endpoint': endpoint,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'response': response.text[:500]
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                'name': name,
                'endpoint': endpoint,
                'error': str(e)
            })
            return False, {}

    def test_root_endpoint(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_system_state(self):
        """Test system state endpoints"""
        print("\n📊 TESTING SYSTEM STATE...")
        
        # Get system state
        success, state = self.run_test("Get System State", "GET", "system/state", 200)
        
        # Update system mode
        for mode in ['simulation', 'live', 'brutal', 'stability_hold']:
            self.run_test(f"Set Mode to {mode}", "PUT", f"system/mode/{mode}", 200)
        
        # Update distress level
        for level in ['level_0', 'level_1', 'level_2', 'level_3', 'level_4']:
            self.run_test(f"Set Distress to {level}", "PUT", f"system/distress/{level}", 200)
        
        return success

    def test_dashboard_overview(self):
        """Test dashboard overview endpoint"""
        print("\n📈 TESTING DASHBOARD OVERVIEW...")
        return self.run_test("Dashboard Overview", "GET", "dashboard/overview", 200)

    def test_finance_endpoints(self):
        """Test finance CRUD operations"""
        print("\n💰 TESTING FINANCE ENDPOINTS...")
        
        # Get finance entries
        success, entries = self.run_test("Get Finance Entries", "GET", "finance", 200)
        
        # Create finance entry
        test_entry = {
            "category": "asset",
            "name": "Test Investment",
            "amount": 10000,
            "currency": "USD",
            "risk_level": "medium",
            "notes": "Test entry for API validation"
        }
        success, created = self.run_test("Create Finance Entry", "POST", "finance", 200, test_entry)
        
        if success and 'id' in created:
            entry_id = created['id']
            
            # Update finance entry
            updated_entry = {**test_entry, "amount": 15000}
            self.run_test("Update Finance Entry", "PUT", f"finance/{entry_id}", 200, updated_entry)
            
            # Delete finance entry
            self.run_test("Delete Finance Entry", "DELETE", f"finance/{entry_id}", 200)
        
        return success

    def test_habits_endpoints(self):
        """Test habits CRUD operations"""
        print("\n🎯 TESTING HABITS ENDPOINTS...")
        
        # Get habits
        success, habits = self.run_test("Get Habits", "GET", "habits", 200)
        
        # Create habit
        test_habit = {
            "name": "Test Habit",
            "description": "Test habit for API validation",
            "frequency": "daily",
            "decay_rate": 0.1
        }
        success, created = self.run_test("Create Habit", "POST", "habits", 200, test_habit)
        
        if success and 'id' in created:
            habit_id = created['id']
            
            # Log habit completion
            self.run_test("Log Habit Completion", "POST", f"habits/{habit_id}/log?completed=true", 200)
            
            # Update habit
            updated_habit = {**test_habit, "frequency": "weekly"}
            self.run_test("Update Habit", "PUT", f"habits/{habit_id}", 200, updated_habit)
            
            # Delete habit
            self.run_test("Delete Habit", "DELETE", f"habits/{habit_id}", 200)
        
        return success

    def test_startups_endpoints(self):
        """Test startups CRUD operations"""
        print("\n🚀 TESTING STARTUPS ENDPOINTS...")
        
        # Get startups
        success, startups = self.run_test("Get Startups", "GET", "startups", 200)
        
        # Create startup
        test_startup = {
            "name": "Test Startup",
            "description": "Test startup for API validation",
            "status": "ideation",
            "burn_rate": 5000,
            "runway_months": 12
        }
        success, created = self.run_test("Create Startup", "POST", "startups", 200, test_startup)
        
        if success and 'id' in created:
            startup_id = created['id']
            
            # Update startup decision
            for decision in ['go', 'no_go', 'pivot', 'kill']:
                self.run_test(f"Set Decision to {decision}", "PUT", f"startups/{startup_id}/decision/{decision}", 200)
            
            # Update startup
            updated_startup = {**test_startup, "status": "validation"}
            self.run_test("Update Startup", "PUT", f"startups/{startup_id}", 200, updated_startup)
            
            # Delete startup
            self.run_test("Delete Startup", "DELETE", f"startups/{startup_id}", 200)
        
        return success

    def test_work_kpis_endpoints(self):
        """Test work KPIs CRUD operations"""
        print("\n📊 TESTING WORK KPIs ENDPOINTS...")
        
        # Get KPIs
        success, kpis = self.run_test("Get Work KPIs", "GET", "work-kpis", 200)
        
        # Create KPI
        test_kpi = {
            "metric_name": "Test Metric",
            "current_value": 75,
            "target_value": 100,
            "unit": "count",
            "category": "output"
        }
        success, created = self.run_test("Create Work KPI", "POST", "work-kpis", 200, test_kpi)
        
        if success and 'id' in created:
            kpi_id = created['id']
            
            # Update KPI
            updated_kpi = {**test_kpi, "current_value": 85}
            self.run_test("Update Work KPI", "PUT", f"work-kpis/{kpi_id}", 200, updated_kpi)
            
            # Delete KPI
            self.run_test("Delete Work KPI", "DELETE", f"work-kpis/{kpi_id}", 200)
        
        return success

    def test_tasks_endpoints(self):
        """Test tasks CRUD operations"""
        print("\n📋 TESTING TASKS ENDPOINTS...")
        
        # Get tasks
        success, tasks = self.run_test("Get Tasks", "GET", "tasks", 200)
        
        # Create task
        test_task = {
            "title": "Test Task",
            "description": "Test task for API validation",
            "priority": "high",
            "estimated_hours": 2
        }
        success, created = self.run_test("Create Task", "POST", "tasks", 200, test_task)
        
        if success and 'id' in created:
            task_id = created['id']
            
            # Update task status
            for status in ['pending', 'in_progress', 'completed', 'overdue', 'blocked']:
                self.run_test(f"Set Task Status to {status}", "PUT", f"tasks/{task_id}/status/{status}", 200)
            
            # Update task
            updated_task = {**test_task, "priority": "medium"}
            self.run_test("Update Task", "PUT", f"tasks/{task_id}", 200, updated_task)
            
            # Delete task
            self.run_test("Delete Task", "DELETE", f"tasks/{task_id}", 200)
        
        return success

    def test_projects_endpoints(self):
        """Test projects CRUD operations"""
        print("\n📁 TESTING PROJECTS ENDPOINTS...")
        
        # Get projects
        success, projects = self.run_test("Get Projects", "GET", "projects", 200)
        
        # Create project
        test_project = {
            "name": "Test Project",
            "description": "Test project for API validation"
        }
        success, created = self.run_test("Create Project", "POST", "projects", 200, test_project)
        
        if success and 'id' in created:
            project_id = created['id']
            
            # Update project
            updated_project = {**test_project, "description": "Updated description"}
            self.run_test("Update Project", "PUT", f"projects/{project_id}", 200, updated_project)
            
            # Delete project
            self.run_test("Delete Project", "DELETE", f"projects/{project_id}", 200)
        
        return success

    def test_clones_endpoints(self):
        """Test clones CRUD operations"""
        print("\n🤖 TESTING CLONES ENDPOINTS...")
        
        # Get clones
        success, clones = self.run_test("Get Clones", "GET", "clones", 200)
        
        # Create clone
        test_clone = {
            "name": "Test Clone",
            "role": "test_agent",
            "description": "Test clone for API validation"
        }
        success, created = self.run_test("Create Clone", "POST", "clones", 200, test_clone)
        
        if success and 'id' in created:
            clone_id = created['id']
            
            # Toggle clone
            self.run_test("Toggle Clone", "PUT", f"clones/{clone_id}/toggle", 200)
            
            # Delete clone
            self.run_test("Delete Clone", "DELETE", f"clones/{clone_id}", 200)
        
        return success

    def test_recommendations_endpoints(self):
        """Test recommendations endpoints"""
        print("\n💡 TESTING RECOMMENDATIONS ENDPOINTS...")
        
        # Get recommendations
        success, recs = self.run_test("Get Recommendations", "GET", "recommendations", 200)
        
        # Create recommendation
        test_rec_data = {
            "domain": "test",
            "title": "Test Recommendation",
            "description": "Test recommendation for API validation",
            "priority": "medium",
            "roi_estimate": 50
        }
        success, created = self.run_test("Create Recommendation", "POST", "recommendations", 200, test_rec_data)
        
        if success and 'id' in created:
            rec_id = created['id']
            
            # Update recommendation status
            for status in ['pending', 'accepted', 'rejected', 'implemented']:
                self.run_test(f"Set Rec Status to {status}", "PUT", f"recommendations/{rec_id}/status/{status}", 200)
        
        return success

    def test_council_logs_endpoints(self):
        """Test council logs endpoints"""
        print("\n🏛️ TESTING COUNCIL LOGS ENDPOINTS...")
        
        # Get council logs
        success, logs = self.run_test("Get Council Logs", "GET", "council-logs", 200)
        
        # Create council log
        test_log_data = {
            "council_type": "domain",
            "proposal": "Test proposal",
            "rationale": "Test rationale",
            "domain": "test"
        }
        success, created = self.run_test("Create Council Log", "POST", "council-logs", 200, test_log_data)
        
        if success and 'id' in created:
            log_id = created['id']
            
            # Update council decision
            for decision in ['approved', 'rejected', 'pending', 'escalated']:
                self.run_test(f"Set Decision to {decision}", "PUT", f"council-logs/{log_id}/decision/{decision}", 200)
        
        return success

    def test_webhooks_endpoints(self):
        """Test webhooks CRUD operations"""
        print("\n🔗 TESTING WEBHOOKS ENDPOINTS...")
        
        # Get webhooks
        success, webhooks = self.run_test("Get Webhooks", "GET", "webhooks", 200)
        
        # Create webhook
        test_webhook = {
            "name": "Test Webhook",
            "url": "https://test.example.com/webhook",
            "integration_type": "n8n",
            "is_active": True
        }
        success, created = self.run_test("Create Webhook", "POST", "webhooks", 200, test_webhook)
        
        if success and 'id' in created:
            webhook_id = created['id']
            
            # Update webhook
            updated_webhook = {**test_webhook, "is_active": False}
            self.run_test("Update Webhook", "PUT", f"webhooks/{webhook_id}", 200, updated_webhook)
            
            # Delete webhook
            self.run_test("Delete Webhook", "DELETE", f"webhooks/{webhook_id}", 200)
        
        return success

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 STARTING LIFE OS API TESTING...")
        print(f"Base URL: {self.base_url}")
        print("=" * 60)
        
        # Test all endpoints
        self.test_root_endpoint()
        self.test_system_state()
        self.test_dashboard_overview()
        self.test_finance_endpoints()
        self.test_habits_endpoints()
        self.test_startups_endpoints()
        self.test_work_kpis_endpoints()
        self.test_tasks_endpoints()
        self.test_projects_endpoints()
        self.test_clones_endpoints()
        self.test_recommendations_endpoints()
        self.test_council_logs_endpoints()
        self.test_webhooks_endpoints()
        
        # Print results
        print("\n" + "=" * 60)
        print(f"📊 FINAL RESULTS:")
        print(f"Tests passed: {self.tests_passed}/{self.tests_run}")
        print(f"Success rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        if self.failed_tests:
            print(f"\n❌ FAILED TESTS ({len(self.failed_tests)}):")
            for test in self.failed_tests:
                print(f"  • {test['name']}")
                if 'error' in test:
                    print(f"    Error: {test['error']}")
                else:
                    print(f"    Expected: {test['expected']}, Got: {test['actual']}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = LifeOSAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())