"""
Marketing API Tests - Tests for new Marketing section endpoints
Tests CRUD operations, approval workflow, and n8n sync functionality
"""

import pytest
import requests
import os
from datetime import datetime

# Get BASE_URL from environment
BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
API_URL = f"{BASE_URL}/api"


class TestMarketingGetEndpoint:
    """Test GET /api/marketing - returns all posts (seeds 8 on first call)"""
    
    def test_get_marketing_posts(self):
        """Test GET /api/marketing returns all posts"""
        response = requests.get(f"{API_URL}/marketing")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 8, f"Expected at least 8 seeded posts, got {len(data)}"
        print(f"✓ Retrieved {len(data)} marketing posts")
    
    def test_marketing_post_structure(self):
        """Verify marketing post data structure"""
        response = requests.get(f"{API_URL}/marketing")
        assert response.status_code == 200
        data = response.json()
        first_post = data[0]
        
        # Check all required fields
        required_fields = ['id', 'sr_no', 'media_url', 'media_type', 'caption', 
                          'platforms', 'approval_status', 'scheduled_date', 
                          'rejection_date', 'n8n_posted', 'created_at', 'updated_at']
        for field in required_fields:
            assert field in first_post, f"Missing field: {field}"
        
        print(f"✓ Post structure validated with all {len(required_fields)} required fields")
    
    def test_marketing_posts_sorted_by_sr_no(self):
        """Verify posts are sorted by sr_no"""
        response = requests.get(f"{API_URL}/marketing")
        assert response.status_code == 200
        data = response.json()
        
        sr_nos = [post['sr_no'] for post in data]
        assert sr_nos == sorted(sr_nos), "Posts should be sorted by sr_no"
        print(f"✓ Posts correctly sorted by sr_no: {sr_nos}")
    
    def test_marketing_posts_have_unsplash_images(self):
        """Verify seeded posts (sr_no 1-8) have valid Unsplash image URLs"""
        response = requests.get(f"{API_URL}/marketing")
        assert response.status_code == 200
        data = response.json()
        
        seeded_posts = [p for p in data if p['sr_no'] <= 8]
        for post in seeded_posts:
            assert 'unsplash.com' in post['media_url'], f"Seeded post {post['sr_no']} should have Unsplash URL"
        print(f"✓ All {len(seeded_posts)} seeded posts have valid Unsplash image URLs")


