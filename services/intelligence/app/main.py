from typing import List, Optional, Dict, Any
import time
import uuid
from fastapi import FastAPI, Header
from pydantic import BaseModel, Field

app = FastAPI(
    title="ClientSphere Intelligence Service",
    version="1.0.0",
    description="Lead scoring, sales velocity, forecasting, and AI assistance service.",
)


class LeadScoreRequest(BaseModel):
    email: str
    company_name: Optional[str] = None
    source: str = "WEBSITE"
    employees: Optional[int] = Field(default=None, ge=1)
    interactions_count: int = Field(default=0, ge=0)


class LeadScoreResponse(BaseModel):
    score: int
    priority: str
    factors: Dict[str, int]


class OpportunityInput(BaseModel):
    stage: str
    expected_revenue: float = Field(ge=0)
    probability: int = Field(ge=0, le=100)
    days_open: int = Field(default=14, ge=1)


class ForecastRequest(BaseModel):
    opportunities: List[OpportunityInput]


class ForecastResponse(BaseModel):
    total_pipeline_value: float
    weighted_forecast: float
    win_rate_pct: float
    sales_velocity_daily: float
    assumptions: str


class AiAssistRequest(BaseModel):
    query: str = Field(min_length=2, max_length=1000)
    organization_id: str
    role: str
    context_records: List[Dict[str, Any]] = Field(default_factory=list)


class AiAssistResponse(BaseModel):
    correlation_id: str
    prompt_version: str
    provider: str
    answer: str
    citations: List[str]
    is_verified_fact: bool = False


@app.get("/health")
def health():
    return {"status": "ok", "service": "clientsphere-intelligence"}


@app.get("/ready")
def ready():
    return {"status": "ready"}


@app.post("/api/v1/leads/score", response_model=LeadScoreResponse)
def score_lead(payload: LeadScoreRequest):
    factors: Dict[str, int] = {}

    # Corporate domain check
    free_domains = {"gmail.com", "yahoo.com", "hotmail.com", "outlook.com"}
    domain = payload.email.split("@")[-1].lower() if "@" in payload.email else ""
    factors["corporate_domain"] = 25 if domain and domain not in free_domains else 5

    # Source weight
    source_weights = {
        "PARTNER_REFERRAL": 25,
        "INBOUND_WEB": 20,
        "WEBSITE": 15,
        "OUTBOUND": 10,
    }
    factors["source_quality"] = source_weights.get(payload.source.upper(), 10)

    # Company size
    if payload.employees and payload.employees >= 200:
        factors["company_size"] = 25
    elif payload.employees and payload.employees >= 50:
        factors["company_size"] = 15
    else:
        factors["company_size"] = 5

    # Engagement
    factors["engagement"] = min(25, payload.interactions_count * 5)

    total = min(100, sum(factors.values()))
    priority = "URGENT" if total >= 85 else "HIGH" if total >= 70 else "MEDIUM" if total >= 45 else "LOW"
    return LeadScoreResponse(score=total, priority=priority, factors=factors)


@app.post("/api/v1/analytics/forecast", response_model=ForecastResponse)
def compute_forecast(payload: ForecastRequest):
    total_pipeline = sum(o.expected_revenue for o in payload.opportunities)
    weighted = sum(o.expected_revenue * (o.probability / 100.0) for o in payload.opportunities)
    won_count = sum(1 for o in payload.opportunities if o.stage.upper() == "WON")
    total_count = len(payload.opportunities)
    win_rate = round((won_count / total_count) * 100.0, 2) if total_count > 0 else 0.0

    avg_cycle = (
        sum(o.days_open for o in payload.opportunities) / total_count
        if total_count > 0
        else 30.0
    )
    velocity = round(weighted / max(1.0, avg_cycle), 2)

    return ForecastResponse(
        total_pipeline_value=round(total_pipeline, 2),
        weighted_forecast=round(weighted, 2),
        win_rate_pct=win_rate,
        sales_velocity_daily=velocity,
        assumptions="Weighted forecast = sum(expected_revenue * probability / 100). Sales velocity = weighted_forecast / avg_days_open.",
    )


@app.post("/api/v1/ai/assist", response_model=AiAssistResponse)
def ai_assist(
    payload: AiAssistRequest,
    x_correlation_id: Optional[str] = Header(default=None),
):
    cid = x_correlation_id or str(uuid.uuid4())
    citations = [
        f"{r.get('type', 'RECORD')}:{r.get('id', 'unknown')}"
        for r in payload.context_records[:5]
    ]
    answer = (
        f"[AI Suggestion | Role: {payload.role}] Based on {len(payload.context_records)} "
        f"authorized CRM records, recommended next step for '{payload.query}': "
        "prioritize high-probability deals in Proposal/Negotiation and schedule follow-ups."
    )
    return AiAssistResponse(
        correlation_id=cid,
        prompt_version="v1.0.0",
        provider="mock",
        answer=answer,
        citations=citations,
        is_verified_fact=False,
    )
