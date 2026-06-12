import json
import pytest
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from app import app as flask_app

@pytest.fixture
def client():
    flask_app.config['TESTING'] = True
    with flask_app.test_client() as c:
        yield c

PAYLOAD = {
    "age": 35, "bmi": 24.5,
    "blood_pressure_systolic": 120, "blood_pressure_diastolic": 80,
    "cholesterol": 190, "blood_sugar": 95,
    "exercise_hours_per_week": 3.5, "sleep_hours_per_day": 7.5,
    "smoking": False, "alcohol_units_per_week": 3,
    "stress_level": 4, "health_score": 82.5
}

def test_root_returns_200(client):
    res = client.get('/')
    assert res.status_code == 200
    assert b'Tool-86' in res.data

def test_health_endpoint(client):
    res = client.get('/health')
    assert res.status_code == 200
    data = json.loads(res.data)
    assert data['status'] == 'ok'
    assert 'uptime_seconds' in data

def test_describe_with_no_body_returns_400(client):
    res = client.post('/describe', data='', content_type='application/json')
    assert res.status_code == 400

def test_recommend_with_no_body_returns_400(client):
    res = client.post('/recommend', data='', content_type='application/json')
    assert res.status_code == 400

def test_report_with_no_body_returns_400(client):
    res = client.post('/generate-report', data='', content_type='application/json')
    assert res.status_code == 400

def test_describe_returns_200_with_valid_payload(client):
    from unittest.mock import patch
    with patch('routes.describe.call_groq', return_value="Good health profile."):
        res = client.post('/describe', json=PAYLOAD)
        assert res.status_code == 200
        data = json.loads(res.data)
        assert 'description' in data
        assert 'is_fallback' in data
        assert data['is_fallback'] == False

def test_describe_fallback_when_groq_fails(client):
    from unittest.mock import patch
    with patch('routes.describe.call_groq', return_value=None):
        res = client.post('/describe', json=PAYLOAD)
        assert res.status_code == 200
        data = json.loads(res.data)
        assert data['is_fallback'] == True

def test_recommend_returns_list(client):
    from unittest.mock import patch
    mock_recs = '[{"action_type":"EXERCISE","description":"Walk daily.","priority":"HIGH"}]'
    with patch('routes.recommend.call_groq', return_value=mock_recs):
        res = client.post('/recommend', json=PAYLOAD)
        assert res.status_code == 200
        data = json.loads(res.data)
        assert isinstance(data['recommendations'], list)

def test_report_returns_structure(client):
    from unittest.mock import patch
    mock_report = '{"title":"Report","summary":"Good.","overview":"Details.","key_findings":[],"recommendations":[],"risk_level":"LOW"}'
    with patch('routes.report.call_groq', return_value=mock_report):
        res = client.post('/generate-report', json=PAYLOAD)
        assert res.status_code == 200
        data = json.loads(res.data)
        assert 'report' in data
        assert 'risk_level' in data['report']