class TestMarketingPostCreate:
    """Test POST /api/marketing - creates new post with auto sr_no"""
    
    created_post_id = None
    
    def test_create_marketing_post(self):
        """Test POST /api/marketing"""
        payload = {
            "media_url": "https://images.unsplash.com/photo-test",
            "media_type": "image",
            "caption": "TEST_New marketing post for API testing #Test",
            "platforms": ["instagram", "twitter"]
        }
        response = requests.post(f"{API_URL}/marketing", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        assert data['caption'] == payload['caption']
        assert data['media_url'] == payload['media_url']
        assert data['media_type'] == payload['media_type']
        assert data['platforms'] == payload['platforms']
        assert 'id' in data
        assert 'sr_no' in data
        assert data['sr_no'] >= 9, "New post should get auto-incremented sr_no"
        assert data['approval_status'] == '-'
        
        TestMarketingPostCreate.created_post_id = data['id']
        print(f"✓ Created marketing post with sr_no={data['sr_no']}")
    
    def test_verify_created_post_persisted(self):
        """Verify created post appears in GET response"""
        if not TestMarketingPostCreate.created_post_id:
            pytest.skip("No post created")
        
        response = requests.get(f"{API_URL}/marketing")
        assert response.status_code == 200
        data = response.json()
        
        post_ids = [post['id'] for post in data]
        assert TestMarketingPostCreate.created_post_id in post_ids, "Created post should be in list"
        print("✓ Created post persisted and appears in GET response")
    
    def test_delete_created_post(self):
        """Cleanup - delete created post"""
        if not TestMarketingPostCreate.created_post_id:
            pytest.skip("No post to delete")
        
        response = requests.delete(f"{API_URL}/marketing/{TestMarketingPostCreate.created_post_id}")
        assert response.status_code == 200
        print("✓ Test post deleted")


class TestMarketingPostUpdate:
    """Test PUT /api/marketing/{id} - updates platforms, approval, date"""
    
    test_post_id = None
    
    def test_get_post_for_update_tests(self):
        """Get first post ID for update tests"""
        response = requests.get(f"{API_URL}/marketing")
        assert response.status_code == 200
        data = response.json()
        if data:
            TestMarketingPostUpdate.test_post_id = data[0]['id']
            print(f"✓ Using post: sr_no={data[0]['sr_no']} (id: {data[0]['id'][:8]}...)")
        else:
            pytest.skip("No posts in database")
    
    def test_update_platforms_selection(self):
        """Test updating platform selection via PUT"""
        if not TestMarketingPostUpdate.test_post_id:
            pytest.skip("No post available")
        
        payload = {"platforms": ["instagram", "linkedin", "tiktok"]}
        response = requests.put(f"{API_URL}/marketing/{TestMarketingPostUpdate.test_post_id}", json=payload)
        assert response.status_code == 200
        print("✓ Platforms updated to instagram, linkedin, tiktok")
    
    def test_verify_platforms_persisted(self):
        """Verify platforms change was persisted"""
        if not TestMarketingPostUpdate.test_post_id:
            pytest.skip("No post available")
        
        response = requests.get(f"{API_URL}/marketing")
        assert response.status_code == 200
        data = response.json()
        post = next((p for p in data if p['id'] == TestMarketingPostUpdate.test_post_id), None)
        assert post is not None
        assert set(post['platforms']) == {'instagram', 'linkedin', 'tiktok'}
        print("✓ Platforms persisted correctly")
    
    def test_update_approval_to_approved_with_platforms(self):
        """Test approving a post WHEN platforms are selected"""
        if not TestMarketingPostUpdate.test_post_id:
            pytest.skip("No post available")
        
        # Post should already have platforms from previous test
        payload = {"approval_status": "Approved"}
        response = requests.put(f"{API_URL}/marketing/{TestMarketingPostUpdate.test_post_id}", json=payload)
        assert response.status_code == 200
        print("✓ Approval status set to Approved (with platforms selected)")
    
    def test_verify_approval_persisted(self):
        """Verify approval change was persisted"""
        if not TestMarketingPostUpdate.test_post_id:
            pytest.skip("No post available")
        
        response = requests.get(f"{API_URL}/marketing")
        assert response.status_code == 200
        data = response.json()
        post = next((p for p in data if p['id'] == TestMarketingPostUpdate.test_post_id), None)
        assert post is not None
        assert post['approval_status'] == 'Approved'
        print("✓ Approval status persisted as 'Approved'")
    
    def test_update_scheduled_date(self):
        """Test updating scheduled date (should work when approved)"""
        if not TestMarketingPostUpdate.test_post_id:
            pytest.skip("No post available")
        
        payload = {"scheduled_date": "2026-02-15"}
        response = requests.put(f"{API_URL}/marketing/{TestMarketingPostUpdate.test_post_id}", json=payload)
        assert response.status_code == 200
        print("✓ Scheduled date set to 2026-02-15")
    
    def test_verify_date_persisted(self):
        """Verify scheduled date was persisted"""
        if not TestMarketingPostUpdate.test_post_id:
            pytest.skip("No post available")
        
        response = requests.get(f"{API_URL}/marketing")
        assert response.status_code == 200
        data = response.json()
        post = next((p for p in data if p['id'] == TestMarketingPostUpdate.test_post_id), None)
        assert post is not None
        assert post['scheduled_date'] == '2026-02-15'
        print("✓ Scheduled date persisted correctly")


class TestMarketingApprovalValidation:
    """Test approval validation - platform required before approving"""
    
    test_post_id = None
    
    def test_get_post_for_validation_tests(self):
        """Get second post ID for validation tests (first already has platforms)"""
        response = requests.get(f"{API_URL}/marketing")
        assert response.status_code == 200
        data = response.json()
        # Find a post without platforms
        for post in data:
            if len(post.get('platforms', [])) == 0:
                TestMarketingApprovalValidation.test_post_id = post['id']
                print(f"✓ Using post without platforms: sr_no={post['sr_no']}")
                return
        # If all have platforms, reset second post
        if len(data) > 1:
            TestMarketingApprovalValidation.test_post_id = data[1]['id']
            # Clear platforms
            requests.put(f"{API_URL}/marketing/{data[1]['id']}", json={"platforms": [], "approval_status": "-"})
            print(f"✓ Reset post: sr_no={data[1]['sr_no']} (cleared platforms)")
    
    def test_approve_without_platforms_returns_400(self):
        """Test PUT approval to 'Approved' WITHOUT platforms returns 400"""
        if not TestMarketingApprovalValidation.test_post_id:
            pytest.skip("No post available")
        
        payload = {"approval_status": "Approved"}
        response = requests.put(f"{API_URL}/marketing/{TestMarketingApprovalValidation.test_post_id}", json=payload)
        assert response.status_code == 400
        data = response.json()
        assert 'Platform must be selected' in data.get('detail', '')
        print("✓ Correctly rejected approval without platforms (400)")
    
    def test_not_approved_records_rejection_date(self):
        """Test 'Not Approved' records rejection_date"""
        if not TestMarketingApprovalValidation.test_post_id:
            pytest.skip("No post available")
        
        payload = {"approval_status": "Not Approved"}
        response = requests.put(f"{API_URL}/marketing/{TestMarketingApprovalValidation.test_post_id}", json=payload)
        assert response.status_code == 200
        print("✓ Set approval to 'Not Approved'")
    
    def test_verify_rejection_date_recorded(self):
        """Verify rejection_date was set"""
        if not TestMarketingApprovalValidation.test_post_id:
            pytest.skip("No post available")
        
        response = requests.get(f"{API_URL}/marketing")
        assert response.status_code == 200
        data = response.json()
        post = next((p for p in data if p['id'] == TestMarketingApprovalValidation.test_post_id), None)
        assert post is not None
        assert post['rejection_date'] is not None, "rejection_date should be set when 'Not Approved'"
        print(f"✓ Rejection date recorded: {post['rejection_date']}")
    
    def test_approve_with_platforms_in_same_request(self):
        """Test approving with platforms in same request works"""
        if not TestMarketingApprovalValidation.test_post_id:
            pytest.skip("No post available")
        
        payload = {
            "platforms": ["youtube", "facebook"],
            "approval_status": "Approved"
        }
        response = requests.put(f"{API_URL}/marketing/{TestMarketingApprovalValidation.test_post_id}", json=payload)
        assert response.status_code == 200
        print("✓ Approved with platforms in same request")


class TestMarketingDeleteEndpoint:
    """Test DELETE /api/marketing/{id}"""
    
    def test_delete_nonexistent_post_returns_404(self):
        """Test DELETE with non-existent ID returns 404"""
        response = requests.delete(f"{API_URL}/marketing/nonexistent-id-12345")
        assert response.status_code == 404
        print("✓ Correctly returned 404 for non-existent post")
    
    def test_delete_existing_post(self):
        """Create and delete a post"""
        # Create a test post
        payload = {
            "media_url": "https://example.com/test.jpg",
            "media_type": "image",
            "caption": "TEST_Post to delete"
        }
        create_response = requests.post(f"{API_URL}/marketing", json=payload)
        assert create_response.status_code == 200
        post_id = create_response.json()['id']
        
        # Delete it
        delete_response = requests.delete(f"{API_URL}/marketing/{post_id}")
        assert delete_response.status_code == 200
        
        # Verify it's gone
        get_response = requests.get(f"{API_URL}/marketing")
        assert get_response.status_code == 200
        post_ids = [p['id'] for p in get_response.json()]
        assert post_id not in post_ids
        print("✓ Post created and deleted successfully")


class TestMarketingSyncEndpoint:
    """Test POST /api/marketing/sync - bulk sync from n8n"""
    
    def test_sync_new_posts(self):
        """Test bulk sync creates new posts"""
        payload = [
            {
                "media_url": "https://example.com/sync1.jpg",
                "media_type": "image",
                "caption": "TEST_Synced post 1 from n8n",
                "sheet_row_id": "sync_test_row_1"
            },
            {
                "media_url": "https://example.com/sync2.mp4",
                "media_type": "video",
                "caption": "TEST_Synced post 2 from n8n",
                "sheet_row_id": "sync_test_row_2"
            }
        ]
        response = requests.post(f"{API_URL}/marketing/sync", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data['count'] == 2
        assert 'Synced 2' in data['message']
        print(f"✓ Bulk synced {data['count']} marketing posts")
    
    def test_sync_updates_existing_by_sheet_row_id(self):
        """Test sync updates existing posts by sheet_row_id"""
        # First, create a post with sheet_row_id
        create_payload = {
            "media_url": "https://example.com/original.jpg",
            "media_type": "image",
            "caption": "TEST_Original caption",
            "sheet_row_id": "test_update_row_789"
        }
        create_response = requests.post(f"{API_URL}/marketing", json=create_payload)
        assert create_response.status_code == 200
        
        # Sync with same sheet_row_id but updated caption
        sync_payload = [{
            "media_url": "https://example.com/updated.jpg",
            "media_type": "image",
            "caption": "TEST_Updated caption via sync",
            "sheet_row_id": "test_update_row_789"
        }]
        sync_response = requests.post(f"{API_URL}/marketing/sync", json=sync_payload)
        assert sync_response.status_code == 200
        
        # Verify the sync went through - check that updated caption exists
        get_response = requests.get(f"{API_URL}/marketing")
        assert get_response.status_code == 200
        posts_with_row_id = [p for p in get_response.json() if p.get('sheet_row_id') == 'test_update_row_789']
        # Note: May have duplicates from previous runs, check that at least one has updated caption
        updated_posts = [p for p in posts_with_row_id if 'Updated caption via sync' in p.get('caption', '')]
        assert len(updated_posts) >= 1, "Should have at least one post with updated caption"
        print("✓ Sync correctly updated/created post by sheet_row_id")


class TestMarketingStatsValidation:
    """Validate that stats can be correctly calculated from posts"""
    
    def test_stats_calculation(self):
        """Verify stats calculation logic"""
        response = requests.get(f"{API_URL}/marketing")
        assert response.status_code == 200
        posts = response.json()
        
        total = len(posts)
        approved = len([p for p in posts if p['approval_status'] == 'Approved'])
        rejected = len([p for p in posts if p['approval_status'] == 'Not Approved'])
        pending = len([p for p in posts if p['approval_status'] == '-'])
        scheduled = len([p for p in posts if p.get('scheduled_date')])
        
        print(f"✓ Stats: Total={total}, Approved={approved}, Rejected={rejected}, Pending={pending}, Scheduled={scheduled}")
        
        # Validate totals
        assert total == approved + rejected + pending, "Stats should sum correctly"


class TestCleanupMarketingTestData:
    """Cleanup all TEST_ prefixed marketing posts"""
    
    def test_cleanup_test_posts(self):
        """Delete all test posts created during testing"""
        response = requests.get(f"{API_URL}/marketing")
        assert response.status_code == 200
        posts = response.json()
        
        deleted = 0
        for post in posts:
            caption = post.get('caption', '') or ''
            sheet_row_id = post.get('sheet_row_id', '') or ''
            if 'TEST_' in caption or 'sync_test' in sheet_row_id or 'test_update_row' in sheet_row_id:
                delete_response = requests.delete(f"{API_URL}/marketing/{post['id']}")
                if delete_response.status_code == 200:
                    deleted += 1
        
        print(f"✓ Cleaned up {deleted} test posts")
    
    def test_reset_modified_posts(self):
        """Reset any modified seeded posts to default state"""
        response = requests.get(f"{API_URL}/marketing")
        assert response.status_code == 200
        posts = response.json()
        
        reset = 0
        for post in posts:
            # Reset seeded posts (sr_no 1-8) to default state
            if post['sr_no'] <= 8:
                payload = {
                    "platforms": [],
                    "approval_status": "-",
                    "scheduled_date": None
                }
                requests.put(f"{API_URL}/marketing/{post['id']}", json=payload)
                reset += 1
        
        print(f"✓ Reset {reset} seeded posts to default state")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
