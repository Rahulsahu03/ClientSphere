from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_lead_scoring_corporate_domain():
    res = client.post(
        "/api/v1/leads/score",
        json={
            "email": "vp@northstar.com",
            "source": "PARTNER_REFERRAL",
            "employees": 450,
            "interactions_count": 4,
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["score"] == 95
    assert data["priority"] == "URGENT"
    assert "corporate_domain" in data["factors"]


def test_forecast_calculation():
    res = client.post(
        "/api/v1/analytics/forecast",
        json={
            "opportunities": [
                {"stage": "Proposal", "expected_revenue": 100000, "probability": 50, "days_open": 20},
                {"stage": "Won", "expected_revenue": 50000, "probability": 100, "days_open": 20},
            ]
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["total_pipeline_value"] == 150000.0
    assert data["weighted_forecast"] == 100000.0
    assert data["win_rate_pct"] == 50.0


def test_ai_assist_mock():
    res = client.post(
        "/api/v1/ai/assist",
        json={
            "query": "What should I focus on today?",
            "organization_id": "org_1",
            "role": "SALES_REP",
            "context_records": [{"type": "OPPORTUNITY", "id": "opp_1"}],
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["provider"] == "mock"
    assert data["is_verified_fact"] is False
    assert "OPPORTUNITY:opp_1" in data["citations"]
